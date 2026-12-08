import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StoryGrid from "@/components/StoryGrid";
import { supabase, STORY_FIELDS, type Story } from "@/lib/supabase";

export const revalidate = 60;

async function getDepartment(slug: string) {
  const { data } = await supabase.from("chronicle_departments")
    .select("id,name,description").eq("slug", slug).eq("is_active", true).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDepartment(slug);
  return d ? { title: d.name, description: d.description ?? undefined, alternates: { canonical: `/section/${slug}` } }
           : { title: "Section not found" };
}

export default async function SectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await getDepartment(slug);
  if (!d) notFound();
  const { data } = await supabase.from("chronicle_articles").select(STORY_FIELDS)
    .eq("status", "published").eq("department_id", d.id)
    .order("published_at", { ascending: false }).limit(30);
  return (
    <StoryGrid title={d.name} intro={d.description} stories={(data ?? []) as unknown as Story[]}
      empty={`Nothing has been published in ${d.name} yet.`} />
  );
}
