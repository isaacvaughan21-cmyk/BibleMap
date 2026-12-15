import Link from "next/link";
import ChangelogDialog from "@/components/ChangelogDialog";
import PlatformIcon from "@/components/podcast/PlatformIcon";
import { availablePlatforms, availableSocials } from "@/lib/podcast";

/**
 * Footer — wordmark, the podcast's platforms + socials as icons, then the
 * small print (site links, version history, copyright).
 */
export default function Footer() {
  const year = new Date().getFullYear();
  const channels = [...availablePlatforms(), ...availableSocials()];

  return (
    <footer className="relative border-t border-rule px-gutter py-12 md:px-gutter-lg">
      <div className="mx-auto flex max-w-content flex-col items-center gap-8 sm:flex-row sm:justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-serif text-md text-ink">Hodos</span>
          <span className="font-sans text-2xs tracking-greek text-gold">
            ΟΔΟΣ
          </span>
        </div>

        {channels.length > 0 && (
          <ul className="flex items-center gap-5" aria-label="Find the podcast">
            {channels.map((p) => (
              <li key={p.name}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={p.name}
                  title={p.name}
                  className="block text-ink-muted transition-colors hover:text-gold"
                >
                  <PlatformIcon name={p.name} className="h-5 w-5" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mx-auto mt-8 flex max-w-content flex-wrap items-center justify-center gap-2 font-sans text-2xs text-ink-muted sm:justify-end">
        <a href="/app" className="transition-colors hover:text-ink">
          bible map
        </a>
        <span aria-hidden="true">·</span>
        <Link href="/podcast" className="transition-colors hover:text-ink">
          podcast
        </Link>
        <span aria-hidden="true">·</span>
        <Link href="/blog" className="transition-colors hover:text-ink">
          journal
        </Link>
        <span aria-hidden="true">·</span>
        <ChangelogDialog tone="muted" />
        <span aria-hidden="true">·</span>© {year} Hodos
      </p>
    </footer>
  );
}
