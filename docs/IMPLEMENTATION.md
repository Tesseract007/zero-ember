# Continue the Zero Ember foundation

The initial implementation is already built. Open **this `zero-ember` folder** in Cursor, not its parent workspace. Start by reading `BLUEPRINT.md`, then edit the existing components. Do not run a second initializer over this project.

## 1. Run the delivered project

Use Node 24 LTS for this project; the delivered version was tested on 24.13.1. The repository requires Node 22.18+ so its small TypeScript tests run without an additional test framework. Next.js itself has a lower minimum, but that is not this repository's target.

From the `zero-ember` folder:

```sh
npm ci
npm run dev
```

Open the local address printed by the development server. Dependencies are already installed in the delivered workspace; `npm ci` is needed after copying or cloning the source.

No environment file, email service, database, or API key is required locally. `.env.example` documents local origin and indexing defaults. Hosted preview and production origins are resolved at build time from Vercel system variables plus optional production overrides. The Formspree form ID is public source configuration in `src/lib/site.ts`. Do not put secrets in a `NEXT_PUBLIC_` variable. Keep `src/lib/site-origin.ts` on the server; do not import it from client components.

## 2. Know where to edit

```text
zero-ember/
├── docs/
│   ├── BLUEPRINT.md             # audience, copy, design rules, architecture, scope
│   ├── IMPLEMENTATION.md        # this guide and exact continuation prompt
│   ├── VALIDATION.md            # checks performed and launch review checklist
│   └── ASSETS.md                # social card provenance
├── public/og.png                # social preview only, not a hero background
├── src/
│   ├── app/
│   │   ├── page.tsx             # composition of the seven sections
│   │   ├── layout.tsx           # document, font, metadata
│   │   ├── globals.css          # shared tokens, layouts, responsive rules
│   │   ├── icon.svg             # simple text initials favicon
│   │   ├── robots.ts            # indexing from server-only origin resolution
│   │   └── sitemap.ts           # public URL only when indexing enabled
│   ├── components/
│   │   ├── layout/              # header and footer
│   │   ├── sections/            # hero, problem, process, pilot, founder, audit
│   │   ├── ui/                  # shadcn Button, Input, Label, Textarea
│   │   ├── pipeline-illustration.tsx
│   │   ├── audit-artifact.tsx
│   │   └── audit-form.tsx
│   └── lib/
│       ├── site.ts              # identity, public email, Formspree form ID
│       ├── site-origin.ts       # server-only origin and indexing for metadata
│       ├── audit.ts             # whitespace validity, field limits, Formspree error copy
│       └── utils.ts             # shadcn class-name helper
├── tests/audit.test.mjs         # config, shared helpers used by the form, source markup
├── tests/content.test.mjs       # required factual copy and prohibited public claims
├── tests/fallback.test.mjs      # server-rendered HTML inspection when FORM_FALLBACK_URL is set
├── tests/privacy.test.mjs       # privacy notice facts, links, and indexing helpers
├── tests/site-origin.test.mjs   # local, preview, and production origin/indexing
├── components.json             # shadcn registry configuration
├── .env.example
├── package.json
└── package-lock.json            # install this exact dependency graph with npm ci
```

Start with copy and layout in the corresponding section. Keep tokens in `globals.css`; use Tailwind utilities for local composition. Keep the page and static sections as Server Components. Add a client boundary only for actual state, browser behavior, or Motion.

Use the installed shadcn primitives for controls. Do not import an entire 21st.dev section unless it solves a specific design problem; inspect its license, dependencies, accessibility, and motion behavior, then adapt it to these tokens. `@formspree/react` is the authorized form-delivery library; do not add another form backend.

## 3. Exact next Cursor instruction

Copy this into Cursor after opening the project:

```text
Continue the existing Zero Ember marketing site. Read docs/BLUEPRINT.md,
docs/IMPLEMENTATION.md, and docs/VALIDATION.md first. Do not re-scaffold.

The audit form already submits through Formspree. Preserve the seven-section
page, current design, six fields, and in-page Formspree behavior. Do not add
fake proof, pricing, accounts, a database, CRM integration, analytics, new
routes, or extra form providers. Do not change DNS, deploy, or send live
Formspree submissions unless explicitly authorized.

CAPTCHA stays disabled for the initial launch. Keep Formshield, the honeypot,
and the direct-email fallback. Do not add Turnstile, reCAPTCHA, another
CAPTCHA service, or extra backend.

For documentation-only edits, update the affected docs; do not rerun the full
check suite solely because a checklist changed. For substantive application,
dependency, or configuration changes, run npm run format, npm run typecheck,
npm run lint, npm test, and npm run build, then summarize remaining launch
blockers.
```

This prompt advances the delivered project through visual review; it does not restart the foundation or expand the business scope.

## 4. Original bootstrap sequence, for reference

These steps reproduce the starting structure **in a new, empty location**. They are already complete here. Prefer copying/cloning this project plus `npm ci` for exact reproducibility; initializer defaults may change.

