# Foundation validation

## Verified

- Next.js production compilation and TypeScript checking passed.
- ESLint passed.
- Formatting and the standalone typecheck command passed.
- Both email-draft tests passed: reserved-character/Unicode round-trip and optional-field/header-line handling. Those draft tests were later replaced, then the unused parallel submit helper was removed. Current automated tests cover configuration, form helpers, source markup, and local/preview/production origin resolution.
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
- Form source: six named fields, honeypot, `useForm` / `handleSubmit`, direct-email fallback links, no mailto or Formspree form action, no unused submit helper.
- Stylesheet `html:not(.js) .js-audit-form` hide rule and the layout script that adds the `js` class.

### Server-rendered HTML inspection (not a JavaScript-disabled browser)

`tests/fallback.test.mjs` fetches HTML when `FORM_FALLBACK_URL` is set. It checks direct-email links, noscript copy, the noscript hide rule, privacy wording, and that the interactive form has neither a mailto action nor the Formspree URL as its action. It does not execute or disable JavaScript in a browser, and it does not prove computed visibility.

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

Live submission, dashboard receipt, and email delivery were still unverified at the end of that pass. A later user-performed test recorded below covered one live localhost delivery.

Format, typecheck, lint, automated tests, and the production build were run for this pass. The intercepted browser verification command did not exit cleanly after its assertions.

## User-performed live delivery test (2026-08-31)

This was **user-performed verification**, not a check run by the later production-preview review. Evidence was screenshot-backed. Screenshots and the tester’s personal email address are not stored in this repository.

From `http://localhost:3000` on 31 August 2026:

- The website displayed the success message.
- A matching submission appeared in Formspree.
- A notification email was received.
- CAPTCHA was disabled during that test.

That confirms Formspree accepted that request and that a notification email arrived for it. It does not prove every future submission will land, and it does not replace production-domain allowlisting.

## Launch decision: CAPTCHA remains off

CAPTCHA stays **disabled for the initial launch**. Formshield remains enabled. The existing honeypot (`_gotcha`) and the direct-email fallback stay in place. Turnstile, reCAPTCHA, another CAPTCHA service, and extra backend were not added.

Stronger verification should be reconsidered if spam becomes a recurring problem.

## Production-preview review (2026-08-31)

Reviewed `http://localhost:3001` from `next start` after `npm run build` at commit `65c26e8`. Indexing stayed off (`NEXT_PUBLIC_ALLOW_INDEXING` unset). No live Formspree POST or email was sent in this pass. Formspree requests were intercepted before page interaction. The earlier mocked submission matrix was not repeated.

### Production-specific checks

- Homepage, `/robots.txt`, `/sitemap.xml`, `/og.png`, and `/icon.svg` returned HTTP 200. Manrope loaded as a local `woff2`. No failed page assets. No hydration messages, uncaught exceptions, or console errors.
- Title, description, `noindex, nofollow`, robots.txt `Disallow: /`, and an empty sitemap urlset are appropriate for this non-indexable local preview. Canonical and Open Graph URLs used the configured local origin `http://localhost:3000` while the preview was served on port 3001.
- JavaScript-enabled form was visible (`display: grid`) with labelled fields and submit **Request My Recovery Audit**. With scripts disabled, the form was `display: none`, the direct-email fallback copy was visible, mailto links were usable, and no Formspree POST occurred.
- No horizontal overflow at **320px**, **390px**, or **1440px**, or at **200% zoom** (`scrollWidth` matched `clientWidth`).
- Keyboard tab order reached Skip to content, the wordmark, section links, and the audit action. Focus rings were visible (links use the 2px outline; buttons use the existing focus ring). Internal anchors `#main`, `#top`, `#problem`, `#how-it-works`, `#opportunities`, `#pilot`, and `#audit` exist.
- `prefers-reduced-motion: reduce`: `scroll-behavior: auto`; pipeline marker animation and transitions were `none`.

### Lighthouse (local production server)

Lighthouse 13.4.1 against `http://localhost:3001`. Reports are outside the repository:

