import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  BellRing,
  BadgeCheck,
  CalendarDays,
  Camera,
  Check,
  Clock,
  CloudSun,
  HardHat,
  ImagePlus,
  Mail,
  MapPin,
  Palette,
  Pencil,
  Phone,
  Play,
  Plus,
  Radio,
  StickyNote,
  TrafficCone,
  Trash2,
  User,
  UserPlus,
  Users,
  Volume2,
  X,
} from "lucide-react";

/* ============================== Types ============================== */

type ThemeName = "amber" | "emerald" | "indigo" | "rose";
type SoundName = "beep" | "chime" | "siren" | "buzz";

interface ThemeDef {
  name: ThemeName;
  label: string;
  swatch: string;
  header: string;
  pageBg: string;
}

interface SoundDef {
  name: SoundName;
  label: string;
}

interface DailyLog {
  id: number;
  date: string;
  weather: string;
  crew: number;
  summary: string;
  author: string;
}

interface SitePhoto {
  id: number;
  label: string;
  tag: string;
  src: string;
}

interface Lane {
  id: number;
  name: string;
  status: "Open" | "Closed" | "Paving";
}

interface Alarm {
  id: number;
  label: string;
  time: string;
  on: boolean;
}

interface Reminder {
  id: number;
  text: string;
  time: string;
  done: boolean;
}

interface CrewMember {
  id: number;
  name: string;
  location: string;
  phone: string;
  total: number;
}

interface RingEvent {
  kind: "alarm" | "reminder";
  id: number;
  label: string;
  time: string;
}

/* ============================== Data ============================== */

const THEMES: ThemeDef[] = [
  { name: "amber", label: "Safety Amber", swatch: "from-amber-400 to-orange-600", header: "from-amber-500 to-orange-700", pageBg: "bg-amber-50" },
  { name: "emerald", label: "Field Green", swatch: "from-emerald-400 to-teal-700", header: "from-emerald-500 to-teal-800", pageBg: "bg-emerald-50" },
  { name: "indigo", label: "Night Shift", swatch: "from-indigo-500 to-slate-900", header: "from-indigo-600 to-slate-900", pageBg: "bg-indigo-50" },
  { name: "rose", label: "Hazard Rose", swatch: "from-rose-400 to-red-700", header: "from-rose-500 to-red-800", pageBg: "bg-rose-50" },
];

const SOUNDS: SoundDef[] = [
  { name: "beep", label: "Beep" },
  { name: "chime", label: "Chime" },
  { name: "siren", label: "Siren" },
  { name: "buzz", label: "Buzz" },
];

const INITIAL_LOGS: DailyLog[] = [
  { id: 1, date: "Mon · Jun 09", weather: "Clear · 84°F", crew: 12, summary: "Milled 1.2 mi of northbound lane 1. Swept and prepped base course for paving.", author: "HS" },
  { id: 2, date: "Sun · Jun 08", weather: "Overcast · 79°F", crew: 9, summary: "Traffic control setup complete. Crack sealing on southbound shoulder.", author: "HS" },
  { id: 3, date: "Sat · Jun 07", weather: "Light rain · 72°F", crew: 6, summary: "Weather delay — limited to equipment staging and safety walkthrough.", author: "HS" },
  { id: 4, date: "Fri · Jun 06", weather: "Clear · 88°F", crew: 14, summary: "Full paving crew on site. Laid 900 tons of hot mix on northbound lane 1.", author: "HS" },
  { id: 5, date: "Thu · Jun 05", weather: "Windy · 81°F", crew: 10, summary: "Tack coat applied and rolled. Striping crew scheduled for next week.", author: "HS" },
];

const INITIAL_LANES: Lane[] = [
  { id: 1, name: "Northbound Lane 1", status: "Paving" },
  { id: 2, name: "Northbound Lane 2", status: "Open" },
  { id: 3, name: "Southbound Lane 1", status: "Closed" },
];

const INITIAL_ALARMS: Alarm[] = [
  { id: 1, label: "Crew safety briefing", time: "06:30", on: true },
  { id: 2, label: "Paving window opens", time: "09:00", on: true },
  { id: 3, label: "Lane closure check", time: "14:00", on: false },
];

const INITIAL_REMINDERS: Reminder[] = [
  { id: 1, text: "Order more tack coat", time: "11:00", done: false },
  { id: 2, text: "Call asphalt plant for delivery ETA", time: "13:30", done: false },
  { id: 3, text: "Submit daily log to office", time: "17:00", done: true },
];

const INITIAL_CREW: CrewMember[] = [
  { id: 1, name: "Marcus Reyes", location: "Station 40 · Northbound", phone: "(512) 555-0142", total: 12 },
  { id: 2, name: "Dana Whitfield", location: "Station 42 · Paver", phone: "(512) 555-0188", total: 8 },
  { id: 3, name: "Luis Ortega", location: "Lane 1 Closure", phone: "(512) 555-0231", total: 5 },
  { id: 4, name: "Priya Nair", location: "Station 42 · Survey", phone: "(512) 555-0177", total: 3 },
  { id: 5, name: "Tom Becker", location: "Station 44 · Roller", phone: "(512) 555-0165", total: 6 },
  { id: 6, name: "Sofia Kim", location: "Site Office", phone: "(512) 555-0100", total: 4 },
];

