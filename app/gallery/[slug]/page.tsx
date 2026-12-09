import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PhotoViewer, { type Photo } from "@/components/PhotoViewer";
import { supabase, formatDate } from "@/lib/supabase";

export const revalidate = 60;

type Album = {
  id: string; title: string; description: string | null; event_date: string | null;
  location: string | null; photographer: string | null; cover_url: string | null;
};

async function getAlbum(slug: string) {
  const { data } = await supabase.from("chronicle_albums")
    .select("id,title,description,event_date,location,photographer,cover_url")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  return data as Album | null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getAlbum(slug);
  if (!a) return { title: "Album not found" };
  return {
    title: a.title, description: a.description ?? undefined, alternates: { canonical: `/gallery/${slug}` },
    openGraph: { images: a.cover_url ? [a.cover_url] : undefined },
  };
}

export default async function AlbumPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getAlbum(slug);
  if (!a) notFound();
  const { data } = await supabase.from("chronicle_photos").select("id,image_url,caption,credit")
    .eq("album_id", a.id).order("sort_order");
  const photos = (data ?? []) as Photo[];
  const meta = [formatDate(a.event_date), a.location, a.photographer ? `Photographs by ${a.photographer}` : null]
    .filter(Boolean).join(", ");

  return (
    <div className="wrap py-10">
      <Link href="/gallery" className="text-sm text-gold hover:underline">The Gallery</Link>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl font-semibold text-forest">{a.title}</h1>
      {meta && <p className="mt-2 text-sm text-charcoal/60">{meta}</p>}
      {a.description && <p className="mt-4 max-w-2xl text-lg text-charcoal/80">{a.description}</p>}
      <div className="mt-8">
        {photos.length === 0 ? <p className="text-charcoal/60">No photos in this album yet.</p>
          : <PhotoViewer photos={photos} title={a.title} />}
      </div>
    </div>
  );
}
