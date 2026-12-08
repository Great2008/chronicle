import type { Metadata } from "next";
import StoryGrid from "@/components/StoryGrid";
import { supabase, STORY_FIELDS, type Story } from "@/lib/supabase";

export const revalidate = 60;
export const metadata: Metadata = { title: "Features", alternates: { canonical: "/features" } };

export default async function FeaturesPage() {
  const { data } = await supabase.from("chronicle_articles").select(STORY_FIELDS)
    .eq("status", "published").eq("is_editors_pick", true)
    .order("published_at", { ascending: false }).limit(30);
  return (
    <StoryGrid title="Features" intro="Longer reads and stories chosen by the editors."
      stories={(data ?? []) as unknown as Story[]} empty="No features have been selected yet." />
  );
}
