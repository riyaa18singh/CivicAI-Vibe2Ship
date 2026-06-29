import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, FileText, Map, LayoutDashboard, Trophy, Bot, User, Settings, LogOut, Shield, Sun, Moon, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import AIAssistantFloating from "@/components/AIAssistantFloating";

const NAV = [
  { to: "/app", label: "Home", icon: Home, end: true },
  { to: "/app/report", label: "Report Issue", icon: FileText },
  { to: "/app/map", label: "Community Map", icon: Map },
  { to: "/app/issues", label: "Issues", icon: LayoutDashboard },
  { to: "/app/leaderboard", label: "Leaderboard", icon: Trophy },
  { to: "/app/analytics", label: "Analytics", icon: LayoutDashboard },
  { to: "/app/assistant", label: "AI Assistant", icon: Bot },
  { to: "/app/profile", label: "Profile", icon: User },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <div className="blob w-[400px] h-[400px] bg-blue-400/20 -top-20 -left-20 fixed" />
      <div className="blob w-[500px] h-[500px] bg-emerald-400/15 bottom-0 right-0 fixed" />

      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between p-4 glass-light">
        <button onClick={() => setOpen(true)} data-testid="open-sidebar-btn" className="p-2 rounded-lg">
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold">CivicAI</span>
        </div>
        <button onClick={toggle} data-testid="theme-toggle-mobile" className="p-2 rounded-lg">
          {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-4 bottom-4 left-4 z-40 w-64 glass-light rounded-2xl flex flex-col transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-[110%]"} lg:translate-x-0`}
      >
        <div className="flex items-center justify-between p-5">
          <button onClick={() => navigate("/")} className="flex items-center gap-2" data-testid="sidebar-logo">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg">CivicAI</span>
          </button>
          <button onClick={() => setOpen(false)} className="lg:hidden p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, '-')}`}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                ${isActive
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                  : "hover:bg-muted text-foreground/80"
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 space-y-2">
          <button onClick={toggle} data-testid="theme-toggle-sidebar"
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm hover:bg-muted">
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
          <div className="glass-card rounded-xl p-3 flex items-center gap-3">
            <Avatar className="w-9 h-9">
              <AvatarImage src={user?.picture} />
              <AvatarFallback>{user?.name?.charAt(0) || "U"}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate" data-testid="user-name">{user?.name}</div>
              <div className="text-xs text-muted-foreground font-mono">{user?.xp ?? 0} XP</div>
            </div>
            <button onClick={logout} data-testid="logout-btn" className="p-2 rounded-lg hover:bg-muted" title="Sign out">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* Main content */}
      <main className="lg:pl-72 relative z-10 min-h-screen">
        <motion.div
          key={window.location.pathname}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
          className="p-6 md:p-10 max-w-7xl mx-auto"
        >
          <Outlet />
        </motion.div>
      </main>

      <AIAssistantFloating />
    </div>
  );
}
