import React from "react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Sun, Moon, LogOut, Bell, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
  const { theme, toggle } = useTheme();
  const { logout } = useAuth();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Preferences</div>
        <h1 className="font-display text-4xl font-black tracking-tighter" data-testid="settings-title">Settings</h1>
      </div>

      <div className="glass-card rounded-2xl divide-y divide-border/40">
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {theme === "dark" ? <Moon className="w-5 h-5 text-blue-500" /> : <Sun className="w-5 h-5 text-amber-500" />}
            <div>
              <div className="font-semibold text-sm">Appearance</div>
              <div className="text-xs text-muted-foreground">{theme === "dark" ? "Dark" : "Light"} mode</div>
            </div>
          </div>
          <Switch checked={theme === "dark"} onCheckedChange={toggle} data-testid="settings-theme-switch" />
        </div>

        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-fuchsia-500" />
            <div>
              <div className="font-semibold text-sm">Notifications</div>
              <div className="text-xs text-muted-foreground">Receive updates on your reports</div>
            </div>
          </div>
          <Switch defaultChecked data-testid="settings-notifications-switch" />
        </div>

        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-emerald-500" />
            <div>
              <div className="font-semibold text-sm">Privacy</div>
              <div className="text-xs text-muted-foreground">Hide my profile from public</div>
            </div>
          </div>
          <Switch data-testid="settings-privacy-switch" />
        </div>
      </div>

      <Button variant="destructive" onClick={logout} className="rounded-full" data-testid="settings-logout-btn">
        <LogOut className="w-4 h-4 mr-2" /> Sign out
      </Button>
    </div>
  );
}
