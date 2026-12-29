import { useState } from "react";
import { Bell, BellRing, Plus, Trash2 } from "lucide-react";
import ModalShell from "@/components/ModalShell";

interface Alarm {
  id: number;
  label: string;
  time: string;
  on: boolean;
}

const INITIAL: Alarm[] = [
  { id: 1, label: "Crew safety briefing", time: "06:30", on: true },
  { id: 2, label: "Paving window opens", time: "09:00", on: true },
  { id: 3, label: "Lane closure check", time: "14:00", on: false },
];

export default function TimeAlarmBell() {
  const [open, setOpen] = useState(false);
  const [alarms, setAlarms] = useState<Alarm[]>(INITIAL);

  const toggle = (id: number) =>
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, on: !a.on } : a)));

  const addAlarm = () =>
    setAlarms((prev) => [
      ...prev,
      { id: Date.now(), label: "New reminder", time: "12:00", on: true },
    ]);

  const removeAlarm = (id: number) => setAlarms((prev) => prev.filter((a) => a.id !== id));

  const activeCount = alarms.filter((a) => a.on).length;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Time alarms"
        className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25 active:scale-95"
      >
        {activeCount > 0 ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
        {activeCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-xs font-bold text-white ring-2 ring-white/40">
            {activeCount}
          </span>
        )}
      </button>

      <ModalShell
        open={open}
        onClose={() => setOpen(false)}
        title="Time Alarms"
        subtitle={`${activeCount} active reminder${activeCount === 1 ? "" : "s"}`}
        accent="bg-gradient-to-br from-sky-500 to-blue-700"
      >
        <div className="space-y-2">
          {alarms.map((alarm) => (
            <div
              key={alarm.id}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
            >
              <button
                type="button"
                onClick={() => toggle(alarm.id)}
                aria-label={`Toggle ${alarm.label}`}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition active:scale-95 ${
                  alarm.on ? "bg-sky-600 text-white" : "bg-slate-200 text-slate-500"
                }`}
              >
                {alarm.on ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{alarm.label}</p>
                <p className="text-xs text-slate-500">{alarm.time}</p>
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
        <button
          type="button"
          onClick={addAlarm}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" /> Add reminder
        </button>
      </ModalShell>
    </>
  );
}