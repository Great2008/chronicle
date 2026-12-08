import type { Metadata } from "next";
import StoryGrid from "@/components/StoryGrid";
import { supabase, STORY_FIELDS, type Story } from "@/lib/supabase";

export const revalidate = 60;
export const metadata: Metadata = { title: "Latest News", alternates: { canonical: "/latest" } };

export default async function LatestPage() {
  const { data } = await supabase.from("chronicle_articles").select(STORY_FIELDS)
    .eq("status", "published").order("published_at", { ascending: false }).limit(30);
  return (
    <StoryGrid title="Latest News" intro="The newest stories from across The Chronicle."
      stories={(data ?? []) as unknown as Story[]} empty="Nothing has been published yet." />
  );
}
