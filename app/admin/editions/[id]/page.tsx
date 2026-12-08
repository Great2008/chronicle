"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useStaff } from "@/components/admin/AdminShell";
import { sb, slugify } from "@/lib/supabase-browser";

type Pub = { id: string; title: string; department: { name: string } | null };
type Item = { article_id: string; title: string; section: string };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const input = "mt-1 w-full border border-forest/25 bg-white px-3 py-2";

export default function EditionEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const staff = useStaff();
  const now = new Date();

  const [f, setF] = useState({
    title: "", slug: "", volume: "1", issue: "1", month: String(now.getMonth() + 1), year: String(now.getFullYear()),
    cover_url: "", description: "", intro: "",
  });
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [status, setStatus] = useState("draft");
  const [slug, setSlug] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [pubs, setPubs] = useState<Pub[]>([]);
  const [loaded, setLoaded] = useState(isNew);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = sb();
    c.from("chronicle_articles").select("id,title,department:chronicle_departments(name)")
      .eq("status", "published").order("published_at", { ascending: false }).limit(200)
      .then(({ data }) => setPubs((data ?? []) as unknown as Pub[]));
    if (isNew) return;
    Promise.all([
      c.from("chronicle_editions").select("*").eq("id", id).maybeSingle(),
      c.from("chronicle_edition_articles").select("article_id,section,article:chronicle_articles(title)")
        .eq("edition_id", id).order("sort_order"),
    ]).then(([ed, rows]) => {
      const e = ed.data as Record<string, unknown> | null;
      if (!e) { setMsg({ ok: false, text: "Edition not found." }); setLoaded(true); return; }
      const str = (k: string) => (e[k] == null ? "" : String(e[k]));
      setF({ title: str("title"), slug: str("slug"), volume: str("volume"), issue: str("issue"), month: str("month"),
        year: str("year"), cover_url: str("cover_url"), description: str("description"), intro: str("intro") });
      setSlug(str("slug"));
      setStatus(str("status"));
      const r = (rows.data ?? []) as unknown as { article_id: string; section: string | null; article: { title: string } | null }[];
      setItems(r.map((x) => ({ article_id: x.article_id, title: x.article?.title ?? "(unavailable)", section: x.section ?? "" })));
      setLoaded(true);
    });
  }, [id, isNew]);

  function addArticle(articleId: string) {
    const p = pubs.find((x) => x.id === articleId);
    if (!p || items.some((i) => i.article_id === articleId)) return;
    setItems([...items, { article_id: p.id, title: p.title, section: p.department?.name ?? "" }]);
  }
  function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
  }

  async function save(nextStatus: string) {
    setMsg(null);
    if (!f.title.trim()) { setMsg({ ok: false, text: "Add a title." }); return; }
    if (nextStatus === "published" && items.length === 0) { setMsg({ ok: false, text: "Add at least one article before publishing." }); return; }
    setBusy(true);
    const payload = {
      title: f.title.trim(), slug: f.slug || slugify(f.title), volume: Number(f.volume), issue: Number(f.issue),
      month: f.month ? Number(f.month) : null, year: f.year ? Number(f.year) : null,
      cover_url: f.cover_url.trim() || null, description: f.description.trim() || null, intro: f.intro.trim() || null,
      status: nextStatus,
    };
    const c = sb();
    const res = isNew
      ? await c.from("chronicle_editions").insert(payload).select("id,slug,status").single()
      : await c.from("chronicle_editions").update(payload).eq("id", id).select("id,slug,status").single();
    if (res.error) {
      setBusy(false);
      setMsg({ ok: false, text: res.error.code === "23505"
        ? "That volume and issue number, or that web address, is already used by another edition." : res.error.message });
      return;
    }
    const saved = res.data as { id: string; slug: string; status: string };
    await c.from("chronicle_edition_articles").delete().eq("edition_id", saved.id);
    if (items.length) {
      const { error } = await c.from("chronicle_edition_articles").insert(items.map((it, i) => ({
        edition_id: saved.id, article_id: it.article_id, section: it.section.trim() || null, sort_order: i,
      })));
      if (error) { setBusy(false); setMsg({ ok: false, text: `Edition saved, but its articles weren’t: ${error.message}` }); return; }
    }
    setBusy(false);
    setStatus(saved.status);
    setSlug(saved.slug);
    setMsg({ ok: true, text: saved.status === "published"
      ? "Published. The edition page and PDF will be ready within a few minutes." : "Saved as draft." });
    if (isNew) router.replace(`/admin/editions/${saved.id}`);
  }

  if (!staff.isEditor) return <p>Only editors can manage editions.</p>;
  if (!loaded) return <p>Loading…</p>;

  const available = pubs.filter((p) => !items.some((i) => i.article_id === p.id));
  const primary = "bg-forest text-ivory px-4 py-2 font-semibold disabled:opacity-60";
  const secondary = "border border-forest px-4 py-2 disabled:opacity-60";

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link href="/admin/editions" className="text-sm text-gold">Back to editions</Link>
        <span className="text-sm bg-white border border-forest/20 px-2 py-1">{status === "published" ? "Published" : "Draft"}</span>
      </div>

      <fieldset disabled={busy} className="space-y-4">
        <label className="block text-sm font-medium">Title
          <input className={`${input} font-serif text-xl`} placeholder="e.g. The Chronicle, January 2027" value={f.title}
            onChange={(e) => setF({ ...f, title: e.target.value, slug: slugTouched ? f.slug : slugify(e.target.value) })} />
        </label>
        <label className="block text-sm font-medium">Web address
          <input className={input} value={f.slug} onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: slugify(e.target.value) }); }} />
          <span className="block text-xs text-charcoal/55 mt-1">chronicle.ccgworld.org/editions/{f.slug || "…"}</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <label className="block text-sm font-medium">Volume
            <input type="number" min={1} className={input} value={f.volume} onChange={(e) => setF({ ...f, volume: e.target.value })} /></label>
          <label className="block text-sm font-medium">Issue
            <input type="number" min={1} className={input} value={f.issue} onChange={(e) => setF({ ...f, issue: e.target.value })} /></label>
          <label className="block text-sm font-medium">Month
            <select className={input} value={f.month} onChange={(e) => setF({ ...f, month: e.target.value })}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select></label>
          <label className="block text-sm font-medium">Year
            <input type="number" className={input} value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })} /></label>
        </div>
        <label className="block text-sm font-medium">Cover image link
          <input className={input} value={f.cover_url} onChange={(e) => setF({ ...f, cover_url: e.target.value })} />
          <span className="block text-xs text-charcoal/55 mt-1">Portrait JPG or PNG works best. Leave empty for the green masthead cover.</span>
        </label>
        <label className="block text-sm font-medium">Short description
          <textarea rows={2} className={input} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
        <label className="block text-sm font-medium">From the editor
          <textarea rows={6} className={input} value={f.intro} onChange={(e) => setF({ ...f, intro: e.target.value })} />
          <span className="block text-xs text-charcoal/55 mt-1">Leave a blank line between paragraphs.</span>
        </label>

        <div className="bg-white border border-forest/15 p-4 space-y-3">
          <p className="font-semibold text-forest">Articles in this edition</p>
          {items.length === 0 && <p className="text-sm text-charcoal/60">No articles added yet.</p>}
          <ol className="space-y-2">
            {items.map((it, i) => (
              <li key={it.article_id} className="border border-forest/15 p-2">
                <div className="flex items-start gap-2">
                  <span className="text-sm text-charcoal/50 w-5">{i + 1}</span>
                  <span className="flex-1 text-sm font-medium">{it.title}</span>
                  <button type="button" onClick={() => move(i, -1)} className="px-2 border border-forest/20" aria-label="Move up">↑</button>
                  <button type="button" onClick={() => move(i, 1)} className="px-2 border border-forest/20" aria-label="Move down">↓</button>
                  <button type="button" onClick={() => setItems(items.filter((_, k) => k !== i))} className="px-2 text-red-700">Remove</button>
                </div>
                <input className="mt-2 w-full border border-forest/20 px-2 py-1 text-sm" placeholder="Section heading"
                  value={it.section} onChange={(e) => setItems(items.map((x, k) => k === i ? { ...x, section: e.target.value } : x))} />
              </li>
            ))}
          </ol>
          <select className={input} value="" onChange={(e) => addArticle(e.target.value)}>
            <option value="">Add a published article…</option>
            {available.map((p) => <option key={p.id} value={p.id}>{p.title}{p.department ? ` (${p.department.name})` : ""}</option>)}
          </select>
        </div>
      </fieldset>

      {msg && <p className={`text-sm p-3 border ${msg.ok ? "border-forest/30 bg-white" : "border-red-300 bg-red-50 text-red-800"}`}>{msg.text}</p>}

      <div className="flex flex-wrap gap-2 border-t border-forest/15 pt-4">
        {status === "published" ? (<>
          <button disabled={busy} className={primary} onClick={() => save("published")}>Update</button>
          <button disabled={busy} className={secondary} onClick={() => save("draft")}>Unpublish</button>
          <a href={`/editions/${slug}`} target="_blank" className="px-4 py-2 text-gold">View</a>
          <a href={`/editions/${slug}/pdf`} target="_blank" className="px-4 py-2 text-gold">PDF</a>
        </>) : (<>
          <button disabled={busy} className={primary} onClick={() => save("published")}>Publish</button>
          <button disabled={busy} className={secondary} onClick={() => save("draft")}>Save draft</button>
        </>)}
      </div>
    </div>
  );
}
