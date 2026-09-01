import type { MetadataRoute } from "next";
import { resolveSiteOrigin } from "@/lib/site-origin";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = resolveSiteOrigin();
  return origin.indexable ? [{ url: origin.url, changeFrequency: "monthly", priority: 1 }] : [];
}
