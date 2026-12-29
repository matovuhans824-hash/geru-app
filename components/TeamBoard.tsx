import { useEffect, useState } from "react";
import { Users, Plus, Trash2, Phone, HardHat, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAppTheme } from "@/components/ThemeContext";
import { loadData, saveData, uid } from "@/lib/storage";
import type { Member } from "@/types";

const KEY = "geru.team";

const STATUS: Record<Member["status"], { label: string; cls: string }> = {
  "on-site": { label: "On Site", cls: "bg-emerald-100 text-emerald-800" },
  break: { label: "On Break", cls: "bg-amber-100 text-amber-800" },
  "off-site": { label: "Off Site", cls: "bg-stone-200 text-stone-700" },
};

export default function TeamBoard() {
  const { tokens: t } = useAppTheme();
  const [team, setTeam] = useState<Member[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", trade: "", phone: "", status: "on-site" as Member["status"] });

  useEffect(() => {
    const refresh = () => setTeam(loadData<Member[]>(KEY, []));
    refresh();
    window.addEventListener("geru:update", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("geru:update", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const persist = (next: Member[]) => {
    saveData(KEY, next);
    setTeam(next);
    window.dispatchEvent(new Event("geru:update"));
  };

  const submit = () => {
    if (!form.name.trim()) return;
    const member: Member = {
      id: uid(),
      name: form.name.trim(),
      role: form.role.trim() || "Crew",
      trade: form.trade.trim() || "General",
      phone: form.phone.trim(),
      status: form.status,
    };
    persist([...team, member]);
    setForm({ name: "", role: "", trade: "", phone: "", status: "on-site" });
    setShowForm(false);
  };

  const cycleStatus = (id: string) => {
    const order: Member["status"][] = ["on-site", "break", "off-site"];
    persist(
      team.map((m) => (m.id === id ? { ...m, status: order[(order.indexOf(m.status) + 1) % order.length] } : m))
    );
  };

  const remove = (id: string) => persist(team.filter((m) => m.id !== id));

  const initials = (name: string) =>
    name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">Crew & Team</h2>
            <p className="text-sm text-stone-500">Tap a status badge to cycle it. Everyone stays connected.</p>
          </div>
          <Button onClick={() => setShowForm((s) => !s)} className={`${t.accent} ${t.accentHover} text-white shadow-md`}>
            {showForm ? <X className="mr-1 h-4 w-4" /> : <Plus className="mr-1 h-4 w-4" />}
            {showForm ? "Close" : "Add Member"}
          </Button>
        </div>

        {showForm && (
          <Card className={`mb-6 border ${t.softBorder} shadow-md`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Add Crew Member</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="m-name">Full Name</Label>
                  <Input id="m-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="m-role">Role</Label>
                  <Input id="m-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Foreman" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="m-trade">Trade</Label>
                  <Input id="m-trade" value={form.trade} onChange={(e) => setForm({ ...form, trade: e.target.value })} placeholder="Paving" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="m-phone">Phone</Label>
                  <Input id="m-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="555-0100" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button onClick={submit} className={`${t.accent} ${t.accentHover} text-white`}>
                  <CheckCircle2 className="mr-1 h-4 w-4" /> Add to Crew
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {team.length === 0 ? (
          <Card className="border-dashed border-stone-300 bg-white/70">
            <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${t.chip}`}>
                <Users className="h-7 w-7" />
              </div>
              <p className="font-medium text-stone-700">No crew added yet</p>
              <p className="max-w-sm text-sm text-stone-500">Build your roster so the whole team knows who's on the job.</p>
              <Button onClick={() => setShowForm(true)} className={`${t.accent} ${t.accentHover} text-white`}>
                <Plus className="mr-1 h-4 w-4" /> Add First Member
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {team.map((m) => (
              <Card key={m.id} className="border-stone-200 bg-white shadow-sm transition hover:shadow-md">
                <CardContent className="flex items-center gap-3 pt-6">
                  <Avatar className="h-11 w-11">
                    <AvatarFallback className={`${t.chip} font-semibold`}>{initials(m.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-stone-900">{m.name}</p>
                    <p className="truncate text-xs text-stone-500">{m.role} · {m.trade}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <button onClick={() => cycleStatus(m.id)} aria-label="Cycle status">
                        <Badge className={`${STATUS[m.status].cls} cursor-pointer border-0`}>{STATUS[m.status].label}</Badge>
                      </button>
                      {m.phone && (
                        <span className="flex items-center gap-1 text-xs text-stone-500">
                          <Phone className="h-3 w-3" /> {m.phone}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => remove(m.id)}
                    aria-label="Remove member"
                    className="rounded-md p-1.5 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <aside className="grid gap-4 self-start lg:sticky lg:top-6">
        <Card className={`border ${t.softBorder} ${t.softBg} shadow-sm`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Crew Status</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            {(["on-site", "break", "off-site"] as Member["status"][]).map((s) => (
              <div key={s} className="flex items-center justify-between">
                <span className="text-stone-500">{STATUS[s].label}</span>
                <span className="font-bold text-stone-900">{team.filter((m) => m.status === s).length}</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="border-stone-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <HardHat className="h-4 w-4" /> Toolbox Talk
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-stone-600">
            Daily 7:00 AM huddle at the site trailer. Confirm lane closures and traffic control before work begins.
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}