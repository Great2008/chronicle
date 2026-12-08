import StoryCard from "@/components/StoryCard";
import type { Story } from "@/lib/supabase";

export default function StoryGrid({ title, intro, stories, empty }: {
  title: string; intro?: string | null; stories: Story[]; empty: string;
}) {
  return (
    <div className="wrap py-10">
      <div className="border-b-2 border-forest pb-4 mb-8">
        <h1 className="font-serif text-4xl md:text-5xl font-semibold text-forest">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-charcoal/75">{intro}</p>}
      </div>
      {stories.length === 0 ? (
        <p className="py-16 text-center font-serif text-xl text-forest">{empty}</p>
      ) : (
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((s) => <StoryCard key={s.id} story={s} />)}
        </div>
      )}
    </div>
  );
}
