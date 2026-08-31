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

## Browser review still needed before launch

No browser automation or full visual accessibility audit was performed in this task. The local preview was opened for review. Responsive CSS, semantic landmarks, labels, minimum control heights, focus styles, and reduced-motion behavior are implemented but are not a substitute for these checks.

- Review 320px, 390px, 768px, and 1440px widths and 200% zoom. Check all sections, heading wrapping, no horizontal overflow, and the long select label.
- Tab from the skip link through header, main actions, all fields, draft controls, and footer. Focus must remain visible and move to the prepared draft.
- Confirm blank name/company, invalid email/URL, and missing opportunity volume are rejected. Whitespace-only name/company must be rejected.
- Prepare with test data containing `&`, `+`, apostrophes, and Unicode. Check the review text and email recipient. Do not send an actual test email without authorization.
- Open the draft in a configured email client; verify subject and body. If none is configured, copy manually into webmail. Long mailto URLs vary by email client; the visible draft is the fallback.
- Block clipboard access and verify the manual-copy message. Edit a form field and confirm an old draft is cleared, then prepare again.
- Disable JavaScript: verify marketing content remains readable and the direct email fallback is available.
- Enable reduced motion: verify no marker movement or smooth scrolling.
- Check a screen reader's heading/landmark order and status announcement.
- Run Lighthouse on the production preview; aim for accessibility ≥95, performance ≥90, and no serious accessibility findings. These are targets, not measured scores.

## Release decisions

Business copy, pilot availability, the contact delivery choice, privacy information, production origin, indexing, hosted-preview review, and custom-domain setup require a separate launch pass. No promise of recovered revenue or existing customer result should be added without evidence.
