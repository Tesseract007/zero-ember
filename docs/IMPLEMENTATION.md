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

No environment file, email service, database, or API key is required locally. `.env.example` documents the only configuration: site origin and indexing. Do not put secrets in a `NEXT_PUBLIC_` variable.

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
│   │   ├── robots.ts            # indexing disabled by default
│   │   └── sitemap.ts           # public URL only when indexing enabled
│   ├── components/
│   │   ├── layout/              # header and footer
│   │   ├── sections/            # hero, problem, process, opportunities, pilot, audit
│   │   ├── ui/                  # shadcn Button, Input, Label, Textarea
│   │   ├── pipeline-illustration.tsx
│   │   └── audit-form.tsx
│   └── lib/
│       ├── site.ts              # identity, public email, URL, indexing
│       ├── audit.ts             # typed, encoded email-draft construction
│       └── utils.ts             # shadcn class-name helper
├── tests/audit.test.mjs         # encoding and draft boundary checks
├── components.json             # shadcn registry configuration
├── .env.example
├── package.json
└── package-lock.json            # install this exact dependency graph with npm ci
```

Start with copy and layout in the corresponding section. Keep tokens in `globals.css`; use Tailwind utilities for local composition. Keep the page and static sections as Server Components. Add a client boundary only for actual state, browser behavior, or Motion.

Use the installed shadcn primitives for controls. Do not import an entire 21st.dev section unless it solves a specific design problem; inspect its license, dependencies, accessibility, and motion behavior, then adapt it to these tokens. No new library is needed for the next typography pass.

## 3. Exact next Cursor instruction

Copy this into Cursor after opening the project:

```text
Continue the existing Zero Ember marketing foundation. Read docs/BLUEPRINT.md,
docs/IMPLEMENTATION.md, and docs/VALIDATION.md first. Do not re-scaffold.

Work only on the home page and its existing section components. First perform
a browser review at 320, 390, 768, and 1440 pixels, keyboard-only, and with reduced
motion enabled. Check the entire page for overflow, heading wraps, readable
contrast, focus visibility, and touch-target sizing. Check the audit email-draft
flow with test data only; do not send an email. Verify validation, draft review,
copy fallback, and the no-JavaScript direct-email fallback. Fix concrete defects.

Preserve the plain ZERO EMBER wordmark, seven-section order, dark palette,
approved positioning, and restrained Motion behavior. Do not add fake proof,
pricing, accounts, a database, CRM integration, analytics, new routes, or a live
email provider. Do not change DNS or deploy. Keep the primary CTA pointed at
#audit, and never describe a prepared draft as a received submission.

Before finishing, run npm run format, npm run typecheck, npm run lint, npm test,
and npm run build. Summarize what changed and any remaining launch blockers.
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
5. Add the six-field audit form, native validation, encoded email draft, manual copy fallback, and direct email link.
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

To inspect production locally, run `npm run start -- --port 3001` after the build. The normal development preview can stay on port 3000. The draft tests check encoding of ampersands, plus signs, Unicode, line breaks, and optional fields; they do not replace browser testing.

## 6. GitHub and deployment, when ready

No remote repository, deployment, or domain change was made as part of this foundation. The code is a standard Next.js project for the originally selected Vercel path. Sites hosting was assessed but not used: its Worker build contract would require an adapter or a different framework, which is outside this lean Next.js foundation.

To create the first local Git commit, run these **inside `zero-ember` only**, after reviewing the files:

```sh
git init -b main
git add .
git commit -m "Build Zero Ember marketing foundation"
```

Create a private GitHub repository and connect it when you are ready to publish the code there. Import that repository into Vercel with framework preset Next.js; keep its normal build/output defaults and select Node 24.x. No custom deployment adapter is needed for this target.

For a temporary preview, set `NEXT_PUBLIC_SITE_URL` to that preview's HTTPS origin and keep `NEXT_PUBLIC_ALLOW_INDEXING=false`. Rebuild after changing these values. Noindex is an indexing preference, not access control; use the host's access protection if the preview must be private.

Before a public release:

1. Complete `VALIDATION.md`'s browser checks and review all business claims.
2. Choose whether the clearly labeled email-draft flow is sufficient or connect one small form delivery service. Never show “received” before confirmed acceptance. Add appropriate privacy information for any server-side collection or analytics.
3. Set the production origin to `https://zeroember.com` and enable indexing only for production, not all preview deployments. Rebuild and inspect metadata, robots, sitemap, and social card URLs.
4. Verify the temporary deployment, then connect the domain using the host's exact account-specific instructions. Preserve Google Workspace MX, SPF, DKIM, and DMARC records. Do not replace the DNS zone.

## 7. Deliberate later iterations

V0.2: review typography, spacing, and mobile behavior. V0.3: introduce one useful signature interaction if the page benefits. Add real case studies only after permission and evidence exist. CMS, product screens, dashboards, and integrations are separate projects or later explicit decisions.

Technical references: [Next.js setup](https://nextjs.org/docs/app/getting-started/installation), [shadcn CLI](https://ui.shadcn.com/docs/cli), [Tailwind with Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs), [Motion configuration](https://motion.dev/docs/react-motion-config), [Vercel Next.js documentation](https://vercel.com/docs/frameworks/full-stack/nextjs).