- `C:\Users\amank\AppData\Local\Temp\ze-lighthouse\mobile.report.html` (and `.json`)
- `C:\Users\amank\AppData\Local\Temp\ze-lighthouse\desktop.report.html` (and `.json`)

Measured scores:

|         | Performance | Accessibility | Best practices | SEO |
| ------- | ----------: | ------------: | -------------: | --: |
| Mobile  |          98 |           100 |            100 |  66 |
| Desktop |         100 |           100 |            100 |  66 |

Targets were performance ≥90 and accessibility ≥95. Those were met. SEO 66 is from the intentional `noindex` / robots disallow (`is-crawlable` failed). Indexing was not enabled to raise that score.

Other Lighthouse notes (unused JavaScript, legacy JavaScript, render-blocking, LCP 2.3s on mobile) are local-preview measurements, not treated as application defects in this pass. Chrome-launcher could not delete its temp profile after each run (`EPERM`); the reports still wrote. This is a local tooling limitation.

A Lighthouse accessibility score is **not** a screen-reader pass.

### Defects

No application defects were found that required a code change. No redesign or speculative optimization was made.

## Hosted Vercel Preview (2026-09-01)

Deployed from branch `preview/vercel-setup` as a Vercel Preview. Git was not connected, so this did not publish `main` to Production through an import workflow. `zeroember.com` was not attached and DNS was not changed.

- **Preview URL:** `https://zero-ember-16rrinm5x-tesseract0007.vercel.app`
- **Team / project:** Tesseract (`tesseract0007`) / `zero-ember`
- **Environment:** Preview (`target: preview`), status Ready
- **Deployed source commit:** `2657437423c054153ec62bf96901f3e992737c28`
- **Protection:** Vercel Authentication with Standard Protection (`prod_deployment_urls_and_all_previews`). Password protection was not purchased. Unauthenticated requests receive a Vercel login redirect (`302` to Vercel Authentication). The Cursor browser session was not signed in to Vercel, so it stopped at that login screen; that is protection working, not a site defect. Authorized CLI access (`vercel curl`) was used for HTML and metadata inspection. No bypass links or credentials are stored in this repository.

Vercel classified the project’s first CLI deploy as Production even without `--prod`. The Preview recorded here is the second deployment, created after that platform baseline existed. Future CLI deploys without `--prod` remain Preview.

Authorized hosted checks (no live Formspree POST):

- HTTPS with HSTS. Homepage `200`. Social card `/og.png` `200` (`image/png`).
- Canonical, Open Graph, and Twitter image URLs use the generated HTTPS preview origin, not localhost.
- `robots` meta `noindex, nofollow`; `X-Robots-Tag: noindex`; `robots.txt` is `User-Agent: *` / `Disallow: /`; `sitemap.xml` is an empty urlset.
- Page markup includes the seven sections, locally referenced CSS/font assets, the six audit fields, honeypot `_gotcha`, and a direct-email fallback link outside the interactive submission path. The interactive form has no mailto or Formspree `action`.
- No console or hydration check was possible in the unsigned-in browser. The authorized HTML is static prerender (`X-Nextjs-Prerender: 1`) with the same `js` class script used locally.

The earlier Lighthouse and mocked form matrix were not repeated. CAPTCHA stays off; Formshield, the honeypot, and the direct-email fallback stay in place.

## Production baseline cleanup (2026-09-01)

Removed the unintended first Production deployment that Vercel assigned despite a Preview-only CLI workflow. The Preview was not redeployed. Git stayed disconnected. `zeroember.com` stayed unattached.

- **Removed Production:** `dpl_HkbKj1oU1KsMARSv4tpnVQeJAHzH` (`https://zero-ember-8bn4w8cav-tesseract0007.vercel.app`), previously aliased to `https://zero-ember.vercel.app`
- **Remaining Preview:** `https://zero-ember-16rrinm5x-tesseract0007.vercel.app` (`dpl_FDu6uMoT6UHbj8XzyBmJXREVq5Fb`), still Preview, Ready, source `2657437423c054153ec62bf96901f3e992737c28`
- **Protection:** Vercel Authentication with Standard Protection preserved. Review-only automation-bypass secrets created by `vercel curl` were revoked. Unauthenticated Preview requests still `302` to Vercel Authentication.
- **Public Production alias:** `https://zero-ember.vercel.app` now returns `404` `DEPLOYMENT_NOT_FOUND` and does not serve the site. No Production deployments remain.

