"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useStaff } from "@/components/admin/AdminShell";
import { sb, shortDate } from "@/lib/supabase-browser";

type Row = { id: string; title: string; status: string; event_date: string | null; cover_url: string | null; photos: { count: number }[] };

export default function AlbumList() {
  const staff = useStaff();
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    sb().from("chronicle_albums").select("id,title,status,event_date,cover_url,photos:chronicle_photos(count)")
      .order("created_at", { ascending: false })
      .then(({ data }) => setRows((data ?? []) as unknown as Row[]));
  }, []);

  if (!staff.isEditor) return <p>Only editors can manage the gallery.</p>;

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-forest">Gallery</h1>
        <Link href="/admin/gallery/new" className="bg-gold text-forest-deep px-4 py-2 font-semibold">New album</Link>
      </div>
      {rows === null ? <p>Loading…</p> : rows.length === 0 ? <p className="text-charcoal/60">No albums yet.</p> : (
        <ul className="divide-y divide-forest/10 bg-white border border-forest/15">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/gallery/${r.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-ivory">
                <div className="h-12 w-16 shrink-0 bg-forest/10 overflow-hidden">
                  {r.cover_url && <img src={r.cover_url} alt="" className="h-full w-full object-cover" />}
                </div>
                <div>
                  <p className="font-medium">{r.title}</p>
                  <p className="text-xs text-charcoal/60">
                    {r.status === "published" ? "Published" : "Draft"}, {r.photos?.[0]?.count ?? 0} photos
                    {r.event_date ? `, ${shortDate(r.event_date)}` : ""}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
