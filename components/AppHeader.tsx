import { HardHat, MapPin, CalendarDays, Users } from "lucide-react";
import { useAppTheme } from "@/components/ThemeContext";
import ThemeColorButton from "@/components/ThemeColorButton";
import TimeAlarmBell from "@/components/TimeAlarmBell";
import LaneManager from "@/components/LaneManager";
import ProfileMenu from "@/components/ProfileMenu";

interface Props {
  logCount: number;
  photoCount: number;
  crewCount: number;
  today: string;
}

export default function AppHeader({ logCount, photoCount, crewCount, today }: Props) {
  const { theme, setTheme, tokens: t } = useAppTheme();

  return (
    <header className={`relative overflow-hidden bg-gradient-to-br ${t.header} text-white`}>
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-tr ${t.overlay}`} />
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 left-10 h-48 w-48 rounded-full bg-black/10 blur-2xl" />

      <div className="relative mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
              <HardHat className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium uppercase tracking-widest text-white/70">
                Geru Construction Company
              </p>
              <h1 className="font-serif text-lg font-bold leading-tight sm:text-2xl">
                Highway Resurfacing
              </h1>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-white/75">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> I-45 North · Segment 4
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" /> {today}
                </span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <LaneManager />
            <TimeAlarmBell />
            <ThemeColorButton theme={theme} onChange={setTheme} />
            <ProfileMenu />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <StatChip icon={<CalendarDays className="h-4 w-4" />} label="Daily Logs" value={logCount} />
          <StatChip icon={<MapPin className="h-4 w-4" />} label="Site Photos" value={photoCount} />
          <StatChip icon={<Users className="h-4 w-4" />} label="Crew On Site" value={crewCount} />
        </div>
      </div>
    </header>
  );
}

function StatChip({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/15 backdrop-blur-sm">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15">{icon}</span>
      <div className="min-w-0">
        <p className="text-base font-bold leading-none">{value}</p>
        <p className="truncate text-xs text-white/70">{label}</p>
      </div>
    </div>
  );
}