import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import {
  applyWhitespaceValidity,
  AUDIT_FIELD_LIMITS,
  AUDIT_SUCCESS_MESSAGE,
  AUDIT_VOLUME_OPTIONS,
  describeFormspreeError,
  FIELD_ERROR_SUMMARY,
  NETWORK_FAILURE_MESSAGE,
  PROVIDER_REJECTION_MESSAGE,
  RATE_LIMIT_MESSAGE,
  WHITESPACE_MESSAGE,
} from "../src/lib/audit.ts";
import { formspreeEndpoint, site } from "../src/lib/site.ts";

function formError(message, code = "UNSPECIFIED", fieldErrors = []) {
  return {
    getFormErrors: () => (message ? [{ code, message }] : []),
    getAllFieldErrors: () => fieldErrors,
  };
}

test("form ID lives in one public configuration location", () => {
  assert.equal(site.formspree.formId, "maeyqger");
  assert.equal(formspreeEndpoint(), "https://formspree.io/f/maeyqger");
  assert.equal(site.email, "aman@zeroember.com");
});

test("shared field limits and volume options match the rendered form", () => {
  assert.equal(AUDIT_FIELD_LIMITS.name, 80);
  assert.equal(AUDIT_FIELD_LIMITS.company, 100);
  assert.equal(AUDIT_FIELD_LIMITS.email, 160);
  assert.equal(AUDIT_FIELD_LIMITS.website, 200);
  assert.equal(AUDIT_FIELD_LIMITS.message, 800);
  assert.deepEqual(AUDIT_VOLUME_OPTIONS, [
    "Fewer than 500",
    "500-1,000",
    "1,001-2,000",
    "More than 2,000",
    "Not sure yet",
  ]);
});

test("whitespace-only name reports native custom validity before a provider call", () => {
  let reported = "";
  const form = {
    elements: {
      namedItem(name) {
        if (name !== "name" && name !== "company") return null;
        return {
          value: name === "name" ? "   " : "Example Roofing",
          setCustomValidity(message) {
            reported = message;
          },
          reportValidity() {
            return false;
          },
        };
      },
    },
  };
  assert.equal(applyWhitespaceValidity(form), false);
  assert.equal(reported, WHITESPACE_MESSAGE);
});

test("whitespace-only company reports native custom validity before a provider call", () => {
  let reported = "";
  const form = {
    elements: {
      namedItem(name) {
        if (name !== "name" && name !== "company") return null;
        return {
          value: name === "company" ? "\t  " : "Sam Example",
          setCustomValidity(message) {
            reported = message;
          },
          reportValidity() {
            return false;
          },
        };
      },
    },
  };
  assert.equal(applyWhitespaceValidity(form), false);
  assert.equal(reported, WHITESPACE_MESSAGE);
});

test("provider error mapping used by the form stays factual", () => {
  assert.equal(describeFormspreeError(null), "");
  assert.equal(describeFormspreeError(formError("Too Many Requests")), RATE_LIMIT_MESSAGE);
  assert.equal(describeFormspreeError(formError("Failed to fetch")), NETWORK_FAILURE_MESSAGE);
  assert.match(NETWORK_FAILURE_MESSAGE, /couldn’t confirm whether your request was received/i);
  assert.doesNotMatch(NETWORK_FAILURE_MESSAGE, /inbox|delivered|verified/i);
  assert.equal(
    describeFormspreeError(formError("This form is inactive", "INACTIVE")),
    PROVIDER_REJECTION_MESSAGE,
  );
  assert.equal(
    describeFormspreeError(
      formError("", "UNSPECIFIED", [
        ["email", [{ code: "TYPE_EMAIL", message: "email is invalid" }]],
      ]),
    ),
    FIELD_ERROR_SUMMARY,
  );
  assert.match(AUDIT_SUCCESS_MESSAGE, /Request received/);
  assert.match(AUDIT_SUCCESS_MESSAGE, /one business day/);
  assert.doesNotMatch(AUDIT_SUCCESS_MESSAGE, /inbox|delivered|verified/i);
});

test("stylesheet hides the JavaScript form when the js class is absent", async () => {
  const css = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const layout = await readFile(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
  assert.match(css, /html:not\(\.js\) \.js-audit-form \{[\s\S]*?display: none;/);
  assert.match(layout, /classList\.add\('js'\)/);
  assert.match(layout, /suppressHydrationWarning/);
});

test("the form source keeps the six fields, honeypot, and mailto fallback markup", async () => {
  const source = await readFile(
    new URL("../src/components/audit-form.tsx", import.meta.url),
    "utf8",
  );
  for (const name of ["name", "company", "email", "website", "volume", "message"]) {
    assert.match(source, new RegExp(`name="${name}"`));
  }
  assert.match(source, /name="_gotcha"/);
  assert.match(source, /aria-hidden="true"/);
  assert.match(source, /tabIndex=\{-1\}/);
  assert.match(source, /site\.primaryCta/);
  assert.match(source, /Sending…/);
  assert.match(source, /href=\{`mailto:\$\{site\.email\}`\}/);
  assert.match(source, /This form needs JavaScript to send a request in this page/);
  assert.match(source, /useForm/);
  assert.match(source, /handleSubmit/);
  assert.doesNotMatch(source, /action=\{`mailto:/);
  assert.doesNotMatch(source, /method="post"/);
  assert.doesNotMatch(source, /encType=/);
  assert.doesNotMatch(source, /formspree\.io/);
  assert.doesNotMatch(source, /formspreeEndpoint/);
  assert.doesNotMatch(source, /submitAuditEnquiry/);
  assert.doesNotMatch(source, /validateAuditDetails/);
  assert.doesNotMatch(source, /Prepare audit email/);
  assert.doesNotMatch(source, /buildAuditDraft/);
});
