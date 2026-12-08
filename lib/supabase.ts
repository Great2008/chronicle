import { createClient } from "@supabase/supabase-js";

// Read-only public client for the public pages (RLS shows published content only)
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } }
);

export const STORY_FIELDS =
  "id,title,slug,summary,featured_image_url,image_caption,published_at,reading_minutes,is_featured,is_editors_pick," +
  "department:chronicle_departments(name,slug),author:chronicle_authors(name,designation)";

export type Story = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  featured_image_url: string | null;
  image_caption: string | null;
  published_at: string | null;
  reading_minutes: number | null;
  is_featured: boolean;
  is_editors_pick: boolean;
  department: { name: string; slug: string } | null;
  author: { name: string; designation: string | null } | null;
};

export function formatDate(d?: string | null) {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos",
  }).format(new Date(d));
}
