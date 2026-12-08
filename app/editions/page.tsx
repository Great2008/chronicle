import type { Metadata } from "next";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { EDITION_FIELDS, editionDate, type Edition } from "@/lib/edition-data";

export const revalidate = 60;
export const metadata: Metadata = { title: "Editions", alternates: { canonical: "/editions" } };

export default async function EditionsPage() {
  const { data } = await supabase.from("chronicle_editions").select(EDITION_FIELDS)
    .eq("status", "published").order("volume", { ascending: false }).order("issue", { ascending: false });
  const editions = (data ?? []) as Edition[];

  return (
    <div className="wrap py-10">
      <div className="border-b-2 border-forest pb-4 mb-8">
        <h1 className="font-serif text-4xl md:text-5xl font-semibold text-forest">Editions</h1>
        <p className="mt-2 text-charcoal/75">Every issue of The Chronicle, to read online or download.</p>
      </div>
      {editions.length === 0 ? (
        <p className="py-16 text-center font-serif text-xl text-forest">The first edition is on its way.</p>
      ) : (
        <div className="grid gap-x-6 gap-y-10 grid-cols-2 md:grid-cols-4">
          {editions.map((e) => (
            <Link key={e.id} href={`/editions/${e.slug}`} className="group">
              <div className="aspect-[148/210] bg-forest flex flex-col items-center justify-center text-ivory overflow-hidden shadow-lg">
                {e.cover_url ? <img src={e.cover_url} alt={`Cover of ${e.title}`} className="h-full w-full object-cover" /> : (
                  <><span className="font-serif text-2xl">The Chronicle</span><span className="mt-2 text-xs text-gold-soft">{editionDate(e)}</span></>
                )}
              </div>
              <p className="mt-3 font-serif text-lg font-semibold text-forest group-hover:underline decoration-gold">{e.title}</p>
              <p className="text-xs text-charcoal/60">Volume {e.volume}, Issue {e.issue}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
