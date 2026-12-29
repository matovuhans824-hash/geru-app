import { useEffect, useRef, useState } from "react";
import { AlarmClock, Clock, Plus, Trash2, Bell, BellOff, Check, MapPin, CalendarClock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { loadData, saveData } from "@/lib/storage";
import type { ScheduleItem } from "@/types";

const STORAGE_KEY = "geru.schedule";

const emptyForm = { label: "", time: "", zone: "", alarm: true };

function minutesUntil(time: string) {
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  const now = new Date();
  const target = new Date();
  target.setHours(h, m, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 60000);
}

export default function TimeSchedule() {
  const [items, setItems] = useState<ScheduleItem[]>(() => loadData<ScheduleItem[]>(STORAGE_KEY, []));
  const [form, setForm] = useState(emptyForm);
  const [now, setNow] = useState(new Date());
  const firedRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    saveData(STORAGE_KEY, items);
  }, [items]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Fire alarms when a scheduled time is reached
  useEffect(() => {
    const current = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    items.forEach((item) => {
      if (item.alarm && !item.done && item.time === current && !firedRef.current.has(item.id)) {
        firedRef.current.add(item.id);
        try {
          const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = 880;
          gain.gain.value = 0.15;
          osc.start();
          setTimeout(() => {
            osc.stop();
            ctx.close();
          }, 700);
        } catch {
          // audio not available
        }
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Geru Construction Alarm", { body: `${item.label} — ${item.time}` });
        }
      }
    });
  }, [now, items]);

  const addItem = () => {
    if (!form.label.trim() || !form.time) return;
    setItems([
      ...items,
      {
        id: Date.now(),
        label: form.label,
        time: form.time,
        zone: form.zone || "Site-wide",
        alarm: form.alarm,
        done: false,
      },
    ]);
    setForm(emptyForm);
  };

  const remove = (id: number) => setItems(items.filter((i) => i.id !== id));
  const toggleAlarm = (id: number) => setItems(items.map((i) => (i.id === id ? { ...i, alarm: !i.alarm } : i)));
  const toggleDone = (id: number) => setItems(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));

  const requestNotifications = () => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  };

  const clock = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const date = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

  const upcoming = items
    .filter((i) => !i.done)
    .map((i) => ({ ...i, mins: minutesUntil(i.time) }))
    .filter((i) => i.mins !== null && i.mins >= 0)
    .sort((a, b) => (a.mins as number) - (b.mins as number));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-800">Time & Schedule</h2>
          <p className="text-sm text-stone-500">Plan shift finish times and set alarms for the road crew</p>
        </div>
        <Button variant="outline" className="border-amber-400 text-amber-800 hover:bg-amber-100" onClick={requestNotifications}>
          <Bell className="mr-2 h-4 w-4" /> Enable Notifications
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-0 bg-gradient-to-br from-amber-600 to-orange-700 text-white shadow-md lg:col-span-1">
          <CardContent className="flex flex-col items-center justify-center gap-1 py-8">
            <Clock className="mb-2 h-8 w-8 text-amber-100" />
            <p className="font-mono text-4xl font-bold tabular-nums">{clock}</p>
            <p className="text-sm text-amber-100">{date}</p>
          </CardContent>
        </Card>

        <Card className="border-stone-200 shadow-sm lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base text-stone-800">
              <CalendarClock className="h-4 w-4 text-amber-600" /> Add Schedule / Alarm
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Task / Milestone</Label>
              <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Finish paving Mile 12" />
            </div>
            <div className="space-y-1.5">
              <Label>Time</Label>
              <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Mile / Zone</Label>
              <Input value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} placeholder="e.g. Mile 12" />
            </div>
            <div className="flex items-end gap-3">
              <div className="flex flex-1 items-center gap-2">
                <Switch checked={form.alarm} onCheckedChange={(v) => setForm({ ...form, alarm: v })} />
                <Label className="text-sm">Set alarm</Label>
              </div>
              <Button onClick={addItem} className="bg-amber-600 hover:bg-amber-700">
                <Plus className="mr-2 h-4 w-4" /> Add
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {upcoming.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/60 shadow-sm">
          <CardContent className="flex items-center gap-3 p-4">
            <AlarmClock className="h-5 w-5 text-amber-700" />
            <p className="text-sm text-amber-900">
              Next up: <span className="font-semibold">{upcoming[0].label}</span> at {upcoming[0].time}
              {upcoming[0].mins !== null && ` (in ${upcoming[0].mins} min)`}
            </p>
          </CardContent>
        </Card>
      )}

      {items.length === 0 ? (
        <Card className="border-dashed border-2 border-stone-300 bg-white">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100">
              <AlarmClock className="h-7 w-7 text-amber-600" />
            </div>
            <p className="font-medium text-stone-700">No schedule yet</p>
            <p className="max-w-sm text-sm text-stone-500">
              Add shift finish times and alarms above. When the time arrives, the app rings and sends a notification.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className={`border-stone-200 shadow-sm transition ${item.done ? "opacity-60" : ""}`}>
              <CardContent className="flex flex-wrap items-center gap-4 p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100">
                  <AlarmClock className="h-6 w-6 text-amber-700" />
                </div>
                <div className="min-w-40 flex-1">
                  <p className={`font-semibold text-stone-800 ${item.done ? "line-through" : ""}`}>{item.label}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-stone-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {item.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {item.zone}
                    </span>
                  </div>
                </div>
                <Badge className={`border-0 ${item.alarm ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-600"}`}>
                  {item.alarm ? "Alarm on" : "Alarm off"}
                </Badge>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" className="h-9 w-9 text-stone-500 hover:text-amber-700" onClick={() => toggleAlarm(item.id)}>
                    {item.alarm ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                  </Button>
                  <Button size="icon" variant="ghost" className="h-9 w-9 text-stone-500 hover:text-emerald-700" onClick={() => toggleDone(item.id)}>
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-9 w-9 text-stone-500 hover:text-rose-700" onClick={() => remove(item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}