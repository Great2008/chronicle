"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useStaff } from "@/components/admin/AdminShell";
import { sb, shortDate } from "@/lib/supabase-browser";

type Row = { slug: string; title: string; updated_at: string };

export default function PageList() {
  const staff = useStaff();
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    sb().from("chronicle_pages").select("slug,title,updated_at").order("slug")
      .then(({ data }) => setRows((data ?? []) as Row[]));
  }, []);

  if (!staff.isEditor) return <p>Only editors can edit site pages.</p>;

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest">Pages</h1>
        <p className="text-sm text-charcoal/60">The fixed pages linked from the menu and footer.</p>
      </div>
      {rows === null ? <p>Loading…</p> : (
        <ul className="divide-y divide-forest/10 bg-white border border-forest/15">
          {rows.map((r) => (
            <li key={r.slug}>
              <Link href={`/admin/pages/${r.slug}`} className="block px-4 py-3 hover:bg-ivory">
                <p className="font-medium">{r.title}</p>
                <p className="text-xs text-charcoal/60">/{r.slug}, edited {shortDate(r.updated_at)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