No bypass secrets or credentials are stored in this repository.

## User-performed hosted visual approval (2026-09-01)

This was **user-performed verification**. The reviewer opened the protected hosted Preview while signed into Vercel and reported that everything looks correct. No additional hosted checks were claimed beyond that statement. No live Formspree submission was made in this pass.

## Project transfer to ZERO EMBER (2026-09-01)

The existing `zero-ember` Vercel project was verified under the ZERO EMBER team (`revenue-recovery`). The local checkout was relinked to that existing project. No new project was created, Git integration stayed disconnected, and no deployment was triggered.

- **Team / project:** ZERO EMBER (`revenue-recovery`) / `zero-ember`
- **Preview:** `https://zero-ember-16rrinm5x-tesseract0007.vercel.app` remains Preview, Ready. Unauthenticated requests still `302` to Vercel Authentication.
- **Protection:** Vercel Authentication with Standard Protection preserved. Automation-bypass configuration is empty. No bypass was created during this verification.
- **Production:** none. `https://zero-ember.vercel.app` returns `404` `DEPLOYMENT_NOT_FOUND` and does not serve the site.
- **Settings preserved:** Next.js framework preset, Node.js 24.x, default Next.js build/output, no custom domain.

No billing details, account identifiers, or secrets are stored in this repository.

## User-performed basic screen-reader pass (2026-09-01)

This was **user-performed verification**, not a formal accessibility certification. Using Windows Narrator against the protected hosted Preview, the reviewer reported that the reading/focus order, headings, navigation, links, and form labels seemed correct. Live status announcement and a full screen-reader pass were not claimed.

## Staged Production deployment (2026-09-01)

A Production-environment origin was set to `https://zeroember.com` with `NEXT_PUBLIC_ALLOW_INDEXING=false`, both scoped to Production only. One staged Production deployment was created with `vercel deploy --prod --skip-domain` from committed `main` `e99944bc2e0b28ed0e80bfe8b7a6d6c68a69c5ad`. Git integration stayed disconnected. `zeroember.com` was not attached and DNS was not changed.

- **Staged Production:** `dpl_311PkPoEr8fNnr5cmzXa318WPfiU` (`https://zero-ember-bic2pk4wq-revenue-recovery.vercel.app`), target Production, Ready
- **Indexing:** still disabled (`noindex, nofollow`; `robots.txt` `Disallow: /`; empty sitemap urlset)
- **Canonical / social origins:** `https://zeroember.com` and `https://zeroember.com/og.png`
- **Domains:** `--skip-domain` still created a default project alias (`zero-ember-revenue-recovery.vercel.app`); that alias was unassigned immediately. `https://zero-ember.vercel.app` still returns `404`. No custom domain is attached.
- **Preview:** `https://zero-ember-16rrinm5x-tesseract0007.vercel.app` remains Preview, Ready
- **Protection:** Vercel Authentication with Standard Protection preserved. Review-only `vercel curl` automation-bypass secrets were revoked afterward (`protectionBypass` empty)

Authorized hosted checks (no live Formspree POST): HTTPS homepage `200`; `/og.png` `200`; `/icon.svg` `200`; CSS `200`; six form fields, `_gotcha`, and `mailto:aman@zeroember.com` fallback present. The unsigned-in browser hit Vercel login, so console and hydration were not observed in that session. The authorized HTML is static prerender (`X-Nextjs-Prerender: 1`).

## Mixed-content form-action Preview (2026-09-01)

The interactive form’s redundant `mailto:` action caused a hosted mixed-content warning on HTTPS. That action, plus the mailto-only `method` and `encType`, were removed. Direct-email links and the noscript fallback remain outside the interactive submission path. In-page Formspree `useForm` / `handleSubmit` behavior is unchanged. No live Formspree POST was sent.

