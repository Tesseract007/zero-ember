# Foundation validation

## Verified

- Next.js production compilation and TypeScript checking passed.
- ESLint passed.
- Formatting and the standalone typecheck command passed.
- Both email-draft tests passed: reserved-character/Unicode round-trip and optional-field/header-line handling. Those draft tests were later replaced, then the unused parallel submit helper was removed. Current automated tests cover configuration, form helpers, and source markup.
- The initial local homepage returned HTTP 200 before opening the preview.
- The production build rendered the homepage, favicon, robots, and sitemap as static routes.
- npm reported zero known vulnerabilities after dependency installation. This is a point-in-time package check, not a security audit.
- Social preview text visually checked and asset stored in the project.
- Final local homepage and social-card requests returned HTTP 200. Robots disallows crawling in preview mode.
- Production HTML has one H1, all internal anchor targets, the contact email, no starter metadata, and the expected noindex/social metadata. Package and lockfile dependency declarations agree.
- Calculated token contrast: body/background 16.89:1; muted text/panel 7.56:1; button text/accent 7.83:1; field border/background 3.48:1. These cover the named color pairs, not every rendered state.

This foundation originally did not submit emails or store prospect details. The audit form now submits through Formspree after JavaScript is available; Formspree processes and stores accepted submissions. Direct email remains the no-JavaScript fallback.

## Browser review (2026-08-31)

The Cursor IDE browser opened `http://localhost:3000` and captured an accessibility snapshot plus a 320px hero pass. The IDE browser session then dropped. The remaining review ran in **headless Chrome** against the same local Next.js server, using DevTools Protocol viewport emulation.

Widths reviewed: **320px, 390px, 768px, and 1440px**. A 200% zoom check was also run at 1440px.

Checked in that pass:

- No horizontal overflow at the four widths or at 200% zoom.
- Heading wrapping, the long volume label, hero footnote, and pipeline caption at narrow widths.
- Keyboard tab order from the skip link through header, main actions, form fields, and footer. Focus rings were visible. After a successful prepare, focus moved to the draft panel.
- Reduced motion (`prefers-reduced-motion: reduce`): `scroll-behavior: auto`; pipeline marker animation and transitions were `none`.
- Audit form with dummy data only; **no email was sent** and the mail client was not opened:
  - Empty required name was rejected.
  - Whitespace-only name was rejected; no draft appeared.
  - Invalid email (`not-an-email`) was rejected by native validation.
  - A draft prepared with `&`, `+`, apostrophes, and Unicode showed `aman@zeroember.com` as the recipient and a `mailto:` href.
  - Blocked clipboard produced the manual-copy fallback message. A mocked successful copy returned the draft text.
  - Editing a field after prepare is wired to clear the draft (`change` and `input`).
- Server-rendered HTML includes the noscript direct-email fallback and a single H1. That is **not** a JavaScript-disabled browser session.

After the review, the wordmark touch target, narrow-width stacking, draft focus, and form validity/copy behavior were adjusted. Format, typecheck, lint, the two draft tests, and the production build were re-run and passed.

## Readability and spacing refinement (2026-08-31)

A focused pass after the browser-review commit. The seven-section structure, hero headline, palette, Manrope font, stack, and email-draft form behavior were left unchanged. The primary button remains **Prepare audit email**; it does not claim a submitted request.

Checked in **headless Chrome** at **320px, 390px, and 1440px**:

- Explanatory body text measured **16px**, including process and opportunity descriptions.
- Form labels measured **14px**.
- Informational notes measured at least **12px** (form help, process notes, pipeline caption).
- At **390px**, the pipeline illustration height measured **389px** after tighter internal spacing. Illustration text was not reduced.
- Mobile process-step padding was reduced. Section vertical padding was not changed.
- No horizontal overflow at **320px**.
- The audit introduction now states that Zero Ember first establishes whether there is a fit, then agrees which historical opportunities to review before any outreach.

Format, typecheck, lint, the two draft tests, and the production build were run for this pass.

This pass did not repeat the earlier keyboard, reduced-motion, 768px, 200% zoom, or dummy-form submission checks.

## Formspree integration (2026-08-31)

The email-draft flow was replaced with in-page Formspree submission via `@formspree/react` 3.0.0. This is a form-delivery change, not a visual redesign. The public form ID is `maeyqger` in `src/lib/site.ts`. Provider acceptance is not confirmed inbox delivery.

An unused parallel submission helper (`submitAuditEnquiry` / `validateAuditDetails` / `canAttemptSubmit`) was later removed. Automated tests no longer exercise that unused path.

## Formspree cleanup and verification (2026-08-31)

Design, seven sections, six fields, native validation, endpoint `https://formspree.io/f/maeyqger`, and `useForm` / `handleSubmit` submission were preserved. No custom API route, database, or other backend was added. No live Formspree POST or notification email was sent.

