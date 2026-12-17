import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://baron443.github.io/upverse").replace(/\/$/, "");
  const paths = ["/", "/explore", "/vision", "/privacy", "/terms", "/data-deletion"];
  return paths.map((path) => ({
    url: base + path,
    lastModified: new Date(),
    changeFrequency: path === "/" || path === "/explore" ? "weekly" : "yearly",
    priority: path === "/" ? 1 : path === "/explore" ? 0.9 : 0.3
  }));
}