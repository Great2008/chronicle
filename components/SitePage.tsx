import { notFound } from "next/navigation";
import ArticleBody, { type DocNode } from "@/components/ArticleBody";
import { supabase, formatDate } from "@/lib/supabase";

type PageRow = { title: string; body: DocNode | null; body_text: string | null; updated_at: string };

export async function getSitePage(slug: string) {
  const { data } = await supabase.from("chronicle_pages").select("title,body,body_text,updated_at")
    .eq("slug", slug).maybeSingle();
  return data as PageRow | null;
}

export default async function SitePage({ slug }: { slug: string }) {
  const page = await getSitePage(slug);
  if (!page) notFound();
  return (
    <div className="wrap max-w-3xl py-10">
      <h1 className="font-serif text-4xl md:text-5xl font-semibold text-forest">{page.title}</h1>
      <div className="mt-4 mb-8 h-px w-24 bg-gold" />
      <ArticleBody doc={page.body} />
      <p className="mt-12 text-xs text-charcoal/50">Last updated {formatDate(page.updated_at)}</p>
    </div>
  );
}

export async function pageMetadata(slug: string, path: string) {
  const page = await getSitePage(slug);
  return {
    title: page?.title ?? "The Chronicle",
    description: page?.body_text?.split(/\n/)[0]?.slice(0, 160),
    alternates: { canonical: path },
  };
}
