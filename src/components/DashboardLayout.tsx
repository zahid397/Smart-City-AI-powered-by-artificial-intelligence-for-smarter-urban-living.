import { ReactNode, useEffect, useState } from "react";
import { Menu, Bell, Activity } from "lucide-react";
import Sidebar from "./Sidebar";
import AmbientBackground from "./AmbientBackground";
import { useAuth } from "@/hooks/useAuth";

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [time, setTime] = useState(new Date());
  const { user } = useAuth();

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const initials = (user?.user_metadata?.display_name || user?.email || "SL")
    .toString()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex w-full bg-background relative">
      <AmbientBackground />

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="sticky top-0 z-30 h-16 border-b border-white/[0.06] bg-[#020817]/70 backdrop-blur-2xl">
          <div className="h-full flex items-center justify-between px-4 lg:px-8 gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-white/5"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              {title && (
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-semibold gradient-heading truncate">
                    {title}
                  </h1>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                    {time.toLocaleTimeString([], { hour12: false })} · {time.toDateString()}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-[11px] font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
                  <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <Activity className="h-3 w-3" />
                System Online
              </div>
              <button
                className="relative p-2 rounded-lg hover:bg-white/[0.05] text-slate-400 hover:text-cyan-300 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-400 glow-cyan" />
              </button>
              <div className="ml-1 h-9 w-9 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white glow-cyan">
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
