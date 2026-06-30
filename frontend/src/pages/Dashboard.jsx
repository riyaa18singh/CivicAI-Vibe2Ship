import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { FileText, MapIcon, Trophy, Cpu, ArrowRight, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import IssueCard from "@/components/IssueCard";

const SAMPLE_ISSUES = [
  {
    issue_id: "sample-1", title: "Massive pothole on 5th Ave", description: "", category: "pothole", severity: "high", status: "in_progress",
    image_base64: "https://images.unsplash.com/photo-1741996951192-f4762170f3cb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1Mjh8MHwxfHNlYXJjaHwyfHxicm9rZW4lMjByb2FkJTIwcG90aG9sZXxlbnwwfHx8fDE3ODI3NTczMTl8MA&ixlib=rb-4.1.0&q=85",
    address: "5th Ave & Main St", reporter_name: "Sample User", reporter_picture: null, upvotes: 24, downvotes: 1, confirms: 12, duplicates: 0,
    ai_summary: "AI detected significant road damage requiring immediate attention.",
  },
  {
    issue_id: "sample-2", title: "Overflowing garbage near park", description: "", category: "garbage", severity: "medium", status: "pending",
    image_base64: null, address: "Greenwood Park entrance", reporter_name: "Sample User", reporter_picture: null,
    upvotes: 8, downvotes: 0, confirms: 5, duplicates: 0, ai_summary: "AI identified accumulated waste needing sanitation pickup.",
  },
  {
    issue_id: "sample-3", title: "Streetlight out for 2 weeks", description: "", category: "broken_streetlight", severity: "low", status: "resolved",
    image_base64: null, address: "Oak St & 12th", reporter_name: "Sample User", reporter_picture: null,
    upvotes: 14, downvotes: 0, confirms: 9, duplicates: 0, ai_summary: "AI detected non-functional street lighting — safety concern.",
  },
  {
    issue_id: "sample-4", title: "Water leakage on sidewalk", description: "", category: "water_leakage", severity: "high", status: "assigned",
    image_base64: null, address: "Pine St near library", reporter_name: "Sample User", reporter_picture: null,
    upvotes: 19, downvotes: 1, confirms: 11, duplicates: 0, ai_summary: "AI flagged water leakage with risk of road erosion.",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [issues, setIssues] = useState([]);

  const load = async () => {
    const [a, i] = await Promise.all([api.get("/analytics/overview"), api.get("/issues?limit=4")]);
    setAnalytics(a.data);
    setIssues(i.data);
  };
  useEffect(() => { load(); }, []);

  const stats = [
    { label: "Total Reports", value: analytics?.total ?? 0, icon: FileText, color: "from-blue-600 to-blue-400" },
    { label: "Resolved", value: analytics?.resolved ?? 0, icon: Trophy, color: "from-emerald-600 to-emerald-400" },
    { label: "Active", value: analytics?.active ?? 0, icon: TrendingUp, color: "from-amber-600 to-amber-400" },
    { label: "Heroes", value: analytics?.heroes ?? 0, icon: Cpu, color: "from-fuchsia-600 to-fuchsia-400" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Welcome back</div>
          <h1 className="font-display text-4xl md:text-5xl font-black tracking-tighter" data-testid="dashboard-title">
            Hello, {user?.name?.split(" ")[0]}.
          </h1>
          <p className="text-muted-foreground mt-2">Your civic impact, at a glance.</p>
        </div>
        <Button onClick={() => navigate("/app/report")} data-testid="dashboard-report-btn" className="rounded-full">
          Report new issue <ArrowRight className="ml-1 w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-card rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <div className="font-mono text-3xl font-bold tracking-tighter">{s.value.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-bold tracking-tight">Recent reports</h2>
          <button onClick={() => navigate("/app/issues")} className="text-sm text-blue-600 font-semibold hover:underline">View all →</button>
        </div>
        {issues.length === 0 ? (
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl p-6 text-center mb-4"
            >
              <MapIcon className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
              <p className="font-semibold">No reports yet — these are sample issues</p>
              <p className="text-sm text-muted-foreground mt-1">Be the first hero — report something real near you.</p>
              <Button className="mt-3 rounded-full" onClick={() => navigate("/app/report")} data-testid="empty-state-report-btn">Report an Issue</Button>
            </motion.div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 opacity-80">
              {SAMPLE_ISSUES.map((i) => <IssueCard key={i.issue_id} issue={i} />)}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {issues.map((i) => <IssueCard key={i.issue_id} issue={i} onChange={load} />)}
          </div>
        )}
      </div>
    </div>
  );
}