- **Application commit:** `157ac639cfc5bc7f64b8111c0f5cfe4bfed15252`
- **New Preview:** `dpl_HPPdrxt8NMbYzceNiJcovSw8Yikc` (`https://zero-ember-pgzwg4rnt-revenue-recovery.vercel.app`), Preview, Ready
- **Authorized HTML:** `<form class="audit-form js-audit-form">` has no `action`. No `action="mailto:..."` and no Formspree action. Six fields, `_gotcha`, noscript copy, and `mailto:aman@zeroember.com` links remain. `AuditForm` is present in the payload. Metadata is `noindex, nofollow`; `robots.txt` is `Disallow: /`.
- **Console:** the automated browser could not open an authorized session (Vercel login). Mixed-content cannot come from a form `mailto:` action because that attribute is absent. Unauthenticated requests still `302` to Vercel Authentication.
- **Unchanged:** staged Production `dpl_311PkPoEr8fNnr5cmzXa318WPfiU`; earlier Preview `dpl_FDu6uMoT6UHbj8XzyBmJXREVq5Fb`. No Production deploy, promotion, or domain assignment. Review-only automation bypass revoked (`protectionBypass` empty).

## User-performed hosted console check (2026-09-01)

This was **user-performed verification** of the corrected Preview `dpl_HPPdrxt8NMbYzceNiJcovSw8Yikc`. The reviewer opened it in a signed-in browser, reloaded with Developer Tools open, and confirmed the Console displayed **No Issues**. The previous mixed-content warning was absent. No live Formspree submission was made in that pass.

## Corrected staged Production deployment (2026-09-01)

The outdated staged Production (`dpl_311PkPoEr8fNnr5cmzXa318WPfiU`, source `e99944bc2e0b28ed0e80bfe8b7a6d6c68a69c5ad`) predated the form-action fix. One replacement was created with `vercel deploy --prod --skip-domain` from committed `main` `77b82a9fe5024cc2c3a7a2366ed09ed15f3ef82c` (after application commit `157ac639cfc5bc7f64b8111c0f5cfe4bfed15252`). Git integration stayed disconnected. Indexing stayed disabled. `zeroember.com` was not attached and DNS was not changed.

- **Corrected staged Production:** `dpl_DP2RcTqzebCcsn4XSgGj6RcX5VjT` (`https://zero-ember-jhc6uxnwu-revenue-recovery.vercel.app`), target Production, Ready, source `77b82a9fe5024cc2c3a7a2366ed09ed15f3ef82c`
- **Removed outdated Production:** `dpl_311PkPoEr8fNnr5cmzXa318WPfiU` deleted by deployment ID after the replacement was Ready and verified
- **Indexing:** still disabled (`noindex, nofollow`; `robots.txt` `Disallow: /`; empty sitemap urlset)
- **Canonical / social origins:** `https://zeroember.com` and `https://zeroember.com/og.png`
- **Domains:** `--skip-domain` still created a default project alias (`zero-ember-revenue-recovery.vercel.app`); that alias was unassigned immediately. `https://zero-ember.vercel.app` and `https://zero-ember-revenue-recovery.vercel.app` return `404`. No custom domain is attached.
- **Previews unchanged:** `dpl_HPPdrxt8NMbYzceNiJcovSw8Yikc` and `dpl_FDu6uMoT6UHbj8XzyBmJXREVq5Fb` remain Preview, Ready
- **Protection:** Vercel Authentication with Standard Protection preserved. Review-only `vercel curl` automation-bypass secrets were revoked afterward (`protectionBypass` empty)

Authorized hosted checks (no live Formspree POST): HTTPS homepage `200`; `/og.png` `200`; `/icon.svg` `200`; CSS `200`. Interactive form is `<form class="audit-form js-audit-form">` with no `action` (no `mailto:`, no Formspree URL). Direct `mailto:aman@zeroember.com` links and noscript fallback remain. `AuditForm` and Formspree remain in the payload. The automated browser could not open an authorized session (Vercel login). Mixed-content cannot come from a form `mailto:` action because that attribute is absent. Unauthenticated requests still `302` to Vercel Authentication.

## Read-only zeroember.com launch inventory (2026-09-01)

