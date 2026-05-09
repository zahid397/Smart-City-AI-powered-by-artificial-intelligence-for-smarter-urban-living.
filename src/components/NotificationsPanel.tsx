import { useEffect, useRef, useState, useCallback } from "react";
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
  LogIn,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/i18n/LanguageProvider";
import {
  notificationsStore,
  Notification,
  NotifType,
  formatRelativeTime,
} from "@/utils/notificationsStore";

const typeMeta: Record<
  NotifType,
  { icon: typeof Bell; color: string; ring: string; bg: string }
> = {
  alert: {
    icon: AlertTriangle,
    color: "text-rose-500 dark:text-rose-300",
    ring: "ring-rose-200 dark:ring-rose-500/30",
    bg: "bg-rose-50 dark:bg-rose-500/10",
  },
  health: {
    icon: Heart,
    color: "text-pink-500 dark:text-pink-300",
    ring: "ring-pink-200 dark:ring-pink-500/30",
    bg: "bg-pink-50 dark:bg-pink-500/10",
  },
  environment: {
    icon: Globe,
    color: "text-emerald-500 dark:text-emerald-300",
    ring: "ring-emerald-200 dark:ring-emerald-500/30",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
  },
  city: {
    icon: Building2,
    color: "text-cyan-500 dark:text-cyan-300",
    ring: "ring-cyan-200 dark:ring-cyan-500/30",
    bg: "bg-cyan-50 dark:bg-cyan-500/10",
  },
  system: {
    icon: Sparkles,
    color: "text-violet-500 dark:text-violet-300",
    ring: "ring-violet-200 dark:ring-violet-500/30",
    bg: "bg-violet-50 dark:bg-violet-500/10",
  },
  success: {
    icon: CheckCircle2,
    color: "text-emerald-500 dark:text-emerald-300",
    ring: "ring-emerald-200 dark:ring-emerald-500/30",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
  },
};

