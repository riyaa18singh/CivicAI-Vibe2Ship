from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import base64
import requests
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ---------- Models ----------
class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    xp: int = 0
    role: str = "citizen"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Issue(BaseModel):
    issue_id: str = Field(default_factory=lambda: f"iss_{uuid.uuid4().hex[:12]}")
    reporter_id: str
    reporter_name: str
    reporter_picture: Optional[str] = None
    title: str
    description: str
    category: str
    severity: Literal["low", "medium", "high"]
    status: Literal["pending", "assigned", "in_progress", "resolved"] = "pending"
    image_base64: Optional[str] = None
    address: str
    lat: float
    lng: float
    upvotes: int = 0
    downvotes: int = 0
    confirms: int = 0
    duplicates: int = 0
    ai_summary: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class IssueCreate(BaseModel):
    title: str
    description: str
    category: str
    severity: Literal["low", "medium", "high"]
    image_base64: Optional[str] = None
    address: str
    lat: float
    lng: float
    ai_summary: Optional[str] = None

class VoteRequest(BaseModel):
    vote_type: Literal["upvote", "downvote", "confirm", "duplicate"]

class StatusUpdate(BaseModel):
    status: Literal["pending", "assigned", "in_progress", "resolved"]

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None

# ---------- Auth helpers ----------
async def get_current_user(request: Request) -> dict:
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            session_token = auth[7:]
    if not session_token:
        raise HTTPException(401, "Not authenticated")

    session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session:
        raise HTTPException(401, "Invalid session")
    expires_at = session["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(401, "Session expired")

    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(401, "User not found")
    return user


# ---------- Auth endpoints ----------
@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(400, "session_id required")
    try:
        r = requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id},
            timeout=10,
        )
        if r.status_code != 200:
            raise HTTPException(401, "Invalid session_id")
        data = r.json()
    except Exception as e:
        raise HTTPException(401, f"Auth failed: {e}")

    email = data["email"]
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": data["name"], "picture": data.get("picture")}}
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        new_user = User(user_id=user_id, email=email, name=data["name"], picture=data.get("picture"))
        doc = new_user.model_dump()
        doc["created_at"] = doc["created_at"].isoformat()
        await db.users.insert_one(doc)

    session_token = data["session_token"]
    expires = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires,
        "created_at": datetime.now(timezone.utc),
    })

    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7 * 24 * 60 * 60,
        path="/",
    )

    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if user and isinstance(user.get("created_at"), str):
        user["created_at"] = datetime.fromisoformat(user["created_at"])
    return {"user": user, "session_token": session_token}


@api_router.get("/auth/me")
async def get_me(user=Depends(get_current_user)):
    return user


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# ---------- Issues endpoints ----------
@api_router.post("/issues")
async def create_issue(payload: IssueCreate, user=Depends(get_current_user)):
    issue = Issue(
        reporter_id=user["user_id"],
        reporter_name=user["name"],
        reporter_picture=user.get("picture"),
        **payload.model_dump(),
    )
    doc = issue.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.issues.insert_one(doc)
    # Award XP
    await db.users.update_one({"user_id": user["user_id"]}, {"$inc": {"xp": 25}})
    return issue


