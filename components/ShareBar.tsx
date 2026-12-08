"use client";

export default function ShareBar({ url, title }: { url: string; title: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const btn = "border border-forest/25 px-3 py-1.5 text-sm hover:border-gold hover:text-forest";
  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <span className="text-sm text-charcoal/60 mr-1">Share</span>
      <a className={btn} href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a className={btn} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <a className={btn} href={`https://x.com/intent/post?text=${t}&url=${u}`} target="_blank" rel="noopener noreferrer">X</a>
      <button className={btn} onClick={() => window.print()}>Print</button>
    </div>
  );
}
