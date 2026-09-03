# Zero Ember — website foundation

Status: V0.1. One marketing page, ready for deliberate iteration in Cursor.

## Purpose and audience

A home-service owner arrives after hearing from Aman, understands what Zero Ember does, and starts a conversation about a recovery audit. Roofing is the initial sales context; the website remains legible to other home-service companies.

Primary action: **Request a Free Recovery Audit**. Every primary page link goes to `#audit`. The audit form submits in-page through Formspree (`maeyqger`) and claims receipt only after the provider accepts the request. Direct email to `aman@zeroember.com` remains the fallback, including when JavaScript is unavailable.

Positioning: identify old estimates and dormant qualified leads worth revisiting, run client-approved follow-up, and return interested homeowners to the sales team. The free Recovery Audit is an initial assessment with a one-business-day response, not a promise that a complete report always arrives in that period. Avoid guaranteed revenue, made-up performance statistics, claims of existing customers, fake testimonials, and inflated AI language.

## Page blueprint

One route: `/`. The header and footer use the plain-text wordmark **ZERO EMBER**. No invented logo.

1. **Hero.** “Recover the opportunities you've already paid for.” Explain old estimates, dormant qualified leads, approved follow-up, and the sales-team handoff. Primary audit CTA, a secondary link to the illustrative audit artifact, and a one-business-day response note. A small, clearly illustrative sequence makes the service tangible without presenting a fake product dashboard.
2. **Problem.** “Your next sale may already be in your pipeline.” Explain cold estimates and stopped conversations without accusing an owner or rep of failure.
3. **How it works** (`#how-it-works`). “Start with a clear recovery assessment.” Three ordered steps: Review, Assess, Respond. State that CRM access and customer records are not required to request the free audit. Include one compact illustrative Recovery Audit artifact (`#audit-example`) labelled as example structure with no customer data.
4. **Founding pilot** (`#pilot`). “If there's a fit, the pilot stays controlled.” A 30-day initial pilot, an agreed CSV of about 500–2,000 confirmed records, no CRM administrator password, a small supervised first batch, and a “Your team stays in control” operating-process block. The client retains final approval over contact eligibility and initial campaign decisions. No public price or promised outcome.
5. **Founder** (`#founder`). Aman Motani, Bengaluru, serving clients in the United States. Use only the approved founder paragraph. No invented credentials, photograph, legal entity, office address, or LinkedIn URL.
6. **Audit request** (`#audit`). “Request your free Recovery Audit.” Name, company, work email, optional website, approximate unsold-estimate or dormant-lead volume, and optional message. No phone requirement, customer-record upload, or CRM access. In-page Formspree submission, honest receipt copy after provider acceptance, and a direct-email fallback.
7. **Footer.** Wordmark, positioning, email, current year, Privacy link, and back-to-top link. No fake social profiles, addresses, or certifications.

## Design system

The quality comes from composition, typography, and spacing. Darkness without cyberpunk; warmth without fire imagery; motion without spectacle.

- Canvas: `#0D0F0F`; elevated surface: `#151817`.
- Primary type: warm white `#F3F0E9`; secondary type: `#A5AAA3`.
- Accent: ember `#ED915B`; darker `#111310` type on solid accent buttons. Use for primary actions, small markers, and occasional emphasis, not whole sections.
- Decorative divider: `#2B302D`; form-control border: `#626B64`; keyboard focus: accent with a visible offset.
- Typography: locally served Manrope variable font. One family; 400 body, 500 labels, 600–650 headings, 700 wordmark. Fallback: system sans-serif.
- Hero: fluid 46–88px, line-height about 1.04, tight tracking. Section titles: fluid 34–54px. Body: 16–18px, line-height 1.65–1.75. Small labels: 11–12px, tracked uppercase; never use them for long paragraphs.
- Container: 1200px maximum, centered. Gutters: 20px small screens, 32px tablets, 48px desktops. Sections: 72px mobile and 112px desktop vertical padding.
- Grid: 12-column concept implemented with simple CSS Grid; hero approximately 3:2, content sections split or stacked. Do not make every section a card grid.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 80, 112px. Optical corrections are allowed where typography needs them.
- Corners: 4px controls, 8px bounded panels. No large pill cards, glass effects, shadows, gradients, stock photos, decorative 3D, or floating orbs.
- Controls: shadcn/ui primitives themed through shared CSS variables. Buttons and fields have at least 44px target height. Use native select for this simple form; avoid adding a custom popover dependency.
- Motion: one Motion component for the illustrative sequence; short, finite, low-distance movement. Main copy is visible on first render. Honor `prefers-reduced-motion`; no scroll hijacking, continuous pulsing, entrance gates, or animated counters.

