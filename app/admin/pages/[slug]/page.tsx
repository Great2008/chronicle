"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { JSONContent } from "@tiptap/react";
import RichEditor from "@/components/admin/RichEditor";
import { useStaff } from "@/components/admin/AdminShell";
import { sb } from "@/lib/supabase-browser";

export default function PageEditor() {
  const { slug } = useParams<{ slug: string }>();
  const staff = useStaff();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState<JSONContent | null>(null);
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    sb().from("chronicle_pages").select("title,body,body_text").eq("slug", slug).maybeSingle().then(({ data }) => {
      const p = data as { title: string; body: JSONContent | null; body_text: string | null } | null;
      if (p) { setTitle(p.title); setBody(p.body); setText(p.body_text ?? ""); }
      else setMsg({ ok: false, text: "Page not found." });
      setLoaded(true);
    });
  }, [slug]);

  async function save() {
    if (!title.trim()) { setMsg({ ok: false, text: "Add a title." }); return; }
    setBusy(true); setMsg(null);
    const { data: u } = await sb().auth.getUser();
    const { error } = await sb().from("chronicle_pages").update({
      title: title.trim(), body, body_text: text, updated_at: new Date().toISOString(), updated_by: u.user?.id ?? null,
    }).eq("slug", slug);
    setBusy(false);
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Saved. The page updates on the site within a minute." });
  }

  if (!staff.isEditor) return <p>Only editors can edit site pages.</p>;
  if (!loaded) return <p>Loading…</p>;

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link href="/admin/pages" className="text-sm text-gold">Back to pages</Link>
        <a href={`/${slug}`} target="_blank" className="text-sm text-gold">View on site</a>
      </div>
      <label className="block text-sm font-medium">Title
        <input className="mt-1 w-full border border-forest/25 bg-white px-3 py-2 font-serif text-xl"
          value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <RichEditor value={body} onChange={(json, t) => { setBody(json); setText(t); }} />
      {msg && <p className={`text-sm p-3 border ${msg.ok ? "border-forest/30 bg-white" : "border-red-300 bg-red-50 text-red-800"}`}>{msg.text}</p>}
      <button disabled={busy} onClick={save} className="bg-forest text-ivory px-4 py-2 font-semibold disabled:opacity-60">
        {busy ? "Saving…" : "Save page"}
      </button>
    </div>
  );
}