Read-only DNS, HTTPS, and Vercel inspection. No domain was attached, nameservers were not changed, and no mail or form was sent. Authoritative answers came from `ns43.domaincontrol.com`; `8.8.8.8` and `1.1.1.1` agreed. Public DNS cannot enumerate every hostname, so unobserved DKIM selectors were not guessed.

- **Registrar:** GoDaddy (business-confirmed). Public RDAP/WHOIS lookups failed in this pass.
- **DNS host:** GoDaddy. NS `ns43.domaincontrol.com` and `ns44.domaincontrol.com`. SOA primary `ns43.domaincontrol.com`, admin `dns.jomax.net`, serial `2026083010`.
- **Email:** Titan Email through GoDaddy (`aman@zeroember.com`). Observed MX/SPF/DMARC are GoDaddy `secureserver.net` records used for Professional Email powered by Titan, not Google Workspace and not `mx1.titan.email`.
- **Current website:** GoDaddy Website Builder. Apex A `13.248.243.5` and `76.223.105.230` (AWS Global Accelerator). `www` CNAME to the apex. HTTPS `200` with a trusted GoDaddy-issued certificate (`CN=zeroember.com`, 2026-08-30 to 2027-03-16). Page title ZERO EMBER, tagline Launching Soon.
- **Vercel:** `zeroember.com` and `www.zeroember.com` are not attached. Staged Production `dpl_DP2RcTqzebCcsn4XSgGj6RcX5VjT` remains Ready. Alias list empty. Production env still `NEXT_PUBLIC_SITE_URL=https://zeroember.com` and `NEXT_PUBLIC_ALLOW_INDEXING=false`. Standard Protection on; bypass empty; Git disconnected.

Observed mail-related records to preserve unchanged: MX `0 smtp.secureserver.net` and `10 mailstore1.secureserver.net`; SPF TXT `v=spf1 include:spf.em.secureserver.net include:secureserver.net ?all`; apex TXT `T7089877`; DMARC `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;`. Autodiscover, autoconfig, and `_domainkey` were not present. No CAA records. A later website connection should change only apex A and `www` CNAME. Export the GoDaddy DNS zone and Email & Office mail-destination list before editing.

## User-performed DNS cutover and mail check (2026-09-01)

This was **user-performed verification** after GoDaddy DNS was pointed at the attached Vercel custom domains. Nameservers stayed `ns43.domaincontrol.com` / `ns44.domaincontrol.com`. Observed Titan/GoDaddy mail records were preserved. The reviewer confirmed `https://zeroember.com` served the then-current Production `dpl_DP2RcTqzebCcsn4XSgGj6RcX5VjT`, `www` redirected to the apex, and two-way Titan email sending and receiving still worked. DNS records were not edited in this documentation pass.

## User-performed privacy Preview approval (2026-09-01)

This was **user-performed verification** of protected Preview `dpl_GFB6b2eXriwJcLvTR7haFoQU6sCE` (`https://zero-ember-e70lkcqkm-revenue-recovery.vercel.app`), source `d41f5da48f87103554a507e2ce2f080d911f4f33` on `launch/privacy-notice`. The reviewer opened `/` and `/privacy` while signed into Vercel and confirmed both pages worked. No live Formspree submission was made in that pass.

## Privacy-notice Production release (2026-09-01)

`main` was fast-forwarded to the approved application commit and pushed. One staged Production deployment was created with `vercel deploy --prod --skip-domain`. After authorized checks passed, that exact deployment was promoted to the existing custom domains. Git integration stayed disconnected. Indexing stayed disabled. DNS and nameservers were not changed. The previous Production deployment was kept as the rollback target.

- **Application / `main` commit:** `d41f5da48f87103554a507e2ce2f080d911f4f33`
- **New Production:** `dpl_4atRnrMmB6fJbry1t4drqrwJeN91` (`https://zero-ember-7lwhvqx67-revenue-recovery.vercel.app`), target Production, Ready
- **Public aliases:** `https://zeroember.com` and `https://www.zeroember.com` (308 to the apex)
- **Rollback target:** `dpl_DP2RcTqzebCcsn4XSgGj6RcX5VjT` remains Ready and was not deleted
- **Indexing:** still disabled (`noindex, nofollow`; `robots.txt` `Disallow: /`; empty sitemap urlset)
- **Canonical / social origins:** `https://zeroember.com` and `https://zeroember.com/privacy`; social image `https://zeroember.com/og.png`
- **Protection:** Vercel Authentication with Standard Protection preserved (`prod_deployment_urls_and_all_previews`). Custom domains are publicly reachable. Preview and generated `*.vercel.app` deployment URLs still `302` to Vercel Authentication. Review-only `vercel curl` automation-bypass secrets were revoked afterward (`protectionBypass` empty)