## Responsive and accessible behavior

At narrow widths the hero and split sections stack, with narrative content first. Desktop navigation becomes a wordmark and persistent audit link; all sections remain in the normal reading order. Form rows collapse to one column. No horizontal scrolling is intended at 320px and above.

Use semantic landmarks, one H1, ordered process steps, visible field labels, required-state text, proper autocomplete, a skip link, visible focus rings, and native browser validation. The form has live status text for sending, success, and errors. Do not remove content when JavaScript or motion is unavailable.

## Technical architecture

Use the real Next.js App Router, TypeScript strict mode, Tailwind CSS 4, repository-owned shadcn/ui source, and Motion. The lockfile is the reproducible dependency reference. This is not a Vinext replacement or a Vite scaffold.

- `src/app/page.tsx` composes section components; it stays a Server Component.
- `src/app/layout.tsx` owns font loading, metadata, document language, and the shared stylesheet.
- `src/components/layout/` owns header and footer.
- `src/components/sections/` owns page sections, each with one clear purpose.
- `src/components/ui/` contains the actual shadcn/ui primitives, with minimal brand customization.
- `src/components/pipeline-illustration.tsx` is the small Motion client boundary.
- `src/components/audit-artifact.tsx` is the static illustrative Recovery Audit figure.
- `src/components/audit-form.tsx` is the only form state boundary. It submits through `@formspree/react` to the public form ID in `src/lib/site.ts`.
- `src/lib/site.ts` owns site identity, contact information, and the Formspree form ID. `src/lib/site-origin.ts` owns server-only origin and indexing for metadata, robots, and sitemap. `src/lib/audit.ts` owns whitespace validity, field limits, and Formspree error copy used by the form.
- Shared design tokens live in `src/app/globals.css`; no duplicate theme or component-specific color palette.
- Next renders the marketing content ahead of time. No database, ORM, auth, payment system, CMS, admin, CRM sync, email API, or recovery engine.

Metadata uses a build-time site origin. Local development defaults to localhost. Vercel Preview uses the generated HTTPS deployment origin and stays non-indexable. Set an explicit production origin and deliberately enable indexing only after the public release checklist is complete. No tracking script is installed in this foundation. Add analytics only when its purpose and privacy notice are agreed; never send field values in analytics events.

## Commercial launch boundary

The local foundation is not evidence that the recovery service has delivered results. Review the new explanatory copy with Aman before launch. Business email is Titan Email purchased through GoDaddy (`aman@zeroember.com`). Authoritative DNS is hosted where the nameservers point (currently GoDaddy `domaincontrol.com`), which is separate from the registrar and from the mailbox provider. Preserve existing mail-delivery DNS; do not replace the zone or nameservers.

A hosted Formspree form now accepts audit enquiries. Keep credentials out of this app: the form ID is public configuration, and notification routing stays in the Formspree dashboard. Claim receipt only after Formspree accepts a submission. Do not describe provider acceptance as verified inbox delivery. Do not add a custom API route, database, SMTP service, or CRM integration for this form.

## Initial implementation order

1. Lock this blueprint and the limited scope.
2. Scaffold Next.js with App Router, TypeScript, Tailwind, ESLint, `src/`, and `@/*` imports.
3. Add only the required shadcn/ui primitives, Motion, and the local font.
4. Apply shared design tokens; remove all starter content and branding.
5. Build header, hero, and problem; show the first meaningful preview.
6. Add process, recovery categories, pilot, form, and footer in that order.
7. Add Formspree submission, privacy notice, reduced-motion handling, and responsive styles.
8. Run type checks, lint, and a production build. Then perform a deliberate browser review before public launch.
9. Import the repository into Vercel for a temporary preview when ready. Review the preview before touching the custom domain.

Use `IMPLEMENTATION.md` for exact commands, file ownership, and the first continuation prompt.

## Technical references

- Next.js installation and App Router: https://nextjs.org/docs/app/getting-started/installation
- shadcn/ui setup and CLI: https://ui.shadcn.com/docs/cli
- Tailwind with Next.js: https://tailwindcss.com/docs/guides/nextjs
- Motion configuration and reduced motion: https://motion.dev/docs/react-motion-config

These inform implementation mechanics; positioning and design decisions above are specific to Zero Ember.
