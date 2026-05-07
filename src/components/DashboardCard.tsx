import { ReactNode } from "react";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: string; up: boolean };
  /** Force trend color regardless of up/down (e.g. "danger" for risk metrics where rising is bad). */
  trendTone?: "auto" | "danger" | "success";
  color?: "primary" | "secondary" | "success" | "warning" | "destructive";
  badge?: ReactNode;
  onClick?: () => void;
  /** Float speed: default | slow | fast | none */
  float?: "default" | "slow" | "fast" | "none";
}

const colorMap = {
  primary: "from-primary/20 to-primary/5 text-primary",
  secondary: "from-secondary/20 to-secondary/5 text-secondary",
  success: "from-success/20 to-success/5 text-success",
  warning: "from-warning/20 to-warning/5 text-warning",
  destructive: "from-destructive/20 to-destructive/5 text-destructive",
};

const floatMap = {
  default: "animate-float",
  slow: "animate-float-slow",
  fast: "animate-float-fast",
  none: "",
};

export default function DashboardCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendTone = "auto",
  color = "primary",
  badge,
  onClick,
  float = "default",
}: DashboardCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "neon-card glass-reflect relative overflow-hidden p-5 border border-white/[0.08] rounded-2xl group animate-fade-in-up",
        floatMap[float],
        onClick && "cursor-pointer",
      )}
      style={{ willChange: "transform" }}
    >
      {/* Animated top border line */}
      <div
        className="absolute top-0 left-0 right-0 h-px pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(6,182,212,0.5), rgba(139,92,246,0.3), transparent)",
        }}
      />
      {/* Corner glow */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)",
          transform: "translate(30%,-30%)",
        }}
      />
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-30 pointer-events-none", colorMap[color])} />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className="relative">
            <div
              className="absolute inset-0 rounded-xl pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(6,182,212,0.25), transparent 70%)",
                filter: "blur(8px)",
              }}
            />
            <div className={cn("relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br border border-white/[0.08]", colorMap[color])}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
          {badge}
        </div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{title}</p>
        <div className="flex items-baseline gap-2">
          <h3 className="text-3xl font-bold animate-count-up">{value}</h3>
          {trend && (() => {
            const colorCls = trendTone === "danger"
              ? "text-destructive"
              : trendTone === "success"
                ? "text-success"
                : trend.up ? "text-success" : "text-destructive";
            return (
              <span className={cn("text-xs font-semibold flex items-center gap-0.5", colorCls)}>
                {trend.up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {trend.value}
              </span>
            );
          })()}
        </div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
