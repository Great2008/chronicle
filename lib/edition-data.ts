import { supabase } from "@/lib/supabase";
import type { DocNode } from "@/components/ArticleBody";

export type Edition = {
  id: string; title: string; slug: string; volume: number; issue: number;
  month: number | null; year: number | null; cover_url: string | null;
  intro: string | null; description: string | null; published_at: string | null;
};

export type EditionItem = {
  section: string | null;
  sort_order: number;
  article: {
    id: string; title: string; slug: string; summary: string | null; body: DocNode | null;
    featured_image_url: string | null; image_caption: string | null; image_credit: string | null;
    status: string;
    author: { name: string; designation: string | null } | null;
    department: { name: string } | null;
  } | null;
};

export const EDITION_FIELDS = "id,title,slug,volume,issue,month,year,cover_url,intro,description,published_at";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];

export function editionDate(e: Pick<Edition, "month" | "year">): string {
  return [e.month ? MONTHS[e.month - 1] : "", e.year ?? ""].join(" ").trim();
}

export async function getEdition(slug: string) {
  const { data: e } = await supabase.from("chronicle_editions").select(EDITION_FIELDS)
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (!e) return null;
  const { data: rows } = await supabase.from("chronicle_edition_articles")
    .select("section,sort_order,article:chronicle_articles(id,title,slug,summary,body,featured_image_url,image_caption," +
      "image_credit,status,author:chronicle_authors(name,designation),department:chronicle_departments(name))")
    .eq("edition_id", (e as Edition).id).order("sort_order");
  const items = ((rows ?? []) as unknown as EditionItem[])
    .filter((r) => r.article && r.article.status === "published");
  return { edition: e as Edition, items };
}
