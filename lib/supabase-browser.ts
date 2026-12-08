import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Browser client for the admin. Security is enforced by the database (RLS), not here.
let client: SupabaseClient | null = null;

export function sb(): SupabaseClient {
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: true, storageKey: "chronicle-admin-auth" },
    });
  }
  return client;
}

export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export const STATUS_LABEL: Record<string, string> = {
  draft: "Draft", in_review: "In review", changes_requested: "Changes requested",
  published: "Published", archived: "Archived",
};

export function shortDate(d?: string | null): string {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));
}
