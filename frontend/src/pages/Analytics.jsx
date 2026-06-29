import React, { useEffect, useState } from "react";
import { api, CATEGORIES, SEVERITY_COLORS, STATUS_COLORS } from "@/lib/api";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { motion } from "framer-motion";

export default function Analytics() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/analytics/overview").then((r) => setData(r.data)); }, []);

  if (!data) return <div className="h-[60vh] rounded-2xl shimmer" />;

  const catColors = ["#2563EB", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4", "#EC4899"];

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Insights</div>
        <h1 className="font-display text-4xl font-black tracking-tighter" data-testid="analytics-title">Analytics</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total", value: data.total, color: "from-blue-600 to-blue-400" },
          { label: "Resolved", value: data.resolved, color: "from-emerald-600 to-emerald-400" },
          { label: "Active", value: data.active, color: "from-amber-600 to-amber-400" },
          { label: "Resolution rate", value: `${data.resolution_rate}%`, color: "from-fuchsia-600 to-fuchsia-400" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-card rounded-2xl p-5">
            <div className={`h-1 w-12 rounded-full bg-gradient-to-r ${s.color} mb-3`} />
            <div className="font-mono text-3xl font-bold tracking-tighter">{s.value}</div>
            <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display font-bold mb-4">Reports over time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "rgba(255,255,255,0.95)", borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Line type="monotone" dataKey="count" stroke="#2563EB" strokeWidth={3} dot={{ fill: "#2563EB", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display font-bold mb-4">By category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.by_category}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "rgba(255,255,255,0.95)", borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {data.by_category.map((_, i) => <Cell key={i} fill={catColors[i % catColors.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display font-bold mb-4">Severity distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={data.by_severity} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {data.by_severity.map((entry, i) => (
                  <Cell key={i} fill={SEVERITY_COLORS[entry.name] || catColors[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display font-bold mb-4">Status breakdown</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.by_status} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={90} />
              <Tooltip />
              <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                {data.by_status.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || catColors[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
