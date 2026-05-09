import { Wind, Car, Bell } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";

interface StatCard {
  key: string;
  Icon: typeof Wind;
  iconBg: string;
  iconFg: string;
  titleKey: string;
  value: string;
  valueClass: string;
  subKey: string;
  subClass: string;
  descKey: string;
}

const CARDS: StatCard[] = [
  {
    key: "aq",
    Icon: Wind,
    iconBg: "bg-teal-100 dark:bg-teal-500/15",
    iconFg: "text-teal-600 dark:text-teal-300",
    titleKey: "stats.airQuality",
    value: "82",
    valueClass: "text-[32px] leading-none font-bold text-[#0F172A] dark:text-[#F8FAFC]",
    subKey: "stats.airQuality.sub",
    subClass: "text-amber-600 dark:text-amber-400",
    descKey: "stats.airQuality.desc",
  },
  {
    key: "tr",
    Icon: Car,
    iconBg: "bg-blue-100 dark:bg-blue-500/15",
    iconFg: "text-blue-600 dark:text-blue-300",
    titleKey: "stats.traffic",
    value: "stats.traffic.value",
    valueClass: "text-[24px] leading-none font-bold text-emerald-600 dark:text-emerald-400",
    subKey: "stats.traffic.sub",
    subClass: "text-slate-500 dark:text-slate-400",
    descKey: "stats.traffic.desc",
  },
  {
    key: "al",
    Icon: Bell,
    iconBg: "bg-red-100 dark:bg-red-500/15",
    iconFg: "text-red-600 dark:text-red-300",
    titleKey: "stats.alerts",
    value: "3",
    valueClass: "text-[32px] leading-none font-bold text-red-600 dark:text-red-400",
    subKey: "stats.alerts.sub",
    subClass: "text-slate-500 dark:text-slate-400",
    descKey: "stats.alerts.desc",
  },
];

export default function DashboardSlider() {
  const t = useT();
  return (
    <section
      className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1 snap-x snap-mandatory scrollbar-none"
      aria-label="City live stats"
    >
      {CARDS.map((c) => {
        const value = c.value.startsWith("stats.") ? t(c.value) : c.value;
        return (
          <div
            key={c.key}
            className="snap-start shrink-0 w-[200px] rounded-[20px] p-4 bg-white dark:bg-[rgba(15,23,42,0.85)] border border-slate-200 dark:border-white/10 shadow-md"
          >
            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${c.iconBg}`}>
              <c.Icon className={`h-5 w-5 ${c.iconFg}`} />
            </div>
            <p className="mt-3 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
              {t(c.titleKey)}
            </p>
            <p className={`mt-1 ${c.valueClass}`}>{value}</p>
            <p className={`mt-2 text-[11px] font-bold uppercase tracking-wider ${c.subClass}`}>
              {t(c.subKey)}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {t(c.descKey)}
            </p>
          </div>
        );
      })}
    </section>
  );
}
