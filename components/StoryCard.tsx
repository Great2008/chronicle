import Link from "next/link";
import { formatDate, type Story } from "@/lib/supabase";

type Size = "lead" | "standard" | "compact";

export default function StoryCard({ story, size = "standard" }: { story: Story; size?: Size }) {
  const href = `/articles/${story.slug}`;
  const titleSize =
    size === "lead" ? "text-3xl md:text-5xl leading-tight" :
    size === "compact" ? "text-lg leading-snug" : "text-2xl leading-snug";

  return (
    <article className="group">
      {size !== "compact" && story.featured_image_url && (
        <Link href={href} className="block overflow-hidden mb-4">
          <img
            src={story.featured_image_url}
            alt={story.image_caption ?? ""}
            loading={size === "lead" ? "eager" : "lazy"}
            className={`w-full object-cover ${size === "lead" ? "aspect-[16/9]" : "aspect-[3/2]"}`}
          />
        </Link>
      )}
      {story.department && (
        <Link href={`/section/${story.department.slug}`} className="text-sm font-semibold text-gold hover:underline">
          {story.department.name}
        </Link>
      )}
      <h3 className={`mt-1 font-serif font-semibold text-forest ${titleSize}`}>
        <Link href={href} className="group-hover:underline decoration-gold underline-offset-4">
          {story.title}
        </Link>
      </h3>
      {size !== "compact" && story.summary && (
        <p className={`mt-2 text-charcoal/80 ${size === "lead" ? "text-lg max-w-2xl" : ""}`}>{story.summary}</p>
      )}
      <p className="mt-2 text-xs text-charcoal/60">
        {story.author?.name ? `${story.author.name}, ` : ""}
        {formatDate(story.published_at)}
        {story.reading_minutes ? `, ${story.reading_minutes} min read` : ""}
      </p>
    </article>
  );
}
