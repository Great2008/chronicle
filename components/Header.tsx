"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

export const NAV = [
  { label: "Latest News", href: "/latest" },
  { label: "Features", href: "/features" },
  { label: "The Word", href: "/section/the-word" },
  { label: "Our Heritage", href: "/section/our-heritage" },
  { label: "Ministry & Mission", href: "/section/ministry-and-mission" },
  { label: "Testimonies", href: "/section/testimonies" },
  { label: "Perspectives", href: "/section/perspectives" },
  { label: "Gallery", href: "/gallery" },
  { label: "Editions", href: "/editions" },
  { label: "About", href: "/about" },
];

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  if (path.startsWith("/admin")) return null;

  return (
    <header>
      <div className="bg-forest text-ivory/90 text-xs">
        <div className="wrap flex justify-between py-2">
          <span>Christian Church of God Mission (CCG WORLD)</span>
          <a href="https://ccgworld.org" className="hover:text-gold-soft">CCG World</a>
        </div>
      </div>

      <div className="wrap py-7 md:py-10 text-center">
        <Link href="/" className="inline-flex flex-col items-center gap-3">
          <img src="/crest.png" alt="CCG WORLD crest" width={56} height={56} />
          <span className="font-serif text-5xl md:text-7xl font-semibold tracking-tight text-forest">
            The Chronicle
          </span>
        </Link>
        <div className="mx-auto mt-4 h-px w-24 bg-gold" />
        <p className="mt-3 font-serif italic text-charcoal/70">
          The official publication of Christian Church of God Mission
        </p>
      </div>

      <nav aria-label="Main" className="sticky top-0 z-20 border-y border-forest/15 bg-ivory/95 backdrop-blur">
        <div className="wrap flex items-center justify-between gap-4 py-3">
          <button
            className="md:hidden text-sm font-semibold text-forest"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Sections"}
          </button>
          <ul className="hidden md:flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={path.startsWith(n.href) ? "text-gold font-semibold" : "hover:text-forest"}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/search" aria-label="Search" className="text-forest hover:text-gold">
            <SearchIcon />
          </Link>
        </div>
        {open && (
          <ul className="md:hidden wrap pb-4 grid grid-cols-2 gap-y-3 text-[15px]">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
