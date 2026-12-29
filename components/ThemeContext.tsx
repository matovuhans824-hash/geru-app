import { createContext, useContext, useMemo, useState } from "react";

export type ThemeName = "amber" | "emerald" | "indigo" | "rose";

export interface ThemeTokens {
  header: string;
  overlay: string;
  accent: string;
  accentText: string;
  chipBg: string;
  chipText: string;
  pageBg: string;
  ring: string;
}

export interface ThemeDef {
  name: ThemeName;
  label: string;
  swatch: string;
  tokens: ThemeTokens;
}

export const THEMES: ThemeDef[] = [
  {
    name: "amber",
    label: "Safety Amber",
    swatch: "from-amber-400 to-orange-600",
    tokens: {
      header: "from-amber-500 to-orange-700",
      overlay: "from-amber-400/20 to-transparent",
      accent: "bg-amber-600 hover:bg-amber-700",
      accentText: "text-amber-700",
      chipBg: "bg-amber-100",
      chipText: "text-amber-700",
      pageBg: "bg-amber-50",
      ring: "ring-amber-200",
    },
  },
  {
    name: "emerald",
    label: "Field Green",
    swatch: "from-emerald-400 to-teal-700",
    tokens: {
      header: "from-emerald-500 to-teal-800",
      overlay: "from-emerald-400/20 to-transparent",
      accent: "bg-emerald-600 hover:bg-emerald-700",
      accentText: "text-emerald-700",
      chipBg: "bg-emerald-100",
      chipText: "text-emerald-700",
      pageBg: "bg-emerald-50",
      ring: "ring-emerald-200",
    },
  },
  {
    name: "indigo",
    label: "Night Shift",
    swatch: "from-indigo-500 to-slate-900",
    tokens: {
      header: "from-indigo-600 to-slate-900",
      overlay: "from-indigo-400/20 to-transparent",
      accent: "bg-indigo-600 hover:bg-indigo-700",
      accentText: "text-indigo-700",
      chipBg: "bg-indigo-100",
      chipText: "text-indigo-700",
      pageBg: "bg-indigo-50",
      ring: "ring-indigo-200",
    },
  },
  {
    name: "rose",
    label: "Hazard Rose",
    swatch: "from-rose-400 to-red-700",
    tokens: {
      header: "from-rose-500 to-red-800",
      overlay: "from-rose-400/20 to-transparent",
      accent: "bg-rose-600 hover:bg-rose-700",
      accentText: "text-rose-700",
      chipBg: "bg-rose-100",
      chipText: "text-rose-700",
      pageBg: "bg-rose-50",
      ring: "ring-rose-200",
    },
  },
];

interface ThemeCtx {
  theme: ThemeName;
  setTheme: (t: ThemeName) => void;
  tokens: ThemeTokens;
}

const Ctx = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeName>("amber");
  const value = useMemo<ThemeCtx>(() => {
    const def = THEMES.find((t) => t.name === theme) ?? THEMES[0];
    return { theme, setTheme, tokens: def.tokens };
  }, [theme]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppTheme(): ThemeCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAppTheme must be used within ThemeProvider");
  return ctx;
}

export function useTheme(): ThemeCtx {
  return useAppTheme();
}