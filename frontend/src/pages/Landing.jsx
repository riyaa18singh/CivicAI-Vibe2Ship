import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Shield, Sparkles, MapPin, Cpu, Users, ArrowRight, Sun, Moon, Zap, Building2 } from "lucide-react";

const HERO_BG = "https://images.unsplash.com/photo-1593096966468-c7869f66def9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzR8MHwxfHNlYXJjaHwzfHxjaXR5JTIwc2t5bGluZSUyMGJyaWdodCUyMG1vcm5pbmd8ZW58MHx8fHwxNzgyNzU3MzE5fDA&ixlib=rb-4.1.0&q=85";

function Counter({ value, label }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf, start;
    const duration = 1400;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / duration, 1);
      setN(Math.floor(p * value));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div className="text-center">
      <div className="font-mono text-4xl md:text-5xl font-bold tracking-tighter text-foreground" data-testid={`counter-${label.toLowerCase().replace(/\s/g, '-')}`}>
        {n.toLocaleString()}
      </div>
      <div className="text-xs uppercase tracking-[0.2em] mt-2 text-muted-foreground">{label}</div>
    </div>
  );
}

export default function Landing() {
  const { theme, toggle } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/app";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* Floating background blobs */}
      <div className="blob w-[500px] h-[500px] bg-blue-400/40 -top-32 -left-32" />
      <div className="blob w-[600px] h-[600px] bg-emerald-400/30 top-[60vh] -right-40" />
      <div className="absolute inset-0 grid-bg opacity-60 pointer-events-none" />

      {/* Nav */}
      <header className="relative z-20 max-w-7xl mx-auto flex items-center justify-between px-6 md:px-12 py-6">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">CivicAI</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggle}
            data-testid="theme-toggle-btn"
            className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:scale-105 transition-transform"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          {user ? (
            <Button data-testid="goto-dashboard-btn" onClick={() => navigate("/app")} className="rounded-full">
              Open Dashboard <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button data-testid="signin-nav-btn" onClick={handleLogin} className="rounded-full">
              Sign in
            </Button>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-10 md:pt-16 pb-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-xs font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Powered by Gemini AI · Real-time civic intelligence</span>
            </div>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter leading-[0.95]">
              Your city,
              <br />
              <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-emerald-500 bg-clip-text text-transparent">
                fixed faster.
              </span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
              Report potholes, garbage, leaks, and outages with one snap. Our AI classifies, prioritizes, and routes issues to the right team — so your neighborhood gets fixed in days, not months.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                onClick={handleLogin}
                data-testid="report-issue-cta"
                className="rounded-full text-base h-14 px-8 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/30"
              >
                <Zap className="w-5 h-5 mr-2" /> Report an Issue
              </Button>
              <Button
                size="lg" variant="outline"
                onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}
                data-testid="how-it-works-btn"
                className="rounded-full text-base h-14 px-8"
              >
                See how it works
              </Button>
            </div>
          </motion.div>

          {/* Hero image card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-blue-600/20 to-emerald-400/20 blur-2xl rounded-3xl" />
              <div className="relative rounded-3xl overflow-hidden glass-card p-2">
                <img src={HERO_BG} alt="city" className="w-full h-[400px] object-cover rounded-2xl" />
                <motion.div
                  animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }}
                  className="absolute top-6 left-6 glass-card rounded-2xl p-3 flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-semibold">142 reports nearby</span>
                </motion.div>
                <motion.div
                  animate={{ y: [0, 8, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                  className="absolute bottom-6 right-6 glass-card rounded-2xl p-3 flex items-center gap-2"
                >
                  <Cpu className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-semibold">AI severity: high</span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stats */}
        <div className="mt-20 glass-card rounded-3xl p-8 md:p-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          <Counter value={12480} label="Total Reports" />
          <Counter value={9234} label="Resolved" />
          <Counter value={1842} label="Active Issues" />
          <Counter value={3567} label="Community Heroes" />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-20">
        <div className="text-center mb-14">
          <div className="text-xs uppercase tracking-[0.2em] text-blue-600 mb-3">How it works</div>
          <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight">Three steps to a better city</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Sparkles, title: "Snap & describe", desc: "Take a photo of the issue. Our AI auto-classifies the category and severity in seconds." },
            { icon: MapPin, title: "Pin the location", desc: "Tap to mark exact spot on the map, or use one-click current location." },
            { icon: Users, title: "Community resolves", desc: "Neighbors verify, vote, and track real-time status until the issue is resolved." },
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-7 hover:-translate-y-1 transition-transform duration-300"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center mb-5">
                <s.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-bold mb-2">{s.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* AI features */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-emerald-600 mb-3">AI capabilities</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight">Smart from the first snap</h2>
            <p className="mt-4 text-muted-foreground text-lg leading-relaxed max-w-lg">
              Our AI assistant doesn't just file your report — it understands context, urgency, and helps your community make better decisions.
            </p>
            <div className="mt-8 space-y-3">
              {[
                "Auto-classify 7 infrastructure categories",
                "Severity scoring with confidence levels",
                "Duplicate detection across nearby reports",
                "Safety advice from city-wide patterns",
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>
                  <span className="text-sm font-medium">{f}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <div className="w-2 h-2 rounded-full bg-amber-400" />
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="ml-2 text-xs font-mono text-muted-foreground">civicai-assistant</span>
            </div>
            <div className="space-y-3 font-mono text-sm">
              <div className="bg-blue-600/10 rounded-lg p-3"><span className="text-blue-700 dark:text-blue-400 font-semibold">User:</span> Any potholes reported near Oak Street?</div>
              <div className="bg-emerald-500/10 rounded-lg p-3"><span className="text-emerald-700 dark:text-emerald-400 font-semibold">CivicAI:</span> Found 3 active potholes within 0.4 miles. Highest severity reported 2 days ago. Avoid the right lane on Oak between 5th-7th Ave.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-20">
        <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-center mb-12">Trusted by local heroes</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: "Maya R.", role: "Community Hero · 1,240 XP", quote: "I reported a streetlight that had been out for months. It was fixed in 6 days." },
            { name: "James K.", role: "Citizen · 480 XP", quote: "The AI severity rating actually got our pothole prioritized over older reports." },
            { name: "Aisha O.", role: "Block Captain · 2,100 XP", quote: "Finally a tool that makes my whole street feel safer. The map view is gold." },
          ].map((t, i) => (
            <div key={i} className="glass-card rounded-2xl p-6">
              <p className="text-base leading-relaxed">"{t.quote}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 md:px-12 py-20">
        <div className="glass-card rounded-3xl p-12 text-center relative overflow-hidden">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/30 via-emerald-500/20 to-blue-600/30 blur-3xl opacity-50" />
          <div className="relative">
            <Building2 className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight">Be a community hero.</h2>
            <p className="mt-3 text-muted-foreground text-lg">Sign in with Google in seconds. Start reporting in minutes.</p>
            <Button
              size="lg" onClick={handleLogin}
              data-testid="cta-signin-btn"
              className="mt-7 rounded-full text-base h-14 px-10 bg-gradient-to-r from-blue-600 to-emerald-500 hover:opacity-95 shadow-lg shadow-blue-500/30"
            >
              Get started free <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      <footer className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-10 border-t border-border/50 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-blue-600" />
          <span className="font-semibold text-sm">CivicAI</span>
          <span className="text-xs text-muted-foreground">· Community Hero AI © {new Date().getFullYear()}</span>
        </div>
        <div className="text-xs text-muted-foreground">Built for citizens, powered by AI.</div>
      </footer>
    </div>
  );
}
