import Link from "next/link";
import StoryCard from "@/components/StoryCard";
import { supabase, STORY_FIELDS, formatDate, type Story } from "@/lib/supabase";

// Rebuild the page at most once a minute: keeps database load low
export const revalidate = 60;

const DEPARTMENT_ROWS = [
  { slug: "the-word", title: "The Word" },
  { slug: "our-heritage", title: "Our Heritage" },
  { slug: "ministry-and-mission", title: "Ministry & Mission" },
];

async function getHomeData() {
  const [stories, edition] = await Promise.all([
    supabase.from("chronicle_articles").select(STORY_FIELDS)
      .eq("status", "published").order("published_at", { ascending: false }).limit(40),
    supabase.from("chronicle_editions")
      .select("title,slug,volume,issue,cover_url,description,published_at,pdf_url")
      .eq("status", "published").order("published_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (stories.error) console.error(stories.error);

  const { data: album } = await supabase.from("chronicle_albums").select("id,title,slug")
    .eq("status", "published").order("published_at", { ascending: false }).limit(1).maybeSingle();
  const photos = album
    ? ((await supabase.from("chronicle_photos").select("id,image_url,caption")
        .eq("album_id", album.id).order("sort_order").limit(4)).data ?? []) as { id: string; image_url: string; caption: string | null }[]
    : [];

  return { stories: (stories.data ?? []) as unknown as Story[], edition: edition.data, album, photos };
}

function SectionHead({ title, href }: { title: string; href?: string }) {
  return (
    <div className="flex items-baseline justify-between border-b-2 border-forest pb-2 mb-6">
      <h2 className="font-serif text-2xl md:text-3xl font-semibold text-forest">{title}</h2>
      {href && <Link href={href} className="text-sm text-gold hover:underline">See all</Link>}
    </div>
  );
}

export default async function Home() {
  const { stories, edition, album, photos } = await getHomeData();

  if (stories.length === 0) {
    return (
      <div className="wrap py-24 text-center">
        <p className="font-serif text-2xl text-forest">The first stories will appear here once they are published.</p>
      </div>
    );
  }

  const lead = stories.find((s) => s.is_featured) ?? stories[0];
  const rest = stories.filter((s) => s.id !== lead.id);
  const latest = rest.slice(0, 4);
  const picks = rest.filter((s) => s.is_editors_pick).slice(0, 3);

  return (
    <div className="wrap py-10 space-y-16">
      <section className="grid gap-10 md:grid-cols-3">
        <div className="md:col-span-2"><StoryCard story={lead} size="lead" /></div>
        <aside>
          <SectionHead title="Latest" href="/latest" />
          <div className="divide-y divide-forest/15">
            {latest.map((s) => (
              <div key={s.id} className="py-4 first:pt-0"><StoryCard story={s} size="compact" /></div>
            ))}
          </div>
        </aside>
      </section>

      {picks.length > 0 && (
        <section>
          <SectionHead title="Editor's selection" href="/features" />
          <div className="grid gap-10 md:grid-cols-3">
            {picks.map((s) => <StoryCard key={s.id} story={s} />)}
          </div>
        </section>
      )}

      {edition && (
        <section className="bg-forest text-ivory grid md:grid-cols-[minmax(0,260px)_1fr] gap-8 p-6 md:p-10">
          {edition.cover_url && (
            <img src={edition.cover_url} alt={`Cover of ${edition.title}`} className="w-full max-w-[260px] shadow-2xl" />
          )}
          <div className="self-center">
            <p className="text-gold-soft text-sm">Latest edition, Volume {edition.volume}, Issue {edition.issue}</p>
            <h2 className="mt-2 font-serif text-3xl md:text-4xl font-semibold">{edition.title}</h2>
            <p className="mt-1 text-sm text-ivory/70">{formatDate(edition.published_at)}</p>
            {edition.description && <p className="mt-4 max-w-xl text-ivory/85">{edition.description}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/editions/${edition.slug}`} className="bg-gold text-forest-deep px-5 py-2.5 font-semibold">
                Read online
              </Link>
              {edition.pdf_url && (
                <a href={edition.pdf_url} className="border border-gold-soft px-5 py-2.5">Download PDF</a>
              )}
            </div>
          </div>
        </section>
      )}

      {DEPARTMENT_ROWS.map((d) => {
        const items = stories.filter((s) => s.department?.slug === d.slug).slice(0, 3);
        if (items.length === 0) return null;
        return (
          <section key={d.slug}>
            <SectionHead title={d.title} href={`/section/${d.slug}`} />
            <div className="grid gap-10 md:grid-cols-3">
              {items.map((s) => <StoryCard key={s.id} story={s} />)}
            </div>
          </section>
        );
      })}

      {album && photos.length > 0 && (
        <section>
          <SectionHead title="Photojournal" href="/gallery" />
          <p className="-mt-3 mb-4 text-sm text-charcoal/70">{album.title}</p>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {photos.map((p) => (
              <Link key={p.id} href={`/gallery/${album.slug}`} className="block aspect-square overflow-hidden bg-forest/10">
                <img src={p.image_url} alt={p.caption ?? ""} loading="lazy" className="h-full w-full object-cover hover:opacity-90" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
