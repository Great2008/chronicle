"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { sb, STATUS_LABEL, shortDate } from "@/lib/supabase-browser";

type Row = {
  id: string; title: string; status: string; updated_at: string;
  is_featured: boolean; department: { name: string } | null;
};
const TABS = ["all", "in_review", "draft", "changes_requested", "published"];

export default function ArticleList() {
  const [tab, setTab] = useState("all");
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    const h = window.location.hash.replace("#", "");
    if (TABS.includes(h)) setTab(h);
  }, []);

  useEffect(() => {
    setRows(null);
    let q = sb().from("chronicle_articles")
      .select("id,title,status,updated_at,is_featured,department:chronicle_departments(name)")
      .order("updated_at", { ascending: false }).limit(100);
    if (tab !== "all") q = q.eq("status", tab);
    q.then(({ data }) => setRows((data ?? []) as unknown as Row[]));
  }, [tab]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-forest">Articles</h1>
        <Link href="/admin/articles/new" className="bg-gold text-forest-deep px-4 py-2 font-semibold">New article</Link>
      </div>
      <div className="flex gap-2 overflow-x-auto text-sm">
        {TABS.map((t) => (
          <button key={t} onClick={() => { setTab(t); history.replaceState(null, "", `#${t}`); }}
            className={`whitespace-nowrap px-3 py-1.5 border ${tab === t ? "bg-forest text-ivory border-forest" : "border-forest/25"}`}>
            {t === "all" ? "All" : STATUS_LABEL[t]}
          </button>
        ))}
      </div>
      {rows === null ? <p className="text-sm">Loading…</p> : rows.length === 0 ? (
        <p className="py-10 text-center text-charcoal/60">No articles here.</p>
      ) : (
        <ul className="divide-y divide-forest/10 bg-white border border-forest/15">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/articles/${r.id}`} className="block px-4 py-3 hover:bg-ivory">
                <p className="font-medium">{r.is_featured && <span className="text-gold">★ </span>}{r.title}</p>
                <p className="text-xs text-charcoal/60">
                  {STATUS_LABEL[r.status]}{r.department ? `, ${r.department.name}` : ""}, edited {shortDate(r.updated_at)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
