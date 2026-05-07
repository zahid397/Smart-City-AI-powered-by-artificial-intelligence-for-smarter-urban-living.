import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";

export type ThemeMode = "light" | "dark";
export type TextSize = "small" | "medium" | "large";
export type Timezone = "Asia/Dhaka" | "Asia/Kolkata" | "Asia/Karachi";

interface SettingsState {
  theme: ThemeMode;
  textSize: TextSize;
  haptics: boolean;
  timezone: Timezone;
  setTheme: (t: ThemeMode) => void;
  setTextSize: (s: TextSize) => void;
  setHaptics: (h: boolean) => void;
  setTimezone: (tz: Timezone) => void;
  vibrate: (pattern?: number | number[]) => void;
}

const STORAGE_KEY = "smartlife_settings_v1";

const defaultState = {
  theme: "light" as ThemeMode,
  textSize: "medium" as TextSize,
  haptics: true,
  timezone: "Asia/Dhaka" as Timezone,
};

const SettingsContext = createContext<SettingsState | null>(null);

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    return defaultState;
  }
}

const TEXT_SIZE_PX: Record<TextSize, string> = {
  small: "14px",
  medium: "16px",
  large: "18px",
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const initial = readStored();
  const [theme, setThemeState] = useState<ThemeMode>(initial.theme);
  const [textSize, setTextSizeState] = useState<TextSize>(initial.textSize);
  const [haptics, setHapticsState] = useState<boolean>(initial.haptics);
  const [timezone, setTimezoneState] = useState<Timezone>(initial.timezone);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.fontSize = TEXT_SIZE_PX[textSize];
  }, [textSize]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ theme, textSize, haptics, timezone })
    );
  }, [theme, textSize, haptics, timezone]);

  const vibrate = useCallback(
    (pattern: number | number[] = 30) => {
      if (!haptics) return;
      try {
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate(pattern);
        }
      } catch {
        /* noop */
      }
    },
    [haptics]
  );

  return (
    <SettingsContext.Provider
      value={{
        theme,
        textSize,
        haptics,
        timezone,
        setTheme: setThemeState,
        setTextSize: setTextSizeState,
        setHaptics: setHapticsState,
        setTimezone: setTimezoneState,
        vibrate,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}
