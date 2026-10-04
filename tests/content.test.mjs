import assert from "node:assert/strict";
import test from "node:test";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "../src/lib/site.ts";

async function sources(path) {
  const entries = await readdir(path, { withFileTypes: true });
  const parts = await Promise.all(
    entries.map(async (e) =>
      e.isDirectory()
        ? sources(join(path, e.name))
        : /\.(tsx?|css|svg)$/.test(e.name)
          ? readFile(join(path, e.name), "utf8")
          : "",
    ),
  );
  return parts.join("\n");
}

test("public source avoids fabricated proof and em dash characters", async () => {
  const source = await sources("src");
  assert.equal(source.includes(String.fromCharCode(0x2014)), false);
  assert.doesNotMatch(
    source,
    /trusted by|our customers say|recovered \$|guaranteed revenue|SOC 2 certified/i,
  );
  assert.equal(site.primaryCta, "Request a Free Recovery Audit");
});

test("offer preserves the free assessment and bounded paid service", async () => {
  const page = (await readFile("src/app/page.tsx", "utf8")).replace(/\s+/g, " ");
  assert.doesNotMatch(await sources("src"), /\$\s*\d|\b500\s*USD\b/);
  assert.match(page, /fixed-scope paid 30-day pilot before requesting any customer export/);
  assert.match(page, /30-day/);
  assert.match(page, /one business day/);
  assert.match(page, /No customer records/);
  assert.match(page, /Do you guarantee appointments or revenue\?/);
  assert.match(page, /No\. Results depend on/);
  const operating = await readFile("src/components/operating-model.tsx", "utf8");
  assert.match(operating, /Illustrative operating example\. Not customer results\./);
  assert.match(page, /not a service for buying lists/);
  assert.match(page, /approve the audience, email copy and handoff rules/);
});

test("volume remains optional without weakening the required identity fields", async () => {
  const form = await readFile("src/components/audit-form.tsx", "utf8");
  for (const name of ["name", "company", "email"]) {
    const field = form.match(new RegExp('<Input\\s[\\s\\S]*?name="' + name + '"[\\s\\S]*?/>'))?.[0];
    assert.ok(field);
    assert.match(field, /\brequired\b/);
  }
  const volume = form.match(/<select[\s\S]*?>/)?.[0];
  assert.ok(volume);
  assert.doesNotMatch(volume, /\brequired\b/);
  assert.match(volume, /defaultValue="Not sure yet"/);
});
