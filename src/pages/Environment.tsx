import { useState } from "react";
import { Globe2, Wind, Droplets, Brain, Shield, Home, Backpack, MapPin } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import DashboardLayout from "@/components/DashboardLayout";
import { useT } from "@/i18n/LanguageProvider";
import MockAIResult from "@/components/MockAIResult";
import ChartCard from "@/components/ChartCard";
import AlertCard from "@/components/AlertCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { airQuality, floodRisk, airQualityTrend, alerts as initialAlerts } from "@/data/mockData";
import { analyzeWithAI } from "@/utils/aiClient";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { notificationsStore } from "@/utils/notificationsStore";

const safetyTips = [
  { icon: Shield, title: "N95 Mask", desc: "Wear N95 or KF94 masks outdoors when AQI exceeds 100." },
  { icon: Home, title: "Stay Indoors", desc: "Limit outdoor activities between 11am - 4pm." },
  { icon: MapPin, title: "Avoid Low Areas", desc: "Stay away from low-lying or flood-prone zones." },
  { icon: Backpack, title: "Emergency Kit", desc: "Keep water, flashlight, and medicines ready." },
];

export default function Environment() {
  const t = useT();
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ msg: string; severity: any; actions: string[] } | null>(null);

  const analyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await analyzeWithAI("environment", input);
      setResult({ msg: res.message, severity: res.severity, actions: res.actions });
      if (user) {
        notificationsStore.add(user.id, {
          type: "environment",
          title: `Environment analysis · ${String(res.severity || "info").toUpperCase()}`,
          message: res.message.length > 180 ? `${res.message.slice(0, 180)}…` : res.message,
        });
      }
    } catch (e: any) {
      toast.error(e?.message || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const aqiPct = Math.min(100, (airQuality.index / 300) * 100);
  const envAlerts = initialAlerts.filter((a) => a.type === "environment").slice(0, 3);

  return (
    <DashboardLayout title={t("nav.environment")}>
      <div className="space-y-6">
        <div className="flex items-center gap-3 animate-fade-in-up">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-success/20 to-success/5 text-success flex items-center justify-center">
            <Globe2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Environmental Monitor</h1>
            <p className="text-sm text-muted-foreground">Real-time conditions for Dhaka, Bangladesh</p>
          </div>
        </div>

        {/* Status banner */}
        <div className="glass-card p-4 border-warning/30 bg-warning/5 flex items-center gap-3 animate-fade-in-up animation-delay-100">
          <span className="h-3 w-3 rounded-full bg-warning animate-pulse" />
          <p className="text-sm">
            <span className="font-semibold text-warning">Caution:</span>{" "}
            Air quality is currently unhealthy. Sensitive groups should limit outdoor exposure.
          </p>
        </div>

        {/* Air + Flood */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Air Quality */}
          <div className="glass-card p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center">
                  <Wind className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">Air Quality Index</h3>
              </div>
              <Badge className="bg-warning/15 text-warning border-0">{airQuality.status}</Badge>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative h-32 w-32 shrink-0">
                <svg className="h-32 w-32 -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="44" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                  <circle
                    cx="50" cy="50" r="44"
                    fill="none"
                    stroke="hsl(var(--warning))"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(aqiPct * 276) / 100} 276`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-3xl font-bold">{airQuality.index}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">AQI</p>
                </div>
              </div>

              <div className="flex-1 space-y-3">
                <Metric label="PM2.5" value={`${airQuality.pm25}`} unit="μg/m³" />
                <Metric label="PM10" value={`${airQuality.pm10}`} unit="μg/m³" />
                <Metric label="CO₂" value={`${airQuality.co2}`} unit="ppm" />
              </div>
            </div>
          </div>

          {/* Flood Risk */}
          <div className="glass-card p-6 animate-fade-in-up animation-delay-100">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center">
                  <Droplets className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">Flood Risk</h3>
              </div>
              <Badge className="bg-secondary/15 text-secondary border-0">{floodRisk.level}</Badge>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <p className="text-4xl font-bold">{floodRisk.percentage}<span className="text-xl text-muted-foreground">%</span></p>
                  <p className="text-xs text-muted-foreground">Risk level</p>
                </div>
                <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-secondary to-primary transition-all duration-1000"
                    style={{ width: `${floodRisk.percentage}%` }}
                  />
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Affected Areas</p>
                <div className="flex flex-wrap gap-1.5">
                  {floodRisk.affectedAreas.map((a) => (
                    <Badge key={a} variant="outline" className="border-secondary/30 bg-secondary/10 text-secondary">
                      {a}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI box */}
        <div className="glass-card p-6 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Brain className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-semibold">AI Environmental Analysis</h3>
              <p className="text-xs text-muted-foreground">Ask about air quality, floods, heat, etc.</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Is the air pollution high today?"
              className="bg-background/40 border-white/10"
            />
            <Button
              onClick={analyze}
              disabled={loading || !input.trim()}
              className="bg-gradient-to-r from-indigo-500 to-violet-600 !text-white font-semibold"
            >
              Analyze
            </Button>
          </div>
        </div>

        {(loading || result) && (
          <MockAIResult loading={loading} result={result?.msg} severity={result?.severity} actions={result?.actions} domain="environment" sourceLabel="Environmental analysis" />
        )}

        {/* Tips */}
        <div>
          <h3 className="font-semibold mb-3">Safety Recommendations</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {safetyTips.map((t, i) => (
              <div key={t.title} className="glass-card glass-card-hover p-4 animate-fade-in-up" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="h-9 w-9 rounded-lg bg-gradient-primary flex items-center justify-center mb-3">
                  <t.icon className="h-4 w-4 text-primary-foreground" />
                </div>
                <p className="font-semibold text-sm">{t.title}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Chart */}
        <ChartCard title="7-Day Air Quality Trend" subtitle="Threshold for healthy air: 100">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={airQualityTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
              />
              <ReferenceLine y={100} stroke="hsl(var(--success))" strokeDasharray="4 4" label={{ value: "Safe", fill: "hsl(var(--success))", fontSize: 11 }} />
              <Line type="monotone" dataKey="aqi" stroke="hsl(var(--warning))" strokeWidth={3} dot={{ fill: "hsl(var(--warning))", r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Alerts */}
        <div>
          <h3 className="font-semibold mb-3">Active Pollution Alerts</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {envAlerts.map((a) => (
              <AlertCard key={a.id} {...a} />
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function Metric({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold">
        {value} <span className="text-xs text-muted-foreground">{unit}</span>
      </span>
    </div>
  );
}
