# Zero Ember

A restrained, dark marketing website for opportunity recovery in home-service businesses. Built with real Next.js App Router, TypeScript, Tailwind CSS 4, shadcn/ui, and Motion.

## Start here

Open this `zero-ember` folder in Cursor. Use Node 24 LTS.

```sh
npm ci
npm run dev
```

Open the address printed by the server. In the delivered workspace dependencies are already installed, so you can start with `npm run dev`.

## The site

- One page: hero → problem → free Recovery Audit → founding pilot → founder → audit form → footer.
- Warm charcoal, off-white Manrope, restrained ember accent, fine borders, generous space.
- Static-first page with two small interactive areas: illustrative Motion sequence and the audit form.
- Repository-owned shadcn controls, responsive layouts, visible focus, reduced-motion support, and local font delivery.
- Site-specific metadata, social card, and preview indexing disabled by default.
- No database, accounts, CMS, tracking, CRM integration, custom API route, or recovery engine.

**The audit form submits in-page through Formspree** after JavaScript validation. Formspree processes and stores submissions and notifies `aman@zeroember.com` when that address is configured in the Formspree dashboard. Provider acceptance is not the same as verified inbox delivery. If JavaScript is unavailable, the page keeps a direct `mailto:aman@zeroember.com` fallback.

The public form ID is `maeyqger` in `src/lib/site.ts`. It is not a secret. This app does not use a private Formspree API key.

## Project guide

- [Blueprint and design system](docs/BLUEPRINT.md)
- [Architecture, exact setup steps, and Cursor continuation prompt](docs/IMPLEMENTATION.md)
- [Validation and launch checklist](docs/VALIDATION.md)
- [Asset provenance](docs/ASSETS.md)

## Check changes

```sh
npm run format:check
npm run typecheck
npm run lint
npm test
npm run build
```

Automated tests cover public form configuration, origin/indexing resolution, and the helpers the rendered form uses. They do not send live submissions or notification emails. Set `FORM_FALLBACK_URL` to a local origin (for example `http://localhost:3000`) to inspect server-rendered HTML without executing JavaScript. That HTML inspection is not a JavaScript-disabled browser session.

The checked-in lockfile is the exact dependency reference. `.env.example` documents local origin and indexing defaults. Hosted preview origin uses Vercel’s `VERCEL_ENV` and `VERCEL_URL` at build time. No secrets are needed for local development.

The source is backed up in the private GitHub repository [Tesseract007/zero-ember](https://github.com/Tesseract007/zero-ember). Local development still defaults to `http://localhost:3000`. The domain and existing email DNS are untouched. Complete the launch checklist before connecting `zeroember.com`.
