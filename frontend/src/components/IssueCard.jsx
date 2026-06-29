import React from "react";
import { motion } from "framer-motion";
import { SEVERITY_COLORS, STATUS_COLORS, CATEGORIES } from "@/lib/api";
import { MapPin, ArrowUp, ArrowDown, CheckCircle2, Copy } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { api } from "@/lib/api";
import { toast } from "sonner";

const STEPS = ["pending", "assigned", "in_progress", "resolved"];

export function StatusTimeline({ status }) {
  const idx = STEPS.indexOf(status);
  return (
    <div className="flex items-center gap-1 mt-3">
      {STEPS.map((s, i) => (
        <React.Fragment key={s}>
          <div
            className="flex-1 h-1.5 rounded-full transition-all"
            style={{
              background: i <= idx ? STATUS_COLORS[status] : "rgba(148, 163, 184, 0.25)",
            }}
          />
        </React.Fragment>
      ))}
    </div>
  );
}

export default function IssueCard({ issue, onChange }) {
  const category = CATEGORIES.find((c) => c.value === issue.category);

  const vote = async (vote_type) => {
    try {
      const res = await api.post(`/issues/${issue.issue_id}/vote`, { vote_type });
      if (res.data.ok) {
        toast.success(`Recorded your ${vote_type}`);
        onChange?.();
      } else {
        toast.info(res.data.message || "Already voted");
      }
    } catch {
      toast.error("Action failed");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="glass-card rounded-2xl overflow-hidden flex flex-col"
      data-testid={`issue-card-${issue.issue_id}`}
    >
      <div className="relative aspect-video bg-muted">
        {issue.image_base64 ? (
          <img src={issue.image_base64} alt={issue.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No image</div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <span
            className="text-xs font-mono uppercase tracking-wider px-2.5 py-1 rounded-full text-white"
            style={{ background: SEVERITY_COLORS[issue.severity] }}
          >
            {issue.severity}
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-black/60 text-white backdrop-blur-sm">
            {category?.label || issue.category}
          </span>
        </div>
        <div
          className="absolute bottom-3 right-3 text-xs font-mono px-2 py-1 rounded-full text-white"
          style={{ background: STATUS_COLORS[issue.status] }}
        >
          {issue.status.replace("_", " ")}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-display font-bold text-base leading-tight">{issue.title}</h3>
        <div className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="w-3 h-3" /> {issue.address}
        </div>
        {issue.ai_summary && (
          <p className="mt-2 text-xs text-muted-foreground line-clamp-2 italic">AI: {issue.ai_summary}</p>
        )}
        <StatusTimeline status={issue.status} />

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar className="w-6 h-6">
              <AvatarImage src={issue.reporter_picture} />
              <AvatarFallback>{issue.reporter_name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground">{issue.reporter_name}</span>
          </div>
          <div className="flex items-center gap-1">
            <button data-testid={`upvote-${issue.issue_id}`} onClick={() => vote("upvote")} className="px-2 py-1 rounded-lg hover:bg-muted text-xs flex items-center gap-1">
              <ArrowUp className="w-3 h-3" /> {issue.upvotes}
            </button>
            <button data-testid={`downvote-${issue.issue_id}`} onClick={() => vote("downvote")} className="px-2 py-1 rounded-lg hover:bg-muted text-xs flex items-center gap-1">
              <ArrowDown className="w-3 h-3" /> {issue.downvotes}
            </button>
            <button data-testid={`confirm-${issue.issue_id}`} onClick={() => vote("confirm")} className="px-2 py-1 rounded-lg hover:bg-muted text-xs flex items-center gap-1" title="Confirm">
              <CheckCircle2 className="w-3 h-3" /> {issue.confirms}
            </button>
            <button data-testid={`duplicate-${issue.issue_id}`} onClick={() => vote("duplicate")} className="px-2 py-1 rounded-lg hover:bg-muted text-xs flex items-center gap-1" title="Duplicate">
              <Copy className="w-3 h-3" /> {issue.duplicates}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