const LANE_STATUS_STYLE: Record<Lane["status"], string> = {
  Open: "bg-emerald-100 text-emerald-700",
  Closed: "bg-rose-100 text-rose-700",
  Paving: "bg-amber-100 text-amber-700",
};

/* ============================== Helpers ============================== */

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function to12h(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${pad(m)} ${period}`;
}

function todayLabel() {
  return new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function ringOnce(ctx: AudioContext, name: SoundName): number {
  const now = ctx.currentTime;

  const tone = (
    freq: number,
    start: number,
    dur: number,
    type: OscillatorType = "sine",
    vol = 0.18,
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + start);
    gain.gain.setValueAtTime(0, now + start);
    gain.gain.linearRampToValueAtTime(vol, now + start + 0.02);
    gain.gain.linearRampToValueAtTime(0, now + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.05);
  };

  if (name === "beep") {
    tone(880, 0, 0.18);
    tone(880, 0.24, 0.18);
    tone(880, 0.48, 0.18);
    return 0.9;
  }
  if (name === "chime") {
    tone(659, 0, 0.5, "sine", 0.16);
    tone(784, 0.18, 0.5, "sine", 0.16);
    tone(988, 0.36, 0.7, "sine", 0.16);
    return 1.4;
  }
  if (name === "siren") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.linearRampToValueAtTime(1100, now + 0.4);
    osc.frequency.linearRampToValueAtTime(600, now + 0.8);
    osc.frequency.linearRampToValueAtTime(1100, now + 1.2);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.linearRampToValueAtTime(0, now + 1.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.45);
    return 1.6;
  }
  tone(160, 0, 0.35, "square", 0.14);
  tone(160, 0.4, 0.35, "square", 0.14);
  return 1.0;
}

function playSound(name: SoundName) {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    ringOnce(ctx, name);
    setTimeout(() => ctx.close(), 2500);
  } catch {
    /* audio not available */
  }
}

/* =========================== Modal Shell =========================== */

function ModalShell({
  open,
  onClose,
  title,
  subtitle,
  accent,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  accent?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className={`flex items-start justify-between gap-3 px-5 py-4 ${accent ?? "bg-slate-900"} text-white`}>
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-bold leading-tight">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-white/75">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-5">{children}</div>
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================== App ============================== */

export default function App() {
  const [theme, setTheme] = useState<ThemeName>("amber");
  const [logs, setLogs] = useState<DailyLog[]>(INITIAL_LOGS);
  const [photos, setPhotos] = useState<SitePhoto[]>([]);
  const [lanes, setLanes] = useState<Lane[]>(INITIAL_LANES);
  const [alarms, setAlarms] = useState<Alarm[]>(INITIAL_ALARMS);
  const [reminders, setReminders] = useState<Reminder[]>(INITIAL_REMINDERS);
  const [sound, setSound] = useState<SoundName>("beep");

  /* Editable project header */
  const [projectName, setProjectName] = useState("Highway Resurfacing");
  const [projectLocation, setProjectLocation] = useState("I-45 North · Segment 4");
  const [editingHeader, setEditingHeader] = useState(false);
  const [headerDraft, setHeaderDraft] = useState({ name: "Highway Resurfacing", location: "I-45 North · Segment 4" });

  const [editingLogId, setEditingLogId] = useState<number | null>(null);
  const [addingLog, setAddingLog] = useState(false);
  const [logDraft, setLogDraft] = useState({
    date: todayLabel(),
    weather: "",
    crew: 8,
    summary: "",
  });

  const [crew, setCrew] = useState<CrewMember[]>(INITIAL_CREW);
  const [editingCrewId, setEditingCrewId] = useState<number | null>(null);
  const [addingCrew, setAddingCrew] = useState(false);
  const [crewDraft, setCrewDraft] = useState({ name: "", location: "", phone: "", total: 1 });

  const [showProfile, setShowProfile] = useState(false);
  const [showLanes, setShowLanes] = useState(false);
  const [showTheme, setShowTheme] = useState(false);
  const [showAlarms, setShowAlarms] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [preview, setPreview] = useState<SitePhoto | null>(null);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const [newLabel, setNewLabel] = useState("");
  const [newTime, setNewTime] = useState("07:00");

  const [newReminder, setNewReminder] = useState("");
  const [newReminderTime, setNewReminderTime] = useState("12:00");

  const [ringing, setRinging] = useState<RingEvent | null>(null);
  const firedRef = useRef<Set<string>>(new Set());

  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const activeTheme = THEMES.find((t) => t.name === theme) ?? THEMES[0];
  const activeAlarms = alarms.filter((a) => a.on).length;
  const openReminders = reminders.filter((r) => !r.done).length;
  const totalCrew = crew.reduce((sum, c) => sum + (Number.isFinite(c.total) ? c.total : 0), 0);

  const clockTime = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const clock12 = to12h(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
  const clockDate = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  useEffect(() => {
    const hhmm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const stamp = `${now.toDateString()} ${hhmm}`;

    alarms.forEach((a) => {
      if (!a.on) return;
      const key = `alarm-${a.id}-${stamp}`;
      if (a.time === hhmm && !firedRef.current.has(key)) {
        firedRef.current.add(key);
        setRinging({ kind: "alarm", id: a.id, label: a.label, time: a.time });
      }
    });

    reminders.forEach((r) => {
      if (r.done) return;
      const key = `reminder-${r.id}-${stamp}`;
      if (r.time === hhmm && !firedRef.current.has(key)) {
        firedRef.current.add(key);
        setRinging({ kind: "reminder", id: r.id, label: r.text, time: r.time });
      }
    });
  }, [now, alarms, reminders]);

  useEffect(() => {
    if (!ringing) return;

    let ctx: AudioContext | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;

    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctx();
      if (ctx.state === "suspended") void ctx.resume();

      const loop = () => {
        if (stopped || !ctx) return;
        const dur = ringOnce(ctx, sound);
        timer = setTimeout(loop, dur * 1000);
      };
      loop();
    } catch {
      /* audio not available */
    }

    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      if (ctx) void ctx.close();
    };
  }, [ringing, sound]);

  const today = useMemo(
    () => new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
    [],
  );

  /* ---------- Project header (editable) ---------- */

  const startEditHeader = () => {
    setHeaderDraft({ name: projectName, location: projectLocation });
    setEditingHeader(true);
  };

  const saveHeader = () => {
    setProjectName(headerDraft.name.trim() || "Highway Resurfacing");
    setProjectLocation(headerDraft.location.trim() || "—");
    setEditingHeader(false);
  };

  /* ---------- Daily logs (editable) ---------- */

  const startAddLog = () => {
    setEditingLogId(null);
    setAddingLog(true);
    setLogDraft({ date: todayLabel(), weather: "", crew: 8, summary: "" });
  };

  const startEditLog = (log: DailyLog) => {
    setAddingLog(false);
    setEditingLogId(log.id);
    setLogDraft({ date: log.date, weather: log.weather, crew: log.crew, summary: log.summary });
  };

  const saveNewLog = () => {
    const summary = logDraft.summary.trim();
    if (!summary) return;
    setLogs((prev) => [
      {
        id: Date.now(),
        date: logDraft.date.trim() || todayLabel(),
        weather: logDraft.weather.trim() || "—",
        crew: Number.isFinite(logDraft.crew) ? logDraft.crew : 0,
        summary,
        author: "HS",
      },
      ...prev,
    ]);
    setAddingLog(false);
    setLogDraft({ date: todayLabel(), weather: "", crew: 8, summary: "" });
  };

  const saveLogEdit = () => {
    if (editingLogId === null) return;
    const summary = logDraft.summary.trim();
    if (!summary) return;
    setLogs((prev) =>
      prev.map((l) =>
        l.id === editingLogId
          ? {
              ...l,
              date: logDraft.date.trim() || l.date,
              weather: logDraft.weather.trim() || "—",
              crew: Number.isFinite(logDraft.crew) ? logDraft.crew : l.crew,
              summary,
            }
          : l,
      ),
    );
    setEditingLogId(null);
  };

  const removeLog = (id: number) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
    if (editingLogId === id) setEditingLogId(null);
  };

  /* ---------- Crew (name, location, phone, total) ---------- */

  const startAddCrew = () => {
    setEditingCrewId(null);
    setAddingCrew(true);
    setCrewDraft({ name: "", location: "", phone: "", total: 1 });
  };

  const startEditCrew = (member: CrewMember) => {
    setAddingCrew(false);
    setEditingCrewId(member.id);
    setCrewDraft({ name: member.name, location: member.location, phone: member.phone, total: member.total });
  };

  const saveNewCrew = () => {
    const name = crewDraft.name.trim();
    if (!name) return;
    setCrew((prev) => [
      ...prev,
      {
        id: Date.now(),
        name,
        location: crewDraft.location.trim() || "—",
        phone: crewDraft.phone.trim() || "—",
        total: Number.isFinite(crewDraft.total) ? crewDraft.total : 0,
      },
    ]);
    setAddingCrew(false);
    setCrewDraft({ name: "", location: "", phone: "", total: 1 });
  };

  const saveCrewEdit = () => {
    if (editingCrewId === null) return;
    const name = crewDraft.name.trim();
    if (!name) return;
    setCrew((prev) =>
      prev.map((c) =>
        c.id === editingCrewId
          ? {
              ...c,
              name,
              location: crewDraft.location.trim() || "—",
              phone: crewDraft.phone.trim() || "—",
              total: Number.isFinite(crewDraft.total) ? crewDraft.total : c.total,
            }
          : c,
      ),
    );
    setEditingCrewId(null);
  };

  const removeCrew = (id: number) => {
    setCrew((prev) => prev.filter((c) => c.id !== id));
    if (editingCrewId === id) setEditingCrewId(null);
  };

  /* ---------- Lanes ---------- */

  const cycleLane = (id: number) =>
    setLanes((prev) =>
      prev.map((l) =>
        l.id === id
          ? { ...l, status: l.status === "Open" ? "Paving" : l.status === "Paving" ? "Closed" : "Open" }
          : l,
      ),
    );
  const addLane = () =>
    setLanes((prev) => [...prev, { id: Date.now(), name: `Lane ${prev.length + 1}`, status: "Open" }]);
  const removeLane = (id: number) => setLanes((prev) => prev.filter((l) => l.id !== id));

  /* ---------- Alarms & reminders ---------- */

  const toggleAlarm = (id: number) =>
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, on: !a.on } : a)));
  const removeAlarm = (id: number) => setAlarms((prev) => prev.filter((a) => a.id !== id));
  const updateAlarmTime = (id: number, time: string) =>
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, time } : a)));
  const addAlarm = () => {
    const label = newLabel.trim() || "New reminder";
    setAlarms((prev) => [...prev, { id: Date.now(), label, time: newTime, on: true }]);
    setNewLabel("");
    setNewTime("07:00");
  };

  const addReminder = () => {
    const text = newReminder.trim();
    if (!text) return;
    setReminders((prev) => [...prev, { id: Date.now(), text, time: newReminderTime, done: false }]);
    setNewReminder("");
    setNewReminderTime("12:00");
  };
  const toggleReminder = (id: number) =>
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
  const removeReminder = (id: number) => setReminders((prev) => prev.filter((r) => r.id !== id));
  const updateReminderTime = (id: number, time: string) =>
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, time } : r)));

  /* ---------- Photos ---------- */

  const addPhoto = (src: string, label: string, tag: string) => {
    setPhotos((prev) => [{ id: Date.now(), label, tag, src }, ...prev]);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          const stamp = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
          addPhoto(reader.result, `Uploaded · ${stamp}`, "Progress");
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (id: number) => setPhotos((prev) => prev.filter((p) => p.id !== id));

  const isReminder = ringing?.kind === "reminder";

  return (
    <div className={`min-h-screen ${activeTheme.pageBg}`}>
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {ringing && (
        <div className="fixed inset-x-0 top-0 z-[60] flex justify-center p-3">
          <div
            className={`flex w-full max-w-md items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl ring-2 ${
              isReminder
                ? "border-sky-300 bg-sky-50 ring-sky-400/40"
                : "border-amber-300 bg-amber-50 ring-amber-400/40"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 animate-pulse items-center justify-center rounded-xl text-white ${
                isReminder ? "bg-sky-500" : "bg-amber-500"
              }`}
            >
              {isReminder ? <StickyNote className="h-5 w-5" /> : <BellRing className="h-5 w-5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-bold ${isReminder ? "text-sky-900" : "text-amber-900"}`}>
                {isReminder ? "Reminder ringing" : "Alarm ringing"} · {to12h(ringing.time)}
              </p>
              <p className={`truncate text-sm ${isReminder ? "text-sky-800" : "text-amber-800"}`}>
                {ringing.label}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRinging(null)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold text-white transition active:scale-95 ${
                isReminder ? "bg-sky-500 hover:bg-sky-600" : "bg-amber-500 hover:bg-amber-600"
              }`}
            >
              Stop
            </button>
            <button
              type="button"
              onClick={() => setRinging(null)}
              aria-label="Dismiss"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition active:scale-95 ${
                isReminder ? "text-sky-700 hover:bg-sky-100" : "text-amber-700 hover:bg-amber-100"
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <header className={`bg-gradient-to-br ${activeTheme.header} text-white shadow-lg`}>
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              {editingHeader ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={headerDraft.name}
                    onChange={(e) => setHeaderDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder="Project name (e.g. Highway Resurfacing)"
                    className="w-full rounded-xl border border-white/30 bg-white/15 px-3 py-2 text-sm font-semibold text-white placeholder:text-white/60 outline-none transition focus:border-white/60 focus:ring-2 focus:ring-white/30"
                  />
                  <input
                    type="text"
                    value={headerDraft.location}
                    onChange={(e) => setHeaderDraft((d) => ({ ...d, location: e.target.value }))}
                    placeholder="Location (e.g. I-45 North · Segment 4)"
                    className="w-full rounded-xl border border-white/30 bg-white/15 px-3 py-2 text-sm text-white placeholder:text-white/60 outline-none transition focus:border-white/60 focus:ring-2 focus:ring-white/30"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={saveHeader}
                      className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-bold text-slate-900 transition hover:bg-white/90 active:scale-95"
                    >
                      <Check className="h-4 w-4" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingHeader(false)}
                      className="rounded-xl border border-white/40 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/15 active:scale-95"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startEditHeader}
                  className="group block w-full text-left"
                  aria-label="Edit project name and location"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-widest text-white/70">
                      {projectName}
                    </span>
                    <Pencil className="h-3.5 w-3.5 text-white/60 transition group-hover:text-white" />
                  </span>
                  <h1 className="mt-2 font-serif text-4xl font-black leading-none tracking-tight sm:text-5xl">
                    Geru Construction Company
                  </h1>
                  <p className="mt-3 text-sm text-white/80 sm:text-base">
                    {projectLocation} · {today}
                  </p>
                </button>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setShowProfile(true)}
                aria-label="HS profile"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-sm font-bold ring-1 ring-white/30 transition hover:bg-white/30 active:scale-95"
              >
                HS
              </button>
              <button
                type="button"
                onClick={() => setShowLanes(true)}
                aria-label="Mile lanes"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25 active:scale-95"
              >
                <TrafficCone className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setShowTheme(true)}
                aria-label="Color theme"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25 active:scale-95"
              >
                <Palette className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setShowAlarms(true)}
                aria-label="Time alarms and reminders"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25 active:scale-95"
              >
                {activeAlarms > 0 ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
                {activeAlarms > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-xs font-bold text-white ring-2 ring-white/40">
                    {activeAlarms}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatChip icon={<CalendarDays className="h-4 w-4" />} label="Logs" value={String(logs.length)} />
            <StatChip icon={<Camera className="h-4 w-4" />} label="Photos" value={String(photos.length)} />
            <StatChip icon={<Users className="h-4 w-4" />} label="Crew total" value={String(totalCrew)} />
            <StatChip icon={<Radio className="h-4 w-4" />} label="Crew leads" value={String(crew.length)} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
          {/* Daily logs — editable */}
          <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-slate-900">Daily Logs</h2>
                <p className="text-sm text-slate-500">Field reports from the job site</p>
              </div>
              <button
                type="button"
                onClick={startAddLog}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-95"
              >
                <Plus className="h-4 w-4" /> New
              </button>
            </div>

            {addingLog && (
              <div className="space-y-2 border-b border-slate-100 bg-amber-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">New daily log</p>
                <input
                  type="text"
                  value={logDraft.date}
                  onChange={(e) => setLogDraft((d) => ({ ...d, date: e.target.value }))}
                  placeholder="Date (e.g. Tue · Jun 10)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={logDraft.weather}
                    onChange={(e) => setLogDraft((d) => ({ ...d, weather: e.target.value }))}
                    placeholder="Weather (e.g. Clear · 84°F)"
                    className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                  />
                  <input
                    type="number"
                    min={0}
                    value={logDraft.crew}
                    onChange={(e) => setLogDraft((d) => ({ ...d, crew: Number(e.target.value) }))}
                    placeholder="Crew"
                    className="w-24 shrink-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
                <textarea
                  value={logDraft.summary}
                  onChange={(e) => setLogDraft((d) => ({ ...d, summary: e.target.value }))}
                  placeholder="What happened on site today?"
                  rows={3}
                  className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={saveNewLog}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 active:scale-95"
                  >
                    <Check className="h-4 w-4" /> Save log
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingLog(false)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {logs.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <p className="text-sm text-slate-500">No logs yet. Add your first field report.</p>
              </div>
            ) : (
              <ul className="flex-1 divide-y divide-slate-100">
                {logs.map((log) =>
                  editingLogId === log.id ? (
                    <li key={log.id} className="space-y-2 bg-amber-50 p-4">
                      <input
                        type="text"
                        value={logDraft.date}
                        onChange={(e) => setLogDraft((d) => ({ ...d, date: e.target.value }))}
                        placeholder="Date"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={logDraft.weather}
                          onChange={(e) => setLogDraft((d) => ({ ...d, weather: e.target.value }))}
                          placeholder="Weather"
                          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                        />
                        <input
                          type="number"
                          min={0}
                          value={logDraft.crew}
                          onChange={(e) => setLogDraft((d) => ({ ...d, crew: Number(e.target.value) }))}
                          placeholder="Crew"
                          className="w-24 shrink-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                        />
                      </div>
                      <textarea
                        value={logDraft.summary}
                        onChange={(e) => setLogDraft((d) => ({ ...d, summary: e.target.value }))}
                        placeholder="Summary"
                        rows={3}
                        className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={saveLogEdit}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 active:scale-95"
                        >
                          <Check className="h-4 w-4" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingLogId(null)}
                          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95"
                        >
                          Cancel
                        </button>
                      </div>
                    </li>
                  ) : (
                    <li key={log.id} className="group px-5 py-4 transition hover:bg-slate-50">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                            <CalendarDays className="h-4 w-4 text-amber-600" /> {log.date}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">{log.summary}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                            {log.author}
                          </span>
                          <button
                            type="button"
                            onClick={() => startEditLog(log)}
                            aria-label={`Edit log from ${log.date}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-amber-50 hover:text-amber-600 active:scale-95"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeLog(log.id)}
                            aria-label={`Delete log from ${log.date}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 active:scale-95"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-700">
                          <CloudSun className="h-3 w-3" /> {log.weather}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          <Users className="h-3 w-3" /> {log.crew} crew
                        </span>
                      </div>
                    </li>
                  ),
                )}
              </ul>
            )}
          </section>

          {/* Site photos */}
          <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-slate-900">Site Photos</h2>
                <p className="text-sm text-slate-500">Uploaded from the field</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Camera className="h-4 w-4" />
              </span>
            </div>

            <div className="flex gap-2 border-b border-slate-100 px-4 py-3">
              <button
                type="button"
                onClick={() => setShowCamera(true)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 active:scale-95"
              >
                <Camera className="h-4 w-4" /> Camera
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700 active:scale-95"
              >
                <ImagePlus className="h-4 w-4" /> Gallery
              </button>
            </div>

            {photos.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                  <Camera className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-700">No photos yet</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Tap Camera to capture a site photo, or Gallery to upload one.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid flex-1 grid-cols-2 gap-3 p-4 sm:grid-cols-3">
                {photos.map((photo) => (
                  <figure
                    key={photo.id}
                    className="group relative overflow-hidden rounded-xl border border-slate-200 transition hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => setPreview(photo)}
                      className="block w-full text-left"
                      aria-label={`View ${photo.label}`}
                    >
                      <img src={photo.src} alt={photo.label} className="h-28 w-full object-cover" />
                      <figcaption className="px-2.5 py-2">
                        <p className="truncate text-xs font-semibold text-slate-800">{photo.label}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="h-3 w-3" /> {projectLocation}
                        </p>
                      </figcaption>
                    </button>
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      aria-label={`Remove ${photo.label}`}
                      className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-black/40 text-white opacity-0 backdrop-blur-sm transition hover:bg-rose-600 group-hover:opacity-100 active:scale-95"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </figure>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Crew & Coordination — name, location, phone, total */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-sm">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-serif text-xl font-bold text-slate-900">Crew &amp; Coordination</h2>
                <p className="text-sm text-slate-500">Name, location, phone and crew size</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Users className="h-3.5 w-3.5" /> {totalCrew} total crew
              </span>
              <button
                type="button"
                onClick={startAddCrew}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-95"
              >
                <UserPlus className="h-4 w-4" /> Add crew
              </button>
            </div>
          </div>

          <div className="p-5">
            {addingCrew && (
              <div className="mb-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">New crew entry</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={crewDraft.name}
                    onChange={(e) => setCrewDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder="Name"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <input
                    type="text"
                    value={crewDraft.location}
                    onChange={(e) => setCrewDraft((d) => ({ ...d, location: e.target.value }))}
                    placeholder="Location"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <input
                    type="tel"
                    value={crewDraft.phone}
                    onChange={(e) => setCrewDraft((d) => ({ ...d, phone: e.target.value }))}
                    placeholder="Phone number"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <input
                    type="number"
                    min={0}
                    value={crewDraft.total}
                    onChange={(e) => setCrewDraft((d) => ({ ...d, total: Number(e.target.value) }))}
                    placeholder="Crew total"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={saveNewCrew}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-95"
                  >
                    <Check className="h-4 w-4" /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingCrew(false)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {crew.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No crew yet. Add someone above.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {crew.map((member) =>
                  editingCrewId === member.id ? (
                    <div
                      key={member.id}
                      className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4"
                    >
                      <input
                        type="text"
                        value={crewDraft.name}
                        onChange={(e) => setCrewDraft((d) => ({ ...d, name: e.target.value }))}
                        placeholder="Name"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      />
                      <input
                        type="text"
                        value={crewDraft.location}
                        onChange={(e) => setCrewDraft((d) => ({ ...d, location: e.target.value }))}
                        placeholder="Location"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      />
                      <input
                        type="tel"
                        value={crewDraft.phone}
                        onChange={(e) => setCrewDraft((d) => ({ ...d, phone: e.target.value }))}
                        placeholder="Phone number"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      />
                      <input
                        type="number"
                        min={0}
                        value={crewDraft.total}
                        onChange={(e) => setCrewDraft((d) => ({ ...d, total: Number(e.target.value) }))}
                        placeholder="Crew total"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={saveCrewEdit}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-95"
                        >
                          <Check className="h-4 w-4" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCrewId(null)}
                          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      key={member.id}
                      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-300 hover:bg-white hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-sm font-bold text-white">
                            {member.name.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900">{member.name}</p>
                            <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                              <Users className="h-3 w-3" /> {member.total} crew
                            </span>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEditCrew(member)}
                            aria-label={`Edit ${member.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 active:scale-95"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCrew(member.id)}
                            aria-label={`Delete ${member.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-100 hover:text-rose-700 active:scale-95"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-3">
                        <p className="flex items-center gap-2 text-sm text-slate-600">
                          <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span className="truncate">{member.location}</span>
                        </p>
                        <a
                          href={`tel:${member.phone.replace(/[^\d+]/g, "")}`}
                          className="flex items-center gap-2 text-sm font-medium text-slate-700 transition hover:text-emerald-700"
                        >
                          <Phone className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span className="truncate">{member.phone}</span>
                        </a>
                      </div>
                    </div>
                  ),
                )}
              </div>
            )}
          </div>
        </section>

        <footer className="mt-8 border-t border-slate-200 pt-6 text-center">
          <p className="text-sm text-slate-500">
            Built by <span className="font-semibold text-slate-700">Hans</span>
          </p>
        </footer>
      </main>

      <CameraModal
        open={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={(src) => {
          const stamp = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
          addPhoto(src, `Site capture · ${stamp}`, "Progress");
        }}
      />

      <ModalShell
        open={preview !== null}
        onClose={() => setPreview(null)}
        title={preview?.label ?? "Photo"}
        subtitle={`${preview?.tag ?? ""} · ${projectLocation}`}
        accent="bg-gradient-to-br from-slate-700 to-slate-900"
      >
        {preview && (
          <img src={preview.src} alt={preview.label} className="w-full rounded-xl border border-slate-200" />
        )}
      </ModalShell>

      <ModalShell
        open={showProfile}
        onClose={() => setShowProfile(false)}
        title="HS"
        subtitle="Site Supervisor"
        accent="bg-gradient-to-br from-slate-700 to-slate-900"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 text-lg font-bold text-white">
            HS
          </div>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-base font-bold text-slate-900">
              HS <BadgeCheck className="h-4 w-4 text-sky-600" />
            </p>
            <p className="text-sm text-slate-500">Site Supervisor · Geru Construction</p>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <InfoRow icon={<User className="h-4 w-4" />} label="Role" value="Site Supervisor" />
          <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value="hs@geruconstruction.com" />
          <InfoRow icon={<Phone className="h-4 w-4" />} label="Radio" value="Channel 4 · Dispatch" />
          <InfoRow icon={<HardHat className="h-4 w-4" />} label="Assigned" value={projectLocation} />
        </div>
      </ModalShell>

      <ModalShell
        open={showLanes}
        onClose={() => setShowLanes(false)}
        title="Mile Lanes"
        subtitle={projectLocation}
        accent="bg-gradient-to-br from-amber-500 to-orange-600"
      >
        <div className="space-y-2">
          {lanes.map((lane) => (
            <div
              key={lane.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
            >
              <button type="button" onClick={() => cycleLane(lane.id)} className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-semibold text-slate-800">{lane.name}</p>
                <span
                  className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${LANE_STATUS_STYLE[lane.status]}`}
                >
                  {lane.status}
                </span>
              </button>
              <button
                type="button"
                onClick={() => removeLane(lane.id)}
                aria-label={`Remove ${lane.name}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 active:scale-95"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addLane}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" /> Add lane
        </button>
        <p className="mt-3 text-xs text-slate-500">Tap a lane to cycle its status.</p>
      </ModalShell>

      <ModalShell
        open={showTheme}
        onClose={() => setShowTheme(false)}
        title="Color Theme"
        subtitle="Pick a site palette"
        accent="bg-gradient-to-br from-emerald-500 to-teal-700"
      >
        <div className="grid grid-cols-2 gap-3">
          {THEMES.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => setTheme(t.name)}
              className={`relative overflow-hidden rounded-xl border p-3 text-left transition active:scale-[0.98] ${
                theme === t.name ? "border-slate-900 ring-2 ring-slate-900/10" : "border-slate-200 hover:border-slate-300"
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

      <ModalShell
        open={showAlarms}
        onClose={() => setShowAlarms(false)}
        title="Time"
        subtitle={`${activeAlarms} alarm${activeAlarms === 1 ? "" : "s"} · ${openReminders} reminder${openReminders === 1 ? "" : "s"}`}
        accent="bg-gradient-to-br from-sky-500 to-blue-700"
      >
        <div className="mb-4 flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-white">
          <Clock className="h-5 w-5 text-sky-300" />
          <div>
            <p className="font-mono text-2xl font-bold leading-none tabular-nums">{clockTime}</p>
            <p className="mt-0.5 text-xs text-white/70">{clock12} · {clockDate}</p>
          </div>
        </div>

        <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Volume2 className="h-3.5 w-3.5" /> Alarm sound
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SOUNDS.map((s) => (
              <div
                key={s.name}
                className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2 transition ${
                  sound === s.name ? "border-sky-500 bg-sky-50" : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSound(s.name)}
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                >
                  {sound === s.name ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                  ) : (
                    <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300" />
                  )}
                  <span className="truncate text-sm font-medium text-slate-800">{s.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playSound(s.name)}
                  aria-label={`Preview ${s.label}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-sky-100 hover:text-sky-700 active:scale-95"
                >
                  <Play className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <StickyNote className="h-3.5 w-3.5" /> Reminders
          </p>
          <div className="flex flex-col gap-2">
            <input
              type="text"
              value={newReminder}
              onChange={(e) => setNewReminder(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addReminder();
              }}
              placeholder="Reminder (e.g. Order tack coat)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            />
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={newReminderTime}
                onChange={(e) => setNewReminderTime(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
              <button
                type="button"
                onClick={addReminder}
                className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 active:scale-95"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {reminders.length === 0 && (
              <p className="py-4 text-center text-sm text-slate-500">No reminders yet. Add one above.</p>
            )}
            {reminders.map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => toggleReminder(r.id)}
                  aria-label={`Toggle ${r.text}`}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition active:scale-95 ${
                    r.done ? "border-sky-600 bg-sky-600 text-white" : "border-slate-300 bg-white hover:border-sky-400"
                  }`}
                >
                  {r.done && <Check className="h-3.5 w-3.5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-medium ${r.done ? "text-slate-400 line-through" : "text-slate-800"}`}>
                    {r.text}
                  </p>
                  <input
                    type="time"
                    value={r.time}
                    onChange={(e) => updateReminderTime(r.id, e.target.value)}
                    className="mt-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeReminder(r.id)}
                  aria-label={`Remove ${r.text}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 active:scale-95"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Set a new alarm</p>
          <div className="flex flex-col gap-2">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Alarm label (e.g. Paving check)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            />
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
              <button
                type="button"
                onClick={addAlarm}
                className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 active:scale-95"
              >
                <Plus className="h-4 w-4" /> Set
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {alarms.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500">No alarms set. Add one above.</p>
          )}
          {alarms.map((alarm) => (
            <div
              key={alarm.id}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
            >
              <button
                type="button"
                onClick={() => toggleAlarm(alarm.id)}
                aria-label={`Toggle ${alarm.label}`}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition active:scale-95 ${
                  alarm.on ? "bg-sky-600 text-white" : "bg-slate-200 text-slate-500"
                }`}
              >
                {alarm.on ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{alarm.label}</p>
                <input
                  type="time"
                  value={alarm.time}
                  onChange={(e) => updateAlarmTime(alarm.id, e.target.value)}
                  className="mt-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                />
              </div>
              <button
                type="button"
                onClick={() => removeAlarm(alarm.id)}
                aria-label={`Remove ${alarm.label}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 active:scale-95"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </ModalShell>
    </div>
  );
}

/* =========================== Small pieces =========================== */

function StatChip({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/15 px-3 py-2.5 ring-1 ring-white/20 backdrop-blur-sm">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 text-white">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-lg font-bold leading-none text-white">{value}</p>
        <p className="mt-0.5 truncate text-xs text-white/70">{label}</p>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="truncate text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

/* =========================== Camera Modal =========================== */

function CameraModal({
  open,
  onClose,
  onCapture,
}: {
  open: boolean;
  onClose: () => void;
  onCapture: (src: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nativeInputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setError(null);
    setReady(false);

    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("unsupported");
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setReady(true);
      } catch {
        if (!cancelled) {
          setError("Live camera unavailable. Use “Open device camera” below.");
        }
      }
    };

    void start();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [open, facing]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const src = canvas.toDataURL("image/jpeg", 0.85);
    onCapture(src);
    onClose();
  };

  const handleNativeFile = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onCapture(reader.result);
        onClose();
      }
    };
    reader.readAsDataURL(file);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <input
        ref={nativeInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          handleNativeFile(e.target.files);
          e.target.value = "";
        }}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-amber-500 to-orange-700 px-5 py-4 text-white">
          <div>
            <h2 className="font-serif text-lg font-bold leading-tight">Site Camera</h2>
            <p className="mt-0.5 text-xs text-white/75">Capture a photo from your device</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4">
          <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <video ref={videoRef} playsInline muted className="aspect-video w-full object-cover" />
            {!ready && !error && (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="animate-pulse text-sm text-white/70">Starting camera…</p>
              </div>
            )}
            {error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-sm text-white/80">{error}</p>
                <button
                  type="button"
                  onClick={() => nativeInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-amber-600 active:scale-95"
                >
                  <Camera className="h-4 w-4" /> Open device camera
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={capture}
              disabled={!ready}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Camera className="h-4 w-4" /> Capture
            </button>
            <button
              type="button"
              onClick={() => setFacing((f) => (f === "environment" ? "user" : "environment"))}
              disabled={!!error}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Flip
            </button>
          </div>

          <button
            type="button"
            onClick={() => nativeInputRef.current?.click()}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95"
          >
            <ImagePlus className="h-4 w-4" /> Use device camera instead
          </button>
        </div>
      </div>
    </div>
  );
}