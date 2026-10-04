import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("privacy notice reflects actual providers and separates inquiry from customer data", async () => {
  const source = (await readFile("src/app/privacy/page.tsx", "utf8")).replace(/\s+/g, " ");
  for (const expected of [
    "Aman Motani trading as Zero Ember",
    "Google Workspace",
    "Formspree processes and stores",
    "Vercel hosts",
    "September 22, 2026",
    "does not request CRM credentials or customer records",
    "does not subscribe the visitor to a marketing list",
    "does not sell or rent inquiry information",
    "agreed separately before the records are shared",
  ])
    assert.ok(source.includes(expected), expected);
  assert.doesNotMatch(source, /Titan|GoDaddy Professional Email|certified/i);
  assert.match(source, /canonical: "\/privacy"/);
});

test("privacy and navigation links work across pages", async () => {
  const form = await readFile("src/components/audit-form.tsx", "utf8");
  const footer = await readFile("src/components/layout/site-footer.tsx", "utf8");
  const header = await readFile("src/components/layout/site-header.tsx", "utf8");
  assert.match(form, /href="\/privacy"/);
  assert.match(footer, /href="\/privacy"/);
  for (const target of ["how-it-works", "pilot", "questions", "audit"])
    assert.ok(header.includes('href="/#' + target + '"'));
});
