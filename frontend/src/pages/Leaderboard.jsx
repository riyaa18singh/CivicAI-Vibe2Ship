import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Award, Medal, Crown } from "lucide-react";

const BADGE_META = {
  hero: { label: "Community Hero", color: "from-purple-600 to-pink-500", icon: Crown },
  gold: { label: "Gold", color: "from-amber-500 to-yellow-400", icon: Trophy },
  silver: { label: "Silver", color: "from-slate-400 to-slate-300", icon: Medal },
  bronze: { label: "Bronze", color: "from-amber-700 to-amber-500", icon: Award },
  rookie: { label: "Rookie", color: "from-blue-400 to-blue-300", icon: Award },
};

export default function Leaderboard() {
  const [users, setUsers] = useState([]);
  useEffect(() => { api.get("/leaderboard").then((r) => setUsers(r.data)); }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Top contributors</div>
        <h1 className="font-display text-4xl font-black tracking-tighter" data-testid="leaderboard-title">Community Heroes</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {users.slice(0, 3).map((u, i) => {
          const badge = BADGE_META[u.badge] || BADGE_META.rookie;
          const Icon = badge.icon;
          return (
            <motion.div key={u.user_id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-6 text-center">
              <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${badge.color} flex items-center justify-center mb-3`}>
                <Icon className="w-8 h-8 text-white" />
              </div>
              <Avatar className="w-14 h-14 mx-auto -mt-9 border-4 border-background">
                <AvatarImage src={u.picture} />
                <AvatarFallback>{u.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="font-display font-bold text-lg mt-2">{u.name}</div>
              <div className="font-mono text-2xl font-bold mt-1">{(u.xp || 0).toLocaleString()} <span className="text-xs text-muted-foreground">XP</span></div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{badge.label}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        {users.slice(3).map((u, i) => {
          const badge = BADGE_META[u.badge] || BADGE_META.rookie;
          return (
            <div key={u.user_id} className="flex items-center justify-between p-4 border-b border-border/40 last:border-0 hover:bg-muted/50 transition-colors" data-testid={`leaderboard-row-${u.user_id}`}>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-muted-foreground w-6 text-right">{i + 4}</span>
                <Avatar className="w-9 h-9">
                  <AvatarImage src={u.picture} />
                  <AvatarFallback>{u.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold text-sm">{u.name}</div>
                  <div className={`text-xs bg-gradient-to-r ${badge.color} bg-clip-text text-transparent font-semibold uppercase tracking-wider`}>{badge.label}</div>
                </div>
              </div>
              <div className="font-mono text-base font-bold">{(u.xp || 0).toLocaleString()} XP</div>
            </div>
          );
        })}
        {users.length === 0 && (
          <div className="p-10 text-center text-sm text-muted-foreground">No heroes yet. Be the first!</div>
        )}
      </div>
    </div>
  );
}
