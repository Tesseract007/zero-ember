const LOCAL_DEFAULT = "http://localhost:3000";

export type SiteOrigin = {
  url: string;
  indexable: boolean;
};

export type SitemapEntry = {
  url: string;
  changeFrequency: "monthly" | "yearly";
  priority: number;
};

export const PUBLIC_PATHS = ["/", "/privacy"] as const;

export type OriginEnv = {
  VERCEL_ENV?: string;
  VERCEL_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  NEXT_PUBLIC_SITE_URL?: string;
  NEXT_PUBLIC_ALLOW_INDEXING?: string;
};

export function httpsOrigin(host?: string): string | null {
  if (!host) return null;
  const hostname = host
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
  if (!hostname) return null;
  return `https://${hostname}`;
}

export function resolveSiteOrigin(env: OriginEnv = process.env as OriginEnv): SiteOrigin {
  const explicitUrl = env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
  const allowIndexing = env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

  if (env.VERCEL_ENV === "preview") {
    const url = httpsOrigin(env.VERCEL_URL);
    if (!url) {
      throw new Error("VERCEL_URL is required for Vercel Preview origin metadata.");
    }
    return { url, indexable: false };
  }

  if (env.VERCEL_ENV === "production") {
    return {
      url:
        explicitUrl ||
        httpsOrigin(env.VERCEL_PROJECT_PRODUCTION_URL) ||
        httpsOrigin(env.VERCEL_URL) ||
        LOCAL_DEFAULT,
      indexable: allowIndexing,
    };
  }

  return {
    url: explicitUrl || LOCAL_DEFAULT,
    indexable: allowIndexing,
  };
}

export function sitemapEntries(origin: SiteOrigin): SitemapEntry[] {
  if (!origin.indexable) return [];
  return PUBLIC_PATHS.map((path) => ({
    url: path === "/" ? origin.url : `${origin.url}${path}`,
    changeFrequency: path === "/" ? "monthly" : "yearly",
    priority: path === "/" ? 1 : 0.4,
  }));
}
