# Foundation validation

## Verified

- Next.js production compilation and TypeScript checking passed.
- ESLint passed.
- Formatting and the standalone typecheck command passed.
- Both email-draft tests passed: reserved-character/Unicode round-trip and optional-field/header-line handling.
- The initial local homepage returned HTTP 200 before opening the preview.
- The production build rendered the homepage, favicon, robots, and sitemap as static routes.
- npm reported zero known vulnerabilities after dependency installation. This is a point-in-time package check, not a security audit.
- Social preview text visually checked and asset stored in the project.
- Final local homepage and social-card requests returned HTTP 200. Robots disallows crawling in preview mode.
- Production HTML has one H1, all internal anchor targets, the contact email, no starter metadata, and the expected noindex/social metadata. Package and lockfile dependency declarations agree.
- Calculated token contrast: body/background 16.89:1; muted text/panel 7.56:1; button text/accent 7.83:1; field border/background 3.48:1. These cover the named color pairs, not every rendered state.

This foundation does not submit emails, store prospect details, contact customers, modify DNS, or connect external accounts. The only draft persistence is React memory until the page reloads; copying a draft uses the visitor's clipboard.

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

## Still outstanding before launch

- **Lighthouse** has not been run on a production preview. Targets remain accessibility ≥95, performance ≥90, and no serious accessibility findings. These are targets, not measured scores.
- **Screen-reader testing** has not been performed (heading/landmark order and live status announcement).
- An **actual JavaScript-disabled browser session** has not been run. Marketing content and the direct-email fallback were confirmed only in the server-rendered HTML.
- **Live form delivery** is not implemented. The page still prepares a local email draft only; it does not send, store, or confirm receipt.
- The prepared draft has not been opened in a configured email client. Long mailto URLs vary by client; the visible draft remains the fallback.
- Invalid website URL and a missing opportunity-volume choice were not exercised as separate cases after the other required fields were valid. Native `type="url"` and `required` on the select are still in place.

## Release decisions

Business copy, pilot availability, the contact delivery choice, privacy information, production origin, indexing, hosted-preview review, and custom-domain setup require a separate launch pass. No promise of recovered revenue or existing customer result should be added without evidence.
