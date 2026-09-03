import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const privacyPage = new URL("../src/app/privacy/page.tsx", import.meta.url);
const formSource = new URL("../src/components/audit-form.tsx", import.meta.url);
const footerSource = new URL("../src/components/layout/site-footer.tsx", import.meta.url);
const headerSource = new URL("../src/components/layout/site-header.tsx", import.meta.url);
const sitemapSource = new URL("../src/app/sitemap.ts", import.meta.url);
const robotsSource = new URL("../src/app/robots.ts", import.meta.url);

test("privacy page is a static notice with the agreed facts and provider links", async () => {
  const source = await readFile(privacyPage, "utf8");

  assert.match(source, /<h1 className="section-title">Privacy Notice<\/h1>/);
  assert.match(source, /Effective date: September 1, 2026/);
  assert.match(source, /name, company, work email, optional website, approximate/);
  assert.match(source, /unsold-estimate or dormant-lead volume and optional message/);
  assert.match(source, /does not request CRM credentials or customer records/);
  assert.match(source, /homeowner details, customer records, sensitive personal information/);
  assert.match(source, /CRM exports/);
  assert.match(source, /evaluate fit, respond, discuss a possible\s+audit/);
  assert.match(source, /does not subscribe the visitor to a marketing list/);
  assert.match(source, /will not use the enquiry details for unrelated email marketing/);
  assert.match(source, /does not sell or rent enquiry information/);
  assert.match(source, /Formspree processes and stores accepted form submissions/);
  assert.match(source, /href="https:\/\/formspree\.io\/legal\/privacy-policy\/"/);
  assert.match(source, /Vercel hosts the website/);
  assert.match(source, /href="https:\/\/vercel\.com\/legal\/privacy-notice"/);
  assert.match(source, /GoDaddy Professional Email powered by Titan/);
  assert.match(source, /United States or other countries/);
  assert.match(source, /only as long as reasonably necessary/);
  assert.match(source, /request access, correction or deletion/);
  assert.match(source, /Identity may need to be verified/);
  assert.match(
    source,
    /no internet transmission or storage\s+system can be guaranteed completely secure/,
  );
  assert.match(source, /not directed to children/);
  assert.match(source, /This notice may be updated/);
  assert.match(source, /href=\{`mailto:\$\{site\.email\}`\}/);
  assert.match(source, /canonical: "\/privacy"/);
  assert.match(source, /title: "Privacy Notice — Zero Ember"/);
  assert.match(source, /href="#main"/);
  assert.match(source, /id="main"/);
  assert.match(source, /<h2 /);

  assert.doesNotMatch(source, /ISO 27001|SOC 2|GDPR certified|CCPA certified/i);
  assert.doesNotMatch(source, /within \d+ days|delete within/i);
  assert.doesNotMatch(source, /registered (office|company)|LLC|Ltd|Inc\./);
  assert.doesNotMatch(source, /street|suite|PO Box|physical address/i);
  assert.doesNotMatch(source, /cookie banner|consent platform|OneTrust|Cookiebot/i);
});

test("form, header and footer connect the notice without changing form delivery", async () => {
  const form = await readFile(formSource, "utf8");
  const footer = await readFile(footerSource, "utf8");
  const header = await readFile(headerSource, "utf8");

  assert.match(form, /homeowner details, customer records, sensitive/);
  assert.match(form, /href="\/privacy"/);
  assert.match(form, />[\s\n]*Privacy Notice[\s\n]*</);
  assert.doesNotMatch(form, /formspree\.io/);

  assert.match(footer, /href="\/privacy"/);
  assert.match(footer, />[\s\n]*Privacy[\s\n]*</);

  assert.match(header, /href="\/"/);
  assert.match(header, /href="\/#how-it-works"/);
  assert.match(header, /href="\/#pilot"/);
  assert.match(header, /href="\/#audit"/);
  assert.doesNotMatch(header, /href="\/#opportunities"/);
});

test("sitemap uses the shared helper and robots still block crawling when indexing is off", async () => {
  const sitemap = await readFile(sitemapSource, "utf8");
  const robots = await readFile(robotsSource, "utf8");

  assert.match(sitemap, /sitemapEntries\(resolveSiteOrigin\(\)\)/);
  assert.match(robots, /disallow: "\/"/);
  assert.match(robots, /origin\.indexable/);
});
