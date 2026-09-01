import type { MetadataRoute } from "next";
import { resolveSiteOrigin, sitemapEntries } from "@/lib/site-origin";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(resolveSiteOrigin());
}
