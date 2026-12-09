"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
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
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function Burger({ open }: { open: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => { setOpen(false); }, [path]);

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
        <div className="wrap flex items-center justify-between gap-4 py-2">
          <button
            className="md:hidden -ml-2 flex items-center gap-2 px-2 py-2 text-forest font-semibold"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            <Burger open={open} />
            <span>Menu</span>
          </button>
          <ul className="hidden md:flex flex-wrap gap-x-5 gap-y-1 py-1 text-sm">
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
          <Link href="/search" aria-label="Search" className="p-2 -mr-2 text-forest hover:text-gold">
            <SearchIcon />
          </Link>
        </div>
        {open && (
          <ul id="mobile-menu" className="md:hidden wrap max-h-[70vh] overflow-y-auto pb-3 divide-y divide-forest/10 border-t border-forest/10">
            {[{ label: "Home", href: "/" }, ...NAV].map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`block py-3 text-base ${path === n.href ? "text-gold font-semibold" : ""}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
