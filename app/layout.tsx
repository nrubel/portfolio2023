import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { profile } from "@/data/resume";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--f-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono" });
const serif = Instrument_Serif({ subsets: ["latin"], variable: "--f-serif", weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: `${profile.name} · ${profile.title}`,
  description: profile.summary[0],
  metadataBase: new URL(profile.website),
  openGraph: {
    title: `${profile.name} · ${profile.title}`,
    description: profile.summary[0],
    url: profile.website,
    type: "profile",
  },
};

export const viewport: Viewport = { themeColor: "#020309" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
