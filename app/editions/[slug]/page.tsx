import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEdition, editionDate } from "@/lib/edition-data";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await getEdition(slug);
  if (!d) return { title: "Edition not found" };
  return {
    title: d.edition.title, description: d.edition.description ?? undefined,
    alternates: { canonical: `/editions/${slug}` },
    openGraph: { images: d.edition.cover_url ? [d.edition.cover_url] : undefined },
  };
}

export default async function EditionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await getEdition(slug);
  if (!d) notFound();
  const { edition: e, items } = d;
  let last: string | null = null;

  return (
    <div className="wrap py-10 grid gap-10 md:grid-cols-[280px_1fr]">
      <div>
        <div className="aspect-[148/210] bg-forest flex flex-col items-center justify-center text-ivory shadow-xl overflow-hidden">
          {e.cover_url ? <img src={e.cover_url} alt={`Cover of ${e.title}`} className="h-full w-full object-cover" /> : (
            <><span className="font-serif text-3xl">The Chronicle</span><span className="mt-2 text-sm text-gold-soft">{editionDate(e)}</span></>
          )}
        </div>
        <a href={`/editions/${e.slug}/pdf`} className="mt-5 block text-center bg-gold text-forest-deep px-5 py-3 font-semibold">
          Download PDF
        </a>
        <p className="mt-2 text-center text-xs text-charcoal/55">Booklet size (A5), {items.length} articles</p>
      </div>

      <div>
        <p className="text-sm text-gold font-semibold">Volume {e.volume}, Issue {e.issue}, {editionDate(e)}</p>
        <h1 className="mt-1 font-serif text-4xl md:text-5xl font-semibold text-forest">{e.title}</h1>
        {e.description && <p className="mt-3 text-lg text-charcoal/80 max-w-2xl">{e.description}</p>}

        {e.intro && (
          <div className="mt-8 border-l-4 border-gold pl-5 max-w-2xl">
            <p className="font-semibold text-forest mb-2">From the editor</p>
            {e.intro.split(/\n\s*\n/).map((p, i) => <p key={i} className="font-serif text-lg mb-3">{p}</p>)}
          </div>
        )}

        <h2 className="mt-10 border-b-2 border-forest pb-2 font-serif text-2xl font-semibold text-forest">In this edition</h2>
        <ul className="mt-2">
          {items.map((it) => {
            const a = it.article!;
            const section = it.section || a.department?.name || null;
            const head = section && section !== last ? section : null;
            last = section;
            return (
              <li key={a.id}>
                {head && <p className="mt-5 text-sm font-semibold text-gold">{head}</p>}
                <Link href={`/articles/${a.slug}`} className="block py-2 group">
                  <span className="font-serif text-xl text-forest group-hover:underline decoration-gold">{a.title}</span>
                  {a.summary && <span className="block text-sm text-charcoal/70">{a.summary}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
