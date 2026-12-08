"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useStaff } from "@/components/admin/AdminShell";
import { sb } from "@/lib/supabase-browser";

type Row = { id: string; title: string; volume: number; issue: number; status: string };

export default function EditionList() {
  const staff = useStaff();
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    sb().from("chronicle_editions").select("id,title,volume,issue,status")
      .order("volume", { ascending: false }).order("issue", { ascending: false })
      .then(({ data }) => setRows((data ?? []) as Row[]));
  }, []);

  if (!staff.isEditor) return <p>Only editors can manage editions.</p>;

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-forest">Editions</h1>
        <Link href="/admin/editions/new" className="bg-gold text-forest-deep px-4 py-2 font-semibold">New edition</Link>
      </div>
      {rows === null ? <p>Loading…</p> : rows.length === 0 ? <p className="text-charcoal/60">No editions yet.</p> : (
        <ul className="divide-y divide-forest/10 bg-white border border-forest/15">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/editions/${r.id}`} className="block px-4 py-3 hover:bg-ivory">
                <p className="font-medium">{r.title}</p>
                <p className="text-xs text-charcoal/60">
                  Volume {r.volume}, Issue {r.issue}, {r.status === "published" ? "Published" : "Draft"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
