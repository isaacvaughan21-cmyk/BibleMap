/**
 * Blog post registry — one entry per post under app/blog/<slug>/page.mdx.
 * The index page and sitemap read from here so a new post only needs its
 * MDX file plus one entry below.
 */
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  /** ISO date, e.g. "2026-06-11" */
  datePublished: string;
  readingTime: string;
};

export const posts: BlogPost[] = [
  {
    slug: "following-gods-will-one-step-at-a-time",
    title: "Follow God One Step at a Time (Papa Vaughan, Episode 1)",
    description:
      "An 84-year-old retired missionary on the call he argued with for years, the God who met him in it, and how to follow God's will one step at a time.",
    datePublished: "2026-12-07",
    readingTime: "11 min read",
  },
  {
    slug: "how-to-read-the-bible-in-context",
    title: "How to Read the Bible in Context (Keep Your Favorite Verses)",
    description:
      "How to read the Bible in context with a five-minute, five-circle habit — shown on Jeremiah 29:11. No Greek, no seminary, and beloved verses get deeper.",
    datePublished: "2026-08-04",
    readingTime: "10 min read",
  },
  {
    slug: "how-to-use-cross-references-in-the-bible",
    title: "How to Use Cross-References in the Bible",
    description:
      "Learn how to use cross-references in the Bible: what the margin letters mean, whether they're inspired, and a simple method worked through John 3:14-15.",
    datePublished: "2026-06-23",
    readingTime: "10 min read",
  },
  {
    slug: "verse-mapping-step-by-step-romans-8-28",
    title: "Verse Mapping: A Step-by-Step Method (Romans 8:28)",
    description:
      "Learn verse mapping in 7 steps with a worked example on Romans 8:28 — a real, repeatable Bible-study method you can do on one verse this week.",
    datePublished: "2026-06-14",
    readingTime: "10 min read",
  },
  {
    slug: "how-to-lead-a-small-group-bible-study",
    title: "How to Lead a Small Group Bible Study (First-Time Guide)",
    description:
      "Learn how to lead a small group Bible study: prepare a passage, write discussion questions that work, handle silence, and guide your first meeting well.",
    datePublished: "2026-06-12",
    readingTime: "10 min read",
  },
  {
    slug: "bible-study-methods-for-beginners",
    title: "Bible Study Methods for Beginners: One Passage, Six Ways",
    description:
      "Six proven Bible study methods for beginners — SOAP, inductive, verse mapping, and more — each shown on the same passage, plus how to choose yours.",
    datePublished: "2026-06-11",
    readingTime: "9 min read",
  },
];
