import { Fragment } from "react";
import { Globe, Lock, Cpu, Brain, Database, Shield, ArrowRight } from "lucide-react";

const nodes = [
  { icon: Globe, title: "Frontend", sub: "React + Vite", color: "from-indigo-500 to-violet-500" },
  { icon: Shield, title: "AI Gateway", sub: "HTTPS / TLS 1.3", color: "from-emerald-500 to-cyan-500" },
  { icon: Brain, title: "AI Models", sub: "Gemini · GPT", color: "from-fuchsia-500 to-pink-500" },
  { icon: Database, title: "Database", sub: "Postgres · RLS", color: "from-amber-500 to-orange-500" },
];

const metrics = [
  { v: "99.9%", l: "Uptime" },
  { v: "<200ms", l: "Latency" },
  { v: "AES-256", l: "Encryption" },
  { v: "GDPR", l: "Compliance" },
];

export default function ArchitectureDiagram() {
  return (
    <section className="reveal-up relative z-10 mx-auto max-w-7xl px-4 lg:px-8 py-24">
      <div className="text-center mb-12">
        <p className="text-xs uppercase tracking-[0.3em] text-emerald-500 font-semibold mb-3 inline-flex items-center gap-2 justify-center">
          <Lock className="h-3.5 w-3.5" /> Secure Architecture
        </p>
        <h2 className="text-4xl md:text-5xl font-bold gradient-heading">
          End-to-end encrypted gateway
        </h2>
        <p className="mt-4 text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          Every request flows through a TLS-secured AI gateway. JWT-verified, rate-limited, and signed end-to-end.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/40 p-6 md:p-10">
        {/* Status pills */}
        <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30">
            <Lock className="h-3 w-3" /> SSL Secured · TLS 1.3
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/30">
            <Cpu className="h-3 w-3" /> Gateway Online
          </span>
        </div>

        {/* Horizontal flow — scrolls on mobile */}
        <div className="overflow-x-auto pb-2">
          <div className="flex items-center justify-center gap-2 md:gap-4 min-w-max mx-auto">
            {nodes.map((n, i) => (
              <Fragment key={n.title}>
                <div className="flex flex-col items-center text-center p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-white/10 shrink-0" style={{ width: 130 }}>
                  <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${n.color} flex items-center justify-center shadow-md mb-2`}>
                    <n.icon className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{n.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{n.sub}</p>
                </div>
                {i < nodes.length - 1 && (
                  <div className="flex items-center shrink-0" style={{ width: 36 }}>
                    <div className="relative w-full h-px" style={{ background: "#C7D2FE" }}>
                      <ArrowRight className="absolute -right-1 -top-[8px] h-4 w-4" style={{ color: "#C7D2FE" }} />
                    </div>
                  </div>
                )}
              </Fragment>
            ))}
          </div>
        </div>

        {/* Metric cards 2x2 mobile, 4-col desktop */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3">
          {metrics.map((s) => (
            <div key={s.l} className="rounded-xl py-4 text-center bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-white/10">
              <p className="font-bold" style={{ color: "#2563EB", fontSize: 24 }}>{s.v}</p>
              <p className="mt-1 uppercase tracking-widest" style={{ color: "#94A3B8", fontSize: 10 }}>{s.l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
