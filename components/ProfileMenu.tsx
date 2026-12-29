import { useState } from "react";
import { User, Mail, Phone, BadgeCheck, HardHat } from "lucide-react";
import ModalShell from "@/components/ModalShell";

export default function ProfileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="HS profile"
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-sm font-bold ring-1 ring-white/30 transition hover:bg-white/30 active:scale-95"
      >
        HS
      </button>

      <ModalShell
        open={open}
        onClose={() => setOpen(false)}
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
          <Row icon={<User className="h-4 w-4" />} label="Role" value="Site Supervisor" />
          <Row icon={<Mail className="h-4 w-4" />} label="Email" value="hs@geruconstruction.com" />
          <Row icon={<Phone className="h-4 w-4" />} label="Radio" value="Channel 4 · Dispatch" />
          <Row icon={<HardHat className="h-4 w-4" />} label="Assigned" value="I-45 North · Segment 4" />
        </div>
      </ModalShell>
    </>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
        <p className="truncate text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  );
}