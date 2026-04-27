import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  desc: string;
  color?: "primary" | "secondary" | "success" | "warning" | "destructive";
  delay?: number;
}

const colorMap = {
  primary: "from-primary/30 to-primary/5 text-primary",
  secondary: "from-secondary/30 to-secondary/5 text-secondary",
  success: "from-success/30 to-success/5 text-success",
  warning: "from-warning/30 to-warning/5 text-warning",
  destructive: "from-destructive/30 to-destructive/5 text-destructive",
};

export default function FeatureCard({ icon: Icon, title, desc, color = "primary", delay = 0 }: FeatureCardProps) {
  return (
    <div
      className="glass-card glass-card-hover p-6 group animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br mb-4 group-hover:scale-110 transition-transform", colorMap[color])}>
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}
