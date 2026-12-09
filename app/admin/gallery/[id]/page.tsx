import type { Metadata } from "next";
import Link from "next/link";
import { supabase, formatDate } from "@/lib/supabase";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "The Gallery", description: "Photographs from the life and work of the church.",
  alternates: { canonical: "/gallery" },
};

type Album = {
  id: string; title: string; slug: string; event_date: string | null; location: string | null;
  cover_url: string | null; photos: { count: number }[];
};

export default async function GalleryPage() {
  const { data } = await supabase.from("chronicle_albums")
    .select("id,title,slug,event_date,location,cover_url,photos:chronicle_photos(count)")
    .eq("status", "published").order("event_date", { ascending: false, nullsFirst: false })
    .order("published_at", { ascending: false });
  const albums = (data ?? []) as unknown as Album[];

  return (
    <div className="wrap py-10">
      <div className="border-b-2 border-forest pb-4 mb-8">
        <h1 className="font-serif text-4xl md:text-5xl font-semibold text-forest">The Gallery</h1>
        <p className="mt-2 text-charcoal/75">Photographs from the life and work of the church.</p>
      </div>
      {albums.length === 0 ? (
        <p className="py-16 text-center font-serif text-xl text-forest">The first albums are on their way.</p>
      ) : (
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((a) => (
            <Link key={a.id} href={`/gallery/${a.slug}`} className="group">
              <div className="aspect-[3/2] overflow-hidden bg-forest/10">
                {a.cover_url && <img src={a.cover_url} alt="" loading="lazy" className="h-full w-full object-cover group-hover:opacity-90" />}
              </div>
              <h2 className="mt-3 font-serif text-2xl font-semibold text-forest group-hover:underline decoration-gold">{a.title}</h2>
              <p className="text-xs text-charcoal/60">
                {[formatDate(a.event_date), a.location, `${a.photos?.[0]?.count ?? 0} photos`].filter(Boolean).join(", ")}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
