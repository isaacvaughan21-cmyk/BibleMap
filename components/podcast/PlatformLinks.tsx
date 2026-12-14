import Link from "next/link";
import {
  PLATFORMS,
  availablePlatforms,
  type PodcastPlatform,
} from "@/lib/podcast";

type Variant = "buttons" | "inline";
/** What to render when no platform has a URL yet. */
type Fallback = "link" | "text" | "none";

/** "Spotify, YouTube, or Apple Podcasts" */
function joinNames(list: PodcastPlatform[]): string {
  if (list.length <= 1) return list[0]?.name ?? "";
  return `${list
    .slice(0, -1)
    .map((p) => p.name)
    .join(", ")}, or ${list[list.length - 1].name}`;
}

/**
 * "Listen on …" links for the podcast.
 *
 * Reads lib/podcast.ts, so a platform with no URL yet is simply omitted. When
 * nothing is linked at all it degrades (per `fallback`) instead of rendering
 * an empty row or a dead link — which keeps every CTA honest while the show
 * finishes going live on each platform.
 */
export default function PlatformLinks({
  variant = "buttons",
  platforms,
  only,
  fallback = "link",
  className = "",
}: {
  variant?: Variant;
  /** Override the platform list (e.g. per-episode links). */
  platforms?: PodcastPlatform[];
  /** Render just one platform, by name — e.g. only="YouTube". */
  only?: string;
  fallback?: Fallback;
  className?: string;
}) {
  const base = platforms ?? availablePlatforms();
  const list = only ? base.filter((p) => p.name === only) : base;
  const names = only ? PLATFORMS.filter((p) => p.name === only) : PLATFORMS;

  if (list.length === 0) {
    if (fallback === "none") return null;
    if (fallback === "text") {
      // Names without links — reads correctly mid-sentence.
      return (
        <span className={`font-sans ${className}`}>{joinNames(names)}</span>
      );
    }
    return (
      <Link
        href="/podcast"
        className={`font-sans text-xs tracking-eyebrow text-gold transition-colors hover:text-ink ${className}`}
      >
        LISTEN TO THE PODCAST →
      </Link>
    );
  }

  if (variant === "inline") {
    return (
      <span className={`font-sans ${className}`}>
        {list.map((p, i) => (
          <span key={p.name}>
            {i > 0 && (
              <span className="text-ink-muted">
                {i === list.length - 1 ? ", or " : ", "}
              </span>
            )}
            <a
              href={p.url}
              target="_blank"
              rel="noopener"
              className="text-gold underline decoration-gold/40 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/40"
            >
              {p.name}
            </a>
          </span>
        ))}
      </span>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {list.map((p) => (
        <a
          key={p.name}
          href={p.url}
          target="_blank"
          rel="noopener"
          className="rounded-full border border-gold/50 px-4 py-2 font-sans text-2xs font-medium tracking-eyebrow text-gold transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-parchment"
        >
          {p.name.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
