"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useStaff } from "@/components/admin/AdminShell";
import { sb, slugify } from "@/lib/supabase-browser";

type P = { key: string; image_url: string; caption: string; credit: string };
const input = "mt-1 w-full border border-forest/25 bg-white px-3 py-2";
const newKey = () => Math.random().toString(36).slice(2);

export default function AlbumEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const staff = useStaff();

  const [f, setF] = useState({ title: "", slug: "", description: "", event_date: "", location: "", photographer: "", cover_url: "" });
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [status, setStatus] = useState("draft");
  const [slug, setSlug] = useState("");
  const [photos, setPhotos] = useState<P[]>([]);
  const [paste, setPaste] = useState("");
  const [loaded, setLoaded] = useState(isNew);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isNew) return;
    const c = sb();
    Promise.all([
      c.from("chronicle_albums").select("*").eq("id", id).maybeSingle(),
      c.from("chronicle_photos").select("image_url,caption,credit").eq("album_id", id).order("sort_order"),
    ]).then(([al, ph]) => {
      const a = al.data as Record<string, unknown> | null;
      if (!a) { setMsg({ ok: false, text: "Album not found." }); setLoaded(true); return; }
      const str = (k: string) => (a[k] == null ? "" : String(a[k]));
      setF({ title: str("title"), slug: str("slug"), description: str("description"), event_date: str("event_date"),
        location: str("location"), photographer: str("photographer"), cover_url: str("cover_url") });
      setSlug(str("slug")); setStatus(str("status"));
      const rows = (ph.data ?? []) as { image_url: string; caption: string | null; credit: string | null }[];
      setPhotos(rows.map((r) => ({ key: newKey(), image_url: r.image_url, caption: r.caption ?? "", credit: r.credit ?? "" })));
      setLoaded(true);
    });
  }, [id, isNew]);

  function addPasted() {
    const links = paste.split(/\s+/).map((s) => s.trim()).filter((s) => /^https?:\/\//i.test(s));
    if (!links.length) { setMsg({ ok: false, text: "Paste image links starting with https://" }); return; }
    setPhotos([...photos, ...links.map((l) => ({ key: newKey(), image_url: l, caption: "", credit: f.photographer }))]);
    setPaste(""); setMsg(null);
  }
  const update = (i: number, k: "caption" | "credit", v: string) =>
    setPhotos(photos.map((p, j) => (j === i ? { ...p, [k]: v } : p)));
  function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= photos.length) return;
    const next = [...photos]; [next[i], next[j]] = [next[j], next[i]]; setPhotos(next);
  }

  async function save(nextStatus: string) {
    setMsg(null);
    if (!f.title.trim()) { setMsg({ ok: false, text: "Add a title." }); return; }
    if (nextStatus === "published" && !photos.length) { setMsg({ ok: false, text: "Add at least one photo before publishing." }); return; }
    setBusy(true);
    const payload = {
      title: f.title.trim(), slug: f.slug || slugify(f.title), description: f.description.trim() || null,
      event_date: f.event_date || null, location: f.location.trim() || null, photographer: f.photographer.trim() || null,
      cover_url: f.cover_url.trim() || photos[0]?.image_url || null, status: nextStatus,
    };
    const c = sb();
    const res = isNew
      ? await c.from("chronicle_albums").insert(payload).select("id,slug,status,cover_url").single()
      : await c.from("chronicle_albums").update(payload).eq("id", id).select("id,slug,status,cover_url").single();
    if (res.error) {
      setBusy(false);
      setMsg({ ok: false, text: res.error.code === "23505" ? "Another album already uses this web address." : res.error.message });
      return;
    }
    const saved = res.data as { id: string; slug: string; status: string; cover_url: string | null };
    await c.from("chronicle_photos").delete().eq("album_id", saved.id);
    if (photos.length) {
      const { error } = await c.from("chronicle_photos").insert(photos.map((p, i) => ({
        album_id: saved.id, image_url: p.image_url, caption: p.caption.trim() || null, credit: p.credit.trim() || null, sort_order: i,
      })));
      if (error) { setBusy(false); setMsg({ ok: false, text: `Album saved, but its photos weren’t: ${error.message}` }); return; }
    }
    setBusy(false);
    setStatus(saved.status); setSlug(saved.slug); setF((x) => ({ ...x, cover_url: saved.cover_url ?? "" }));
    setMsg({ ok: true, text: saved.status === "published" ? "Published. It will appear in the Gallery within a minute." : "Saved as draft." });
    if (isNew) router.replace(`/admin/gallery/${saved.id}`);
  }

  async function remove() {
    if (!window.confirm("Delete this album and its photo list? The images themselves stay where they are hosted.")) return;
    const { error } = await sb().from("chronicle_albums").delete().eq("id", id);
    if (error) setMsg({ ok: false, text: error.message }); else router.replace("/admin/gallery");
  }

  if (!staff.isEditor) return <p>Only editors can manage the gallery.</p>;
  if (!loaded) return <p>Loading…</p>;

  const primary = "bg-forest text-ivory px-4 py-2 font-semibold disabled:opacity-60";
  const secondary = "border border-forest px-4 py-2 disabled:opacity-60";

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link href="/admin/gallery" className="text-sm text-gold">Back to gallery</Link>
        <span className="text-sm bg-white border border-forest/20 px-2 py-1">{status === "published" ? "Published" : "Draft"}</span>
      </div>

      <fieldset disabled={busy} className="space-y-4">
        <label className="block text-sm font-medium">Album title
          <input className={`${input} font-serif text-xl`} value={f.title}
            onChange={(e) => setF({ ...f, title: e.target.value, slug: slugTouched ? f.slug : slugify(e.target.value) })} />
        </label>
        <label className="block text-sm font-medium">Web address
          <input className={input} value={f.slug} onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: slugify(e.target.value) }); }} />
          <span className="block text-xs text-charcoal/55 mt-1">chronicle.ccgworld.org/gallery/{f.slug || "…"}</span>
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium">Event date
            <input type="date" className={input} value={f.event_date} onChange={(e) => setF({ ...f, event_date: e.target.value })} /></label>
          <label className="block text-sm font-medium">Place
            <input className={input} value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></label>
          <label className="block text-sm font-medium">Photographer
            <input className={input} value={f.photographer} onChange={(e) => setF({ ...f, photographer: e.target.value })} /></label>
        </div>
        <label className="block text-sm font-medium">Description
          <textarea rows={3} className={input} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>

        <div className="bg-white border border-forest/15 p-4 space-y-3">
          <p className="font-semibold text-forest">Photos ({photos.length})</p>
          <textarea rows={3} className={input} placeholder="Paste image links here, one per line" value={paste}
            onChange={(e) => setPaste(e.target.value)} />
          <button type="button" onClick={addPasted} disabled={!paste.trim()} className={secondary}>Add photos</button>
          <p className="text-xs text-charcoal/55">New photos get the album’s photographer as their credit. The first photo becomes the cover unless you choose one.</p>

          <ol className="space-y-3">
            {photos.map((p, i) => (
              <li key={p.key} className="border border-forest/15 p-2">
                <div className="flex gap-3">
                  <img src={p.image_url} alt="" className="h-20 w-20 shrink-0 object-cover bg-forest/10" />
                  <div className="flex-1 space-y-1.5">
                    <input className="w-full border border-forest/20 px-2 py-1 text-sm" placeholder="Caption"
                      value={p.caption} onChange={(e) => update(i, "caption", e.target.value)} />
                    <input className="w-full border border-forest/20 px-2 py-1 text-sm" placeholder="Photo credit"
                      value={p.credit} onChange={(e) => update(i, "credit", e.target.value)} />
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <button type="button" onClick={() => move(i, -1)} className="px-2 border border-forest/20" aria-label="Move up">↑</button>
                  <button type="button" onClick={() => move(i, 1)} className="px-2 border border-forest/20" aria-label="Move down">↓</button>
                  {f.cover_url === p.image_url ? <span className="text-gold">Cover</span> : (
                    <button type="button" onClick={() => setF({ ...f, cover_url: p.image_url })} className="text-gold">Make cover</button>
                  )}
                  <button type="button" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} className="ml-auto text-red-700">Remove</button>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </fieldset>

      {msg && <p className={`text-sm p-3 border ${msg.ok ? "border-forest/30 bg-white" : "border-red-300 bg-red-50 text-red-800"}`}>{msg.text}</p>}

      <div className="flex flex-wrap gap-2 border-t border-forest/15 pt-4">
        {status === "published" ? (<>
          <button disabled={busy} className={primary} onClick={() => save("published")}>Update</button>
          <button disabled={busy} className={secondary} onClick={() => save("draft")}>Unpublish</button>
          <a href={`/gallery/${slug}`} target="_blank" className="px-4 py-2 text-gold">View</a>
        </>) : (<>
          <button disabled={busy} className={primary} onClick={() => save("published")}>Publish</button>
          <button disabled={busy} className={secondary} onClick={() => save("draft")}>Save draft</button>
        </>)}
        {!isNew && <button disabled={busy} onClick={remove} className="ml-auto px-4 py-2 text-red-700">Delete</button>}
      </div>
    </div>
  );
}
