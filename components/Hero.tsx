import Reveal from "@/components/Reveal";
import PlatformIcon from "@/components/podcast/PlatformIcon";
import {
  SHOW_TITLE,
  availablePlatforms,
  latestEpisode,
  youtubeThumbnail,
  youtubeWatchUrl,
} from "@/lib/podcast";

/**
 * Hero — one line about Hodos, then its two halves side by side at equal
 * weight: the Bible map (parchment) and the podcast (ink).
 */
export default function Hero() {
  return (
    <section
      id="hero"
      className="px-gutter pb-rhythm pt-32 md:px-gutter-lg md:pt-40"
    >
      <div className="mx-auto max-w-content">
        <div className="text-center">
          <Reveal>
            <p className="font-sans text-2xs tracking-greek text-gold">
              ΟΔΟΣ — THE WAY, THE PATH
            </p>
          </Reveal>
          <Reveal delay={0.1} y={28}>
            <h1 className="mt-6 font-serif text-[2.75rem] leading-[1.05] text-ink sm:text-3xl md:text-[5rem]">
              Walk deeper
              <br />
              <em className="italic text-gold">into the Word.</em>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-6 max-w-xl font-sans text-md leading-relaxed text-ink-soft">
              A Bible map for your own study, and a podcast of wisdom from a
              lifetime spent following Jesus.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 md:mt-20 md:grid-cols-2">
          <Reveal delay={0.3} className="h-full">
            <MapCard />
          </Reveal>
          <Reveal delay={0.4} className="h-full">
            <PodcastCard />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function MapCard() {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-rule bg-parchment-2 p-7 md:p-10">
      <p className="font-sans text-2xs tracking-eyebrow text-gold">
        THE BIBLE MAP
      </p>
      <h2 className="mt-4 font-serif text-xl leading-tight text-ink">
        Map your study.
      </h2>
      <p className="mt-3 font-sans text-base leading-relaxed text-ink-soft">
        An infinite, zoomable canvas. Capture a question, link the verses that
        answer it, and zoom out to see how it all connects.
      </p>

      <a
        href="/app"
        target="_blank"
        rel="noopener"
        aria-label="Open the Bible map"
        className="mt-8 block overflow-hidden rounded-xl border border-rule bg-parchment transition-colors duration-300 hover:border-gold-soft"
      >
        <MiniMap />
      </a>

      <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
        <a
          href="/app"
          target="_blank"
          rel="noopener"
          className="group rounded-full bg-gold px-6 py-3 font-sans text-sm font-medium text-parchment transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink"
        >
          Try now{" "}
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-300 group-hover:translate-x-1"
          >
            →
          </span>
        </a>
      </div>
    </article>
  );
}

function PodcastCard() {
  const episode = latestEpisode();
  const watchUrl = episode ? youtubeWatchUrl(episode) : "";
  const thumb = episode ? youtubeThumbnail(episode) : "";
  const others = availablePlatforms().filter((p) => p.name !== "YouTube");

  return (
    <article className="flex h-full flex-col rounded-2xl border border-rule bg-parchment-3 p-7 md:p-10">
      <p className="font-sans text-2xs tracking-eyebrow text-gold">
        THE PODCAST
      </p>
      <h2 className="mt-4 font-serif text-xl leading-tight text-ink">
        {SHOW_TITLE}.
      </h2>
      <p className="mt-3 font-sans text-base leading-relaxed text-ink-soft">
        An 84-year-old retired missionary on the stories of his life, his
        encounters with Jesus, and his wisdom for the younger generation.
      </p>

      {thumb && watchUrl && (
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener"
          aria-label={`Watch episode ${episode?.number} on YouTube`}
          className="group relative mt-8 block aspect-video overflow-hidden rounded-xl border border-rule"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail */}
          <img
            src={thumb}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.02] group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-parchment text-gold shadow-lg transition-transform duration-300 group-hover:scale-110">
              <svg viewBox="0 0 24 24" className="ml-1 h-5 w-5">
                <path d="M7 4.5v15L19.5 12z" fill="currentColor" />
              </svg>
            </span>
          </span>
        </a>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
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
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {others.map((p) => (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 whitespace-nowrap font-sans text-2xs tracking-eyebrow text-ink-soft transition-colors hover:text-gold"
            >
              <PlatformIcon name={p.name} />
              {p.name.toUpperCase()}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

/**
 * A still sketch of a study map — a question tied to the passages that answer
 * it. References only (no quoted text), and each one does name Melchizedek.
 */
function MiniMap() {
  const bubbles = [
    { x: 200, y: 52, label: "Who is Melchizedek?", kind: "question" },
    { x: 82, y: 150, label: "Genesis 14:18", kind: "verse" },
    { x: 200, y: 184, label: "Psalm 110:4", kind: "verse" },
    { x: 318, y: 150, label: "Hebrews 7:1–3", kind: "verse" },
  ] as const;

  return (
    <svg
      viewBox="0 0 400 225"
      className="block aspect-video w-full"
      role="img"
      aria-label="A study map: the question 'Who is Melchizedek?' connected to Genesis 14:18, Psalm 110:4 and Hebrews 7:1–3"
    >
      <g stroke="var(--rule)" strokeWidth="1.25" fill="none">
        <path d="M200 64 Q 130 90 92 138" />
        <path d="M200 64 L 200 172" />
        <path d="M200 64 Q 270 90 308 138" />
      </g>
      <path
        d="M110 158 Q 200 132 290 158"
        stroke="var(--gold-soft)"
        strokeWidth="1.25"
        strokeDasharray="3 4"
        fill="none"
      />
      {bubbles.map((b) => {
        const w = b.kind === "question" ? 150 : 104;
        return (
          <g key={b.label}>
            <rect
              x={b.x - w / 2}
              y={b.y - 13}
              width={w}
              height={26}
              rx={13}
              fill={b.kind === "question" ? "var(--ink)" : "var(--parchment)"}
              stroke={b.kind === "question" ? "none" : "var(--rule)"}
            />
            {b.kind === "verse" && (
              <circle
                cx={b.x - w / 2 + 13}
                cy={b.y}
                r={2.5}
                fill="var(--gold)"
              />
            )}
            <text
              x={b.kind === "verse" ? b.x + 5 : b.x}
              y={b.y + 4}
              textAnchor="middle"
              fontSize="11"
              fontFamily="var(--font-inter), system-ui, sans-serif"
              fill={
                b.kind === "question" ? "var(--parchment)" : "var(--ink-soft)"
              }
            >
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