Authorized public checks (no live Formspree POST): `https://zeroember.com/` and `https://zeroember.com/privacy` return `200` with HSTS; `https://www.zeroember.com/` returns `308` to `https://zeroember.com/`. Homepage keeps the seven-section layout, six form fields, `_gotcha`, noscript email fallback, and Privacy links. The interactive form has no `mailto:` or Formspree `action`. The privacy page includes the Formspree and Vercel provider links and the Titan email statement. CSS, Manrope, `/icon.svg`, and `/og.png` load. The unsigned-in browser cannot open generated deployment URLs, so console and hydration were not observed there. Authorized HTML is static prerender (`X-Nextjs-Prerender: 1`) with the same `js` class script used locally.

## User-performed production Formspree test (2026-09-01)

This was **user-performed verification** against public Production. The reviewer submitted one live recovery-audit enquiry and confirmed three outcomes: on-page success, the submission visible in Formspree, and a notification received at the Zero Ember contact inbox. Tester identity and submitted field values are not recorded here. Titan email configuration was not changed.

## Production indexing activation (2026-09-01)

Production-only `NEXT_PUBLIC_ALLOW_INDEXING` was set to `true`. `NEXT_PUBLIC_SITE_URL` stayed `https://zeroember.com`. Preview and Development variables were not changed. One staged Production deployment was created with `vercel deploy --prod --skip-domain` from clean `main` `740bff5b9e161fcec75f72b9374c5817bc96ed83` (application source still `d41f5da48f87103554a507e2ce2f080d911f4f33`). After authorized checks passed, that exact deployment was promoted to the existing custom domains. Git integration stayed disconnected. DNS, nameservers, and Titan/GoDaddy mail records were not changed. No live Formspree POST was sent in this pass.

- **New Production:** `dpl_4E2YQQLxS4S9HKZR3F3VFfXvN5n4` (`https://zero-ember-cbfxsl4nq-revenue-recovery.vercel.app`), target Production, Ready
- **Public aliases:** `https://zeroember.com` and `https://www.zeroember.com` (308 to the apex)
- **Rollback target:** `dpl_4atRnrMmB6fJbry1t4drqrwJeN91` remains Ready and was not deleted
- **Indexing:** enabled (`index, follow`; `robots.txt` `User-Agent: *` / `Allow: /` with `Sitemap: https://zeroember.com/sitemap.xml`; sitemap contains exactly `https://zeroember.com` and `https://zeroember.com/privacy`)
- **Canonical / social origins:** `https://zeroember.com` and `https://zeroember.com/privacy`; homepage social image `https://zeroember.com/og.png`
- **Protection:** Vercel Authentication with Standard Protection preserved (`prod_deployment_urls_and_all_previews`). Custom domains remain publicly reachable. Preview and generated `*.vercel.app` deployment URLs still `302` to Vercel Authentication. Review-only `vercel curl` automation-bypass secrets were revoked afterward (`protectionBypass` empty)

Authorized public checks (no live Formspree POST): `https://zeroember.com/` and `https://zeroember.com/privacy` return `200` with HSTS and without `X-Robots-Tag: noindex`; `https://www.zeroember.com/` returns `308` to `https://zeroember.com/`. Page metadata is `index, follow` and does not contain `noindex` or `nofollow`. Homepage, privacy links, six fields, `_gotcha`, and the noscript email fallback remain. The interactive form has no `mailto:` or Formspree `action`. CSS, Manrope, `/icon.svg`, and `/og.png` load.

## Trust and clarity copy (2026-09-03)

