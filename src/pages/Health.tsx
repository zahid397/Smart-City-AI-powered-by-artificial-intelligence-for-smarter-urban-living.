import { useState } from "react";
import { Heart, Brain, Send, AlertTriangle, Lightbulb, MapPin, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { useT } from "@/i18n/LanguageProvider";
import MockAIResult from "@/components/MockAIResult";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { analyzeWithAI } from "@/utils/aiClient";
import { toast } from "sonner";
import { healthTips } from "@/data/mockData";
import { useAuth } from "@/hooks/useAuth";
import { notificationsStore } from "@/utils/notificationsStore";

const symptoms = ["Fever", "Cough", "Headache", "Chest Pain", "Fatigue", "Dizziness"];

export default function Health() {
  const t = useT();
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ msg: string; severity: any; actions: string[] } | null>(null);

  const addChip = (s: string) => {
    setInput((prev) => (prev ? `${prev} ${s.toLowerCase()}` : `I have ${s.toLowerCase()}`));
  };

  const analyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await analyzeWithAI("health", input);
      setResult({ msg: res.message, severity: res.severity, actions: res.actions });
      if (user) {
        notificationsStore.add(user.id, {
          type: "health",
          title: `Health analysis · ${String(res.severity || "info").toUpperCase()}`,
          message: res.message.length > 180 ? `${res.message.slice(0, 180)}…` : res.message,
        });
      }
    } catch (e: any) {
      toast.error(e?.message || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title={t("nav.health")}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-destructive/20 to-destructive/5 text-destructive flex items-center justify-center">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">AI Health Assistant</h1>
                <p className="text-sm text-muted-foreground">Describe your symptoms for instant AI analysis</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 animate-fade-in-up animation-delay-100">
            <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
              Describe your symptoms
            </label>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. I have fever and headache for two days..."
              rows={4}
              className="bg-background/40 border-white/10 resize-none mb-3"
            />

            <div className="flex flex-wrap gap-2 mb-4">
              {symptoms.map((s) => (
                <button
                  key={s}
                  onClick={() => addChip(s)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border border-white/10 hover:border-primary/40 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  {s}
                </button>
              ))}
            </div>

            <Button
              onClick={analyze}
              disabled={loading || !input.trim()}
              className="w-full bg-gradient-to-r from-indigo-500 to-violet-600 !text-white gap-2 h-11 font-semibold"
            >
              <Brain className="h-4 w-4" />
              {loading ? "Analyzing..." : "Analyze Symptoms"}
            </Button>
          </div>

          {(loading || result) && (
            <MockAIResult
              loading={loading}
              result={result?.msg}
              severity={result?.severity}
              actions={result?.actions}
              domain="health"
              sourceLabel="Symptom analysis"
            />
          )}

          {result && (
            <Link to="/emergency">
              <Button variant="outline" className="w-full gap-2 border-white/10">
                <MapPin className="h-4 w-4" /> Find Nearby Hospital
              </Button>
            </Link>
          )}

          {/* Disclaimer */}
          <div className="glass-card p-4 border-warning/30 bg-warning/5 flex items-start gap-3 animate-fade-in-up">
            <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground">
              <span className="font-semibold text-warning">Disclaimer:</span> This is AI-assisted guidance only.
              Always consult a qualified medical professional for accurate diagnosis and treatment.
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Lightbulb className="h-4 w-4 text-primary" />
            <h3 className="font-semibold">Daily Health Tips</h3>
          </div>
          {healthTips.map((tip, i) => (
            <div
              key={tip.title}
              className="glass-card glass-card-hover p-4 animate-fade-in-up"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 shrink-0 rounded-lg bg-gradient-primary flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{tip.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{tip.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
