import { useState } from "react";
import { Palette, Check } from "lucide-react";
import ModalShell from "@/components/ModalShell";
import { THEMES, type ThemeName } from "@/components/ThemeContext";

interface Props {
  theme: ThemeName;
  onChange: (t: ThemeName) => void;
}

export default function ThemeColorButton({ theme, onChange }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Color theme"
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25 active:scale-95"
      >
        <Palette className="h-5 w-5" />
      </button>

      <ModalShell
        open={open}
        onClose={() => setOpen(false)}
        title="Color Theme"
        subtitle="Pick a site palette"
        accent="bg-gradient-to-br from-emerald-500 to-teal-700"
      >
        <div className="grid grid-cols-2 gap-3">
          {THEMES.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => onChange(t.name)}
              className={`relative overflow-hidden rounded-xl border p-3 text-left transition active:scale-[0.98] ${
                theme === t.name
                  ? "border-slate-900 ring-2 ring-slate-900/10"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className={`h-10 w-full rounded-lg bg-gradient-to-br ${t.swatch}`} />
              <p className="mt-2 text-sm font-semibold text-slate-800">{t.label}</p>
              {theme === t.name && (
                <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              )}
            </button>
          ))}
        </div>
      </ModalShell>
    </>
  );
}