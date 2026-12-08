"use client";
import { useEffect, useState } from "react";
import { useStaff } from "@/components/admin/AdminShell";
import { sb, slugify } from "@/lib/supabase-browser";

type Dept = {
  id: string; name: string; slug: string; description: string | null;
  cover_url: string | null; sort_order: number; is_active: boolean;
};
const input = "w-full border border-forest/25 bg-white px-3 py-2 text-sm";

function DeptRow({ d, onSaved }: { d: Dept; onSaved: () => void }) {
  const [v, setV] = useState(d);
  const [note, setNote] = useState("");
  const changed = JSON.stringify(v) !== JSON.stringify(d);

  async function save() {
    setNote("");
    const { error } = await sb().from("chronicle_departments").update({
      name: v.name.trim(), description: v.description?.trim() || null, cover_url: v.cover_url?.trim() || null,
      sort_order: v.sort_order, is_active: v.is_active,
    }).eq("id", d.id);
    if (error) setNote(error.message); else { setNote("Saved."); onSaved(); }
  }

  return (
    <li className="bg-white border border-forest/15 p-4 space-y-2">
      <div className="flex gap-2">
        <input className={`${input} w-20`} type="number" aria-label="Order" value={v.sort_order}
          onChange={(e) => setV({ ...v, sort_order: Number(e.target.value) })} />
        <input className={`${input} font-semibold`} aria-label="Name" value={v.name}
          onChange={(e) => setV({ ...v, name: e.target.value })} />
      </div>
      <textarea className={input} rows={2} placeholder="Description" value={v.description ?? ""}
        onChange={(e) => setV({ ...v, description: e.target.value })} />
      <input className={input} placeholder="Cover image link (optional)" value={v.cover_url ?? ""}
        onChange={(e) => setV({ ...v, cover_url: e.target.value })} />
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={v.is_active} onChange={(e) => setV({ ...v, is_active: e.target.checked })} />
          Shown on the site
        </label>
        <span className="text-charcoal/50">/section/{d.slug}</span>
        <button disabled={!changed || !v.name.trim()} onClick={save}
          className="bg-forest text-ivory px-3 py-1.5 disabled:opacity-40">Save</button>
      </div>
      {note && <p className="text-xs text-charcoal/70">{note}</p>}
    </li>
  );
}

export default function Departments() {
  const staff = useStaff();
  const [rows, setRows] = useState<Dept[] | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function load() {
    sb().from("chronicle_departments").select("*").order("sort_order")
      .then(({ data }) => setRows((data ?? []) as Dept[]));
  }
  useEffect(load, []);

  async function add() {
    setError("");
    const slug = slugify(name);
    if (!slug) return;
    const next = (rows?.reduce((m, r) => Math.max(m, r.sort_order), 0) ?? 0) + 1;
    const { error } = await sb().from("chronicle_departments").insert({ name: name.trim(), slug, sort_order: next });
    if (error) setError(error.code === "23505" ? "A department with that name already exists." : error.message);
    else { setName(""); load(); }
  }

  if (!staff.isEditor) return <p>Only editors can manage departments.</p>;

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest">Departments</h1>
        <p className="text-sm text-charcoal/60">Lower numbers appear first. Unticked departments are hidden from the site.</p>
      </div>
      <div className="flex gap-2">
        <input className={input} placeholder="New department name" value={name} onChange={(e) => setName(e.target.value)} />
        <button onClick={add} disabled={!name.trim()} className="bg-gold text-forest-deep px-4 font-semibold disabled:opacity-50">Add</button>
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
      {rows === null ? <p>Loading…</p> : (
        <ul className="space-y-3">{rows.map((d) => <DeptRow key={`${d.id}-${d.sort_order}-${d.name}`} d={d} onSaved={load} />)}</ul>
      )}
    </div>
  );
}
