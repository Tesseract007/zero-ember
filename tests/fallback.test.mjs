import assert from "node:assert/strict";
import test from "node:test";
import { formspreeEndpoint, site } from "../src/lib/site.ts";

const origin = process.env.FORM_FALLBACK_URL;

test(
  "server-rendered HTML inspection includes the email fallback and no Formspree action",
  { skip: !origin },
  async () => {
    const response = await fetch(origin, { headers: { Accept: "text/html" } });
    assert.equal(response.ok, true);
    const html = await response.text();

    assert.match(html, /<h1[^>]*>/);
    assert.match(html, new RegExp(`mailto:${site.email}`));
    assert.match(html, /This form needs JavaScript to send a request in this page/);
    assert.match(html, /\.js-audit-form \{ display: none; \}/);
    assert.match(html, /Formspree processes/);
    assert.match(html, /homeowner details or customer records/);
    assert.doesNotMatch(html, /Prepare audit email/);
    assert.doesNotMatch(html, /Nothing has been sent yet/);
    assert.doesNotMatch(html, /action="mailto:/);
    assert.doesNotMatch(html, new RegExp(`action="${formspreeEndpoint()}"`));
    assert.doesNotMatch(html, /action="https:\/\/formspree\.io/);
  },
);
