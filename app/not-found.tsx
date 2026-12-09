import Link from "next/link";

function LostSheep() {
  const body = [[60, 62, 22], [82, 52, 26], [104, 62, 22], [78, 74, 22], [98, 76, 19], [62, 78, 15]];
  return (
    <svg viewBox="0 0 160 120" role="img" aria-label="A little lost sheep" className="mx-auto h-36 w-48">
      {/* legs */}
      <g fill="#1e3a2b">
        <rect x="56" y="84" width="7" height="24" rx="3" />
        <rect x="72" y="88" width="7" height="20" rx="3" />
        <rect x="94" y="88" width="7" height="20" rx="3" />
        <rect x="110" y="82" width="7" height="26" rx="3" />
      </g>
      {/* woolly body: outline first, then fill, so the clouds merge */}
      <g fill="none" stroke="#1e3a2b" strokeWidth="5">
        {body.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
        <circle cx="42" cy="50" r="9" />
      </g>
      <g fill="#ffffff">
        {body.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
        <circle cx="42" cy="50" r="9" />
      </g>
      {/* head */}
      <ellipse cx="30" cy="70" rx="13" ry="16" fill="#1e3a2b" />
      <ellipse cx="19" cy="60" rx="8" ry="4" fill="#1e3a2b" transform="rotate(-25 19 60)" />
      <circle cx="27" cy="65" r="3" fill="#faf7ee" />
      <circle cx="27.8" cy="65.5" r="1.3" fill="#262829" />
      <path d="M24 78 q5 4 10 0" stroke="#dcc896" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function NotFound() {
  const chips = [
    { label: "Latest news", href: "/latest" },
    { label: "The Word", href: "/section/the-word" },
    { label: "Our Heritage", href: "/section/our-heritage" },
    { label: "Gallery", href: "/gallery" },
    { label: "Editions", href: "/editions" },
  ];

  return (
    <div className="wrap max-w-xl py-16 text-center">
      <div className="relative inline-block">
        <span className="absolute -top-2 left-2 grid h-10 w-10 place-items-center rounded-full bg-gold text-2xl font-bold text-forest-deep
                         animate-bounce motion-reduce:animate-none" aria-hidden="true">?</span>
        <LostSheep />
      </div>

      <p className="mt-4 text-sm font-semibold tracking-wide text-gold">404, PAGE NOT FOUND</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl font-semibold leading-tight text-forest">
        This page has wandered off
      </h1>
      <p className="mt-4 text-lg text-charcoal/80">
        The ninety-nine pages are safe and sound. We’ve gone out to look for the one that’s missing.
      </p>
      <p className="mt-1 font-serif italic text-charcoal/60">In the meantime, we’ve kept the lamp on for you.</p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="bg-forest px-6 py-3 font-semibold text-ivory">Bring me home</Link>
        <Link href="/search" className="border border-forest px-6 py-3 font-semibold text-forest">Search for it</Link>
      </div>

      <div className="mt-10 border-t border-forest/15 pt-6">
        <p className="mb-3 text-sm text-charcoal/60">Or wander over to</p>
        <div className="flex flex-wrap justify-center gap-2">
          {chips.map((c) => (
            <Link key={c.href} href={c.href}
              className="rounded-full border border-gold/60 bg-white px-4 py-1.5 text-sm text-forest hover:bg-gold-soft/40">
              {c.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
