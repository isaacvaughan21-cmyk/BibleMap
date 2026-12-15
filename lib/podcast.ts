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

/** The show blurb, as it reads on /podcast. */
export const SHOW_DESCRIPTION =
  "My grandfather has been the best example to me of what a true, deep relationship with Christ looks like. Papa Vaughan is an 84 year old retired missionary who spent his life’s work all over the world reaching those who did not know Jesus. Join me as we talk about the stories of his life, his encounters with Jesus, and his wisdom for the younger generation…";

/** Short form, for meta descriptions and social cards (keep under ~160). */
export const SHOW_TAGLINE =
  "Papa Vaughan is an 84 year old retired missionary. Join me for the stories of his life, his encounters with Jesus, and his wisdom for the younger generation.";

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

/**
 * Where the show posts clips. Same shape as PLATFORMS, same empty-string rule.
 */
export const SOCIALS: PodcastPlatform[] = [
  { name: "TikTok", url: "https://www.tiktok.com/@hodospodcast" },
  { name: "Instagram", url: "https://www.instagram.com/hodospodcast/" },
];

/** Social accounts that actually have a link yet. */
export const availableSocials = (): PodcastPlatform[] =>
  SOCIALS.filter((p) => p.url.trim().length > 0);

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
};

export const episodes: PodcastEpisode[] = [
  {
    number: 1,
    // Keep this identical to the episode's YouTube title and the H1 of its
    // journal post — the three are the same headline in three places.
    title:
      "How Do You Find Your Purpose in Christ? I Asked My 84-Year-Old Grandfather.",
    description:
      "My grandfather argued with God for years, then got sent to Mexico without a word of Spanish. Here’s what he taught me about knowing God’s will.",
    datePublished: "2026-12-02",
    duration: "19 min",
    youtubeId: "lIZMYhZknYY",
    postSlug: "knowing-gods-will-missionary-grandfather",
  },
];

/** The newest episode (highest number). */
export const latestEpisode = (): PodcastEpisode | undefined =>
  episodes.reduce<PodcastEpisode | undefined>(
    (latest, ep) => (!latest || ep.number > latest.number ? ep : latest),
    undefined,
  );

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
