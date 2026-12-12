import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { profile, seo } from "@/data/resume";
import JsonLd from "@/components/JsonLd";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--f-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono" });
const serif = Instrument_Serif({ subsets: ["latin"], variable: "--f-serif", weight: "400", style: ["normal", "italic"] });

// Optional search-console verification tokens, set in Vercel → Settings → Environment Variables.
// (Not needed if you verify the domain with a DNS TXT record instead.)
const google = process.env.GOOGLE_SITE_VERIFICATION;
const bing = process.env.BING_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(profile.website),
  title: { default: seo.title, template: `%s · ${profile.name}` },
  description: seo.description,
  keywords: seo.keywords,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: profile.website }],
  creator: profile.name,
  publisher: profile.name,
  category: "technology",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: profile.name,
    title: seo.title,
    description: seo.description,
    locale: "en_US",
    firstName: profile.name.split(" ").slice(0, -1).join(" "),
    lastName: profile.name.split(" ").at(-1),
    username: profile.shortName,
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
    creator: "@nrubel",
  },
  verification: {
    ...(google && { google }),
    ...(bing && { other: { "msvalidate.01": bing } }),
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#020309", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
