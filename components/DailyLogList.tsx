import { CalendarDays, CloudSun, Users, Plus } from "lucide-react";

export interface DailyLog {
  id: number;
  date: string;
  weather: string;
  crew: number;
  summary: string;
  author: string;
}

export default function DailyLogList({ logs }: { logs: DailyLog[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900">Daily Logs</h2>
          <p className="text-sm text-slate-500">Field reports from the job site</p>
        </div>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-95"
        >
          <Plus className="h-4 w-4" /> New
        </button>
      </div>

      {logs.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm text-slate-500">No logs yet. Add your first field report.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {logs.map((log) => (
            <li key={log.id} className="px-5 py-4 transition hover:bg-slate-50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <CalendarDays className="h-4 w-4 text-amber-600" /> {log.date}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{log.summary}</p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                  {log.author}
                </span>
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
          ))}
        </ul>
      )}
    </section>
  );
}