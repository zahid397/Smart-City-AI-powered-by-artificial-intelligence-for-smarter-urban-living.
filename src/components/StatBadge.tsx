import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatBadgeProps {
  icon: LucideIcon;
  value: string;
  label: string;
  className?: string;
  delay?: number;
}

export default function StatBadge({ icon: Icon, value, label, className, delay = 0 }: StatBadgeProps) {
  return (
    <div
      className={cn(
        "glass-card px-4 py-3 flex items-center gap-3 animate-float",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary">
        <Icon className="h-4 w-4 text-primary-foreground" />
      </div>
      <div>
        <p className="text-base font-bold leading-none">{value}</p>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">{label}</p>
      </div>
    </div>
  );
}
