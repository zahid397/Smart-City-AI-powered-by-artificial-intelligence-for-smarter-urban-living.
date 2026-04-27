import { ReactNode } from "react";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: string; up: boolean };
  color?: "primary" | "secondary" | "success" | "warning" | "destructive";
  badge?: ReactNode;
  onClick?: () => void;
}

const colorMap = {
  primary: "from-primary/20 to-primary/5 text-primary",
  secondary: "from-secondary/20 to-secondary/5 text-secondary",
  success: "from-success/20 to-success/5 text-success",
  warning: "from-warning/20 to-warning/5 text-warning",
  destructive: "from-destructive/20 to-destructive/5 text-destructive",
};

export default function DashboardCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = "primary",
  badge,
  onClick,
}: DashboardCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "glass-card glass-card-hover p-5 cursor-pointer group relative overflow-hidden animate-fade-in-up",
        onClick && "cursor-pointer"
      )}
    >
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-30", colorMap[color])} />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br", colorMap[color])}>
            <Icon className="h-5 w-5" />
          </div>
          {badge}
        </div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{title}</p>
        <div className="flex items-baseline gap-2">
          <h3 className="text-3xl font-bold animate-count-up">{value}</h3>
          {trend && (
            <span className={cn("text-xs font-semibold flex items-center gap-0.5", trend.up ? "text-success" : "text-destructive")}>
              {trend.up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {trend.value}
            </span>
          )}
        </div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
