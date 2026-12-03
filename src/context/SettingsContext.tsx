import { storage } from "@/lib/storage";
import { setReminderHour } from "@/lib/reminderHour";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeMode = "light" | "dark";

type Settings = {
  mode: ThemeMode;
  reminderHour: number;
  ready: boolean;
  colors: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    line: string;
    leaf: string;
  };
  setMode: (mode: ThemeMode) => void;
  setHour: (hour: number) => void;
};

const KEY = "app_settings";

const light = {
  bg: "#f5f5f5",
  surface: "#ffffff",
  ink: "#111111",
  muted: "#666666",
  line: "#e0e0e0",
  leaf: "#2e7d32",
};

const dark = {
  bg: "#121612",
  surface: "#1c241c",
  ink: "#f3f6f1",
  muted: "#b7c0b4",
  line: "#2c382e",
  leaf: "#8fce9a",
};

const SettingsContext = createContext<Settings | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("light");
  const [reminderHour, setHourState] = useState(9);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.get(KEY);
        if (raw) {
          const saved = JSON.parse(raw) as { mode?: ThemeMode; reminderHour?: number };
          if (saved.mode === "dark" || saved.mode === "light") setModeState(saved.mode);
          if (typeof saved.reminderHour === "number") {
            const hour = Math.min(21, Math.max(5, Math.round(saved.reminderHour)));
            setHourState(hour);
            setReminderHour(hour);
          }
        }
      } catch {
        await storage.remove(KEY).catch(() => {});
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persist = useCallback(async (next: { mode: ThemeMode; reminderHour: number }) => {
    await storage.set(KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const setMode = useCallback(
    (next: ThemeMode) => {
      setModeState(next);
      void persist({ mode: next, reminderHour });
    },
    [persist, reminderHour],
  );

  const setHour = useCallback(
    (hour: number) => {
      const next = Math.min(21, Math.max(5, hour));
      setHourState(next);
      setReminderHour(next);
      void persist({ mode, reminderHour: next });
    },
    [mode, persist],
  );

  const value = useMemo<Settings>(
    () => ({
      mode,
      reminderHour,
      ready,
      colors: mode === "dark" ? dark : light,
      setMode,
      setHour,
    }),
    [mode, ready, reminderHour, setHour, setMode],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Settings {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings phải nằm trong SettingsProvider");
  return ctx;
}
