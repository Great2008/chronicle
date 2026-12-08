import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody, { type DocNode } from "@/components/ArticleBody";
import ShareBar from "@/components/ShareBar";
import StoryCard from "@/components/StoryCard";
import { supabase, STORY_FIELDS, formatDate, type Story } from "@/lib/supabase";

export const revalidate = 60;

const SITE = "https://chronicle.ccgworld.org";
const FIELDS =
  "id,title,slug,summary,body,featured_image_url,image_caption,image_credit,published_at,updated_at,reading_minutes," +
  "seo_title,seo_description,event_date,date_is_approximate,event_location,source_reference,verification_status," +
  "department:chronicle_departments(id,name,slug),author:chronicle_authors(name,designation,bio,photo_url)";

type Article = {
  id: string; title: string; slug: string; summary: string | null; body: DocNode | null;
  featured_image_url: string | null; image_caption: string | null; image_credit: string | null;
  published_at: string | null; updated_at: string; reading_minutes: number | null;
  seo_title: string | null; seo_description: string | null;
  event_date: string | null; date_is_approximate: boolean; event_location: string | null;
  source_reference: string | null; verification_status: string | null;
  department: { id: string; name: string; slug: string } | null;
  author: { name: string; designation: string | null; bio: string | null; photo_url: string | null } | null;
};

async function getArticle(slug: string) {
  const { data } = await supabase.from("chronicle_articles").select(FIELDS)
    .eq("slug", slug).eq("status", "published").maybeSingle();
  return data as unknown as Article | null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Article not found" };
  const description = a.seo_description ?? a.summary ?? undefined;
  return {
    title: a.seo_title ?? a.title,
    description,
    alternates: { canonical: `/articles/${a.slug}` },
    openGraph: {
      type: "article", title: a.title, description,
      publishedTime: a.published_at ?? undefined,
      images: a.featured_image_url ? [a.featured_image_url] : undefined,
    },
    twitter: { card: a.featured_image_url ? "summary_large_image" : "summary" },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) notFound();

  const { data: relatedData } = a.department
    ? await supabase.from("chronicle_articles").select(STORY_FIELDS)
        .eq("status", "published").eq("department_id", a.department.id).neq("id", a.id)
        .order("published_at", { ascending: false }).limit(3)
    : { data: [] };
  const related = (relatedData ?? []) as unknown as Story[];

  const url = `${SITE}/articles/${a.slug}`;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "NewsArticle",
    headline: a.title, description: a.summary ?? undefined,
    image: a.featured_image_url ? [a.featured_image_url] : undefined,
    datePublished: a.published_at, dateModified: a.updated_at,
    author: a.author ? [{ "@type": "Person", name: a.author.name }] : undefined,
    publisher: { "@type": "Organization", name: "The Chronicle, Christian Church of God Mission" },
    mainEntityOfPage: url,
  };
  const hasRecord = a.event_date || a.event_location || a.source_reference || a.verification_status;

  return (
    <article className="py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="wrap max-w-3xl">
        {a.department && (
          <Link href={`/section/${a.department.slug}`} className="text-sm font-semibold text-gold hover:underline">
            {a.department.name}
          </Link>
        )}
        <h1 className="mt-2 font-serif text-4xl md:text-6xl font-semibold leading-tight text-forest">{a.title}</h1>
        {a.summary && <p className="mt-4 text-xl text-charcoal/80">{a.summary}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-forest/15 py-4">
          <p className="text-sm">
            {a.author && <span className="font-semibold text-forest">{a.author.name}</span>}
            {a.author?.designation && <span className="text-charcoal/60">, {a.author.designation}</span>}
            <span className="block text-charcoal/60">
              {formatDate(a.published_at)}{a.reading_minutes ? `, ${a.reading_minutes} min read` : ""}
            </span>
          </p>
          <ShareBar url={url} title={a.title} />
        </div>
      </div>

      {a.featured_image_url && (
        <figure className="wrap max-w-5xl mt-8">
          <img src={a.featured_image_url} alt={a.image_caption ?? ""} className="w-full aspect-[16/9] object-cover" />
          {(a.image_caption || a.image_credit) && (
            <figcaption className="mt-2 text-sm text-charcoal/65">
              {a.image_caption}{a.image_credit && <span className="text-charcoal/50"> Photo: {a.image_credit}</span>}
            </figcaption>
          )}
        </figure>
      )}

      <div className="wrap max-w-3xl mt-10">
        <ArticleBody doc={a.body} />

        {hasRecord && (
          <aside className="mt-12 border border-gold/50 bg-white/60 p-5 text-sm">
            <p className="font-serif text-lg font-semibold text-forest">Record details</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {a.event_date && (<><dt className="text-charcoal/60">Date</dt>
                <dd>{a.date_is_approximate ? "About " : ""}{formatDate(a.event_date)}</dd></>)}
              {a.event_location && (<><dt className="text-charcoal/60">Place</dt><dd>{a.event_location}</dd></>)}
              {a.source_reference && (<><dt className="text-charcoal/60">Source</dt><dd>{a.source_reference}</dd></>)}
              {a.verification_status && (<><dt className="text-charcoal/60">Status</dt>
                <dd className="capitalize">{a.verification_status}</dd></>)}
            </dl>
          </aside>
        )}

        {a.author?.bio && (
          <div className="mt-12 border-t border-forest/15 pt-6 flex gap-4">
            {a.author.photo_url && <img src={a.author.photo_url} alt="" className="h-14 w-14 rounded-full object-cover" />}
            <div>
              <p className="font-semibold text-forest">{a.author.name}</p>
              <p className="text-sm text-charcoal/75">{a.author.bio}</p>
            </div>
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section className="no-print wrap mt-20">
          <h2 className="border-b-2 border-forest pb-2 mb-6 font-serif text-2xl font-semibold text-forest">
            More from {a.department?.name}
          </h2>
          <div className="grid gap-10 md:grid-cols-3">
            {related.map((s) => <StoryCard key={s.id} story={s} />)}
          </div>
        </section>
      )}
    </article>
  );
}
