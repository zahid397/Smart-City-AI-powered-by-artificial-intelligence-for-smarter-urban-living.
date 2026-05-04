import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";

export type ThemeMode = "light" | "dark";
export type TextSize = "small" | "medium" | "large";

interface SettingsState {
  theme: ThemeMode;
  textSize: TextSize;
  haptics: boolean;
  setTheme: (t: ThemeMode) => void;
  setTextSize: (s: TextSize) => void;
  setHaptics: (h: boolean) => void;
  vibrate: (pattern?: number | number[]) => void;
}

const STORAGE_KEY = "smartlife_settings_v1";

const defaultState = {
  theme: "light" as ThemeMode,
  textSize: "medium" as TextSize,
  haptics: true,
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
  const [theme, setThemeState] = useState<ThemeMode>(() => readStored().theme);
  const [textSize, setTextSizeState] = useState<TextSize>(() => readStored().textSize);
  const [haptics, setHapticsState] = useState<boolean>(() => readStored().haptics);

  // Apply theme class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  // Apply text size on html
  useEffect(() => {
    document.documentElement.style.fontSize = TEXT_SIZE_PX[textSize];
  }, [textSize]);

  // Persist
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ theme, textSize, haptics })
    );
  }, [theme, textSize, haptics]);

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
        setTheme: setThemeState,
        setTextSize: setTextSizeState,
        setHaptics: setHapticsState,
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
