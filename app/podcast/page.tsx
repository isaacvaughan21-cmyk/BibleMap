import type { Metadata } from "next";
import Link from "next/link";
import PlatformLinks from "@/components/podcast/PlatformLinks";
import {
  SHOW_DESCRIPTION,
  SHOW_TAGLINE,
  SHOW_TITLE,
  availablePlatforms,
  episodeLinks,
  episodes,
} from "@/lib/podcast";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hodos.app";
const PAGE_URL = `${SITE_URL}/podcast`;

export const metadata: Metadata = {
  title: `${SHOW_TITLE} — Podcast | Hodos`,
  description:
    "A podcast with Roland Vaughan — an 84-year-old retired missionary and former Director of World Missions — on hearing God's call and following Him one step at a time.",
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

  const episodeJsonLd = episodes.map((ep) => ({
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
      <h1 className="mb-4 font-serif text-xl leading-tight text-ink md:text-2xl">
        {SHOW_TITLE}
      </h1>
      <p className="mb-8 font-sans text-base leading-relaxed text-ink-muted md:text-md">
        {SHOW_TAGLINE}
      </p>

      <PlatformLinks className="mb-12" fallback="none" />

      <div className="border-t border-rule pt-10">
        <h2 className="mb-4 font-serif text-lg leading-snug text-ink">
          Who is Papa Vaughan?
        </h2>
        <p className="mb-4 font-sans text-base leading-relaxed text-ink-soft">
          Roland Vaughan is a retired missionary and the former Director of
          World Missions for the Church of God. He has spent his life&rsquo;s
          work serving Christ around the world — and he began as a farm kid in
          upstate South Carolina so bashful he once took a zero in tenth grade
          rather than stand up in front of a class he had known for ten years.
        </p>
        <p className="font-sans text-base leading-relaxed text-ink-soft">
          His grandson Isaac asks the questions. Papa does the rest: the call he
          argued with for years, the God who met him in it, and more stories of
          God&rsquo;s goodness than one podcast can hold.
        </p>
      </div>

      <div className="mt-14 border-t border-rule pt-10">
        <h2 className="mb-8 font-serif text-lg leading-snug text-ink">
          Episodes
        </h2>

        <ul className="space-y-12">
          {episodes.map((ep) => {
            const links = episodeLinks(ep);
            return (
              <li key={ep.number}>
                <p className="mb-2 font-sans text-2xs tracking-eyebrow text-gold">
                  EPISODE {ep.number}
                </p>
                <h3 className="mb-2 font-serif text-lg leading-snug text-ink">
                  {ep.title}
                </h3>
                <p className="mb-4 font-sans text-2xs text-ink-muted">
                  {dateFormat.format(new Date(ep.datePublished))} ·{" "}
                  {ep.duration}
                </p>
                <p className="mb-6 font-sans text-base leading-relaxed text-ink-soft">
                  {ep.description}
                </p>

                {ep.highlights.length > 0 && (
                  <ul className="mb-6 space-y-2 border-l-2 border-gold/40 pl-5">
                    {ep.highlights.map((line) => (
                      <li
                        key={line}
                        className="font-serif text-base italic leading-relaxed text-ink"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                )}

                <PlatformLinks
                  platforms={links}
                  fallback="none"
                  className="mb-4"
                />

                {ep.postSlug && (
                  <Link
                    href={`/blog/${ep.postSlug}`}
                    className="font-sans text-xs tracking-eyebrow text-gold transition-colors hover:text-ink"
                  >
                    READ THE EPISODE NOTES →
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-14 border-t border-rule pt-10">
        <h2 className="mb-4 font-serif text-lg leading-snug text-ink">
          Follow along
        </h2>
        <p className="mb-6 font-sans text-base leading-relaxed text-ink-soft">
          New episodes are released as they are recorded. Subscribing on{" "}
          <PlatformLinks variant="inline" fallback="text" /> is the surest way
          not to miss one — and it genuinely helps more people find Papa&rsquo;s
          stories.
        </p>
        <p className="font-sans text-base leading-relaxed text-ink-soft">
          Hodos, where this podcast lives, is a free visual canvas for Bible
          study — if an episode sends you back to Scripture,{" "}
          <Link
            href="/app"
            className="text-gold underline decoration-gold/40 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/40"
          >
            map the passage
          </Link>{" "}
          while it is fresh.
        </p>
      </div>
    </div>
  );
}
