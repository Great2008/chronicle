"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { JSONContent } from "@tiptap/react";
import RichEditor from "@/components/admin/RichEditor";
import { useStaff } from "@/components/admin/AdminShell";
import { sb, slugify, STATUS_LABEL } from "@/lib/supabase-browser";

type Option = { id: string; name: string };
type Form = {
  title: string; slug: string; summary: string; department_id: string; author_id: string; region_id: string;
  featured_image_url: string; image_caption: string; image_credit: string; tags: string;
  is_featured: boolean; is_editors_pick: boolean; publish_at: string;
  seo_title: string; seo_description: string;
  event_date: string; date_is_approximate: boolean; event_location: string;
  source_reference: string; verification_status: string; review_note: string;
};
const EMPTY: Form = {
  title: "", slug: "", summary: "", department_id: "", author_id: "", region_id: "",
  featured_image_url: "", image_caption: "", image_credit: "", tags: "",
  is_featured: false, is_editors_pick: false, publish_at: "", seo_title: "", seo_description: "",
  event_date: "", date_is_approximate: false, event_location: "", source_reference: "",
  verification_status: "", review_note: "",
};

// ISO → value for <input type="datetime-local"> in the phone's local time
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="block text-xs text-charcoal/55 mt-1">{hint}</span>}
    </label>
  );
}
const input = "mt-1 w-full border border-forest/25 bg-white px-3 py-2";

