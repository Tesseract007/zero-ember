import assert from "node:assert/strict";
import test from "node:test";
import { buildAuditDraft } from "../src/lib/audit.ts";

const example = {
  name: "Sam Example",
  company: "North & South Roofing",
  email: "sam+audit@example.com",
  website: "https://example.com/?area=north&trade=roofing",
  volume: "50–200",
  message: "A quote isn't a no.\nCan we revisit it? + & # café",
};

test("email content round-trips reserved characters, Unicode, and line breaks without adding URL parameters", () => {
  const draft = buildAuditDraft(example, "aman@zeroember.com");
  const url = new URL(draft.href);
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "aman@zeroember.com");
  assert.deepEqual([...url.searchParams.keys()], ["subject", "body"]);
  assert.equal(url.searchParams.get("subject"), draft.subject);
  assert.equal(url.searchParams.get("body"), draft.body);
  assert.ok(draft.body.includes(example.message));
  assert.ok(draft.body.includes(example.website));
  assert.ok(draft.text.includes("To: aman@zeroember.com"));
});

test("optional empty values remain explicit and subject never contains a header line break", () => {
  const draft = buildAuditDraft(
    { ...example, company: "  Example\r\nRoofing  ", website: " ", message: "\n " },
    "aman@zeroember.com",
  );
  assert.equal(draft.subject, "Recovery audit — Example Roofing");
  assert.ok(draft.body.includes("Website: Not provided"));
  assert.ok(draft.body.endsWith("No additional message."));
  assert.doesNotMatch(draft.subject, /[\r\n]/);
});
