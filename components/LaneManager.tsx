import { useState } from "react";
import { TrafficCone, Plus, Trash2 } from "lucide-react";
import ModalShell from "@/components/ModalShell";

export interface Lane {
  id: number;
  name: string;
  status: "Open" | "Closed" | "Paving";
}

const INITIAL: Lane[] = [
  { id: 1, name: "Northbound Lane 1", status: "Paving" },
  { id: 2, name: "Northbound Lane 2", status: "Open" },
  { id: 3, name: "Southbound Lane 1", status: "Closed" },
];

export function loadLanes(): Lane[] {
  return INITIAL;
}

const STATUS_STYLE: Record<Lane["status"], string> = {
  Open: "bg-emerald-100 text-emerald-700",
  Closed: "bg-rose-100 text-rose-700",
  Paving: "bg-amber-100 text-amber-700",
};

export default function LaneManager() {
  const [open, setOpen] = useState(false);
  const [lanes, setLanes] = useState<Lane[]>(INITIAL);

  const cycle = (id: number) => {
    setLanes((prev) =>
      prev.map((l) =>
        l.id === id
          ? { ...l, status: l.status === "Open" ? "Paving" : l.status === "Paving" ? "Closed" : "Open" }
          : l,
      ),
    );
  };

  const addLane = () => {
    setLanes((prev) => [
      ...prev,
      { id: Date.now(), name: `Lane ${prev.length + 1}`, status: "Open" },
    ]);
  };

  const removeLane = (id: number) => setLanes((prev) => prev.filter((l) => l.id !== id));

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Mile lanes"
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25 active:scale-95"
      >
        <TrafficCone className="h-5 w-5" />
      </button>

      <ModalShell
        open={open}
        onClose={() => setOpen(false)}
        title="Mile Lanes"
        subtitle="I-45 North · Segment 4"
        accent="bg-gradient-to-br from-amber-500 to-orange-600"
      >
        <div className="space-y-2">
          {lanes.map((lane) => (
            <div
              key={lane.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
            >
              <button
                type="button"
                onClick={() => cycle(lane.id)}
                className="min-w-0 flex-1 text-left"
              >
                <p className="truncate text-sm font-semibold text-slate-800">{lane.name}</p>
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[lane.status]}`}>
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
    </>
  );
}