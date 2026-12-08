import type { Metadata } from "next";
import StoryCard from "@/components/StoryCard";
import { supabase, STORY_FIELDS, type Story } from "@/lib/supabase";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

type Dept = { id: string; name: string };

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<{ q?: string; d?: string }>;
}) {
  const { q = "", d = "" } = await searchParams;
  const query = q.trim().slice(0, 100);

  const { data: deptData } = await supabase.from("chronicle_departments").select("id,name")
    .eq("is_active", true).order("sort_order");
  const depts = (deptData ?? []) as Dept[];

  let results: Story[] = [];
  if (query) {
    let req = supabase.from("chronicle_articles").select(STORY_FIELDS)
      .eq("status", "published")
      .textSearch("search", query, { type: "websearch", config: "english" });
    if (d) req = req.eq("department_id", d);
    const { data } = await req.order("published_at", { ascending: false }).limit(30);
    results = (data ?? []) as unknown as Story[];
  }

  return (
    <div className="wrap py-10">
      <h1 className="font-serif text-4xl md:text-5xl font-semibold text-forest">Search</h1>
      <form action="/search" className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input type="search" name="q" defaultValue={query} placeholder="Search articles, teaching, history…"
          aria-label="Search The Chronicle" autoFocus={!query}
          className="flex-1 border border-forest/30 bg-white px-4 py-3 text-lg" />
        <select name="d" defaultValue={d} aria-label="Department" className="border border-forest/30 bg-white px-3 py-3">
          <option value="">All departments</option>
          {depts.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <button className="bg-forest text-ivory px-6 py-3 font-semibold">Search</button>
      </form>

      <div className="mt-10">
        {!query ? (
          <p className="text-charcoal/60">Type a word or phrase. Put a phrase in quotes to find it exactly.</p>
        ) : results.length === 0 ? (
          <p className="font-serif text-xl text-forest">No articles match “{query}”. Try fewer or different words.</p>
        ) : (
          <>
            <p className="mb-6 text-sm text-charcoal/60">
              {results.length === 30 ? "Showing the 30 most recent matches" : `${results.length} ${results.length === 1 ? "article" : "articles"} found`} for “{query}”
            </p>
            <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((s) => <StoryCard key={s.id} story={s} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
