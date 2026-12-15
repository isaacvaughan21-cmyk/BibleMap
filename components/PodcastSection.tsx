import Link from "next/link";
import Reveal from "@/components/Reveal";
import PlatformIcon from "@/components/podcast/PlatformIcon";
import YouTubeEmbed from "@/components/podcast/YouTubeEmbed";
import {
  SHOW_DESCRIPTION,
  SHOW_TITLE,
  availablePlatforms,
  availableSocials,
  latestEpisode,
  youtubeWatchUrl,
} from "@/lib/podcast";

/**
 * The podcast half of the page, on a deeper sand band that pairs with the
 * lighter map card above it. Latest episode playable in place; YouTube is the main
 * call to action, the audio apps and socials sit beside it.
 */
export default function PodcastSection() {
  const episode = latestEpisode();
  const watchUrl = episode ? youtubeWatchUrl(episode) : "";
  const listen = availablePlatforms().filter((p) => p.name !== "YouTube");
  const socials = availableSocials();

  return (
    <section
      id="podcast"
      className="scroll-mt-16 bg-parchment-3 px-gutter py-rhythm md:px-gutter-lg md:py-rhythm-lg"
    >
      <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <Reveal>
            <p className="font-sans text-2xs tracking-eyebrow text-gold">
              THE PODCAST
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-5 font-serif text-2xl leading-tight text-ink md:text-[2.75rem]">
              {SHOW_TITLE}
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-5 font-sans text-md leading-relaxed text-ink-soft">
              {SHOW_DESCRIPTION}
            </p>
          </Reveal>

          {episode && (
            <Reveal delay={0.25}>
              <div className="mt-8 border-l border-gold pl-5">
                <p className="font-sans text-2xs tracking-eyebrow text-ink-soft">
                  LATEST · EPISODE {episode.number}
                </p>
                <p className="mt-2 font-serif text-md leading-snug text-ink">
                  {episode.title}
                </p>
                {episode.postSlug && (
                  <Link
                    href={`/blog/${episode.postSlug}`}
                    className="mt-2 inline-block font-sans text-2xs tracking-eyebrow text-gold transition-colors hover:text-ink"
                  >
                    READ THE EPISODE NOTES →
                  </Link>
                )}
              </div>
            </Reveal>
          )}

          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              {watchUrl && (
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 font-sans text-sm font-medium text-parchment transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink"
                >
                  <PlatformIcon name="YouTube" />
                  Watch on YouTube
                </a>
              )}
              {listen.map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-rule bg-parchment px-5 py-3 font-sans text-sm text-ink-soft transition-colors duration-300 hover:border-gold hover:text-gold"
                >
                  <PlatformIcon name={p.name} />
                  {p.name}
                </a>
              ))}
            </div>

            {socials.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="font-sans text-2xs tracking-eyebrow text-ink-soft">
                  CLIPS ON
                </span>
                {socials.map((p) => (
                  <a
                    key={p.name}
                    href={p.url}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-1.5 font-sans text-xs text-ink-soft transition-colors hover:text-gold"
                  >
                    <PlatformIcon name={p.name} />
                    {p.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>

        {episode && (
          <Reveal delay={0.2}>
            <div className="overflow-hidden rounded-lg border border-rule">
              <YouTubeEmbed episode={episode.number} bare />
            </div>
            <Link
              href="/podcast"
              className="mt-4 inline-block font-sans text-2xs tracking-eyebrow text-ink-soft transition-colors hover:text-gold"
            >
              ALL EPISODES →
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}
