import Reveal from "@/components/Reveal";
import WaitlistForm from "@/components/WaitlistForm";

/** Email list — the quiet close of the page. One field, one button. */
export default function EmailList() {
  return (
    <section
      id="email"
      className="scroll-mt-16 px-gutter py-rhythm md:px-gutter-lg md:py-rhythm-lg"
    >
      <div className="mx-auto max-w-2xl text-center">
        <Reveal>
          <p className="font-sans text-2xs tracking-eyebrow text-gold">
            THE EMAIL LIST
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mt-5 font-serif text-2xl leading-tight text-ink md:text-[2.75rem]">
            Stay on the path.
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mx-auto mt-5 max-w-md font-sans text-md leading-relaxed text-ink-soft">
            New episodes and new features for the map, now and then, straight to
            your inbox.
          </p>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="mt-10">
            <WaitlistForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
