# Zero Ember

A restrained, dark marketing website foundation for opportunity recovery in home-service businesses. Built with real Next.js App Router, TypeScript, Tailwind CSS 4, shadcn/ui, and Motion.

## Start here

Open this `zero-ember` folder in Cursor. Use Node 24 LTS.

```sh
npm ci
npm run dev
```

Open the address printed by the server. In the delivered workspace dependencies are already installed, so you can start with `npm run dev`.

## The foundation

- One page: hero → problem → how it works → what we recover → founding pilot → audit → footer.
- Warm charcoal, off-white Manrope, restrained ember accent, fine borders, generous space.
- Static-first page with two small interactive areas: illustrative Motion sequence and audit email draft.
- Repository-owned shadcn controls, responsive layouts, visible focus, reduced-motion support, and local font delivery.
- Site-specific metadata, social card, and preview indexing disabled by default.
- No database, accounts, CMS, tracking, CRM integration, or recovery engine.

**The audit form prepares an email. It does not send, store, or confirm receipt.** Visitors review it and send it through their own email app, or copy it to webmail. The direct contact is `aman@zeroember.com`.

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

The checked-in lockfile is the exact dependency reference. `.env.example` documents the site URL and indexing controls. No secrets are needed for the local foundation.

The project has not been deployed or pushed to GitHub. The domain and existing email DNS are untouched. Complete the browser review and launch checklist before connecting `zeroember.com`.
