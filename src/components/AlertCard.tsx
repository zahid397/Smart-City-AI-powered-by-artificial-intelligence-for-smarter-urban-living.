import { LucideIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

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
  low: { border: "border-l-success", bg: "bg-success/10", text: "text-success", label: "Low" },
  medium: { border: "border-l-warning", bg: "bg-warning/10", text: "text-warning", label: "Medium" },
  high: { border: "border-l-orange-500", bg: "bg-orange-500/10", text: "text-orange-400", label: "High" },
  critical: { border: "border-l-destructive", bg: "bg-destructive/10", text: "text-destructive", label: "Critical" },
};

export default function AlertCard({ severity, title, message, time, icon: Icon, onDismiss }: AlertCardProps) {
  const s = severityStyles[severity];
  return (
    <div className={cn("glass-card border-l-4 p-4 flex gap-3 animate-slide-in-right group", s.border)}>
      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", s.bg, s.text)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h4 className="font-semibold text-sm truncate">{title}</h4>
          <Badge variant="outline" className={cn("shrink-0 text-[10px] uppercase tracking-wider border-0", s.bg, s.text)}>
            {s.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{message}</p>
        <p className="text-xs text-muted-foreground/60 mt-1.5">{time}</p>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground self-start"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
