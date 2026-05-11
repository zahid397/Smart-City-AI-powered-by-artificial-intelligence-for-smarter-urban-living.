import { Moon, Sun, Type, Vibrate, Check, Languages, Clock } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Switch } from "@/components/ui/switch";
import { useSettings, ThemeMode, TextSize, Timezone } from "@/hooks/useSettings";
import { useLanguage, Language } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const LANGUAGES: { code: Language; labelKey: string; native: string; flag: string }[] = [
  { code: "en", labelKey: "settings.language.english", native: "English", flag: "🇬🇧" },
  { code: "bn", labelKey: "settings.language.bangla", native: "বাংলা", flag: "🇧🇩" },
  { code: "hi", labelKey: "settings.language.hindi", native: "हिन्दी", flag: "🇮🇳" },
];

const TIMEZONES: { code: Timezone; labelKey: string; offset: string; flag: string }[] = [
  { code: "Asia/Dhaka", labelKey: "settings.timezone.dhaka", offset: "GMT+6", flag: "🇧🇩" },
  { code: "Asia/Kolkata", labelKey: "settings.timezone.kolkata", offset: "GMT+5:30", flag: "🇮🇳" },
  { code: "Asia/Karachi", labelKey: "settings.timezone.karachi", offset: "GMT+5", flag: "🇵🇰" },
];

export default function Settings() {
  const { theme, textSize, haptics, timezone, setTheme, setTextSize, setHaptics, setTimezone, vibrate } = useSettings();
  const { language, setLanguage, t } = useLanguage();

  const handleTheme = (th: ThemeMode) => {
    setTheme(th);
    vibrate(20);
    toast.success(`${t("settings.appearance")}: ${t(th === "dark" ? "settings.dark" : "settings.light")}`);
  };

  const handleSize = (s: TextSize) => {
    setTextSize(s);
    vibrate(15);
    toast.success(`${t("settings.textSize")}: ${t(`settings.size.${s}`)}`);
  };

  const handleHaptics = (v: boolean) => {
    setHaptics(v);
    if (v) {
      try { navigator.vibrate?.(40); } catch { /* */ }
      toast.success(t("settings.haptics.enabled"));
    } else toast.message(t("settings.haptics.disabled"));
  };

  const handleLanguage = (l: Language) => {
    setLanguage(l);
    vibrate(15);
    toast.success(`${t("settings.language")}: ${LANGUAGES.find(x => x.code === l)?.native}`);
  };

  const handleTimezone = (tz: Timezone) => {
    setTimezone(tz);
    vibrate(15);
    const labelKey = TIMEZONES.find(x => x.code === tz)?.labelKey;
    toast.success(`${t("settings.timezone")}: ${labelKey ? t(labelKey) : tz}`);
  };

  return (
    <DashboardLayout title={t("settings.title")}>
      <div className="max-w-3xl mx-auto space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("settings.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t("settings.subtitle")}</p>
        </header>

        {/* Language */}
        <Section
          icon={<Languages className="h-5 w-5" />}
          title={t("settings.language")}
          description={t("settings.language.desc")}
        >
          <div className="grid grid-cols-3 gap-3">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => handleLanguage(l.code)}
                className={cn(
                  "relative rounded-xl border p-4 text-center transition-all",
                  language === l.code
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                    : "border-slate-200 dark:border-slate-700 hover:border-indigo-300"
                )}
              >
                <div className="text-2xl mb-1">{l.flag}</div>
                <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">{l.native}</p>
                <p className="text-[10px] text-slate-500">{t(l.labelKey)}</p>
                {language === l.code && (
                  <Check className="absolute top-1.5 right-1.5 h-3.5 w-3.5 text-indigo-600" />
                )}
              </button>
            ))}
          </div>
        </Section>

        {/* Timezone */}
        <Section
          icon={<Clock className="h-5 w-5" />}
          title={t("settings.timezone")}
          description={t("settings.timezone.desc")}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TIMEZONES.map((tz) => (
              <button
                key={tz.code}
                onClick={() => handleTimezone(tz.code)}
                className={cn(
                  "relative rounded-xl border p-4 text-left transition-all",
                  timezone === tz.code
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                    : "border-slate-200 dark:border-slate-700 hover:border-indigo-300"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{tz.flag}</span>
                  <div>
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">{t(tz.labelKey)}</p>
                    <p className="text-[10px] text-slate-500">{tz.offset}</p>
                  </div>
                </div>
                {timezone === tz.code && (
                  <Check className="absolute top-2 right-2 h-4 w-4 text-indigo-600" />
                )}
              </button>
            ))}
          </div>
        </Section>

        {/* Text size */}
        <Section
          icon={<Type className="h-5 w-5" />}
          title={t("settings.textSize")}
          description={t("settings.textSize.desc")}
        >
          <div className="grid grid-cols-3 gap-3">
            {(["small", "medium", "large"] as TextSize[]).map((s) => (
              <button
                key={s}
                onClick={() => handleSize(s)}
                className={cn(
                  "relative rounded-xl border p-4 text-left transition-all",
                  textSize === s
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                    : "border-slate-200 dark:border-slate-700 hover:border-indigo-300"
                )}
              >
                <p className={cn(
                  "font-semibold capitalize text-slate-800 dark:text-slate-100",
                  s === "small" && "text-sm",
                  s === "medium" && "text-base",
                  s === "large" && "text-lg"
                )}>{t(`settings.size.${s}`)}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {s === "small" ? "14px" : s === "medium" ? "16px" : "18px"}
                </p>
                {textSize === s && <Check className="absolute top-2 right-2 h-4 w-4 text-indigo-600" />}
              </button>
            ))}
          </div>
        </Section>

        {/* Theme toggle lives in the global header — no duplicate here */}

        {/* Haptics */}
        <Section
          icon={<Vibrate className="h-5 w-5" />}
          title={t("settings.haptics")}
          description={t("settings.haptics.desc")}
        >
          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-100">{t("settings.haptics.enable")}</p>
              <p className="text-xs text-slate-500 mt-0.5">{t("settings.haptics.note")}</p>
            </div>
            <Switch checked={haptics} onCheckedChange={handleHaptics} />
          </div>
          <button
            type="button"
            onClick={() => { vibrate([40, 30, 40]); toast.message(t("settings.haptics.sent")); }}
            className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-semibold"
          >
            {t("settings.haptics.test")}
          </button>
        </Section>
      </div>
    </DashboardLayout>
  );
}

function Section({ icon, title, description, children }: { icon: React.ReactNode; title: string; description: string; children: React.ReactNode; }) {
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm">
      <div className="flex items-start gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
          {icon}
        </div>
        <div>
          <h2 className="font-bold text-slate-900 dark:text-white">{title}</h2>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function ThemeOption({ active, onClick, label, icon, previewClass }: { active: boolean; onClick: () => void; label: string; icon: React.ReactNode; previewClass: string; }) {
  return (
    <button onClick={onClick} className={cn(
      "relative rounded-xl border p-4 text-left transition-all",
      active ? "border-indigo-500 ring-2 ring-indigo-200 dark:ring-indigo-500/30" : "border-slate-200 dark:border-slate-700 hover:border-indigo-300"
    )}>
      <div className={cn("h-16 rounded-lg border mb-3", previewClass)} />
      <div className="flex items-center gap-2">
        <span className="text-slate-700 dark:text-slate-200">{icon}</span>
        <span className="font-semibold text-slate-800 dark:text-slate-100">{label}</span>
        {active && <Check className="ml-auto h-4 w-4 text-indigo-600" />}
      </div>
    </button>
  );
}
