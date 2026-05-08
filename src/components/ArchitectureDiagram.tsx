import { Fragment } from "react";
import { motion } from "framer-motion";
import { Globe, Lock, Cpu, Brain, Database, Shield, ArrowRight } from "lucide-react";

const nodes = [
  { icon: Globe, title: "Frontend", sub: "React + Vite", color: "from-indigo-500 to-violet-500" },
  { icon: Shield, title: "AI Gateway", sub: "HTTPS / TLS 1.3", color: "from-emerald-500 to-cyan-500" },
  { icon: Brain, title: "AI Models", sub: "Gemini · GPT", color: "from-fuchsia-500 to-pink-500" },
  { icon: Database, title: "Database", sub: "Postgres · RLS", color: "from-amber-500 to-orange-500" },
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
        <p className="mt-4 text-slate-600 max-w-2xl mx-auto">
          Every request flows through a TLS-secured AI gateway. JWT-verified, rate-limited, and signed end-to-end.
        </p>
      </div>

      <div className="neon-card p-6 md:p-10 relative overflow-hidden">
        {/* SSL banner */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
            <Lock className="h-3 w-3" /> SSL Secured · TLS 1.3
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-600 border border-indigo-500/20">
            <Cpu className="h-3 w-3" /> Gateway Online
          </span>
        </div>

        {/* Flow */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-center">
          {nodes.map((n, i) => (
            <Fragment key={n.title}>
              <motion.div
                key={n.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="md:col-span-1 relative flex flex-col items-center text-center p-5 rounded-2xl bg-white/60 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/10 backdrop-blur"
              >
                <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${n.color} flex items-center justify-center shadow-lg mb-3`}>
                  <n.icon className="h-7 w-7 text-white" />
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{n.title}</p>
                <p className="text-[11px] text-slate-500 mt-1">{n.sub}</p>
                <span className="absolute -top-2 -right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-white">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </motion.div>
              {i < nodes.length - 1 && (
                <motion.div
                  key={`arr-${i}`}
                  initial={{ opacity: 0, scaleX: 0 }}
                  whileInView={{ opacity: 1, scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 + 0.1 }}
                  className="hidden md:flex md:col-span-1 items-center justify-center origin-left"
                >
                  <div className="relative w-full h-px bg-gradient-to-r from-indigo-400/40 via-emerald-400/60 to-fuchsia-400/40">
                    <ArrowRight className="absolute -right-2 -top-[9px] h-4 w-4 text-emerald-500" />
                  </div>
                </motion.div>
              )}
            </Fragment>
          ))}
        </div>

        {/* Footer status */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          {[
            { l: "Uptime", v: "99.9%" },
            { l: "Latency", v: "<200ms" },
            { l: "Encryption", v: "AES-256" },
            { l: "Compliance", v: "GDPR" },
          ].map((s) => (
            <div key={s.l} className="rounded-xl py-3 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/10">
              <p className="text-lg font-bold gradient-heading">{s.v}</p>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">{s.l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
