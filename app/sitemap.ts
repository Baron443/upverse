import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const entries: MetadataRoute.Sitemap = [
    { url: base + "/", changeFrequency: "weekly", priority: 1 },
    { url: base + "/explore", changeFrequency: "weekly", priority: 0.8 },
    { url: base + "/vision", changeFrequency: "monthly", priority: 0.6 },
    { url: base + "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { url: base + "/terms", changeFrequency: "yearly", priority: 0.3 },
    { url: base + "/data-deletion", changeFrequency: "yearly", priority: 0.3 }
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return entries;

  const supabase = createClient(url, key);
  const { data } = await supabase.from("categories").select("slug,created_at");
  for (const category of data || []) {
    entries.push({
      url: base + "/topic/" + category.slug,
      lastModified: category.created_at ? new Date(category.created_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.7
    });
  }
  return entries;
}