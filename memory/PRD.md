# CivicAI – Community Hero AI

## Problem Statement
Build a premium AI-powered civic platform called CivicAI where citizens report local infrastructure problems (potholes, garbage, water leaks, broken streetlights, road damage, fallen trees, drainage). AI classifies category, scores severity, suggests the right government department. Includes community map, leaderboard with XP/badges, analytics, AI chat assistant, dark/light theme.

## Stack
- Frontend: React 19 + Tailwind + shadcn/ui + Framer Motion + Leaflet/OpenStreetMap + Recharts
- Backend: FastAPI + MongoDB (motor) + Emergent Auth (Google OAuth)
- AI: Gemini 3 Flash via emergentintegrations (EMERGENT_LLM_KEY)
- Storage: base64 images in MongoDB (≤5 MB)

## User Choices
- Auth: Emergent Google Auth
- LLM: Gemini 3 Flash (Universal Key)
- Maps: Leaflet + OpenStreetMap
- Image upload: base64 in MongoDB
- Brand: #2563EB primary, #22C55E success, #F59E0B warning, #EF4444 danger
- Theme: Light default + dark toggle

## Implemented (Feb 2026)
### Backend
- /api/auth/{session,me,logout} – Emergent OAuth + cookie & Bearer auth
- /api/issues CRUD + filters (search, category, status, severity)
- /api/issues/{id}/vote (upvote/downvote/confirm/duplicate, +5 XP)
- /api/issues/{id}/status (+50 XP on resolved)
- /api/leaderboard (xp-sorted, badges: rookie/bronze/silver/gold/hero)
- /api/analytics/overview (daily, category, severity, status charts)
- /api/ai/classify (returns category, severity, confidence, suggested_department, ai_summary)
- /api/ai/chat (SSE streaming, Gemini 3 Flash)
- /api/upload/image (base64 helper)

### Frontend
- Landing: animated hero, 3-stat counters, "How It Works" (Upload → AI Analyzes → Track), AI features, testimonials, custom footer ("Built by Riya Singh" + email + GitHub/LinkedIn)
- Dashboard: 4-stat cards, recent reports grid, sample issues fallback when DB empty
- Report Issue: drag-drop + camera upload, AI scanning beam overlay during classify, animated confidence count-up, suggested department panel, Leaflet location picker with current-location button, success animation
- Community Map: Leaflet with severity-colored pulsing markers (high severity pulses faster) + drop-in animation
- Issues: searchable/filterable card grid with status timeline + community votes
- Leaderboard: top-3 podium + ranked rows with XP and badge gradients
- Analytics: line/bar/pie charts (Recharts)
- AI Assistant: full-page chat + floating chat bubble (Gemini 3 Flash streaming)
- Profile + Settings (theme toggle, notifications, privacy)
- Light + Dark theme with glassmorphism, framer-motion transitions, sample issues seeded for empty DB

## Test Reports
- /app/test_reports/iteration_1.json — backend ~92%, frontend ~70% (Scan import bug found)
- /app/test_reports/iteration_2.json — fix verified, ReportIssue AI panel works end-to-end

## Known Limitations
- EMERGENT_LLM_KEY budget exhausted at test time — AI Assistant streams the error message; user should top up via Profile → Universal Key → Add Balance
- /api/ai/classify is MOCKED (random placeholder); real vision pipeline can be plugged into Gemini Vision later
- Logout currently clears cookie only; Bearer tokens remain valid until expiry (acceptable)

## Backlog / Next Up
- P1: Real Gemini vision for /api/ai/classify (image → category, severity, summary)
- P1: Notifications center with real-time updates
- P2: Admin dashboard view (delete spam, manage statuses)
- P2: Object storage (S3-like) for images at scale
- P2: Per-user "My Reports" section on Dashboard