@api_router.get("/issues")
async def list_issues(
    category: Optional[str] = None,
    status: Optional[str] = None,
    severity: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 200,
):
    query = {}
    if category and category != "all":
        query["category"] = category
    if status and status != "all":
        query["status"] = status
    if severity and severity != "all":
        query["severity"] = severity
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"address": {"$regex": search, "$options": "i"}},
        ]
    issues = await db.issues.find(query, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return issues


@api_router.get("/issues/{issue_id}")
async def get_issue(issue_id: str):
    issue = await db.issues.find_one({"issue_id": issue_id}, {"_id": 0})
    if not issue:
        raise HTTPException(404, "Issue not found")
    return issue


@api_router.post("/issues/{issue_id}/vote")
async def vote_issue(issue_id: str, payload: VoteRequest, user=Depends(get_current_user)):
    issue = await db.issues.find_one({"issue_id": issue_id}, {"_id": 0})
    if not issue:
        raise HTTPException(404, "Issue not found")
    # Check existing vote
    existing = await db.votes.find_one(
        {"issue_id": issue_id, "user_id": user["user_id"], "vote_type": payload.vote_type},
        {"_id": 0},
    )
    if existing:
        return {"ok": False, "message": "Already voted"}
    await db.votes.insert_one({
        "issue_id": issue_id,
        "user_id": user["user_id"],
        "vote_type": payload.vote_type,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    field_map = {"upvote": "upvotes", "downvote": "downvotes", "confirm": "confirms", "duplicate": "duplicates"}
    await db.issues.update_one({"issue_id": issue_id}, {"$inc": {field_map[payload.vote_type]: 1}})
    # XP for verification
    await db.users.update_one({"user_id": user["user_id"]}, {"$inc": {"xp": 5}})
    return {"ok": True}


@api_router.patch("/issues/{issue_id}/status")
async def update_status(issue_id: str, payload: StatusUpdate, user=Depends(get_current_user)):
    issue = await db.issues.find_one({"issue_id": issue_id}, {"_id": 0})
    if not issue:
        raise HTTPException(404, "Issue not found")
    # Only reporter or admin can update
    if issue["reporter_id"] != user["user_id"] and user.get("role") != "admin":
        raise HTTPException(403, "Forbidden")
    await db.issues.update_one({"issue_id": issue_id}, {"$set": {"status": payload.status}})
    if payload.status == "resolved":
        await db.users.update_one({"user_id": issue["reporter_id"]}, {"$inc": {"xp": 50}})
    return {"ok": True}


@api_router.delete("/issues/{issue_id}")
async def delete_issue(issue_id: str, user=Depends(get_current_user)):
    issue = await db.issues.find_one({"issue_id": issue_id}, {"_id": 0})
    if not issue:
        raise HTTPException(404, "Issue not found")
    if issue["reporter_id"] != user["user_id"] and user.get("role") != "admin":
        raise HTTPException(403, "Forbidden")
    await db.issues.delete_one({"issue_id": issue_id})
    return {"ok": True}


# ---------- Leaderboard & Analytics ----------
@api_router.get("/leaderboard")
async def leaderboard(limit: int = 50):
    users = await db.users.find({}, {"_id": 0, "email": 0}).sort("xp", -1).to_list(limit)
    for u in users:
        xp = u.get("xp", 0)
        if xp >= 1000:
            u["badge"] = "hero"
        elif xp >= 500:
            u["badge"] = "gold"
        elif xp >= 200:
            u["badge"] = "silver"
        elif xp >= 50:
            u["badge"] = "bronze"
        else:
            u["badge"] = "rookie"
    return users


@api_router.get("/analytics/overview")
async def analytics_overview():
    total = await db.issues.count_documents({})
    resolved = await db.issues.count_documents({"status": "resolved"})
    active = await db.issues.count_documents({"status": {"$in": ["pending", "assigned", "in_progress"]}})
    heroes = await db.users.count_documents({"xp": {"$gte": 50}})
    # Daily breakdown - last 14 days
    pipeline_daily = [
        {"$group": {"_id": {"$substr": ["$created_at", 0, 10]}, "count": {"$sum": 1}}},
        {"$sort": {"_id": -1}},
        {"$limit": 14},
    ]
    daily = await db.issues.aggregate(pipeline_daily).to_list(14)
    daily.reverse()
    # By category
    by_cat = await db.issues.aggregate([
        {"$group": {"_id": "$category", "count": {"$sum": 1}}}
    ]).to_list(20)
    # By severity
    by_sev = await db.issues.aggregate([
        {"$group": {"_id": "$severity", "count": {"$sum": 1}}}
    ]).to_list(20)
    # By status
    by_status = await db.issues.aggregate([
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]).to_list(20)
    return {
        "total": total,
        "resolved": resolved,
        "active": active,
        "heroes": heroes,
        "resolution_rate": round((resolved / total * 100) if total else 0, 1),
        "daily": [{"date": d["_id"], "count": d["count"]} for d in daily],
        "by_category": [{"name": d["_id"], "count": d["count"]} for d in by_cat],
        "by_severity": [{"name": d["_id"], "count": d["count"]} for d in by_sev],
        "by_status": [{"name": d["_id"], "count": d["count"]} for d in by_status],
    }


# ---------- AI Assistant (Gemini 3 Flash) ----------
@api_router.post("/ai/chat")
async def ai_chat(payload: ChatRequest, user=Depends(get_current_user)):
    from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

    session_id = payload.session_id or f"chat_{user['user_id']}_{uuid.uuid4().hex[:6]}"

    # Get context
    total = await db.issues.count_documents({})
    resolved = await db.issues.count_documents({"status": "resolved"})
    recent = await db.issues.find({}, {"_id": 0, "title": 1, "category": 1, "status": 1, "address": 1, "severity": 1}).sort("created_at", -1).limit(5).to_list(5)
    recent_str = "\n".join([f"- {r['title']} [{r['category']}/{r['severity']}] at {r['address']} - {r['status']}" for r in recent])

    system_message = (
        f"You are CivicAI Assistant, a friendly helpful AI for the Community Hero AI civic platform. "
        f"You help citizens report local infrastructure problems and stay safe. "
        f"You give safety advice, guide users through reporting issues, and look up issue status. "
        f"Be concise, supportive, and professional. Use short paragraphs.\n\n"
        f"Platform stats: {total} total reports, {resolved} resolved.\n"
        f"Recent issues:\n{recent_str if recent else 'No issues yet.'}"
    )

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=system_message,
    ).with_model("gemini", "gemini-3-flash-preview")

    async def event_gen():
        try:
            async for ev in chat.stream_message(UserMessage(text=payload.message)):
                if isinstance(ev, TextDelta):
                    yield f"data: {ev.content}\n\n"
                elif isinstance(ev, StreamDone):
                    yield "data: [DONE]\n\n"
                    break
        except Exception as e:
            yield f"data: [ERROR] {str(e)}\n\n"

    return StreamingResponse(
        event_gen(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


# ---------- Image upload (base64 helper) ----------
@api_router.post("/upload/image")
async def upload_image(file: UploadFile = File(...), user=Depends(get_current_user)):
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(400, "Image too large (max 5MB)")
    b64 = base64.b64encode(contents).decode("utf-8")
    mime = file.content_type or "image/jpeg"
    return {"image_base64": f"data:{mime};base64,{b64}"}


# ---------- AI classification placeholder ----------
@api_router.post("/ai/classify")
async def ai_classify(user=Depends(get_current_user)):
    """Placeholder for AI image classification - returns suggested category, severity, dept, summary."""
    import random
    categories = ["pothole", "garbage", "water_leakage", "broken_streetlight", "road_damage", "fallen_tree", "drainage_issue"]
    severities = ["low", "medium", "high"]
    dept_map = {
        "pothole": "Public Works Department",
        "garbage": "Sanitation Department",
        "water_leakage": "Water & Sewerage Board",
        "broken_streetlight": "Electrical / Street Lighting Dept",
        "road_damage": "Public Works Department",
        "fallen_tree": "Parks & Horticulture Dept",
        "drainage_issue": "Drainage & Storm Water Dept",
    }
    summary_map = {
        "pothole": "AI detected road surface degradation. Recommend immediate patching to prevent vehicle damage and accidents.",
        "garbage": "AI identified accumulated waste. Requires routine sanitation pickup and possible bin replacement.",
        "water_leakage": "AI flagged water leakage. Risk of supply loss and road erosion — water board attention needed.",
        "broken_streetlight": "AI detected non-functional street lighting. Safety concern for pedestrians at night.",
        "road_damage": "AI noted significant road damage. Coordinate with PWD for resurfacing assessment.",
        "fallen_tree": "AI identified fallen vegetation. Blocking right-of-way — urgent clearance recommended.",
        "drainage_issue": "AI detected drainage blockage. Flood risk during rainfall — desilting required.",
    }
    cat = random.choice(categories)
    return {
        "category": cat,
        "severity": random.choice(severities),
        "confidence": round(random.uniform(0.82, 0.97), 2),
        "suggested_department": dept_map[cat],
        "ai_summary": summary_map[cat],
    }


@api_router.get("/")
async def root():
    return {"message": "CivicAI API", "version": "1.0"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
