import type { Metadata } from "next";
import Link from "next/link";
import PlatformLinks from "@/components/podcast/PlatformLinks";
import {
  SHOW_DESCRIPTION,
  SHOW_TAGLINE,
  SHOW_TITLE,
  availablePlatforms,
  episodes,
} from "@/lib/podcast";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hodos.app";
const PAGE_URL = `${SITE_URL}/podcast`;

export const metadata: Metadata = {
  title: `${SHOW_TITLE} — Podcast | Hodos`,
  description: SHOW_TAGLINE,
  alternates: { canonical: "/podcast" },
  openGraph: {
    title: `${SHOW_TITLE} — Podcast`,
    description: SHOW_TAGLINE,
    url: "/podcast",
    siteName: "Hodos",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SHOW_TITLE} — Podcast`,
    description: SHOW_TAGLINE,
  },
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export default function PodcastPage() {
  const platforms = availablePlatforms();
  const ordered = [...episodes].sort((a, b) => b.number - a.number);

  const seriesJsonLd = {
    "@context": "https://schema.org",
    "@type": "PodcastSeries",
    name: SHOW_TITLE,
    description: SHOW_DESCRIPTION,
    url: PAGE_URL,
    ...(platforms.length > 0 ? { sameAs: platforms.map((p) => p.url) } : {}),
    author: { "@type": "Person", name: "Isaac Vaughan" },
    publisher: { "@type": "Organization", name: "Hodos", url: SITE_URL },
  };

  const episodeJsonLd = ordered.map((ep) => ({
    "@context": "https://schema.org",
    "@type": "PodcastEpisode",
    episodeNumber: ep.number,
    name: `${SHOW_TITLE} — Episode ${ep.number}: ${ep.title}`,
    description: ep.description,
    datePublished: ep.datePublished,
    url: PAGE_URL,
    partOfSeries: {
      "@type": "PodcastSeries",
      name: SHOW_TITLE,
      url: PAGE_URL,
    },
  }));

  return (
    <div className="mx-auto max-w-2xl px-gutter py-rhythm md:px-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(seriesJsonLd) }}
      />
      {episodeJsonLd.map((json) => (
        <script
          key={json.episodeNumber}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
        />
      ))}

      <p className="mb-3 font-sans text-2xs tracking-eyebrow text-gold">
        PODCAST
      </p>
      <h1 className="mb-6 font-serif text-xl leading-tight text-ink md:text-2xl">
        {SHOW_TITLE}
      </h1>
      <p className="mb-10 font-sans text-base leading-relaxed text-ink-soft md:text-md">
        {SHOW_DESCRIPTION}
      </p>

      <PlatformLinks className="mb-16" fallback="none" />

      <h2 className="mb-8 border-t border-rule pt-10 font-serif text-lg leading-snug text-ink">
        Episodes
      </h2>

      <ul className="space-y-8">
        {ordered.map((ep) => (
          <li key={ep.number}>
            <p className="mb-2 font-sans text-2xs tracking-eyebrow text-gold">
              EPISODE {ep.number}
            </p>
            <h3 className="mb-2 font-serif text-lg leading-snug text-ink">
              {ep.postSlug ? (
                <Link
                  href={`/blog/${ep.postSlug}`}
                  className="transition-colors hover:text-gold"
                >
                  {ep.title}
                </Link>
              ) : (
                ep.title
              )}
            </h3>
            <p className="mb-3 font-sans text-2xs text-ink-muted">
              {dateFormat.format(new Date(ep.datePublished))} · {ep.duration}
            </p>
            {ep.postSlug && (
              <Link
                href={`/blog/${ep.postSlug}`}
                className="font-sans text-xs tracking-eyebrow text-gold transition-colors hover:text-ink"
              >
                READ THE EPISODE NOTES →
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