```sh
npx --yes create-next-app@16.3.3 zero-ember --ts --eslint --tailwind --app --src-dir --import-alias "@/*" --use-npm --disable-git --yes
cd zero-ember
npx --yes shadcn@4.19.0 init --yes --defaults --base radix
npx --yes shadcn@4.19.0 add input textarea label --yes
npm install motion@13.1.1 @fontsource-variable/manrope@5.3.0
npm install --save-dev prettier
```

Then apply the blueprint in this order:

1. Replace starter CSS with the Zero Ember semantic tokens. Remove starter artwork and metadata.
2. Load Manrope locally, set identity in `site.ts`, and write the root metadata.
3. Build header, hero, and problem. Review a meaningful local preview before expanding.
4. Add Identify → Re-engage → Recover, recovery categories, and pilot sections.
5. Add the six-field audit form, native validation, Formspree submission, and direct email fallback.
6. Add finite Motion to the illustrative sequence; never hide the page pending animation or hydration.
7. Add footer, social metadata, favicon, and deliberately disabled preview indexing.
8. Verify the production build and finish the browser review checklist before release.

## 5. Quality checks

```sh
npm run format:check
npm run typecheck
npm run lint
npm test
npm run build
```

These commands are the check set for substantive application, dependency, or configuration changes. Do not rerun the full suite solely because documentation changed.

To inspect production locally, run `npm run start -- --port 3001` after the build. The normal development preview can stay on port 3000. Automated tests do not send live Formspree submissions or notification emails. They do not replace browser testing.

## 6. GitHub and deployment, when ready

The source is backed up in the private GitHub repository [Tesseract007/zero-ember](https://github.com/Tesseract007/zero-ember). The code is a standard Next.js project for the originally selected Vercel path. Sites hosting was assessed but not used: its Worker build contract would require an adapter or a different framework, which is outside this lean Next.js foundation.

Create or link a Vercel project named `zero-ember` with framework preset Next.js, the directory that contains `package.json` as the root, Node 24.x, and normal Next.js build/output settings. No custom deployment adapter is needed. Keep search indexing disabled for previews. Enable Vercel Authentication with Standard Protection for private previews; do not buy a protection add-on.

For the first hosted check, deploy a Preview from a dedicated branch with `vercel deploy` and without `--prod`. Do not connect Git in a way that immediately publishes `main` to Production, and do not attach `zeroember.com`.

Preview origin and indexing are resolved at build time in `src/lib/site-origin.ts`:

- Local development (`VERCEL_ENV` unset) keeps `NEXT_PUBLIC_SITE_URL` or `http://localhost:3000`. Indexing follows `NEXT_PUBLIC_ALLOW_INDEXING`.
- Vercel Preview (`VERCEL_ENV=preview`) uses `https://${VERCEL_URL}` as the canonical and social-image origin. Preview stays non-indexable even if `NEXT_PUBLIC_ALLOW_INDEXING=true`.
- Production can set `NEXT_PUBLIC_SITE_URL` to the public origin and `NEXT_PUBLIC_ALLOW_INDEXING=true` only in the production environment. If the explicit origin is omitted, production falls back to `VERCEL_PROJECT_PRODUCTION_URL` or `VERCEL_URL`, always as `https://`.

`VERCEL_URL` and `VERCEL_PROJECT_PRODUCTION_URL` do not include a protocol. Do not hard-code a Vercel hostname. Noindex is an indexing preference, not access control; keep host access protection if the preview must stay private.

Before a public release:

1. Complete `VALIDATION.md`'s browser checks and review all business claims.
2. Confirm Formspree dashboard routing to `aman@zeroember.com` and any production domain allowlist. CAPTCHA stays disabled for the initial launch; Formshield, the honeypot, and the direct-email fallback stay in place. Reconsider stronger verification if spam becomes a recurring problem. Never show “received” before confirmed provider acceptance. Keep the privacy notice accurate for Formspree processing and storage.
3. Set the production origin to `https://zeroember.com` and enable indexing only for production, not preview deployments. Rebuild and inspect metadata, robots, sitemap, and social card URLs.
4. Verify a reviewed deployment, then connect the domain using the host's exact account-specific instructions at the authoritative DNS host (currently GoDaddy nameservers). Business email is Titan Email through GoDaddy. Change only the records required for the apex website and `www`. Do not replace the DNS zone, nameservers, MX, SPF, DMARC, or other mail-related records. Export the GoDaddy DNS zone and Email & Office mail-destination list before editing.

## 7. Deliberate later iterations

V0.2: review typography, spacing, and mobile behavior. V0.3: introduce one useful signature interaction if the page benefits. Add real case studies only after permission and evidence exist. CMS, product screens, dashboards, and integrations are separate projects or later explicit decisions.

Technical references: [Next.js setup](https://nextjs.org/docs/app/getting-started/installation), [shadcn CLI](https://ui.shadcn.com/docs/cli), [Tailwind with Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs), [Motion configuration](https://motion.dev/docs/react-motion-config), [Vercel Next.js documentation](https://vercel.com/docs/frameworks/full-stack/nextjs).
