import { Brain, Sparkles, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface MockAIResultProps {
  loading: boolean;
  result?: string;
  severity?: "low" | "medium" | "high" | "urgent";
  actions?: string[];
}

const severityStyles: Record<string, { bg: string; text: string; label: string }> = {
  low: { bg: "bg-success/10", text: "text-success", label: "LOW RISK" },
  medium: { bg: "bg-warning/10", text: "text-warning", label: "MEDIUM" },
  high: { bg: "bg-orange-500/10", text: "text-orange-400", label: "HIGH" },
  urgent: { bg: "bg-destructive/10", text: "text-destructive", label: "URGENT" },
};

export default function MockAIResult({ loading, result, severity, actions }: MockAIResultProps) {
  if (loading) {
    return (
      <div className="glass-card p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative">
            <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center animate-pulse-glow">
              <Brain className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
          <div>
            <p className="font-semibold">SmartLife AI</p>
            <p className="text-xs text-muted-foreground">Analyzing your input...</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">AI is processing...</span>
          <span className="flex gap-1 ml-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse animation-delay-200" />
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse animation-delay-400" />
          </span>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const s = severity ? severityStyles[severity] : null;

  return (
    <div className="glass-card p-6 animate-fade-in-up border-primary/20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="font-semibold">SmartLife AI Analysis</p>
              <p className="text-xs text-muted-foreground">Powered by mock-AI engine</p>
            </div>
          </div>
          {s && (
            <Badge className={cn("border-0 font-bold tracking-wider", s.bg, s.text)}>
              {s.label}
            </Badge>
          )}
        </div>

        <div className="rounded-xl bg-background/40 border border-white/5 p-4 mb-4">
          <p className="text-sm leading-relaxed">{result}</p>
        </div>

        {actions && actions.length > 0 && (
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Recommended Actions</p>
            <ul className="space-y-2">
              {actions.map((a, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
