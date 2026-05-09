import { ReactNode, useEffect, useState } from "react";
import { Menu, Activity } from "lucide-react";
import Sidebar from "./Sidebar";
import AmbientBackground from "./AmbientBackground";
import NotificationsPanel from "./NotificationsPanel";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { useSettings } from "@/hooks/useSettings";

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [time, setTime] = useState(new Date());
  const { user } = useAuth();
  const { timezone } = useSettings();

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const tzTime = time.toLocaleTimeString([], { hour12: false, timeZone: timezone });
  const tzDate = time.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", timeZone: timezone });
  const tzShort = timezone.split("/")[1];

  const initials = (user?.user_metadata?.display_name || user?.email || "SL")
    .toString()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex w-full bg-background relative">
      <AmbientBackground />

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200/70 bg-white/80 backdrop-blur-2xl">
          <div className="h-full flex items-center justify-between px-4 lg:px-8 gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              {title && (
                <div className="min-w-0 flex-1">
                  <h1 className="text-base sm:text-lg font-semibold gradient-heading whitespace-nowrap">
                    {title}
                  </h1>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 truncate">
                    {tzTime} · {tzDate} · {tzShort}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
                  <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <Activity className="h-3 w-3" />
                System Online
              </div>
              <ThemeToggle />
              <NotificationsPanel />
              <div className="ml-1 h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white shadow-md shadow-indigo-500/30">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
