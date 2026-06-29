import React, { useEffect, useState } from "react";
import { api, CATEGORIES, STATUSES } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import IssueCard from "@/components/IssueCard";
import { Search } from "lucide-react";

export default function Issues() {
  const [issues, setIssues] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category !== "all") params.set("category", category);
    if (status !== "all") params.set("status", status);
    if (severity !== "all") params.set("severity", severity);
    const r = await api.get(`/issues?${params}`);
    setIssues(r.data);
    setLoading(false);
  };

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [search, category, status, severity]);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">All reports</div>
        <h1 className="font-display text-4xl font-black tracking-tighter" data-testid="issues-title">Issue Dashboard</h1>
      </div>

      <div className="glass-card rounded-2xl p-4 grid md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 absolute top-3 left-3 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search issues…"
            data-testid="search-input" className="pl-9" />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger data-testid="filter-category" className="md:col-span-2"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger data-testid="filter-status" className="md:col-span-2"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All status</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={severity} onValueChange={setSeverity}>
          <SelectTrigger data-testid="filter-severity" className="md:col-span-2"><SelectValue placeholder="Severity" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All severity</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-[340px] rounded-2xl shimmer" />)}
        </div>
      ) : issues.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="font-semibold">No issues match your filters</p>
          <p className="text-sm text-muted-foreground mt-1">Try clearing the search.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {issues.map((i) => <IssueCard key={i.issue_id} issue={i} onChange={load} />)}
        </div>
      )}
    </div>
  );
}
