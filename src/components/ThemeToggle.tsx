import { Moon, Sun } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import { useT } from "@/i18n/LanguageProvider";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, setTheme, vibrate } = useSettings();
  const t = useT();
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={() => { setTheme(isDark ? "light" : "dark"); vibrate(15); }}
      aria-label={isDark ? t("settings.switchLight") : t("settings.switchDark")}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-700 dark:text-indigo-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-100 transition-colors ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
