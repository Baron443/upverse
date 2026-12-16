import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/explore", "/vision", "/topic/", "/privacy", "/terms", "/data-deletion"],
      disallow: ["/app", "/profile", "/auth", "/api"]
    },
    sitemap: base + "/sitemap.xml",
    host: base
  };
}