import { useState } from "react";
import {
  Wind, Droplets, Heart, Building2, FileWarning, HeartPulse,
  Siren, MapPin, Activity, ArrowRight, Sparkles, Zap,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, PieChart, Pie, Cell,
} from "recharts";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import DashboardCard from "@/components/DashboardCard";
import DashboardSlider from "@/components/DashboardSlider";
import AlertCard from "@/components/AlertCard";
import ChartCard from "@/components/ChartCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import HeroStatSlider from "@/components/HeroStatSlider";
import { weeklyRiskChart, reportCategories, alerts as initialAlerts } from "@/data/mockData";
import { useT } from "@/i18n/LanguageProvider";

const DISMISSED_KEY = "smartlife_dismissed_alerts";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-xs space-y-1">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground capitalize">{p.dataKey}:</span>
          <span className="font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const t = useT();
  const [dismissed, setDismissed] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(DISMISSED_KEY) || "[]"); } catch { return []; }
  });

  const dismiss = (id: string) => {
    const next = [...dismissed, id];
    setDismissed(next);
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
  };

  const visible = initialAlerts.filter((a) => !dismissed.includes(a.id));

  return (
    <DashboardLayout title={t("overview")}>
      <div className="space-y-6">
        {/* Hero with 3D animation + CTA */}
        <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50 animate-fade-in shadow-sm">
          <div
            className="absolute inset-0 opacity-40 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(rgba(99,102,241,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.10) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              maskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 80%)',
            }}
          />
          {/* Floating glow blobs */}
          <div className="absolute -top-16 -left-16 w-64 h-64 bg-indigo-300/30 rounded-full blur-3xl animate-pulse pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-violet-300/30 rounded-full blur-3xl animate-pulse pointer-events-none" style={{ animationDelay: '1s' }} />

          <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-center p-5 md:p-6">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-indigo-700 bg-indigo-100 border border-indigo-200 rounded-full px-3 py-1 mb-3">
                <Sparkles className="h-3 w-3" /> {t("liveAiEngine")}
              </div>
              <p className="text-xs uppercase tracking-[0.25em] text-indigo-600 font-semibold">{t("welcomeBack")}</p>
              <h1 className="text-2xl md:text-3xl font-bold mt-1 gradient-heading">
                {t("goodDay")}
              </h1>
              <p className="text-slate-600 text-sm mt-2 max-w-md">
                {t("dashboardSubtitle")}
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  onClick={() => navigate('/placement')}
                  className="group inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white text-sm font-semibold rounded-xl px-4 py-2.5 shadow-lg shadow-indigo-500/30 hover:scale-[1.03] transition-all"
                >
                  <Zap className="h-4 w-4" />
                  {t("launchSmartPlanning")}
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <button
                  onClick={() => navigate('/reports')}
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl px-4 py-2.5 transition-all"
                >
                  <FileWarning className="h-4 w-4" />
                  {t("reportIssue")}
                </button>
              </div>
            </div>
            <div className="flex justify-center md:justify-end">
              <HeroStatSlider />
            </div>
          </div>
        </div>

        {/* Auto image slider */}
        <DashboardSlider />

        {/* Overview cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard
            title={t("stats.airQuality")}
            value="142"
            subtitle="PM2.5: 68 μg/m³"
            icon={Wind}
            trend={{ value: "12%", up: true }}
            color="warning"
            badge={<Badge className="bg-warning/15 text-warning border-0">{t("dash.unhealthy")}</Badge>}
            float="default"
          />
          <DashboardCard
            title={t("floodRisk")}
            value="58%"
            subtitle="3 areas affected"
            icon={Droplets}
            trend={{ value: "5%", up: true }}
            trendTone="danger"
            color="secondary"
            badge={<Badge className="bg-secondary/15 text-secondary border-0">{t("dash.moderate")}</Badge>}
            float="slow"
          />
          <DashboardCard
            title={t("nav.health")}
            value="3"
            subtitle="Active in your area"
            icon={Heart}
            color="destructive"
            badge={<Badge className="bg-destructive/15 text-destructive border-0">{t("dash.activeBadge")}</Badge>}
            float="fast"
          />
          <DashboardCard
            title={t("cityReports")}
            value="12"
            subtitle="Open this week"
            icon={Building2}
            trend={{ value: "8%", up: false }}
            color="primary"
            badge={<Badge className="bg-primary/15 text-primary border-0">{t("dash.tracking")}</Badge>}
            float="slow"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <ChartCard title={t("dash.weeklyTrends")} subtitle={t("dash.last7days")} className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={weeklyRiskChart}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="airQuality" stroke="hsl(var(--primary))" fill="url(#g1)" strokeWidth={2} />
                <Area type="monotone" dataKey="floodRisk" stroke="hsl(var(--secondary))" fill="url(#g2)" strokeWidth={2} />
                <Area type="monotone" dataKey="healthAlerts" stroke="hsl(var(--destructive))" fill="url(#g3)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title={t("dash.reportCategoriesTitle")} subtitle={t("dash.distribution")}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={reportCategories} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={4}>
                  {reportCategories.map((c, i) => (
                    <Cell key={i} fill={c.color} stroke="hsl(var(--background))" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1.5 mt-2 text-xs">
              {reportCategories.map((c) => (
                <div key={c.name} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                  <span className="text-muted-foreground truncate">{c.name}</span>
                  <span className="ml-auto font-semibold">{c.value}</span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>

        {/* Alerts + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{t("dash.recentAlerts")}</h3>
              <Badge variant="outline" className="border-white/10">{visible.length} {t("dash.activeSuffix")}</Badge>
            </div>
            {visible.length === 0 ? (
              <div className="glass-card p-8 text-center text-muted-foreground text-sm">
                {t("dash.allCaughtUp")}
              </div>
            ) : (
              visible.map((a) => (
                <AlertCard key={a.id} {...a} onDismiss={() => dismiss(a.id)} />
              ))
            )}
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold">{t("dash.quickActions")}</h3>
            <div className="grid grid-cols-2 gap-3">
              <QuickAction to="/reports" icon={FileWarning} label={t("reportIssue")} color="warning" />
              <QuickAction to="/health" icon={HeartPulse} label={t("nav.health")} color="destructive" />
              <QuickAction to="/environment" icon={MapPin} label={t("nav.environment")} color="success" />
              <QuickAction to="/emergency" icon={Siren} label={t("emergency")} color="primary" />
            </div>

            <div className="rounded-2xl p-5 mt-4 border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0F172A] dark:text-[#F8FAFC]">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-9 w-9 rounded-xl bg-gradient-primary flex items-center justify-center">
                  <Activity className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{t("dash.systemStatus")}</p>
                  <p className="text-xs text-emerald-500 dark:text-emerald-400 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#22C55E] animate-pulse" />
                    {t("dash.allOperational")}
                  </p>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { key: "Health AI", label: t("dash.healthAi") },
                  { key: "Environment Feed", label: t("dash.envFeed") },
                  { key: "City Reports", label: t("dash.cityReportsCh") },
                  { key: "Emergency Hotlines", label: t("dash.emergencyHotlines") },
                ].map((s) => (
                  <div key={s.key} className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{s.label}</span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#22C55E] animate-pulse" />
                      <span className="text-emerald-500 dark:text-emerald-400">{t("dash.online")}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* Smart Hospital Placement card */}
        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(6,182,212,0.12)] transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-2.5">
              <Building2 className="h-5 w-5 text-cyan-400" />
            </div>
            <span className="bg-cyan-500/20 text-cyan-400 text-xs font-semibold rounded-full px-3 py-1">{t("new")}</span>
          </div>
          <h3 className="text-white font-bold text-lg">{t("dash.smartHospital")}</h3>
          <p className="text-white/60 text-sm mt-1">{t("dash.hospitalDesc")}</p>
          <div className="grid grid-cols-3 gap-3 my-4">
            <div>
              <p className="text-cyan-400 font-bold text-lg">6 {t("dash.areas")}</p>
              <p className="text-white/40 text-xs">{t("dash.analyzed")}</p>
            </div>
            <div>
              <p className="text-blue-400 font-bold text-lg">6 {t("dash.factors")}</p>
              <p className="text-white/40 text-xs">{t("dash.considered")}</p>
            </div>
            <div>
              <p className="text-green-400 font-bold text-lg">{t("dash.ruleBased")}</p>
              <p className="text-white/40 text-xs">{t("dash.scoring")}</p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/5">
            <span className="text-white/40 text-xs">Mock Data • 2025</span>
            <button
              onClick={() => navigate('/placement')}
              className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30 rounded-lg px-4 py-2 text-sm font-semibold transition-all"
            >
              Analyze Area →
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function QuickAction({ to, icon: Icon, label, color }: any) {
  const map: Record<string, string> = {
    primary: "from-primary/20 to-primary/5 text-primary",
    warning: "from-warning/20 to-warning/5 text-warning",
    success: "from-success/20 to-success/5 text-success",
    destructive: "from-destructive/20 to-destructive/5 text-destructive",
  };
  return (
    <Link
      to={to}
      className={`glass-card glass-card-hover p-4 flex flex-col items-start gap-3 bg-gradient-to-br ${map[color]}`}
    >
      <Icon className="h-5 w-5" />
      <div className="flex items-center justify-between w-full">
        <span className="text-sm font-semibold">{label}</span>
        <ArrowRight className="h-3.5 w-3.5 opacity-50" />
      </div>
    </Link>
  );
}
