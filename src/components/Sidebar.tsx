import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Heart,
  Globe,
  Building2,
  AlertTriangle,
  LogOut,
  Sparkles,
  X,
  Cpu,
  Mic,
  Settings as SettingsIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const links: Array<{ to: string; label: string; icon: typeof LayoutDashboard; badge?: string }> = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/health", label: "Health Assistant", icon: Heart },
  { to: "/environment", label: "Environment", icon: Globe },
  { to: "/reports", label: "City Reports", icon: Building2 },
  { to: "/placement", label: "Smart Planning", icon: Building2, badge: "New" },
  { to: "/voice-assistant", label: "Voice Assistant", icon: Mic, badge: "AI" },
  { to: "/emergency", label: "Emergency", icon: AlertTriangle },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    navigate("/");
  };

  const initials = (user?.user_metadata?.display_name || user?.email || "U")
    .toString()
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen w-60 shrink-0 transition-transform duration-300",
          "border-r border-slate-200/70 bg-white",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />

        <div className="flex h-16 items-center justify-between border-b border-slate-200/70 px-5">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-md shadow-indigo-500/25">
              <Cpu className="h-4 w-4 text-white" />
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div>
              <div className="text-sm font-bold leading-none gradient-heading">SmartLife AI</div>
              <div className="text-[9px] uppercase tracking-[0.2em] text-slate-400 mt-1">v2.4 · live</div>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded hover:bg-slate-100 text-slate-500"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          <p className="px-3 pt-2 pb-2 text-[10px] uppercase tracking-[0.2em] text-slate-400">
            Command Center
          </p>
          {links.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-indigo-50 text-indigo-700 border-l-2 border-indigo-500"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-l-2 border-transparent"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-all",
                      isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-600"
                    )}
                  />
                  <span>{label}</span>
                  {badge && (
                    <span className="ml-auto text-[9px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 rounded-full px-1.5 py-0.5">
                      {badge}
                    </span>
                  )}
                  {isActive && !badge && (
                    <span className="absolute right-3 h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-slate-200/70 space-y-2 bg-white">
          {user && (
            <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white shadow-sm shadow-indigo-500/30">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 truncate">
                  {user.user_metadata?.display_name || user.email?.split("@")[0]}
                </p>
                <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
