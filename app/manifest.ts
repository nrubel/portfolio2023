import type { MetadataRoute } from "next";
import { profile, seo } from "@/data/resume";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name} · ${profile.title}`,
    short_name: profile.shortName,
    description: seo.description,
    start_url: "/",
    display: "browser",
    background_color: "#020309",
    theme_color: "#020309",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
