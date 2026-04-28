import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Heart,
  Globe,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  Check,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type NotifType = "alert" | "health" | "environment" | "city" | "system" | "success";

interface Notification {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const STORAGE_KEY = "smartlife_notifications_v1";

const seed: Notification[] = [
  {
    id: "n1",
    type: "alert",
    title: "Heatwave warning",
    message: "Air temp expected to exceed 41°C in your district tomorrow.",
    time: "2m ago",
    read: false,
  },
  {
    id: "n2",
    type: "health",
    title: "AI triage ready",
    message: "Your symptom analysis report is available to review.",
    time: "12m ago",
    read: false,
  },
  {
    id: "n3",
    type: "environment",
    title: "Air quality drop",
    message: "PM2.5 level rose to 168 (Unhealthy) in Sector 7.",
    time: "1h ago",
    read: false,
  },
  {
    id: "n4",
    type: "city",
    title: "Report acknowledged",
    message: "City crew dispatched for your pothole report on Main St.",
    time: "3h ago",
    read: true,
  },
  {
    id: "n5",
    type: "system",
    title: "New AI model online",
    message: "Gemini reasoning upgrade now powering your dashboard.",
    time: "Yesterday",
    read: true,
  },
];

const typeMeta: Record<
  NotifType,
  { icon: typeof Bell; color: string; ring: string; bg: string }
> = {
  alert: {
    icon: AlertTriangle,
    color: "text-rose-300",
    ring: "ring-rose-500/30",
    bg: "bg-rose-500/10",
  },
  health: {
    icon: Heart,
    color: "text-pink-300",
    ring: "ring-pink-500/30",
    bg: "bg-pink-500/10",
  },
  environment: {
    icon: Globe,
    color: "text-emerald-300",
    ring: "ring-emerald-500/30",
    bg: "bg-emerald-500/10",
  },
  city: {
    icon: Building2,
    color: "text-cyan-300",
    ring: "ring-cyan-500/30",
    bg: "bg-cyan-500/10",
  },
  system: {
    icon: Sparkles,
    color: "text-violet-300",
    ring: "ring-violet-500/30",
    bg: "bg-violet-500/10",
  },
  success: {
    icon: CheckCircle2,
    color: "text-emerald-300",
    ring: "ring-emerald-500/30",
    bg: "bg-emerald-500/10",
  },
};

const FILTERS: { key: "all" | "unread" | NotifType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "alert", label: "Alerts" },
  { key: "health", label: "Health" },
  { key: "environment", label: "Env" },
  { key: "city", label: "City" },
];

export default function NotificationsPanel() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setItems(JSON.parse(raw));
      } else {
        setItems(seed);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      }
    } catch {
      setItems(seed);
    }
  }, []);

  useEffect(() => {
    if (items.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items]);

  // Close on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", onClick);
      document.addEventListener("keydown", onKey);
    }
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const unreadCount = items.filter((n) => !n.read).length;

  const filtered = items.filter((n) => {
    if (filter === "all") return true;
    if (filter === "unread") return !n.read;
    return n.type === filter;
  });

  const markAllRead = () => {
    setItems((arr) => arr.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const clearAll = () => {
    setItems([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    toast("Notifications cleared");
  };

  const toggleRead = (id: string) =>
    setItems((arr) => arr.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));

  const remove = (id: string) =>
    setItems((arr) => arr.filter((n) => n.id !== id));

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-lg hover:bg-white/[0.05] text-slate-400 hover:text-cyan-300 transition-colors"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 text-[10px] font-bold text-[#020817] flex items-center justify-center glow-cyan">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="fixed sm:absolute right-2 sm:right-0 left-2 sm:left-auto top-16 sm:top-auto sm:mt-3 sm:w-[380px] z-50 origin-top-right"
          >
            <div className="rounded-2xl border border-white/10 bg-[#0b1224]/95 backdrop-blur-2xl shadow-2xl shadow-black/50 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center ring-1 ring-cyan-500/30">
                    <Bell className="h-4 w-4 text-cyan-300" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-100">
                      Notifications
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {unreadCount > 0
                        ? `${unreadCount} unread`
                        : "You're all caught up"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="sm:hidden p-1.5 rounded-lg hover:bg-white/5 text-slate-400"
                  aria-label="Close notifications"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Filters */}
              <div className="flex gap-1.5 px-3 py-2 border-b border-white/[0.06] overflow-x-auto scrollbar-none">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors",
                      filter === f.key
                        ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30"
                        : "text-slate-400 hover:text-slate-200 hover:bg-white/5",
                    )}
                  >
                    {f.label}
                    {f.key === "unread" && unreadCount > 0 && (
                      <span className="ml-1 text-cyan-300">{unreadCount}</span>
                    )}
                  </button>
                ))}
              </div>

              {/* List */}
              <div className="max-h-[360px] overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="px-6 py-10 flex flex-col items-center text-center">
                    <div className="h-12 w-12 rounded-full bg-white/[0.04] flex items-center justify-center mb-3">
                      <Info className="h-5 w-5 text-slate-500" />
                    </div>
                    <p className="text-sm text-slate-300 font-medium">
                      Nothing here
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      You have no {filter === "all" ? "" : filter} notifications.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-white/[0.04]">
                    {filtered.map((n) => {
                      const meta = typeMeta[n.type];
                      const Icon = meta.icon;
                      return (
                        <li
                          key={n.id}
                          className={cn(
                            "group relative px-4 py-3 hover:bg-white/[0.03] transition-colors",
                            !n.read && "bg-cyan-500/[0.03]",
                          )}
                        >
                          <div className="flex gap-3">
                            <div
                              className={cn(
                                "h-9 w-9 rounded-lg flex items-center justify-center ring-1 shrink-0",
                                meta.bg,
                                meta.ring,
                              )}
                            >
                              <Icon className={cn("h-4 w-4", meta.color)} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-medium text-slate-100 truncate">
                                  {n.title}
                                </p>
                                {!n.read && (
                                  <span className="mt-1.5 h-2 w-2 rounded-full bg-cyan-400 glow-cyan shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                                {n.message}
                              </p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-[10px] uppercase tracking-wider text-slate-500">
                                  {n.time}
                                </span>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button
                                    onClick={() => toggleRead(n.id)}
                                    className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-cyan-300"
                                    aria-label={n.read ? "Mark unread" : "Mark read"}
                                    title={n.read ? "Mark unread" : "Mark read"}
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => remove(n.id)}
                                    className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-rose-300"
                                    aria-label="Delete notification"
                                    title="Delete"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Footer */}
              {items.length > 0 && (
                <div className="flex items-center justify-between px-3 py-2 border-t border-white/[0.06] bg-white/[0.02]">
                  <button
                    onClick={markAllRead}
                    disabled={unreadCount === 0}
                    className="text-[11px] font-medium text-cyan-300 hover:text-cyan-200 px-2 py-1 rounded disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Mark all read
                  </button>
                  <button
                    onClick={clearAll}
                    className="text-[11px] font-medium text-slate-400 hover:text-rose-300 px-2 py-1 rounded"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
