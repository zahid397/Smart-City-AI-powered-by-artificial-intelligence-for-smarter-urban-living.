import { useEffect, useState } from "react";
import { Wind, Car, Bell, Activity } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useT } from "@/i18n/LanguageProvider";

const SLIDES = [
  {
    Icon: Wind,
    titleKey: "stats.airQuality",
    value: "82",
    subKey: "stats.airQuality.sub",
    descKey: "stats.airQuality.desc",
    gradient: "from-teal-400 via-cyan-500 to-blue-500",
    accent: "text-amber-200",
  },
  {
    Icon: Car,
    titleKey: "stats.traffic",
    value: "stats.traffic.value",
    subKey: "stats.traffic.sub",
    descKey: "stats.traffic.desc",
    gradient: "from-emerald-400 via-green-500 to-teal-500",
    accent: "text-emerald-100",
  },
  {
    Icon: Bell,
    titleKey: "stats.alerts",
    value: "3",
    subKey: "stats.alerts.sub",
    descKey: "stats.alerts.desc",
    gradient: "from-rose-400 via-red-500 to-orange-500",
    accent: "text-rose-100",
  },
  {
    Icon: Activity,
    titleKey: "liveAiEngine",
    value: "AI",
    subKey: "allSystemsOnline",
    descKey: "dashboardSubtitle",
    gradient: "from-indigo-500 via-violet-500 to-fuchsia-500",
    accent: "text-indigo-100",
  },
];

export default function HeroStatSlider() {
  const t = useT();
  const [i, setI] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setI((p) => (p + 1) % SLIDES.length), 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative h-[220px] w-[220px] md:h-[240px] md:w-[240px]">
      <AnimatePresence mode="wait">
        {SLIDES.map((s, idx) =>
          idx === i ? (
            <motion.div
              key={s.titleKey}
              initial={{ opacity: 0, scale: 0.85, rotateY: -25 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.9, rotateY: 25 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${s.gradient} p-5 flex flex-col justify-between shadow-2xl shadow-indigo-500/30 overflow-hidden`}
            >
              <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
              <div className="absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-black/10 blur-2xl" />
              <div className="relative flex items-center justify-between">
                <div className="h-11 w-11 rounded-2xl bg-white/25 backdrop-blur-sm flex items-center justify-center">
                  <s.Icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">
                  Live
                </span>
              </div>
              <div className="relative">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/80 font-semibold">
                  {t(s.titleKey)}
                </p>
                <p className="mt-1 text-3xl font-black text-white leading-none">
                  {s.value.startsWith("stats.") ? t(s.value) : s.value}
                </p>
                <p className={`mt-2 text-[11px] font-bold uppercase tracking-wider ${s.accent}`}>
                  {t(s.subKey)}
                </p>
                <p className="mt-1 text-[11px] text-white/80 line-clamp-2">
                  {t(s.descKey)}
                </p>
              </div>
            </motion.div>
          ) : null
        )}
      </AnimatePresence>
      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              idx === i ? "w-6 bg-indigo-500" : "w-1.5 bg-slate-300 dark:bg-slate-600"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
