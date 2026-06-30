import React, { useEffect, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Shield, Sparkles, MapPin, Cpu, Users, ArrowRight, Sun, Moon, Zap,
  Building2, Upload, Brain, CheckCircle2, Github, Linkedin, Mail
} from "lucide-react";

const HERO_BG = "https://images.unsplash.com/photo-1593096966468-c7869f66def9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzR8MHwxfHNlYXJjaHwzfHxjaXR5JTIwc2t5bGluZSUyMGJyaWdodCUyMG1vcm5pbmd8ZW58MHx8fHwxNzgyNzU3MzE5fDA&ixlib=rb-4.1.0&q=85";

function Counter({ value, label, testId }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf, start;
    const duration = 1800;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.floor(eased * value));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div className="text-center">
      <div className="font-mono text-4xl md:text-5xl font-bold tracking-tighter text-foreground" data-testid={testId}>
        {n.toLocaleString()}
      </div>
      <div className="text-xs uppercase tracking-[0.2em] mt-2 text-muted-foreground">{label}</div>
    </div>
  );
}

const Section = ({ children, className = "" }) => (
  <motion.section
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.7, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.section>
);

export default function Landing() {
  const { theme, toggle } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0.4]);

  const handleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/app";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* Animated gradient background */}
      <div className="fixed inset-0 -z-10">
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, -20, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="blob w-[600px] h-[600px] bg-blue-500/40 -top-40 -left-40"
        />
        <motion.div
          animate={{ x: [0, -30, 0], y: [0, 40, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="blob w-[700px] h-[700px] bg-emerald-400/30 top-[50vh] -right-60"
        />
        <motion.div
          animate={{ x: [0, 20, 0], y: [0, -30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="blob w-[500px] h-[500px] bg-purple-400/20 top-[120vh] left-1/3"
        />
        <div className="absolute inset-0 grid-bg opacity-60" />

        {/* Floating glowing dots */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0.7, 0],
              y: [0, -100, -200],
              x: [0, (i % 2 ? 50 : -50)],
            }}
            transition={{ duration: 8 + i, repeat: Infinity, delay: i * 1.2, ease: "easeOut" }}
            className="absolute w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.6)]"
            style={{ left: `${10 + i * 11}%`, top: `${80 + (i % 3) * 5}%` }}
          />
        ))}
      </div>

      {/* Nav */}
      <header className="relative z-20 max-w-7xl mx-auto flex items-center justify-between px-6 md:px-12 py-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">CivicAI</span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <button
            onClick={toggle}
            data-testid="theme-toggle-btn"
            className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:scale-110 active:scale-95 transition-transform"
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
        </motion.div>
      </header>

      {/* Hero */}
      <motion.section
        style={{ y: heroY, opacity: heroOpacity }}
        className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-10 md:pt-16 pb-24"
      >
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-7"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-xs font-medium mb-6"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Powered by Gemini AI · Real-time civic intelligence</span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter leading-[0.95]"
            >
              Your city,
              <br />
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="bg-gradient-to-r from-blue-600 via-blue-500 to-emerald-500 bg-clip-text text-transparent inline-block"
              >
                fixed faster.
              </motion.span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed"
            >
              Report potholes, garbage, leaks, and outages with one snap. Our AI classifies, prioritizes, and routes issues to the right team — so your neighborhood gets fixed in days, not months.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-8 flex flex-col sm:flex-row gap-3"
            >
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button
                  size="lg" onClick={handleLogin} data-testid="report-issue-cta"
                  className="rounded-full text-base h-14 px-8 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-emerald-500 shadow-lg shadow-blue-500/40 transition-all duration-500"
                >
                  <Zap className="w-5 h-5 mr-2" /> Report an Issue
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button
                  size="lg" variant="outline"
                  onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}
                  data-testid="how-it-works-btn"
                  className="rounded-full text-base h-14 px-8"
                >
                  See how it works
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <div className="relative">
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -inset-4 bg-gradient-to-br from-blue-600/30 to-emerald-400/30 blur-3xl rounded-3xl"
              />
              <div className="relative rounded-3xl overflow-hidden glass-card p-2">
                <img src={HERO_BG} alt="city" className="w-full h-[400px] object-cover rounded-2xl" />
                <motion.div
                  animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}
                  className="absolute top-6 left-6 glass-card rounded-2xl p-3 flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-semibold">142 reports nearby</span>
                </motion.div>
                <motion.div
                  animate={{ y: [0, 10, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                  className="absolute bottom-6 right-6 glass-card rounded-2xl p-3 flex items-center gap-2"
                >
                  <Cpu className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-semibold">AI severity: high</span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Stats */}
      <Section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 -mt-10 pb-16">
        <div className="glass-card rounded-3xl p-8 md:p-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Counter value={12480} label="Total Issues Reported" testId="counter-total-issues-reported" />
          <Counter value={9234} label="Issues Resolved" testId="counter-issues-resolved" />
          <Counter value={3567} label="Active Citizens" testId="counter-active-citizens" />
        </div>
      </Section>

      {/* How it works */}
      <Section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-20">
        <div id="how" className="text-center mb-14">
          <div className="text-xs uppercase tracking-[0.2em] text-blue-600 mb-3">How it works</div>
          <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight">Three steps to a better city</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 relative">
          {/* Connecting gradient line */}
          <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-px bg-gradient-to-r from-blue-500/0 via-blue-500/40 to-emerald-500/0" />
          {[
            { icon: Upload, title: "Upload an Issue", desc: "Snap a photo of the problem or drag-drop from your gallery. One tap is all it takes.", color: "from-blue-600 to-blue-400" },
            { icon: Brain, title: "AI Analyzes the Image", desc: "Gemini AI classifies category, scores severity, and suggests the right city department in seconds.", color: "from-blue-500 to-emerald-500" },
            { icon: CheckCircle2, title: "Track Resolution", desc: "Watch real-time status updates as your community verifies, votes, and the issue gets resolved.", color: "from-emerald-600 to-emerald-400" },
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.6 }}
              whileHover={{ y: -6 }}
              className="glass-card rounded-2xl p-7 hover:shadow-xl hover:shadow-blue-500/10 transition-shadow duration-300 relative"
            >
              <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-background border-2 border-blue-500 flex items-center justify-center font-mono font-bold text-sm">
                {i + 1}
              </div>
              <motion.div
                whileHover={{ rotate: 5, scale: 1.05 }}
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-5 shadow-lg`}
              >
                <s.icon className="w-7 h-7 text-white" />
              </motion.div>
              <h3 className="font-display text-xl font-bold mb-2">{s.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* AI features */}
      <Section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-emerald-600 mb-3">AI capabilities</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight">Smart from the first snap</h2>
            <p className="mt-4 text-muted-foreground text-lg leading-relaxed max-w-lg">
              Our AI assistant doesn&apos;t just file your report — it understands context, urgency, and helps your community make better decisions.
            </p>
            <div className="mt-8 space-y-3">
              {[
                "Auto-classify 7 infrastructure categories",
                "Severity scoring with confidence levels",
                "Suggests the right government department",
                "Safety advice from city-wide patterns",
              ].map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>
                  <span className="text-sm font-medium">{f}</span>
                </motion.div>
              ))}
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="glass-card rounded-3xl p-6"
          >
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
          </motion.div>
        </div>
      </Section>

      {/* Testimonials */}
      <Section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-20">
        <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-center mb-12">Trusted by local heroes</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: "Maya R.", role: "Community Hero · 1,240 XP", quote: "I reported a streetlight that had been out for months. It was fixed in 6 days." },
            { name: "James K.", role: "Citizen · 480 XP", quote: "The AI severity rating actually got our pothole prioritized over older reports." },
            { name: "Aisha O.", role: "Block Captain · 2,100 XP", quote: "Finally a tool that makes my whole street feel safer. The map view is gold." },
          ].map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              whileHover={{ y: -4 }}
              className="glass-card rounded-2xl p-6 transition-shadow hover:shadow-xl hover:shadow-blue-500/10"
            >
              <p className="text-base leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section className="relative z-10 max-w-5xl mx-auto px-6 md:px-12 py-20">
        <div className="glass-card rounded-3xl p-12 text-center relative overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute -inset-1 bg-gradient-to-r from-blue-600/40 via-emerald-500/30 to-blue-600/40 blur-3xl"
          />
          <div className="relative">
            <Building2 className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight">Be a community hero.</h2>
            <p className="mt-3 text-muted-foreground text-lg">Sign in with Google in seconds. Start reporting in minutes.</p>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block mt-7">
              <Button
                size="lg" onClick={handleLogin} data-testid="cta-signin-btn"
                className="rounded-full text-base h-14 px-10 bg-gradient-to-r from-blue-600 to-emerald-500 hover:opacity-95 shadow-lg shadow-blue-500/40"
              >
                Get started free <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          </div>
        </div>
      </Section>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-12 border-t border-border/50">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <span className="font-display font-bold">CivicAI</span>
          </div>
          <div className="text-center md:text-right text-sm text-muted-foreground space-y-1">
            <div>© 2026 CivicAI. All rights reserved.</div>
            <div>Built by <span className="font-semibold text-foreground">Riya Singh</span></div>
            <div className="flex items-center justify-center md:justify-end gap-3 mt-2">
              <a
                href="mailto:riyasingh18297@gmail.com"
                data-testid="footer-email"
                className="flex items-center gap-1 hover:text-blue-600 transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>riyasingh18297@gmail.com</span>
              </a>
              <a
                href="https://github.com/" target="_blank" rel="noopener noreferrer"
                data-testid="footer-github"
                aria-label="GitHub"
                className="w-9 h-9 rounded-full glass-card flex items-center justify-center hover:scale-110 hover:text-blue-600 transition-all"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com/" target="_blank" rel="noopener noreferrer"
                data-testid="footer-linkedin"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full glass-card flex items-center justify-center hover:scale-110 hover:text-blue-600 transition-all"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
