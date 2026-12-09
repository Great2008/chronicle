import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";

export const revalidate = 3600;
const SITE = "https://chronicle.ccgworld.org";

type Row = { slug: string; published_at: string | null; updated_at?: string | null };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, editions, albums, depts] = await Promise.all([
    supabase.from("chronicle_articles").select("slug,published_at,updated_at").eq("status", "published"),
    supabase.from("chronicle_editions").select("slug,published_at").eq("status", "published"),
    supabase.from("chronicle_albums").select("slug,published_at").eq("status", "published"),
    supabase.from("chronicle_departments").select("slug").eq("is_active", true),
  ]);

  const when = (r: Row) => new Date(r.updated_at ?? r.published_at ?? Date.now());
  const fixed = ["", "/latest", "/features", "/gallery", "/editions", "/about", "/submissions", "/privacy", "/terms"];

  return [
    ...fixed.map((p) => ({ url: `${SITE}${p}`, changeFrequency: "daily" as const, priority: p === "" ? 1 : 0.6 })),
    ...((depts.data ?? []) as { slug: string }[]).map((d) => ({ url: `${SITE}/section/${d.slug}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...((articles.data ?? []) as Row[]).map((a) => ({ url: `${SITE}/articles/${a.slug}`, lastModified: when(a), priority: 0.8 })),
    ...((editions.data ?? []) as Row[]).map((e) => ({ url: `${SITE}/editions/${e.slug}`, lastModified: when(e), priority: 0.7 })),
    ...((albums.data ?? []) as Row[]).map((a) => ({ url: `${SITE}/gallery/${a.slug}`, lastModified: when(a), priority: 0.5 })),
  ];
}
