import GoogleAnalytics from "@/components/GoogleAnalytics";
import { SHARE } from "@/lib/meta";
import "./globals.css";
import "@fontsource-variable/geologica/full.css";
import "@fontsource-variable/jetbrains-mono";
import "./ops.css";

const DESCRIPTION = "Bogmode is Bogdan Tkachuk's studio in Winnipeg. Drone Shepherd, a game about running drones. Agents, an app for running AI agents.";

export const metadata = {
  metadataBase: new URL("https://bogmode.ca"),
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || "zT3WEs0CmnA5zPx7wuHpFaxDqGlPm0pPnIcOcyntrb8" },
  title: "БОГMODE · One person. A whole fleet.",
  description: DESCRIPTION,
  applicationName: "БОГMODE",
  authors: [{ name: "Bogdan Tkachuk", url: "https://bogmode.ca" }],
  creator: "Bogdan Tkachuk",
  keywords: ["БОГMODE", "bogmode", "Bogdan Tkachuk", "Winnipeg", "Drone Shepherd", "drone game", "AI agents", "workflow automation"],
  openGraph: {
    type: "website",
    url: "https://bogmode.ca",
    siteName: "БОГMODE",
    title: "БОГMODE · One person. A whole fleet.",
    description: DESCRIPTION,
    locale: "en_CA",
    images: [SHARE],
  },
  twitter: { card: "summary_large_image", title: "БОГMODE · One person. A whole fleet.", description: DESCRIPTION, images: [SHARE] },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ECEBE5" },
    { media: "(prefers-color-scheme: dark)", color: "#131317" },
  ],
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": "https://bogmode.ca/#site", url: "https://bogmode.ca", name: "БОГMODE", alternateName: ["Bogmode", "bogmode.ca"], inLanguage: "en-CA", publisher: { "@id": "https://bogmode.ca/#studio" } },
    { "@type": "Organization", "@id": "https://bogmode.ca/#studio", name: "БОГMODE", alternateName: "Bogmode", url: "https://bogmode.ca", logo: "https://bogmode.ca/icon-512.png", email: "hello@bogmode.ca", founder: { "@id": "https://bogmode.ca/#bogdan" }, address: { "@type": "PostalAddress", addressLocality: "Winnipeg", addressRegion: "MB", addressCountry: "CA" }, sameAs: ["https://github.com/Bogmode", "https://www.instagram.com/bogmoder"] },
    {
      "@type": "Person", "@id": "https://bogmode.ca/#bogdan", name: "Bogdan Tkachuk", url: "https://bogmode.ca/about",
      image: "https://bogmode.ca/photos/bogdan-studio.jpg",
      address: { "@type": "PostalAddress", addressLocality: "Winnipeg", addressRegion: "MB", addressCountry: "CA" },
      knowsLanguage: ["en", "uk", "ru"],
      sameAs: ["https://www.linkedin.com/in/bogmode/", "https://github.com/Bogmode", "https://www.instagram.com/bogmoder"],
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />{children}<GoogleAnalytics measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-WQKRQ7MEFG"} /></body>
    </html>
  );
}
