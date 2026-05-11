import { Brain, Sparkles, ShieldCheck, CheckCircle2, Copy, Check, Bookmark, FileDown, Loader2, Share2 } from "lucide-react";
import { generateReportPdf, shareReportPdf, type ReportPdfData } from "@/utils/reportPdf";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { notificationsStore, NotifType } from "@/utils/notificationsStore";
import { AIThinkingWave, TypewriterText, EnergyPulseRing } from "@/components/effects";
import { useT } from "@/i18n/LanguageProvider";

interface MockAIResultProps {
  loading: boolean;
  result?: string;
  severity?: "low" | "medium" | "high" | "urgent";
  actions?: string[];
  /** Domain of the result, used for save/notify metadata. Defaults to "system". */
  domain?: NotifType;
  /** Optional short label, e.g. "Symptom analysis" */
  sourceLabel?: string;
}

const severityStyles: Record<string, { bg: string; text: string; ring: string; label: string }> = {
  low: { bg: "bg-emerald-500/10", text: "text-emerald-300", ring: "ring-emerald-500/30", label: "LOW RISK" },
  medium: { bg: "bg-blue-500/10", text: "text-blue-300", ring: "ring-blue-500/30", label: "MEDIUM" },
  high: { bg: "bg-amber-500/10", text: "text-amber-300", ring: "ring-amber-500/30", label: "HIGH" },
  urgent: { bg: "bg-red-500/10", text: "text-red-300", ring: "ring-red-500/40", label: "URGENT" },
};