Branch `improve/trust-and-clarity` replaces repetitive homepage copy with a concrete free Recovery Audit, founding-pilot process, client-control block, founder identity, and an illustrative audit artifact. The visual system, Formspree fields, honeypot, direct-email fallback, Privacy Notice route, robots/sitemap behavior, and production indexing configuration were left unchanged. No testimonials, logos, revenue claims, LinkedIn URL, or live Formspree POST were added.

Local production preview (`next start` on port 3001) checked at **320px, 390px, and 1440px**:

- No horizontal overflow (`scrollWidth` matched `clientWidth`).
- `#audit-example` scrolls from **See what the audit reviews**.
- Empty submit focused the required name field with native validity and produced **zero** Formspree requests.
- `/privacy` still describes the same six form fields and states that the form does not request CRM credentials or customer records.
- Header, hero, and form share the primary CTA **Request a Free Recovery Audit**. Desktop nav remains How it works and The pilot.

Hosted Preview (protected, not Production):

- **Preview URL:** `https://zero-ember-bfug2otba-revenue-recovery.vercel.app`
- **Deployment ID:** `dpl_BdKtPbtZXvx5acG15RUX5vTWikez`
- **Inspect:** `https://vercel.com/revenue-recovery/zero-ember/BdKtPbtZXvx5acG15RUX5vTWikez`
- **Source commit:** `71c357da54889725762493f7aa20a01046847c87` on `improve/trust-and-clarity`
- **Target:** Preview, Ready. Unsigned-in requests `302` to Vercel Authentication with `X-Robots-Tag: noindex`.
- **Production unchanged:** `dpl_4E2YQQLxS4S9HKZR3F3VFfXvN5n4` still serves `zeroember.com`. Git integration stayed disconnected. No live Formspree POST was sent.

## Trust and clarity correction (2026-09-03)

A follow-up pass on `improve/trust-and-clarity` fixed 320px hero-button overflow and tightened copy. The hero primary button is now `max-width: 100%` with `flex-shrink: 1`, and full-width at `max-width: 760px`. `overflow-x` was not hidden. Problem heading restored to “Your next sale may already be in your pipeline.” Form heading is “Request your free Recovery Audit.” The pilot boundary no longer uses a legal-compliance disclaimer. The hero footnote no longer repeats the no-CRM line.

Local production preview (`next start` on port 3001), `overflow-x: visible`:

| Viewport | `clientWidth` | `scrollWidth` | Equal | Hero CTA width |
| -------- | ------------: | ------------: | ----- | -------------: |
| 320px    |           320 |           320 | yes   |            280 |
| 390px    |           390 |           390 | yes   |            350 |
| 1440px   |          1425 |          1425 | yes   |         289.33 |

The 1440px `clientWidth` of 1425 is the layout viewport after the vertical scrollbar; `scrollWidth` matched it. Header and hero CTAs stayed inside their containers. `#audit-example` still works. Empty submit showed native name validity and **zero** Formspree requests. Six fields and `_gotcha` unchanged. No Next error overlay.

Replacement hosted Preview (protected, not Production):

- **Preview URL:** `https://zero-ember-kh0p3aw4m-revenue-recovery.vercel.app`
- **Deployment ID:** `dpl_ATHb9q8sU1NFsGrBEtNwLwTGk1DP`
- **Inspect:** `https://vercel.com/revenue-recovery/zero-ember/ATHb9q8sU1NFsGrBEtNwLwTGk1DP`
- **Source commit:** `1f1ee083fc538979560cfd1bd006e5fad6f1ba4f` on `improve/trust-and-clarity`
- **Target:** Preview, Ready. Unsigned-in requests `302` to Vercel Authentication with `X-Robots-Tag: noindex`.
- **Production unchanged:** `dpl_4E2YQQLxS4S9HKZR3F3VFfXvN5n4` still serves `zeroember.com`. Git integration stayed disconnected. No live Formspree POST was sent.

## User-performed trust-and-clarity Preview approval (2026-09-03)

