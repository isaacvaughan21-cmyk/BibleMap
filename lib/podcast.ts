/**
 * Podcast registry — "Wisdom with Papa Vaughan".
 *
 * Single source of truth for the show's platform links and its episode list.
 * The /podcast page, the nav, and the journal posts all read from here, so a
 * new episode (or a corrected link) only needs editing in this file.
 *
 * Platform links: leave a value as an empty string and every surface quietly
 * omits that platform rather than rendering a dead link.
 */

export type PodcastPlatform = {
  /** Display name, e.g. "Spotify". */
  name: string;
  /** Full URL to the show (or episode) on that platform. "" hides it. */
  url: string;
};

export const SHOW_TITLE = "Wisdom with Papa Vaughan";

export const SHOW_TAGLINE =
  "Eighty-four years, a lifetime on the mission field, and the kind of wisdom that only comes from following God a step at a time.";

export const SHOW_DESCRIPTION =
  "Isaac Vaughan interviews his grandfather, Roland Vaughan — a retired missionary and former Director of World Missions for the Church of God — about following God's call, hearing His voice, and a life of trusting Him one step at a time.";

/**
 * Where to listen, in the order the links render. Empty strings are skipped
 * everywhere, so a platform the show is not on yet costs nothing.
 *
 * NOTE: Apple is the show page, but YouTube and Spotify are Episode 1's own
 * links — the show has no second episode yet. When episode 2 ships, swap
 * these two for the channel / show URLs and move the episode-specific ones
 * into that episode's `links` below.
 */
export const PLATFORMS: PodcastPlatform[] = [
  { name: "YouTube", url: "https://www.youtube.com/watch?v=lIZMYhZknYY" },
  {
    name: "Spotify",
    url: "https://open.spotify.com/episode/7xWZZ4SChYULgUWYXRpook",
  },
  {
    name: "Apple Podcasts",
    url: "https://podcasts.apple.com/us/podcast/wisdom-with-papa-vaughan/id6842423963",
  },
];

/** Platforms that actually have a link yet. */
export const availablePlatforms = (): PodcastPlatform[] =>
  PLATFORMS.filter((p) => p.url.trim().length > 0);

export type PodcastEpisode = {
  /** Episode number, 1-based. */
  number: number;
  title: string;
  /** One- or two-sentence summary for cards and metadata. */
  description: string;
  /** ISO date, e.g. "2026-12-07". */
  datePublished: string;
  /** Human-readable runtime, e.g. "19 min". */
  duration: string;
  /**
   * Per-episode links. Falls back to the show-level PLATFORMS when a
   * platform is absent here.
   */
  links?: PodcastPlatform[];
  /**
   * YouTube video id (the 11-character code after `v=`), not the full URL.
   * Drives the in-post embed and the episode's social/featured image. Leave
   * it empty and the embed is skipped rather than rendering a broken player.
   */
  youtubeId?: string;
  /** Slug of the companion journal post, if there is one. */
  postSlug?: string;
  /** A few lines worth pulling out as a teaser. */
  highlights: string[];
};

export const episodes: PodcastEpisode[] = [
  {
    number: 1,
    title: "The Call He Argued With for Years",
    description:
      "Papa Vaughan on the call he fought as a bashful farm kid, the day he finally said yes, and what it means to follow God one step at a time when you cannot see the bigger picture.",
    datePublished: "2026-12-13",
    duration: "19 min",
    youtubeId: "lIZMYhZknYY",
    postSlug: "knowing-gods-will-missionary-grandfather",
    highlights: [
      "“God turned my greatest weakness into my greatest strength.”",
      "“God is not going to send you where He can’t keep you.”",
      "“Learn from everybody. Copy nobody.”",
      "“If you follow Him, you will never regret it.”",
    ],
  },
];

/** Episode links, with show-level links filled in as the fallback. */
export const episodeLinks = (episode: PodcastEpisode): PodcastPlatform[] => {
  const perEpisode = episode.links ?? [];
  return PLATFORMS.map((show) => {
    const match = perEpisode.find((p) => p.name === show.name);
    return match && match.url.trim().length > 0 ? match : show;
  }).filter((p) => p.url.trim().length > 0);
};

/** Watch URL for an episode — its own YouTube link, or one built from the id. */
export const youtubeWatchUrl = (episode: PodcastEpisode): string => {
  const explicit = (episode.links ?? []).find((p) => p.name === "YouTube");
  if (explicit && explicit.url.trim()) return explicit.url.trim();
  const show = PLATFORMS.find((p) => p.name === "YouTube");
  if (show && show.url.trim()) return show.url.trim();
  const id = episode.youtubeId?.trim();
  return id ? `https://www.youtube.com/watch?v=${id}` : "";
};

/**
 * Featured / social image for an episode: YouTube's own thumbnail for the
 * video. Returns "" when there is no video id yet, so callers fall back to
 * the site-wide OG image instead of linking a 404.
 */
export const youtubeThumbnail = (episode: PodcastEpisode): string => {
  const id = episode.youtubeId?.trim();
  return id ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` : "";
};

/** Look an episode up by the slug of its companion journal post. */
export const episodeByPostSlug = (slug: string): PodcastEpisode | undefined =>
  episodes.find((e) => e.postSlug === slug);

/**
 * Featured / social image for a journal post that accompanies an episode:
 * that episode's YouTube thumbnail, falling back to the site-wide OG image.
 *
 * Takes the slug (not an object) and resolves the site URL itself, so an MDX
 * page can call it straight inside `export const metadata` — MDX hoists that
 * export above the page's other consts, so metadata must not reference them.
 */
export const featuredImageForPost = (slug: string): string => {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hodos.app";
  const episode = episodeByPostSlug(slug);
  const thumbnail = episode ? youtubeThumbnail(episode) : "";
  return thumbnail || `${siteUrl}/opengraph-image`;
};
