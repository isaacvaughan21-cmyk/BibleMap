import Link from "next/link";

const linkClass =
  "group relative whitespace-nowrap font-sans text-xs tracking-eyebrow text-ink-muted transition-colors hover:text-ink";

function Underline() {
  return (
    <span
      aria-hidden="true"
      className="absolute -bottom-1 left-0 h-px w-0 bg-ink transition-all duration-300 group-hover:w-full"
    />
  );
}

/** Fixed, translucent top nav: wordmark, a few links, one "Try now" pill. */
export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-rule bg-parchment">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-content items-center justify-between px-gutter md:px-gutter-lg"
      >
        <Link href="#hero" className="flex items-baseline gap-2">
          <span className="font-serif text-md text-ink">Hodos</span>
          <span className="hidden font-sans text-2xs tracking-greek text-gold sm:inline">
            ΟΔΟΣ
          </span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-7">
          <a href="#podcast" className={`${linkClass} inline-block`}>
            PODCAST
            <Underline />
          </a>
          <Link href="/blog" className={`${linkClass} hidden sm:inline-block`}>
            JOURNAL
            <Underline />
          </Link>
          <a
            href="/app"
            target="_blank"
            rel="noopener"
            className="whitespace-nowrap rounded-full bg-gold px-4 py-2 font-sans text-2xs font-medium tracking-eyebrow text-parchment transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink"
          >
            TRY NOW
          </a>
        </div>
      </nav>
    </header>
  );
}