export default function MockAIResult({ loading, result, severity, actions, domain = "system", sourceLabel }: MockAIResultProps) {
  const { user } = useAuth();
  const t = useT();
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const severityToPriority = (s?: string) =>
    s === "urgent" || s === "high" ? "High" : s === "medium" ? "Medium" : s === "low" ? "Low" : undefined;

  const buildPdfData = (): ReportPdfData => {
    const id = `${domain}-${Date.now()}`;
    return {
      title: sourceLabel ? `SmartLife AI — ${sourceLabel}` : "SmartLife AI Analysis",
      category: domain ? domain.charAt(0).toUpperCase() + domain.slice(1) : undefined,
      priority: severityToPriority(severity),
      aiResponse: result,
      actions,
      date: new Date().toLocaleString(),
      id,
      reportPath: `/reports?focus=${id}`,
    };
  };

  const handleDownloadPdf = async () => {
    if (!result || downloading) return;
    setDownloading(true);
    try {
      await generateReportPdf(buildPdfData());
      toast.success("PDF downloaded");
    } catch (e) {
      console.error(e);
      toast.error("Couldn't generate PDF");
    } finally {
      setTimeout(() => setDownloading(false), 600);
    }
  };

  const [sharing, setSharing] = useState(false);
  const handleSharePdf = async () => {
    if (!result || sharing) return;
    setSharing(true);
    try {
      const r = await shareReportPdf(buildPdfData());
      if (r === "shared" || r === "shared-link") toast.success("Shared");
      else if (r === "copied") toast.success("Link copied to clipboard");
      else toast.success("PDF downloaded");
    } catch (e) {
      console.error(e);
      toast.error("Couldn't share");
    } finally {
      setTimeout(() => setSharing(false), 600);
    }
  };

  const buildText = () => {
    const parts: string[] = [];
    if (sourceLabel) parts.push(`SmartLife AI — ${sourceLabel}`);
    else parts.push("SmartLife AI Analysis");
    if (severity) parts.push(`Severity: ${severity.toUpperCase()}`);
    parts.push("", result || "");
    if (actions && actions.length) {
      parts.push("", "Recommended Actions:");
      actions.forEach((a, i) => parts.push(`${i + 1}. ${a}`));
    }
    return parts.join("\n");
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildText());
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't access clipboard");
    }
  };

  const handleSave = () => {
    if (!result) return;
    if (!user) {
      toast.error("Sign in to save reports", {
        description: "Saved AI findings appear in your notifications drawer.",
      });
      return;
    }
    notificationsStore.add(user.id, {
      type: domain,
      title: sourceLabel ? `Saved: ${sourceLabel}` : "Saved AI report",
      message: result.length > 200 ? `${result.slice(0, 200)}…` : result,
    });
    setSaved(true);
    toast.success("Report saved", { description: "Available in your notifications drawer." });
    setTimeout(() => setSaved(false), 1800);
  };


  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="neon-card p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="relative">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center glow-cyan">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <span className="absolute -inset-1 rounded-2xl border border-cyan-400/40 animate-ping" />
          </div>
          <div>
            <p className="font-semibold gradient-heading">{t("ai.brand")}</p>
            <p className="text-xs text-slate-500">Streaming neural inference…</p>
          </div>
        </div>

        {/* Chat-style typing indicator */}
        <div className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.04] border border-cyan-500/20 px-4 py-3 mb-4">
          <span className="text-[11px] uppercase tracking-[0.2em] text-cyan-300/80 mr-1">{t("ai.typing")}</span>
          <span className="flex items-end gap-1 h-3">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-cyan-400"
                style={{
                  animation: `typing-bounce 1s ease-in-out ${i * 0.15}s infinite`,
                  boxShadow: '0 0 8px #06B6D4',
                }}
              />
            ))}
          </span>
        </div>

        <AIThinkingWave label="Streaming neural inference…" size="md" />
        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/5">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400"
            initial={{ width: "5%" }}
            animate={{ width: "92%" }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          />
        </div>
        <style>{`
          @keyframes typing-bounce {
            0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
            30% { transform: translateY(-6px); opacity: 1; }
          }
        `}</style>

      </motion.div>
    );
  }

  if (!result) return null;

  const s = severity ? severityStyles[severity] : null;

  return (
    <EnergyPulseRing trigger={!!result} color="#06B6D4">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="neon-card neon-card-hover glass-reflect p-6 relative overflow-hidden rounded-2xl border border-white/[0.08]"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5 pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
        <div className="relative">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 flex items-center justify-center glow-cyan">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-semibold gradient-heading">{t("ai.brandAnalysis")}</p>
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3" /> verified · gemini powered
                </p>
              </div>
            </div>
            {s && (
              <Badge
                className={cn(
                  "border-0 font-bold tracking-[0.2em] text-[10px] px-3 py-1 ring-1",
                  s.bg,
                  s.text,
                  s.ring,
                )}
              >
                ● {s.label}
              </Badge>
            )}
          </div>

          <div className="rounded-xl bg-black/30 border border-white/[0.06] p-4 mb-4">
            <p className="text-sm leading-relaxed text-slate-200">
              <TypewriterText text={result} speed={14} showCursor={false} />
            </p>
          </div>

        {actions && actions.length > 0 && (
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">
              Recommended Actions
            </p>
            <ul className="space-y-2">
              {actions.map((a, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.07 }}
                  className="flex items-start gap-2.5 text-sm text-slate-300"
                >
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-cyan-400 shrink-0" />
                  <span>{a}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ring-1 transition-colors",
              copied
                ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                : "bg-white/[0.04] text-slate-300 ring-white/10 hover:bg-cyan-500/10 hover:text-cyan-300 hover:ring-cyan-500/30",
            )}
            aria-label="Copy AI response"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ring-1 transition-colors",
              saved
                ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                : "bg-white/[0.04] text-slate-300 ring-white/10 hover:bg-violet-500/10 hover:text-violet-300 hover:ring-violet-500/30",
            )}
            aria-label="Save AI report"
          >
            {saved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
            {saved ? "Saved" : "Save report"}
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white ring-1 ring-cyan-400/40 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] hover:scale-[1.03] active:scale-95 transition-all disabled:opacity-60"
            aria-label="Download PDF report"
          >
            {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
            <span>📄 Download PDF</span>
          </button>
          <button
            type="button"
            onClick={handleSharePdf}
            disabled={sharing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ring-1 ring-cyan-400/30 bg-white/[0.04] text-cyan-200 hover:bg-cyan-500/15 hover:ring-cyan-400/60 hover:text-cyan-100 active:scale-95 transition-all disabled:opacity-60"
            aria-label="Share PDF report"
          >
            {sharing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Share2 className="h-3.5 w-3.5" />}
            Share
          </button>
          <span className="ml-auto text-[10px] uppercase tracking-[0.18em] text-slate-500">
            {sourceLabel || "AI finding"}
          </span>
        </div>
      </div>
    </motion.div>
    </EnergyPulseRing>
  );
}
