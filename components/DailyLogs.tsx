import { useEffect, useState } from "react";
import { ClipboardList, Plus, Trash2, CloudSun, Users, AlertTriangle, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppTheme } from "@/components/ThemeContext";
import { loadData, saveData, uid, todayISO, formatDate } from "@/lib/storage";
import type { DailyLog } from "@/types";

const KEY = "geru.dailyLogs";

export default function DailyLogs() {
  const { tokens: t } = useAppTheme();
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: todayISO(),
    weather: "Clear",
    crewCount: "8",
    workDone: "",
    issues: "",
    author: "Hans",
  });

  useEffect(() => {
    const refresh = () => setLogs(loadData<DailyLog[]>(KEY, []));
    refresh();
    window.addEventListener("geru:update", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("geru:update", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const persist = (next: DailyLog[]) => {
    saveData(KEY, next);
    setLogs(next);
    window.dispatchEvent(new Event("geru:update"));
  };

  const submit = () => {
    if (!form.workDone.trim()) return;
    const entry: DailyLog = {
      id: uid(),
      date: form.date || todayISO(),
      weather: form.weather.trim() || "—",
      crewCount: Number(form.crewCount) || 0,
      workDone: form.workDone.trim(),
      issues: form.issues.trim(),
      author: form.author.trim() || "Hans",
      createdAt: Date.now(),
    };
    persist([entry, ...logs]);
    setForm({ date: todayISO(), weather: "Clear", crewCount: "8", workDone: "", issues: "", author: "Hans" });
    setShowForm(false);
  };

  const remove = (id: string) => persist(logs.filter((l) => l.id !== id));

  const sorted = [...logs].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">Daily Site Logs</h2>
            <p className="text-sm text-stone-500">Field reports from the crew, newest first.</p>
          </div>
          <Button
            onClick={() => setShowForm((s) => !s)}
            className={`${t.accent} ${t.accentHover} text-white shadow-md`}
          >
            {showForm ? <X className="mr-1 h-4 w-4" /> : <Plus className="mr-1 h-4 w-4" />}
            {showForm ? "Close" : "New Log"}
          </Button>
        </div>

        {showForm && (
          <Card className={`mb-6 border ${t.softBorder} shadow-md`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Create Daily Log</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="log-date">Date</Label>
                  <Input id="log-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="log-weather">Weather</Label>
                  <Input id="log-weather" value={form.weather} onChange={(e) => setForm({ ...form, weather: e.target.value })} placeholder="Clear / Rain" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="log-crew">Crew Count</Label>
                  <Input id="log-crew" type="number" min="0" value={form.crewCount} onChange={(e) => setForm({ ...form, crewCount: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="log-work">Work Completed</Label>
                <Textarea id="log-work" rows={3} value={form.workDone} onChange={(e) => setForm({ ...form, workDone: e.target.value })} placeholder="Paved 400m of lane 2, compacted sub-base..." />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="log-issues">Issues / Delays</Label>
                <Textarea id="log-issues" rows={2} value={form.issues} onChange={(e) => setForm({ ...form, issues: e.target.value })} placeholder="Optional — equipment, weather, safety..." />
              </div>
              <div className="grid gap-1.5 sm:max-w-xs">
                <Label htmlFor="log-author">Logged By</Label>
                <Input id="log-author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button onClick={submit} className={`${t.accent} ${t.accentHover} text-white`}>
                  <CheckCircle2 className="mr-1 h-4 w-4" /> Save Log
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {sorted.length === 0 ? (
          <Card className="border-dashed border-stone-300 bg-white/70">
            <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${t.chip}`}>
                <ClipboardList className="h-7 w-7" />
              </div>
              <p className="font-medium text-stone-700">No daily logs yet</p>
              <p className="max-w-sm text-sm text-stone-500">
                Record what happened on site today — weather, crew, work completed, and any issues.
              </p>
              <Button onClick={() => setShowForm(true)} className={`${t.accent} ${t.accentHover} text-white`}>
                <Plus className="mr-1 h-4 w-4" /> Create First Log
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {sorted.map((log) => (
              <Card key={log.id} className="border-stone-200 bg-white shadow-sm transition hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-base font-semibold text-stone-900">{formatDate(log.date)}</CardTitle>
                      <p className="text-xs text-stone-500">Logged by {log.author}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${t.chip} border-0`}>
                        <CloudSun className="mr-1 h-3 w-3" /> {log.weather}
                      </Badge>
                      <Badge variant="outline" className="border-stone-300">
                        <Users className="mr-1 h-3 w-3" /> {log.crewCount}
                      </Badge>
                      <button
                        onClick={() => remove(log.id)}
                        aria-label="Delete log"
                        className="rounded-md p-1.5 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">Work Completed</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-stone-700">{log.workDone}</p>
                  </div>
                  {log.issues && (
                    <div className={`rounded-lg border ${t.softBorder} ${t.softBg} p-3`}>
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                        <AlertTriangle className="h-3.5 w-3.5" /> Issues / Delays
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-stone-700">{log.issues}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <aside className="grid gap-4 self-start lg:sticky lg:top-6">
        <Card className={`border ${t.softBorder} ${t.softBg} shadow-sm`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Log Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-stone-500">Total logs</span>
              <span className="font-bold text-stone-900">{logs.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-stone-500">Avg crew</span>
              <span className="font-bold text-stone-900">
                {logs.length ? Math.round(logs.reduce((s, l) => s + l.crewCount, 0) / logs.length) : 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-stone-500">Logs with issues</span>
              <span className="font-bold text-stone-900">{logs.filter((l) => l.issues).length}</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-stone-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Site Safety Reminder</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-stone-600">
            <ul className="grid list-disc gap-1.5 pl-4">
              <li>High-vis and hard hats at all times</li>
              <li>Check in with the lane marshal before crossing</li>
              <li>Report near-misses in the daily log</li>
            </ul>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}