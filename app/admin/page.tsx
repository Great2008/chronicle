"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useStaff } from "@/components/admin/AdminShell";
import { sb, STATUS_LABEL, shortDate } from "@/lib/supabase-browser";

type Recent = { id: string; title: string; status: string; updated_at: string };
const COUNTS = ["published", "draft", "in_review", "changes_requested"] as const;

export default function Dashboard() {
  const staff = useStaff();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [recent, setRecent] = useState<Recent[]>([]);

  useEffect(() => {
    const client = sb();
    Promise.all(COUNTS.map((s) =>
      client.from("chronicle_articles").select("id", { count: "exact", head: true }).eq("status", s)
        .then(({ count }) => [s, count ?? 0] as const)
    )).then((pairs) => setCounts(Object.fromEntries(pairs)));
    client.from("chronicle_articles").select("id,title,status,updated_at")
      .order("updated_at", { ascending: false }).limit(8)
      .then(({ data }) => setRecent((data ?? []) as Recent[]));
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest">Welcome, {staff.name}</h1>
          <p className="text-sm text-charcoal/60">
            {staff.isEditor ? "Everything in The Chronicle at a glance." : "Your articles at a glance."}
          </p>
        </div>
        <Link href="/admin/articles/new" className="bg-gold text-forest-deep px-4 py-2 font-semibold">New article</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {COUNTS.map((s) => (
          <Link key={s} href={`/admin/articles#${s}`} className="bg-white border border-forest/15 p-4 hover:border-gold">
            <p className="font-serif text-3xl font-semibold text-forest">{counts[s] ?? "…"}</p>
            <p className="text-sm text-charcoal/70">{STATUS_LABEL[s]}</p>
          </Link>
        ))}
      </div>

      <section>
        <h2 className="font-serif text-xl font-semibold text-forest border-b border-forest/20 pb-2 mb-2">Recently edited</h2>
        {recent.length === 0 ? <p className="text-sm text-charcoal/60 py-4">No articles yet.</p> : (
          <ul className="divide-y divide-forest/10">
            {recent.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/articles/${r.id}`} className="flex justify-between gap-4 py-3">
                  <span className="font-medium">{r.title}</span>
                  <span className="shrink-0 text-xs text-charcoal/60">{STATUS_LABEL[r.status]}, {shortDate(r.updated_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
