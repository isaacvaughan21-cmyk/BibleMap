import Nav from "@/components/Nav";
import DesktopHint from "@/components/DesktopHint";
import Hero from "@/components/Hero";
import PodcastSection from "@/components/PodcastSection";
import EmailList from "@/components/EmailList";
import Footer from "@/components/Footer";

/**
 * Landing page. Hodos is two halves at equal weight — the Bible map and the
 * podcast — so the page is: a hero that shows both (the map card opens the
 * app directly), the podcast, and the email list to close.
 */
export default function Home() {
  return (
    <>
      <Nav />
      <DesktopHint />
      <main>
        <Hero />
        <PodcastSection />
        <EmailList />
      </main>
      <Footer />
    </>
  );
}
