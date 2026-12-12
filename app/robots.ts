import type { MetadataRoute } from "next";
import { profile } from "@/data/resume";

export default function robots(): MetadataRoute.Robots {
  const site = profile.website.replace(/\/$/, "");
  return {
    // Everyone, including AI search crawlers (GPTBot, ClaudeBot, PerplexityBot…), may read the whole site.
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${site}/sitemap.xml`,
    host: site,
  };
}
