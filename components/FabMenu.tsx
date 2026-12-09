"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

const I = (d: ReactNode) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

// Quick shortcuts. Everything else is in the Menu at the top.
const ITEMS: { label: string; href: string; icon: ReactNode }[] = [
  { label: "Home", href: "/", icon: I(<><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>) },
  { label: "Latest News", href: "/latest", icon: I(<><path d="M4 5h13v14H6a2 2 0 0 1-2-2V5z" /><path d="M17 9h3v8a2 2 0 0 1-2 2" /><path d="M8 9h5M8 13h5" /></>) },
  { label: "The Word", href: "/section/the-word", icon: I(<><path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6z" /><path d="M12 6v13" /></>) },
  { label: "Our Heritage", href: "/section/our-heritage", icon: I(<><path d="M3 20h18" /><path d="M5 20V10M10 20V10M14 20V10M19 20V10" /><path d="M3 10l9-6 9 6" /></>) },
  { label: "Ministry & Mission", href: "/section/ministry-and-mission", icon: I(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>) },
  { label: "Gallery", href: "/gallery", icon: I(<><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-8 8" /></>) },
  { label: "Editions", href: "/editions", icon: I(<><rect x="6" y="3" width="12" height="18" rx="1.5" /><path d="M9 8h6M9 12h6M9 16h3" /></>) },
  { label: "Search", href: "/search", icon: I(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>) },
];

const GAP = 52; // vertical space per pill, in pixels

export default function FabMenu() {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (path.startsWith("/admin")) return null;

  const n = ITEMS.length;

  return (
    <div className="no-print">
      {open && (
        <button aria-label="Close menu" onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-forest-deep/60 backdrop-blur-[2px]" />
      )}

      <div className="fixed right-5 z-50 h-14 w-14" style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom, 0px))" }}>
        {ITEMS.map((it, i) => {
          // Pills rise from the button and bow gently to the left, like a fan
          const x = -Math.round(Math.sin(((i + 1) / (n + 1)) * Math.PI) * 30);
          const y = -(i + 1) * GAP;
          return (
            <Link
              key={it.href}
              href={it.href}
              tabIndex={open ? 0 : -1}
              aria-hidden={!open}
              className="absolute bottom-1.5 right-1.5 flex items-center gap-3 whitespace-nowrap rounded-full border border-gold/50
                         bg-forest-deep py-2.5 pl-4 pr-5 text-sm font-semibold text-ivory shadow-lg
                         transition-all duration-300 ease-out motion-reduce:transition-none"
              style={{
                transform: open ? `translate(${x}px, ${y}px)` : "translate(0, 0) scale(0.6)",
                opacity: open ? 1 : 0,
                pointerEvents: open ? "auto" : "none",
                transitionDelay: open ? `${i * 25}ms` : "0ms",
              }}
            >
              <span className="text-gold-soft">{it.icon}</span>
              {it.label}
            </Link>
          );
        })}

        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Close quick menu" : "Open quick menu"}
          className={`relative grid h-14 w-14 place-items-center rounded-full border-2 border-gold shadow-xl
                      transition-colors duration-200 ${open ? "bg-forest-deep text-ivory" : "bg-ivory"}`}
        >
          {open ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <img src="/crest.png" alt="" width={34} height={34} className="h-[34px] w-[34px] object-contain" />
          )}
        </button>
      </div>
    </div>
  );
}
