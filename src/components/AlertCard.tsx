import { LucideIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

interface AlertCardProps {
  type: "health" | "environment" | "city";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  message: string;
  time: string;
  icon: LucideIcon;
  onDismiss?: () => void;
}

const severityStyles = {
  low: {
    border: "border-l-emerald-400",
    bg: "bg-emerald-500/10",
    text: "text-emerald-300",
    glow: "shadow-[0_0_20px_rgba(16,185,129,0.15)]",
    label: "LOW",
  },
  medium: {
    border: "border-l-blue-400",
    bg: "bg-blue-500/10",
    text: "text-blue-300",
    glow: "shadow-[0_0_20px_rgba(59,130,246,0.18)]",
    label: "MEDIUM",
  },
  high: {
    border: "border-l-amber-400",
    bg: "bg-amber-500/10",
    text: "text-amber-300",
    glow: "shadow-[0_0_20px_rgba(245,158,11,0.2)]",
    label: "HIGH",
  },
  critical: {
    border: "border-l-red-500",
    bg: "bg-red-500/10",
    text: "text-red-300",
    glow: "shadow-[0_0_24px_rgba(239,68,68,0.28)]",
    label: "CRITICAL",
  },
};

export default function AlertCard({ severity, title, message, time, icon: Icon, onDismiss }: AlertCardProps) {
  const s = severityStyles[severity];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 80 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -80 }}
      transition={{ type: "spring", stiffness: 240, damping: 28 }}
      className={cn(
        "neon-card border-l-[3px] p-4 flex gap-3 group relative overflow-hidden",
        s.border,
        s.glow
      )}
    >
      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", s.bg, s.text)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h4 className="font-semibold text-sm text-slate-100 truncate">{title}</h4>
          <Badge
            variant="outline"
            className={cn(
              "shrink-0 text-[9px] uppercase tracking-[0.2em] border-0 font-bold",
              s.bg,
              s.text
            )}
          >
            {s.label}
          </Badge>
        </div>
        <p className="text-sm text-slate-400 line-clamp-2">{message}</p>
        <p className="text-[10px] uppercase tracking-wider text-slate-600 mt-1.5">{time}</p>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-red-400 self-start"
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </motion.div>
  );
}
