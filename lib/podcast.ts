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
 * Where to listen. Fill these in with the real show URLs; empty strings are
 * skipped everywhere the links render.
 */
export const PLATFORMS: PodcastPlatform[] = [
  { name: "Spotify", url: "" },
  { name: "YouTube", url: "" },
  { name: "Apple Podcasts", url: "" },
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
    datePublished: "2026-12-07",
    duration: "19 min",
    postSlug: "following-gods-will-one-step-at-a-time",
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
