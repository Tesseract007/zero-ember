import type { MetadataRoute } from "next";
import { resolveSiteOrigin } from "@/lib/site-origin";

export default function robots(): MetadataRoute.Robots {
  const origin = resolveSiteOrigin();
  return origin.indexable
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: new URL("/sitemap.xml", origin.url).href }
    : { rules: { userAgent: "*", disallow: "/" } };
}
