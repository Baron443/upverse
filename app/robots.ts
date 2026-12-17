import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://baron443.github.io/upverse").replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: ["/", "/explore", "/vision", "/topic/", "/privacy", "/terms", "/data-deletion"], disallow: ["/app", "/profile", "/admin", "/auth", "/read"] },
    sitemap: base + "/sitemap.xml"
  };
}