This was **user-performed verification** of the replacement protected Preview `dpl_ATHb9q8sU1NFsGrBEtNwLwTGk1DP` (`https://zero-ember-kh0p3aw4m-revenue-recovery.vercel.app`), source `1f1ee083fc538979560cfd1bd006e5fad6f1ba4f` on `improve/trust-and-clarity` (branch tip `058be4cb375f78ee6f1ea94bec6ecee5fc30f6fb`). The reviewer opened it on desktop and mobile and confirmed the replacement looks correct and is approved. No live Formspree submission was made in that pass.

## Trust-and-clarity Production release (2026-09-03)

`improve/trust-and-clarity` was confirmed clean at `058be4cb375f78ee6f1ea94bec6ecee5fc30f6fb`. `main` was fast-forwarded to that commit and pushed. Production-only `NEXT_PUBLIC_SITE_URL=https://zeroember.com` and `NEXT_PUBLIC_ALLOW_INDEXING=true` were confirmed unchanged. Preview and Development variables were not changed. One staged Production deployment was created with `vercel deploy --prod --skip-domain`. After authorized checks passed, that exact deployment was promoted to the existing custom domains. Git integration stayed disconnected. DNS, nameservers, Titan/GoDaddy mail records, analytics, and Formspree configuration were not changed. No live Formspree POST was sent in this pass.

- **Application / `main` commit at promote:** `058be4cb375f78ee6f1ea94bec6ecee5fc30f6fb` (application source `1f1ee083fc538979560cfd1bd006e5fad6f1ba4f`)
- **New Production:** `dpl_9T4W8f36ZBAENCzWazRMAxZxmvwd` (`https://zero-ember-25fgdalvf-revenue-recovery.vercel.app`), target Production, Ready
- **Public aliases:** `https://zeroember.com` and `https://www.zeroember.com` (308 to the apex)
- **Rollback target:** `dpl_4E2YQQLxS4S9HKZR3F3VFfXvN5n4` remains Ready and was not deleted
- **Indexing:** enabled (`index, follow`; `robots.txt` `User-Agent: *` / `Allow: /` with `Sitemap: https://zeroember.com/sitemap.xml`; sitemap contains exactly `https://zeroember.com` and `https://zeroember.com/privacy`)
- **Canonical / social origins:** `https://zeroember.com` and `https://zeroember.com/privacy`; homepage social image `https://zeroember.com/og.png`
- **Protection:** Vercel Authentication with Standard Protection preserved (`prod_deployment_urls_and_all_previews`). Custom domains remain publicly reachable. Preview and generated `*.vercel.app` deployment URLs still `302` to Vercel Authentication. Review-only `vercel curl` automation-bypass secrets were revoked afterward (`protectionBypass` empty)

Authorized public checks (no live Formspree POST): `https://zeroember.com/` and `https://zeroember.com/privacy` return `200` with HSTS and without `X-Robots-Tag: noindex`; `https://www.zeroember.com/` returns `308` to `https://zeroember.com/`. Page metadata is `index, follow` and does not contain `noindex` or `nofollow`. Homepage copy includes the approved headline, pipeline problem heading, Recovery Audit CTA, founder (Aman Motani, Bengaluru), illustrative audit (`#audit-example`), six fields, `_gotcha`, and the noscript email fallback. The interactive form has no `mailto:` or Formspree `action`. CSS, Manrope (`woff2`), `/icon.svg`, and `/og.png` load. Hero primary-button overflow rules (`max-width: 100%`; full width at the mobile breakpoint) are present in Production CSS; `overflow-x` is not hidden. Public mobile overflow was not re-measured in a live viewport after promotion; that check was recorded locally on this source and confirmed in staged/public CSS.

## Still outstanding

- A **formal screen-reader pass** (including live status announcement) has not been performed. The basic Narrator review above is not an accessibility certification.
- CAPTCHA stays off; Formshield, the honeypot, and the direct-email fallback stay in place. Autoresponders were not configured.

## Release decisions

Business copy, pilot availability, and any further domain or mail changes require a separate launch pass. No promise of recovered revenue or existing customer result should be added without evidence.

# September 2026 managed recovery redesign

The current release supersedes the earlier design checks. See [the redesign record](REDESIGN-2026-09-22.md) for the application commit, deployment, final public browser checks, form-test limits, mobile Lighthouse results and rollback target. Final verification completed September 23, 2026.