export default function ArticleEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const staff = useStaff();

  const [form, setForm] = useState<Form>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [body, setBody] = useState<JSONContent | null>(null);
  const [bodyText, setBodyText] = useState("");
  const [status, setStatus] = useState("draft");
  const [loaded, setLoaded] = useState(isNew);
  const [depts, setDepts] = useState<Option[]>([]);
  const [authors, setAuthors] = useState<Option[]>([]);
  const [regions, setRegions] = useState<Option[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    const c = sb();
    c.from("chronicle_departments").select("id,name").order("sort_order").then(({ data }) => setDepts((data ?? []) as Option[]));
    c.from("chronicle_authors").select("id,name").order("name").then(({ data }) => setAuthors((data ?? []) as Option[]));
    c.from("chronicle_regions").select("id,name").order("sort_order").then(({ data }) => setRegions((data ?? []) as Option[]));
    if (isNew) return;
    c.from("chronicle_articles").select("*").eq("id", id).maybeSingle().then(({ data }) => {
      if (!data) { setMsg({ ok: false, text: "Article not found, or you don’t have access to it." }); setLoaded(true); return; }
      const a = data as Record<string, unknown>;
      const s = (k: string) => (a[k] as string | null) ?? "";
      setForm({
        title: s("title"), slug: s("slug"), summary: s("summary"), department_id: s("department_id"),
        author_id: s("author_id"), region_id: s("region_id"), featured_image_url: s("featured_image_url"),
        image_caption: s("image_caption"), image_credit: s("image_credit"),
        tags: ((a.tags as string[] | null) ?? []).join(", "),
        is_featured: Boolean(a.is_featured), is_editors_pick: Boolean(a.is_editors_pick),
        publish_at: toLocalInput(a.published_at as string | null),
        seo_title: s("seo_title"), seo_description: s("seo_description"),
        event_date: s("event_date"), date_is_approximate: Boolean(a.date_is_approximate),
        event_location: s("event_location"), source_reference: s("source_reference"),
        verification_status: s("verification_status"), review_note: s("review_note"),
      });
      setBody((a.body as JSONContent | null) ?? null);
      setBodyText(s("body_text"));
      setStatus(s("status") || "draft");
      setLoaded(true);
    });
  }, [id, isNew]);

  const locked = !staff.isEditor && !isNew && !["draft", "changes_requested"].includes(status);

  async function save(next: string) {
    setMsg(null);
    if (!form.title.trim()) { setMsg({ ok: false, text: "Add a title before saving." }); return; }
    const slug = form.slug || slugify(form.title);
    if (!slug) { setMsg({ ok: false, text: "Add a web address (slug) using letters and numbers." }); return; }
    if (next === "changes_requested" && !form.review_note.trim()) {
      setMsg({ ok: false, text: "Write a note for the writer saying what needs to change." }); return;
    }
    setBusy(true);
    const words = bodyText.trim() ? bodyText.trim().split(/\s+/).length : 0;
    const nul = (v: string) => (v.trim() ? v.trim() : null);
    const payload: Record<string, unknown> = {
      title: form.title.trim(), slug, summary: nul(form.summary), body, body_text: bodyText,
      department_id: nul(form.department_id), author_id: nul(form.author_id), region_id: nul(form.region_id),
      featured_image_url: nul(form.featured_image_url), image_caption: nul(form.image_caption),
      image_credit: nul(form.image_credit),
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      seo_title: nul(form.seo_title), seo_description: nul(form.seo_description),
      event_date: nul(form.event_date), date_is_approximate: form.date_is_approximate,
      event_location: nul(form.event_location), source_reference: nul(form.source_reference),
      verification_status: nul(form.verification_status),
      reading_minutes: Math.max(1, Math.round(words / 200)),
      status: next,
    };
    if (staff.isEditor) {
      payload.is_featured = form.is_featured;
      payload.is_editors_pick = form.is_editors_pick;
      payload.review_note = nul(form.review_note);
      payload.published_at = form.publish_at ? new Date(form.publish_at).toISOString()
        : next === "published" ? null : undefined;
      if (payload.published_at === undefined) delete payload.published_at;
    }

    const c = sb();
    const res = isNew
      ? await c.from("chronicle_articles").insert(payload).select("id,status,published_at").single()
      : await c.from("chronicle_articles").update(payload).eq("id", id).select("id,status,published_at").single();
    setBusy(false);

    if (res.error) {
      const text = res.error.code === "23505" ? "Another article already uses this web address. Change the slug."
        : res.error.message.includes("row-level security") ? "You don’t have permission to make this change."
        : res.error.message;
      setMsg({ ok: false, text }); return;
    }
    const saved = res.data as { id: string; status: string; published_at: string | null };
    setStatus(saved.status);
    set("publish_at", toLocalInput(saved.published_at));
    const scheduled = saved.status === "published" && saved.published_at && new Date(saved.published_at) > new Date();
    setMsg({ ok: true, text: scheduled ? "Scheduled. It will appear on the site at the publish time."
      : saved.status === "published" ? "Published. It will appear on the site within a minute."
      : `Saved as ${STATUS_LABEL[saved.status].toLowerCase()}.` });
    if (isNew) router.replace(`/admin/articles/${saved.id}`);
  }

  async function remove() {
    if (!window.confirm("Delete this article permanently?")) return;
    const { error } = await sb().from("chronicle_articles").delete().eq("id", id);
    if (error) setMsg({ ok: false, text: error.message }); else router.replace("/admin/articles");
  }

  if (!loaded) return <p>Loading…</p>;

  const primary = "bg-forest text-ivory px-4 py-2 font-semibold disabled:opacity-60";
  const secondary = "border border-forest px-4 py-2 disabled:opacity-60";

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/admin/articles" className="text-sm text-gold">Back to articles</Link>
        <span className="text-sm bg-white border border-forest/20 px-2 py-1">{STATUS_LABEL[status]}</span>
      </div>

      {status === "changes_requested" && form.review_note && (
        <div className="border-l-4 border-gold bg-white p-3 text-sm"><b>Editor’s note:</b> {form.review_note}</div>
      )}
      {locked && <p className="text-sm bg-white border border-forest/20 p-3">This article is with the editors and can’t be changed right now.</p>}

      <fieldset disabled={locked || busy} className="space-y-5">
        <Field label="Title">
          <input className={`${input} font-serif text-xl`} value={form.title}
            onChange={(e) => { set("title", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} />
        </Field>
        <Field label="Web address" hint={`chronicle.ccgworld.org/articles/${form.slug || "…"}`}>
          <input className={input} value={form.slug}
            onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} />
        </Field>
        <Field label="Summary" hint="One or two sentences shown under the headline and in share previews.">
          <textarea rows={2} className={input} value={form.summary} onChange={(e) => set("summary", e.target.value)} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Department">
            <select className={input} value={form.department_id} onChange={(e) => set("department_id", e.target.value)}>
              <option value="">Choose…</option>
              {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>
          <Field label="Author">
            <select className={input} value={form.author_id} onChange={(e) => set("author_id", e.target.value)}>
              <option value="">Choose…</option>
              {authors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>
          <Field label="Region">
            <select className={input} value={form.region_id} onChange={(e) => set("region_id", e.target.value)}>
              <option value="">None</option>
              {regions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>
        </div>

        <div className="space-y-1">
          <span className="text-sm font-medium">Article</span>
          <RichEditor value={body} onChange={(json, text) => { setBody(json); setBodyText(text); }} />
        </div>

        <Field label="Main photo link" hint="Paste an image link, for example from SupaImg.">
          <input className={input} value={form.featured_image_url} onChange={(e) => set("featured_image_url", e.target.value)} />
        </Field>
        {form.featured_image_url && /^https?:/i.test(form.featured_image_url) && (
          <img src={form.featured_image_url} alt="" className="max-h-48 border border-forest/15" />
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Photo caption">
            <input className={input} value={form.image_caption} onChange={(e) => set("image_caption", e.target.value)} />
          </Field>
          <Field label="Photo credit">
            <input className={input} value={form.image_credit} onChange={(e) => set("image_credit", e.target.value)} />
          </Field>
        </div>
        <Field label="Tags" hint="Separate with commas.">
          <input className={input} value={form.tags} onChange={(e) => set("tags", e.target.value)} />
        </Field>

        <details className="bg-white border border-forest/15 p-4">
          <summary className="cursor-pointer text-sm font-medium">Event and heritage details</summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Event date">
              <input type="date" className={input} value={form.event_date} onChange={(e) => set("event_date", e.target.value)} />
            </Field>
            <Field label="Place">
              <input className={input} value={form.event_location} onChange={(e) => set("event_location", e.target.value)} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.date_is_approximate}
                onChange={(e) => set("date_is_approximate", e.target.checked)} /> Date is approximate
            </label>
            <Field label="Record status">
              <select className={input} value={form.verification_status} onChange={(e) => set("verification_status", e.target.value)}>
                <option value="">Not a historical record</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
                <option value="disputed">Disputed</option>
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Source or reference">
                <input className={input} value={form.source_reference} onChange={(e) => set("source_reference", e.target.value)} />
              </Field>
            </div>
          </div>
        </details>

        {staff.isEditor && (
          <details className="bg-white border border-forest/15 p-4" open={status === "in_review"}>
            <summary className="cursor-pointer text-sm font-medium">Publishing (editors)</summary>
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap gap-6 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => set("is_featured", e.target.checked)} />
                  Lead story on homepage
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.is_editors_pick} onChange={(e) => set("is_editors_pick", e.target.checked)} />
                  Editor’s selection
                </label>
              </div>
              <Field label="Publish date and time" hint="Leave empty to publish now. A future time schedules it.">
                <input type="datetime-local" className={input} value={form.publish_at} onChange={(e) => set("publish_at", e.target.value)} />
              </Field>
              <Field label="Note to the writer" hint="Required when requesting changes.">
                <textarea rows={2} className={input} value={form.review_note} onChange={(e) => set("review_note", e.target.value)} />
              </Field>
              <Field label="Search engine title (optional)">
                <input className={input} value={form.seo_title} onChange={(e) => set("seo_title", e.target.value)} />
              </Field>
              <Field label="Search engine description (optional)">
                <textarea rows={2} className={input} value={form.seo_description} onChange={(e) => set("seo_description", e.target.value)} />
              </Field>
            </div>
          </details>
        )}
      </fieldset>

      {msg && <p className={`text-sm p-3 border ${msg.ok ? "border-forest/30 bg-white" : "border-red-300 bg-red-50 text-red-800"}`}>{msg.text}</p>}

      <div className="flex flex-wrap gap-2 border-t border-forest/15 pt-4">
        {staff.isEditor ? (
          status === "published" ? (<>
            <button disabled={busy} className={primary} onClick={() => save("published")}>Update</button>
            <button disabled={busy} className={secondary} onClick={() => save("draft")}>Unpublish</button>
          </>) : (<>
            <button disabled={busy} className={primary} onClick={() => save("published")}>Publish</button>
            <button disabled={busy} className={secondary} onClick={() => save(status === "in_review" ? "in_review" : "draft")}>Save</button>
            {status === "in_review" && (
              <button disabled={busy} className={secondary} onClick={() => save("changes_requested")}>Request changes</button>
            )}
          </>)
        ) : !locked && (<>
          <button disabled={busy} className={primary} onClick={() => save("in_review")}>Submit for review</button>
          <button disabled={busy} className={secondary}
            onClick={() => save(status === "changes_requested" ? "changes_requested" : "draft")}>Save draft</button>
        </>)}
        {status === "published" && !isNew && (
          <Link href={`/articles/${form.slug}`} target="_blank" className="px-4 py-2 text-gold">View on site</Link>
        )}
        {staff.role === "chief_editor" && !isNew && (
          <button disabled={busy} onClick={remove} className="ml-auto px-4 py-2 text-red-700">Delete</button>
        )}
      </div>
    </div>
  );
}
