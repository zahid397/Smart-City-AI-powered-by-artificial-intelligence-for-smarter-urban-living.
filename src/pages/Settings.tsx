import { Moon, Sun, Type, Vibrate, Check } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Switch } from "@/components/ui/switch";
import { useSettings, ThemeMode, TextSize } from "@/hooks/useSettings";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function Settings() {
  const { theme, textSize, haptics, setTheme, setTextSize, setHaptics, vibrate } = useSettings();

  const handleTheme = (t: ThemeMode) => {
    setTheme(t);
    vibrate(20);
    toast.success(`Theme set to ${t === "dark" ? "Dark" : "Light"} mode`);
  };

  const handleSize = (s: TextSize) => {
    setTextSize(s);
    vibrate(15);
    toast.success(`Text size: ${s}`);
  };

  const handleHaptics = (v: boolean) => {
    setHaptics(v);
    if (v) {
      // try a quick test vibration even before flag persists
      try {
        navigator.vibrate?.(40);
      } catch {
        /* noop */
      }
      toast.success("Haptic feedback enabled");
    } else {
      toast.message("Haptic feedback disabled");
    }
  };

  return (
    <DashboardLayout title="Settings">
      <div className="max-w-3xl mx-auto space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Personalize your experience. Changes are saved automatically.
          </p>
        </header>

        {/* Theme */}
        <Section
          icon={theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          title="Appearance"
          description="Switch between light and dark mode."
        >
          <div className="grid grid-cols-2 gap-3">
            <ThemeOption
              active={theme === "light"}
              onClick={() => handleTheme("light")}
              label="Light"
              icon={<Sun className="h-5 w-5" />}
              previewClass="bg-white border-slate-200"
            />
            <ThemeOption
              active={theme === "dark"}
              onClick={() => handleTheme("dark")}
              label="Dark"
              icon={<Moon className="h-5 w-5" />}
              previewClass="bg-slate-900 border-slate-700"
            />
          </div>
        </Section>

        {/* Text size */}
        <Section
          icon={<Type className="h-5 w-5" />}
          title="Text Size"
          description="Adjust the readable text size across the app."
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
                <p
                  className={cn(
                    "font-semibold capitalize text-slate-800 dark:text-slate-100",
                    s === "small" && "text-sm",
                    s === "medium" && "text-base",
                    s === "large" && "text-lg"
                  )}
                >
                  {s}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {s === "small" ? "14px" : s === "medium" ? "16px" : "18px"}
                </p>
                {textSize === s && (
                  <Check className="absolute top-2 right-2 h-4 w-4 text-indigo-600" />
                )}
              </button>
            ))}
          </div>
        </Section>

        {/* Haptics */}
        <Section
          icon={<Vibrate className="h-5 w-5" />}
          title="Haptic Feedback"
          description="Subtle vibration on supported devices when interacting with the app."
        >
          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                Enable vibration
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Uses your device's vibration motor (mobile only).
              </p>
            </div>
            <Switch checked={haptics} onCheckedChange={handleHaptics} />
          </div>
          <button
            type="button"
            onClick={() => {
              vibrate([40, 30, 40]);
              toast.message("Test haptic sent");
            }}
            className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-semibold"
          >
            Test vibration →
          </button>
        </Section>
      </div>
    </DashboardLayout>
  );
}

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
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

function ThemeOption({
  active,
  onClick,
  label,
  icon,
  previewClass,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
  previewClass: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative rounded-xl border p-4 text-left transition-all",
        active
          ? "border-indigo-500 ring-2 ring-indigo-200 dark:ring-indigo-500/30"
          : "border-slate-200 dark:border-slate-700 hover:border-indigo-300"
      )}
    >
      <div className={cn("h-16 rounded-lg border mb-3", previewClass)} />
      <div className="flex items-center gap-2">
        <span className="text-slate-700 dark:text-slate-200">{icon}</span>
        <span className="font-semibold text-slate-800 dark:text-slate-100">{label}</span>
        {active && <Check className="ml-auto h-4 w-4 text-indigo-600" />}
      </div>
    </button>
  );
}
