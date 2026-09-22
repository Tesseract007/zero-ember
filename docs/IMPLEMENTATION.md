# Maintaining Zero Ember

Open this repository folder directly. Use Node 24 LTS, npm ci, then npm run dev. Do not reinitialize the project.

## Source map

- src/app/page.tsx: server-rendered homepage content and FAQ.
- src/app/globals.css: design tokens, responsive styles and reduced motion.
- src/components/recovery-illustration.tsx: illustrative process graphic.
- src/components/layout: shared header, navigation and footer.
- src/components/audit-form.tsx: existing Formspree client form and delivery states.
- src/lib/audit.ts: field limits, optional volume choices, validation and error mapping.
- src/lib/site.ts: public form ID, email, title and description.
- src/lib/site-origin.ts: build-time canonical origin and indexing safeguards.
- src/app/privacy/page.tsx: website enquiry notice.
- public/og.png and src/app/icon.svg: sharing card and favicon.

The old section components and Motion illustration were retired in the September redesign. No new application dependency was added. The page does not rely on JavaScript for reading sections or opening FAQs.

## Checks

Run npm run typecheck, npm run lint, npm test and npm run build. Set FORM_FALLBACK_URL to a running local server to include the server-HTML fallback test.

Use a production server for browser review. Check 320, 390, 768, 1024 and 1440 pixel widths, real scrolling, keyboard skip/focus, native FAQ controls, form validation, mocked provider states, JavaScript off, reduced motion and /privacy. Never equate mocked acceptance with inbox delivery.

## Deployment

Existing private repository: Tesseract007/zero-ember.
Existing Vercel scope/project: revenue-recovery/zero-ember.
Project ID: prj_WVnEJy6Mg2QHosfYrgNtqeD0YXDR.
The ignored .vercel directory holds the local link. Never commit credentials or bypass tokens.

Production configuration:
NEXT_PUBLIC_SITE_URL=https://zeroember.com
NEXT_PUBLIC_ALLOW_INDEXING=true

Preview origin comes from VERCEL_URL and remains non-indexable. Standard Protection applies to generated production deployment URLs and previews. Custom production domains are public.

Build a committed checkout with a staged production deployment, inspect it, then promote that deployment. Keep the previous production deployment for rollback. Verify both public routes, www redirect, assets, metadata, robots and sitemap after promotion. Revoke any temporary verification bypass. Git integration is disconnected, so pushing documentation does not deploy.

Do not change DNS, nameservers, email, Formspree configuration or Data Engine files during website releases.
