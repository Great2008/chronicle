"use client";
import { useEffect, useState } from "react";
import { useStaff } from "@/components/admin/AdminShell";
import { sb, slugify } from "@/lib/supabase-browser";

type Author = {
  id: string; name: string; slug: string; designation: string | null;
  bio: string | null; photo_url: string | null;
};
const BLANK = { name: "", designation: "", bio: "", photo_url: "" };
const input = "w-full border border-forest/25 bg-white px-3 py-2 text-sm";

export default function Authors() {
  const staff = useStaff();
  const [rows, setRows] = useState<Author[] | null>(null);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(BLANK);
  const [msg, setMsg] = useState("");

  function load() {
    sb().from("chronicle_authors").select("*").order("name").then(({ data }) => setRows((data ?? []) as Author[]));
  }
  useEffect(load, []);

  function open(a: Author | null) {
    setMsg("");
    setEditing(a ? a.id : "new");
    setForm(a ? { name: a.name, designation: a.designation ?? "", bio: a.bio ?? "", photo_url: a.photo_url ?? "" } : BLANK);
  }

  async function save() {
    setMsg("");
    const payload = {
      name: form.name.trim(), designation: form.designation.trim() || null,
      bio: form.bio.trim() || null, photo_url: form.photo_url.trim() || null,
    };
    const c = sb().from("chronicle_authors");
    const { error } = editing === "new"
      ? await c.insert({ ...payload, slug: slugify(form.name) })
      : await c.update(payload).eq("id", editing as string);
    if (error) { setMsg(error.code === "23505" ? "An author with that name already exists." : error.message); return; }
    setEditing(null); load();
  }

  async function remove(a: Author) {
    if (!window.confirm(`Remove ${a.name}? Their articles stay, without an author name.`)) return;
    const { error } = await sb().from("chronicle_authors").delete().eq("id", a.id);
    if (error) setMsg(error.message); else load();
  }

  if (!staff.isEditor) return <p>Only editors can manage authors.</p>;

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-forest">Authors</h1>
        <button onClick={() => open(null)} className="bg-gold text-forest-deep px-4 py-2 font-semibold">Add author</button>
      </div>

      {editing && (
        <div className="bg-white border border-gold/60 p-4 space-y-3">
          <p className="font-semibold text-forest">{editing === "new" ? "New author" : "Edit author"}</p>
          <input className={input} placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={input} placeholder="Title or role, e.g. Correspondent, Lagos" value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          <textarea className={input} rows={3} placeholder="Short biography" value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          <input className={input} placeholder="Photo link (optional)" value={form.photo_url}
            onChange={(e) => setForm({ ...form, photo_url: e.target.value })} />
          {msg && <p className="text-sm text-red-700">{msg}</p>}
          <div className="flex gap-2">
            <button onClick={save} disabled={!form.name.trim()} className="bg-forest text-ivory px-4 py-2 disabled:opacity-50">Save author</button>
            <button onClick={() => setEditing(null)} className="border border-forest px-4 py-2">Cancel</button>
          </div>
        </div>
      )}

      {rows === null ? <p>Loading…</p> : rows.length === 0 ? <p className="text-charcoal/60">No authors yet.</p> : (
        <ul className="divide-y divide-forest/10 bg-white border border-forest/15">
          {rows.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-4 py-3">
              {a.photo_url ? <img src={a.photo_url} alt="" className="h-10 w-10 rounded-full object-cover" />
                : <div className="h-10 w-10 rounded-full bg-forest/10" />}
              <div className="flex-1 min-w-0">
                <p className="font-medium">{a.name}</p>
                {a.designation && <p className="text-xs text-charcoal/60">{a.designation}</p>}
              </div>
              <button onClick={() => open(a)} className="text-sm text-gold">Edit</button>
              <button onClick={() => remove(a)} className="text-sm text-red-700">Remove</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