### Automated tests (`npm test`)

These run in Node. They do **not** render the form, intercept the browser, or mock Formspree HTTP.

- Public form ID, endpoint, and contact email in `src/lib/site.ts`.
- Field limits and volume options shared with the form.
- Whitespace custom-validity helper used before `handleSubmit`.
- `describeFormspreeError` copy for 429, network uncertainty, provider rejection, and field-error summary. Success and network copy do not claim inbox delivery.
- Form source: six named fields, honeypot, `useForm` / `handleSubmit`, mailto fallback markup, no unused submit helper.
- Stylesheet `html:not(.js) .js-audit-form` hide rule and the layout script that adds the `js` class.

### Server-rendered HTML inspection (not a JavaScript-disabled browser)

`tests/fallback.test.mjs` fetches HTML when `FORM_FALLBACK_URL` is set. It checks mailto, noscript copy, the noscript hide rule, privacy wording, and that the form `action` is not the Formspree URL. It does not execute or disable JavaScript in a browser, and it does not prove computed visibility.

### Intercepted browser checks (mocked Formspree responses)

Headless Chrome against the local Next.js **development** server (`http://localhost:3000`). These checks were not run against `next start` or a production preview. CDP `Fetch.enable` for `*formspree.io*` ran **before** navigation. OPTIONS was answered locally; POSTs were fulfilled or failed locally. No request reached the live endpoint. Live submission, dashboard receipt, and email delivery remain unverified.

Checked in the rendered form (DOM values, not helper echoes):

- Empty required fields, whitespace-only name, whitespace-only company, invalid email, and invalid website produced native/custom validity and **zero** Formspree POSTs.
- A delayed mocked acceptance showed **Sending…**, disabled the button, and kept a single POST after three clicks plus three `requestSubmit` calls.
- That POST included `name`, `company`, `email`, `website`, `volume`, `message`, and `_gotcha` (empty), matching the DOM.
- Mocked provider acceptance showed “Request received. We’ll review your enquiry and get back to you.” It does not mean mail arrived in `aman@zeroember.com`.
- Field error (`role="alert"`, `aria-invalid` on email), provider rejection, HTTP 429, and network failure each showed accessible copy. Network failure uses: “We couldn’t confirm whether your request was received. Please try again, or email aman@zeroember.com.”
- After each failure, entered values remained in the DOM. Waiting produced no extra POST. A manual retry produced a second POST.
- No automatic retry.

Idle, sending, success, and error states were reviewed at **390px** and **1440px**. Overflow was checked at **320px** (`scrollWidth` matched `clientWidth`).

Those browser assertions completed (the report listed no issues). Chrome then hung during shutdown, and that verification process was terminated. That command did not exit cleanly.

### JavaScript-disabled browser session (separate from HTML inspection)

A second headless Chrome session disabled page scripts (`Emulation.setScriptExecutionDisabled` and `scriptEnabled=false`; the `--disable-javascript` flag alone does not disable scripts in headless Chrome) with Formspree interception still enabled. No form was submitted and no email was sent.

Results: `html` class stayed `dark` (no `js` class); `.js-audit-form` computed `display: none`; “This form needs JavaScript to send a request in this page” was visible; `mailto:aman@zeroember.com` links were visible and usable; **zero** Formspree POSTs.

### Skipped in this pass

- Lighthouse scores on a production preview.
- Screen-reader testing (heading/landmark order and live status announcement).
- Live Formspree POST, Formspree inbox, and `aman@zeroember.com` inbox/spam.
- Formspree dashboard confirmation (recipient, spam/reCAPTCHA, domain allowlist). Autoresponders were not added.

Format, typecheck, lint, automated tests, and the production build were run for this pass. The intercepted browser verification command did not exit cleanly after its assertions.

## Still outstanding before launch

- **Lighthouse** has not been run on a production preview. Targets remain accessibility ≥95, performance ≥90, and no serious accessibility findings. These are targets, not measured scores.
- **Screen-reader testing** has not been performed (heading/landmark order and live status announcement).
- **Live form delivery** has not been verified. Mocked provider acceptance is not inbox delivery. One authorized live test remains: one dummy submit, on-page success, then Formspree inbox and `aman@zeroember.com` (including spam). Stop after that check (20 posts/minute limit).
- Formspree dashboard confirmation is still required: notification recipient `aman@zeroember.com`, leave spam/reCAPTCHA on, and any production domain allowlist. Autoresponders were not configured.

## Release decisions

Business copy, pilot availability, the contact delivery choice, privacy information, production origin, indexing, hosted-preview review, and custom-domain setup require a separate launch pass. No promise of recovered revenue or existing customer result should be added without evidence.
