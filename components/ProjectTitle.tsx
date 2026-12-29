import { useEffect, useRef, useState } from "react";
import { Pencil, Check, X } from "lucide-react";
import { loadData, saveData } from "@/lib/storage";

const STORAGE_KEY = "geru.projectTitle";
const DEFAULT_TITLE = "Highway 12 Resurfacing";

export function loadProjectTitle(): string {
  return loadData<string>(STORAGE_KEY, DEFAULT_TITLE) || DEFAULT_TITLE;
}

export default function ProjectTitle() {
  const [title, setTitle] = useState<string>(() => loadProjectTitle());
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const refresh = () => setTitle(loadProjectTitle());
    window.addEventListener("geru:update", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("geru:update", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const startEdit = () => {
    setDraft(title);
    setEditing(true);
  };

  const commit = () => {
    const next = draft.trim() || DEFAULT_TITLE;
    saveData(STORAGE_KEY, next);
    setTitle(next);
    setEditing(false);
    window.dispatchEvent(new Event("geru:update"));
  };

  const cancel = () => {
    setDraft(title);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") cancel();
          }}
          placeholder="Project name"
          className="w-40 rounded-md bg-white/20 px-2 py-1 text-sm text-white placeholder-white/60 outline-none ring-1 ring-white/40 focus:ring-2 focus:ring-white sm:w-64"
        />
        <button
          onClick={commit}
          aria-label="Save project name"
          className="flex h-7 w-7 items-center justify-center rounded-md bg-white/20 text-white transition hover:bg-white/30"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          onClick={cancel}
          aria-label="Cancel"
          className="flex h-7 w-7 items-center justify-center rounded-md bg-white/20 text-white transition hover:bg-white/30"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={startEdit}
      className="group flex items-center gap-1.5 text-left text-xs text-white/80 transition hover:text-white sm:text-sm"
      aria-label="Edit project name"
    >
      <span className="truncate">Road Works Command Center · {title}</span>
      <Pencil className="h-3.5 w-3.5 shrink-0 opacity-70 transition group-hover:opacity-100" />
    </button>
  );
}