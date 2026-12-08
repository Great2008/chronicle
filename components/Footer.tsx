"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 bg-forest-deep text-ivory/80 text-sm">
      <div className="wrap grid gap-8 py-12 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl text-ivory">The Chronicle</p>
          <p className="mt-2 max-w-xs">
            News, teaching, heritage and mission from Christian Church of God Mission (CCG WORLD) worldwide.
          </p>
        </div>
        <ul className="space-y-2">
          <li><Link href="/about" className="hover:text-gold-soft">About The Chronicle</Link></li>
          <li><Link href="/about#submissions" className="hover:text-gold-soft">Submission guidelines</Link></li>
          <li><Link href="/privacy" className="hover:text-gold-soft">Privacy policy</Link></li>
          <li><Link href="/terms" className="hover:text-gold-soft">Terms of use</Link></li>
        </ul>
        <div>
          <p>Editorial enquiries</p>
          <a href="mailto:enquiries@ccgworld.org" className="text-gold-soft">enquiries@ccgworld.org</a>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <p className="wrap py-4 text-xs text-ivory/60">
          © {new Date().getFullYear()} Christian Church of God Mission (CCG WORLD). All rights reserved.
        </p>
      </div>
    </footer>
  );
}
