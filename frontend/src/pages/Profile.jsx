import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { api } from "@/lib/api";
import { Trophy, FileText, CheckCircle2 } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    api.get("/issues?limit=200").then((r) => {
      setIssues(r.data.filter((i) => i.reporter_id === user?.user_id));
    });
  }, [user]);

  const resolvedCount = issues.filter((i) => i.status === "resolved").length;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Account</div>
        <h1 className="font-display text-4xl font-black tracking-tighter" data-testid="profile-title">Profile</h1>
      </div>

      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
        <Avatar className="w-24 h-24 border-4 border-background shadow-xl">
          <AvatarImage src={user?.picture} />
          <AvatarFallback className="text-2xl">{user?.name?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 text-center md:text-left">
          <h2 className="font-display font-bold text-2xl" data-testid="profile-name">{user?.name}</h2>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <div className="font-mono text-3xl font-bold mt-2">{user?.xp || 0} <span className="text-xs text-muted-foreground">XP</span></div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 text-center">
          <FileText className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <div className="font-mono text-3xl font-bold">{issues.length}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Reports</div>
        </div>
        <div className="glass-card rounded-2xl p-5 text-center">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
          <div className="font-mono text-3xl font-bold">{resolvedCount}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Resolved</div>
        </div>
        <div className="glass-card rounded-2xl p-5 text-center">
          <Trophy className="w-6 h-6 text-amber-500 mx-auto mb-2" />
          <div className="font-mono text-3xl font-bold">{user?.xp || 0}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">XP</div>
        </div>
      </div>
    </div>
  );
}
