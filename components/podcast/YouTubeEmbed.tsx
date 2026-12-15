import { episodes, youtubeWatchUrl } from "@/lib/podcast";

/**
 * Responsive 16:9 YouTube player for an episode.
 *
 * Takes an episode number and reads the video id from lib/podcast.ts, so a
 * post never hardcodes a URL. With no id yet it renders nothing at all rather
 * than an empty black box — the surrounding prose still reads correctly, and
 * the embed appears everywhere the moment the id is filled in.
 *
 * Uses youtube-nocookie.com so a reader who only scrolls past the player is
 * not handed tracking cookies, and `loading="lazy"` so the player never
 * competes with the article for first paint.
 */
export default function YouTubeEmbed({
  episode: episodeNumber,
  title,
  className = "",
  bare = false,
}: {
  /** Episode number, matching lib/podcast.ts. */
  episode: number;
  /** Accessible name for the player iframe. */
  title?: string;
  className?: string;
  /** Just the player: no outer margin and no caption (e.g. on a dark band). */
  bare?: boolean;
}) {
  const episode = episodes.find((e) => e.number === episodeNumber);
  const id = episode?.youtubeId?.trim();

  if (!episode || !id) return null;

  const label =
    title ??
    `Wisdom with Papa Vaughan — Episode ${episode.number}: ${episode.title}`;

  return (
    <figure className={`${bare ? "" : "my-10"} ${className}`}>
      <div
        className={`relative aspect-video w-full overflow-hidden rounded-lg bg-parchment-2 ${
          bare ? "" : "border border-rule shadow-md shadow-ink/5"
        }`}
      >
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
          title={label}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      {!bare && (
        <figcaption className="mt-3 text-center font-sans text-2xs text-ink-muted">
          Episode {episode.number} of Wisdom with Papa Vaughan ·{" "}
          <a
            href={youtubeWatchUrl(episode)}
            target="_blank"
            rel="noopener"
            className="text-gold transition-colors hover:text-ink"
          >
            watch on YouTube
          </a>
        </figcaption>
      )}
    </figure>
  );
}
