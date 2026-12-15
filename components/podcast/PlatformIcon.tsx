/**
 * Small line-art glyphs for the podcast's platforms and socials.
 *
 * Drawn in the same 1.6px stroke style as the rest of the site rather than
 * copied brand logos, so they sit quietly on parchment or ink and always take
 * `currentColor`. Unknown names render nothing.
 */
export default function PlatformIcon({
  name,
  className = "h-4 w-4",
}: {
  name: string;
  className?: string;
}) {
  const svg = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className,
  };

  switch (name) {
    case "YouTube":
      return (
        <svg {...svg}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor" />
        </svg>
      );
    case "Spotify":
      return (
        <svg {...svg}>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M7.3 9.6c3.1-1 6.6-.8 9.4.8M7.9 12.6c2.6-.7 5.3-.5 7.6.7M8.5 15.5c2-.5 4-.3 5.7.6" />
        </svg>
      );
    case "Apple Podcasts":
      return (
        <svg {...svg}>
          <path d="M8.2 14.2a5 5 0 1 1 7.6 0M5.7 17a8.5 8.5 0 1 1 12.6 0" />
          <circle cx="12" cy="10.6" r="1.7" fill="currentColor" />
          <path d="M12 14v6.5" />
        </svg>
      );
    case "TikTok":
      return (
        <svg {...svg}>
          <path d="M14 3.5v11.2a3.8 3.8 0 1 1-3.8-3.8" />
          <path d="M14 3.5c.4 2.6 2.3 4.6 5 4.9" />
        </svg>
      );
    case "Instagram":
      return (
        <svg {...svg}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="0.7" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}
