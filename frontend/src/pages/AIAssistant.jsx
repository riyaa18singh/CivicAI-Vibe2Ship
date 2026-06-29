import React, { useState, useRef, useEffect } from "react";
import { API } from "@/lib/api";
import { Send, Sparkles } from "lucide-react";

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hello! I'm your CivicAI Assistant. Ask about issue status, find nearby reports, or get safety advice." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", text: input.trim() };
    setMessages((m) => [...m, userMsg, { role: "ai", text: "" }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/ai/chat`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg.text }),
      });
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const chunk = line.slice(6);
          if (chunk === "[DONE]") continue;
          if (chunk.startsWith("[ERROR]")) continue;
          setMessages((m) => {
            const copy = [...m];
            copy[copy.length - 1] = { role: "ai", text: copy[copy.length - 1].text + chunk };
            return copy;
          });
        }
      }
    } catch {} finally { setLoading(false); }
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Powered by Gemini 3 Flash</div>
        <h1 className="font-display text-4xl font-black tracking-tighter" data-testid="assistant-title">AI Assistant</h1>
      </div>

      <div className="glass-card rounded-2xl h-[70vh] flex flex-col overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className="flex gap-3 max-w-[80%]">
                {m.role === "ai" && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed
                  ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {m.text || <span className="inline-flex gap-1"><span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce" /><span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce" style={{ animationDelay: "0.15s" }} /><span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce" style={{ animationDelay: "0.3s" }} /></span>}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-border/50 flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask anything about civic issues…"
            data-testid="assistant-input"
            className="flex-1 bg-transparent px-4 py-2.5 outline-none border border-border rounded-xl" />
          <button onClick={send} disabled={loading} data-testid="assistant-send"
            className="px-4 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 text-white disabled:opacity-50">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
