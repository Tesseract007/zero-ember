import assert from "node:assert/strict";
import test from "node:test";
import { httpsOrigin, resolveSiteOrigin, sitemapEntries } from "../src/lib/site-origin.ts";

test("local development keeps the localhost default", () => {
  assert.deepEqual(resolveSiteOrigin({}), {
    url: "http://localhost:3000",
    indexable: false,
  });
  assert.deepEqual(resolveSiteOrigin({ NEXT_PUBLIC_SITE_URL: "http://localhost:3001" }), {
    url: "http://localhost:3001",
    indexable: false,
  });
  assert.equal(resolveSiteOrigin({ NEXT_PUBLIC_ALLOW_INDEXING: "true" }).indexable, true);
});

test("preview uses the generated HTTPS origin and stays non-indexable", () => {
  const origin = resolveSiteOrigin({
    VERCEL_ENV: "preview",
    VERCEL_URL: "zero-ember-abc123.vercel.app",
    NEXT_PUBLIC_SITE_URL: "https://zeroember.com",
    NEXT_PUBLIC_ALLOW_INDEXING: "true",
  });
  assert.equal(origin.url, "https://zero-ember-abc123.vercel.app");
  assert.equal(origin.indexable, false);
});

test("preview constructs HTTPS when the hostname has no protocol", () => {
  assert.equal(httpsOrigin("example.vercel.app"), "https://example.vercel.app");
  assert.equal(httpsOrigin("https://example.vercel.app/"), "https://example.vercel.app");
});

test("preview fails rather than baking a localhost origin", () => {
  assert.throws(
    () =>
      resolveSiteOrigin({ VERCEL_ENV: "preview", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" }),
    /VERCEL_URL is required/,
  );
});

test("sitemap stays empty until indexing is enabled, then includes home and privacy", () => {
  assert.deepEqual(sitemapEntries({ url: "https://zeroember.com", indexable: false }), []);
  assert.deepEqual(
    sitemapEntries(
      resolveSiteOrigin({
        VERCEL_ENV: "preview",
        VERCEL_URL: "zero-ember-abc123.vercel.app",
        NEXT_PUBLIC_ALLOW_INDEXING: "true",
      }),
    ),
    [],
  );
  assert.deepEqual(sitemapEntries({ url: "https://zeroember.com", indexable: true }), [
    { url: "https://zeroember.com", changeFrequency: "monthly", priority: 1 },
    { url: "https://zeroember.com/privacy", changeFrequency: "yearly", priority: 0.4 },
  ]);
});

test("production uses an explicit origin and indexing flag", () => {
  assert.deepEqual(
    resolveSiteOrigin({
      VERCEL_ENV: "production",
      NEXT_PUBLIC_SITE_URL: "https://zeroember.com",
      NEXT_PUBLIC_ALLOW_INDEXING: "true",
      VERCEL_URL: "zero-ember-xyz.vercel.app",
    }),
    { url: "https://zeroember.com", indexable: true },
  );
  assert.deepEqual(
    resolveSiteOrigin({
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "zeroember.com",
      NEXT_PUBLIC_ALLOW_INDEXING: "false",
    }),
    { url: "https://zeroember.com", indexable: false },
  );
});
