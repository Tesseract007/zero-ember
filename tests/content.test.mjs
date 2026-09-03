import assert from "node:assert/strict";
import test from "node:test";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../src/lib/site.ts";

const root = new URL("..", import.meta.url);
const srcRoot = fileURLToPath(new URL("../src", import.meta.url));

async function readSource(relativePath) {
  const text = await readFile(new URL(relativePath, root), "utf8");
  return text.replace(/\s+/g, " ");
}

async function collectSource(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const chunks = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      chunks.push(await collectSource(path));
      continue;
    }
    if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx") || entry.name.endsWith(".css")) {
      chunks.push(await readFile(path, "utf8"));
    }
  }
  return chunks.join("\n");
}

test("required offer, audit, pilot, control, and founder facts are present", async () => {
  const page = await readSource("src/app/page.tsx");
  const hero = await readSource("src/components/sections/hero.tsx");
  const problem = await readSource("src/components/sections/problem.tsx");
  const howItWorks = await readSource("src/components/sections/how-it-works.tsx");
  const pilot = await readSource("src/components/sections/founding-pilot.tsx");
  const founder = await readSource("src/components/sections/founder.tsx");
  const audit = await readSource("src/components/sections/audit.tsx");
  const form = await readSource("src/components/audit-form.tsx");
  const artifact = await readSource("src/components/audit-artifact.tsx");
  const header = await readSource("src/components/layout/site-header.tsx");
  const css = await readSource("src/app/globals.css");

  assert.equal(site.primaryCta, "Request a Free Recovery Audit");
  assert.match(
    site.description,
    /identify old estimates and dormant qualified leads worth revisiting/,
  );
  assert.match(hero, /Recover the opportunities you&apos;ve already paid for/);
  assert.match(hero, /site\.description/);
  assert.match(hero, /site\.primaryCta/);
  assert.match(hero, /We&apos;ll review your company and respond within one business day/);
  assert.match(hero, /does not require CRM credentials or customer records/);
  assert.match(hero, /See what the audit reviews/);
  assert.match(hero, /href="#audit-example"/);
  assert.match(hero, /An initial assessment before any customer data changes hands/);
  assert.match(hero, /Your sales team stays in place/);
  assert.doesNotMatch(hero, /No CRM access required to start/);
  assert.match(problem, /Your next sale may already be in your pipeline/);
  assert.doesNotMatch(problem, /in your records/);
  assert.match(audit, /Request your free Recovery Audit/);
  assert.doesNotMatch(audit, /Request a clear first look/);
  assert.match(
    css,
    /\.hero-actions \.button-primary \{ max-width: 100%; min-width: 0; flex-shrink: 1; \}/,
  );
  assert.match(
    css,
    /\.hero-actions \.button-primary \{ width: 100%; justify-content: space-between; \}/,
  );
  assert.match(header, /site\.primaryCta/);
  assert.match(form, /site\.primaryCta/);
  assert.match(form, /Free audit. No CRM access or customer records are needed at this stage/);
  assert.match(form, /We&apos;ll respond within one business day/);
  assert.match(form, /Do not submit homeowner details, customer records, sensitive/);
  assert.match(howItWorks, /Start with a clear recovery assessment/);
  assert.match(
    howItWorks,
    /You do not need to provide CRM access or customer records to request it/,
  );
  assert.match(howItWorks, /sales process, lead sources, and existing follow-up approach/);
  assert.match(howItWorks, /whether a focused recovery campaign appears worth testing/);
  assert.match(howItWorks, /respond within one business day to confirm our initial assessment/);
  assert.match(howItWorks, /If there is no clear fit, we say so/);
  assert.match(howItWorks, /not a complete audit report/);
  assert.match(pilot, /If there&apos;s a fit, the pilot stays controlled/);
  assert.match(pilot, /initial pilot lasts 30 days/);
  assert.match(pilot, /500–2,000 historical records/);
  assert.match(pilot, /CRM administrator password is not required/);
  assert.match(pilot, /cleans and segments the agreed records/);
  assert.match(pilot, /small, supervised batch/);
  assert.match(pilot, /Your team stays in control/);
  assert.match(pilot, /never be submitted through the public website form/);
  assert.match(pilot, /Your team retains final approval over contact eligibility/);
  assert.match(pilot, /no particular outcome is promised/);
  assert.doesNotMatch(pilot, /guarantee of legal or regulatory compliance/);
  assert.match(founder, /Aman Motani — Founder, Zero Ember/);
  assert.match(
    founder,
    /recover qualified opportunities already sitting inside their existing pipeline/,
  );
  assert.match(founder, /Bengaluru, India — serving clients in the United States/);
  assert.match(artifact, /Illustrative Recovery Audit/);
  assert.match(artifact, /Example structure — no customer data/);
  assert.match(artifact, /Historical record categories/);
  assert.match(artifact, /Segmentation criteria/);
  assert.match(artifact, /Exclusion categories/);
  assert.match(artifact, /Recommended initial test/);
  assert.match(artifact, /Messaging approval/);
  assert.match(artifact, /Handoff rules/);
  assert.match(artifact, /Measurement plan/);
  assert.match(page, /<Founder \/>/);
  assert.match(page, /<HowItWorks \/>/);
  assert.match(page, /<FoundingPilot \/>/);
  assert.doesNotMatch(page, /Opportunities/);
});

test("public source does not introduce prohibited proof, credentials, or competing CTAs", async () => {
  const source = await collectSource(srcRoot);

  assert.doesNotMatch(source, /testimonial|as seen in|our customers say/i);
  assert.doesNotMatch(source, /customer logo|logo wall|trusted by/i);
  assert.doesNotMatch(source, /linkedin\.com|linkedin\.com\/in/i);
  assert.doesNotMatch(source, /Calendly|Cal\.com|SavvyCal|schedule a call|book a demo/i);
  assert.doesNotMatch(source, /guaranteed (results|revenue|recovery|sales|compliance)/i);
  assert.doesNotMatch(source, /guarantee of legal or regulatory compliance/i);
  assert.doesNotMatch(source, /conversion rate|recovered \$|\$[\d,]{3,}/);
  assert.doesNotMatch(source, /case study|existing customers already|proven conversion/i);
  assert.doesNotMatch(source, /MBA|Harvard|Stanford|years of experience/i);
  assert.doesNotMatch(source, /Request My Recovery Audit|Request an audit/);
  assert.doesNotMatch(source, /Explore a founding pilot/);
  assert.doesNotMatch(source, /<img/i);
  assert.match(source, /id="audit-example"/);
  assert.match(source, /id="founder"/);
  assert.match(source, /name="_gotcha"/);
});
