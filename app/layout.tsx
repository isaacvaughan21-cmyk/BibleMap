import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hodos.app";
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Hodos — The way, the path. An infinite mind map for Bible study.",
  description:
    "Walk deeper into the Word. Hodos is an infinite, zoomable mind map for Bible study — and Wisdom with Papa Vaughan, a podcast with an 84-year-old retired missionary.",
  openGraph: {
    title: "Hodos — The way, the path.",
    description:
      "A Bible map for your own study, and a podcast of wisdom from a lifetime spent following Jesus.",
    url: SITE_URL,
    siteName: "Hodos",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hodos — The way, the path.",
    description:
      "A Bible map for your own study, and a podcast of wisdom from a lifetime spent following Jesus.",
  },
  robots: { index: true, follow: true },
  verification: { google: "o0RM_IdEm0awhlV70zZXoXhO81K1SyVPCFJYHvfwKuo" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Don't cap zoom — pinch-to-zoom stays available for accessibility.
  themeColor: "#f4efe6",
  colorScheme: "light",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Hodos",
      url: SITE_URL,
      description:
        "An infinite, zoomable mind map for Bible study. ΟΔΟΣ — the way, the path.",
    },
    {
      "@type": "WebSite",
      name: "Hodos",
      url: SITE_URL,
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">
        {children}

        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Plausible — privacy-first analytics (loaded only when configured) */}
        {PLAUSIBLE_DOMAIN && (
          <Script
            defer
            data-domain={PLAUSIBLE_DOMAIN}
            src="https://plausible.io/js/script.js"
            strategy="afterInteractive"
          />
        )}

        {/* Vercel Web Analytics — page views + visitors */}
        <Analytics />
      </body>
    </html>
  );
}