export default function NotificationsPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<"all" | "unread" | NotifType>("all");
  const ref = useRef<HTMLDivElement>(null);

  const FILTERS: { key: "all" | "unread" | NotifType; label: string }[] = [
    { key: "all", label: t("all") },
    { key: "unread", label: t("unread") },
    { key: "alert", label: t("alerts") },
    { key: "health", label: t("health") },
    { key: "environment", label: t("env") },
    { key: "city", label: t("city") },
  ];

  const refresh = useCallback(() => {
    setItems(notificationsStore.list(user?.id));
  }, [user?.id]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    const seenKey = `smartlife_notif_seeded:${user.id}`;
    if (!localStorage.getItem(seenKey)) {
      notificationsStore.add(user.id, {
        type: "system",
        title: "Welcome to SmartLife AI",
        message: "Your AI findings and city report updates will appear here.",
      });
      localStorage.setItem(seenKey, "1");
    }
    refresh();
  }, [user, refresh]);

  useEffect(() => {
    const onChange = () => refresh();
    window.addEventListener(notificationsStore.EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(notificationsStore.EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [refresh]);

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
    if (!user) return;
    notificationsStore.markAllRead(user.id);
    refresh();
    toast.success(t("markAllRead"));
  };
  const clearAll = () => {
    if (!user) return;
    notificationsStore.clear(user.id);
    refresh();
    toast(t("clearAll"));
  };
  const toggleRead = (id: string) => {
    if (!user) return;
    notificationsStore.toggleRead(user.id, id);
    refresh();
  };
  const remove = (id: string) => {
    if (!user) return;
    notificationsStore.remove(user.id, id);
    refresh();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-300 transition-colors"
        aria-label={`${t("notifications")}${unreadCount ? `, ${unreadCount} ${t("unread")}` : ""}`}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-500 dark:bg-gradient-to-br dark:from-cyan-400 dark:to-blue-500 text-[10px] font-bold text-white flex items-center justify-center shadow">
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
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-[#E2E8F0] bg-white text-[#0F172A] dark:border-white/10 dark:bg-[#0F172A] dark:text-[#F8FAFC]">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-cyan-500/10 flex items-center justify-center ring-1 ring-indigo-100 dark:ring-cyan-500/30">
                    <Bell className="h-4 w-4 text-indigo-600 dark:text-cyan-300" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t("notifications")}</p>
                    <p className="text-[11px] text-[#94A3B8] dark:text-slate-500">
                      {!user
                        ? t("signedOut")
                        : unreadCount > 0
                        ? `${unreadCount} ${t("unread")}`
                        : t("youreCaughtUp")}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="sm:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-[#2563EB] dark:text-slate-400"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!user ? (
                <div className="px-6 py-10 flex flex-col items-center text-center">
                  <div className="h-12 w-12 rounded-full bg-indigo-50 dark:bg-cyan-500/10 ring-1 ring-indigo-100 dark:ring-cyan-500/30 flex items-center justify-center mb-3">
                    <LogIn className="h-5 w-5 text-indigo-600 dark:text-cyan-300" />
                  </div>
                  <p className="text-sm font-medium">{t("signedOut")}</p>
                  <button
                    onClick={() => {
                      setOpen(false);
                      navigate("/auth");
                    }}
                    className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-600 text-white hover:opacity-90"
                  >
                    {t("signIn")}
                  </button>
                </div>
              ) : (
                <>
                  {/* Filters */}
                  <div className="flex gap-1.5 px-3 py-2 border-b border-[#E2E8F0] dark:border-white/[0.08] overflow-x-auto scrollbar-none">
                    {FILTERS.map((f) => (
                      <button
                        key={f.key}
                        onClick={() => setFilter(f.key)}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors",
                          filter === f.key
                            ? "bg-[#EEF2FF] text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-1 dark:ring-cyan-500/30"
                            : "bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0] dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10",
                        )}
                      >
                        {f.label}
                        {f.key === "unread" && unreadCount > 0 && (
                          <span className="ml-1 text-[#2563EB] dark:text-cyan-300">{unreadCount}</span>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* List */}
                  <div className="max-h-[360px] overflow-y-auto">
                    {filtered.length === 0 ? (
                      <div className="px-6 py-10 flex flex-col items-center text-center">
                        <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-white/[0.04] flex items-center justify-center mb-3">
                          <Info className="h-5 w-5 text-[#94A3B8] dark:text-slate-500" />
                        </div>
                        <p className="text-sm font-medium">{t("nothingHere")}</p>
                      </div>
                    ) : (
                      <ul className="divide-y divide-[#E2E8F0] dark:divide-white/[0.06]">
                        {filtered.map((n) => {
                          const meta = typeMeta[n.type];
                          const Icon = meta.icon;
                          return (
                            <li
                              key={n.id}
                              className={cn(
                                "group relative px-4 py-3 hover:bg-[#F8FAFF] dark:hover:bg-indigo-500/[0.06] transition-colors",
                                !n.read && "bg-indigo-50/40 dark:bg-cyan-500/[0.04]",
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
                                    <p className="text-sm font-medium truncate">
                                      {n.title}
                                    </p>
                                    {!n.read && (
                                      <span className="mt-1.5 h-2 w-2 rounded-full bg-[#6366F1] shrink-0" />
                                    )}
                                  </div>
                                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 line-clamp-3">
                                    {n.message}
                                  </p>
                                  <div className="flex items-center justify-between mt-2">
                                    <span className="text-[10px] uppercase tracking-wider text-[#94A3B8] dark:text-slate-500">
                                      {formatRelativeTime(n.createdAt)}
                                    </span>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                                      <button
                                        onClick={() => toggleRead(n.id)}
                                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/10 text-[#64748B] hover:text-[#2563EB] dark:text-slate-400 dark:hover:text-cyan-300"
                                        aria-label="Mark"
                                      >
                                        <Check className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        onClick={() => remove(n.id)}
                                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/10 text-[#64748B] hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-300"
                                        aria-label={t("delete")}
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

                  {items.length > 0 && (
                    <div className="flex items-center justify-between px-3 py-2 border-t border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFF] dark:bg-white/[0.02]">
                      <button
                        onClick={markAllRead}
                        disabled={unreadCount === 0}
                        className="text-[11px] font-medium text-[#2563EB] dark:text-cyan-300 hover:opacity-80 px-2 py-1 rounded disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {t("markAllRead")}
                      </button>
                      <button
                        onClick={clearAll}
                        className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-300 px-2 py-1 rounded"
                      >
                        {t("clearAll")}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
