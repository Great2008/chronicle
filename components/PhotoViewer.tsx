"use client";
import { useEffect, useRef, useState } from "react";

export type Photo = { id: string; image_url: string; caption: string | null; credit: string | null };

export default function PhotoViewer({ photos, title }: { photos: Photo[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  const go = (d: number) => setOpen((i) => (i === null ? null : (i + d + photos.length) % photos.length));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  });

  const current = open === null ? null : photos[open];

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {photos.map((p, i) => (
          <button key={p.id} onClick={() => setOpen(i)} className="block aspect-square overflow-hidden bg-forest/10"
            aria-label={`Open photo ${i + 1}${p.caption ? `: ${p.caption}` : ""}`}>
            <img src={p.image_url} alt={p.caption ?? ""} loading="lazy" className="h-full w-full object-cover hover:opacity-90" />
          </button>
        ))}
      </div>

      {current && open !== null && (
        <div role="dialog" aria-modal="true" aria-label={title}
          className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}>
          <div className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="text-white/70">{open + 1} of {photos.length}</span>
            <button onClick={() => setOpen(null)} className="px-2 py-1 text-base">Close</button>
          </div>
          <div className="relative flex-1 flex items-center justify-center min-h-0 px-2">
            <img src={current.image_url} alt={current.caption ?? ""} className="max-h-full max-w-full object-contain" />
            {photos.length > 1 && (<>
              <button onClick={() => go(-1)} aria-label="Previous photo"
                className="absolute left-2 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/10 text-2xl">‹</button>
              <button onClick={() => go(1)} aria-label="Next photo"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/10 text-2xl">›</button>
            </>)}
          </div>
          <div className="px-4 py-4 min-h-16 text-center">
            {current.caption && <p>{current.caption}</p>}
            {current.credit && <p className="text-xs text-white/60 mt-1">Photo: {current.credit}</p>}
          </div>
        </div>
      )}
    </>
  );
}
