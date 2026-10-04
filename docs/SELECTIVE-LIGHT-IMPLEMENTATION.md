# Selective Light V2 implementation

Preview review candidate, October 4, 2026. Production is not approved for replacement.

## Checkpoint and scope

Branch: `implement/selective-light-v2` from `95f03d84187e79f94af835c668af60840aa2dd6f`. The working tree initially contained user-installed, untracked `.agents/` and `skills-lock.json`; these are excluded from the implementation commit.

Production baseline: `dpl_5Fw8BC7gPkM5kWrdPTh8kcNnCUAg`. No DNS, email, Data Engine, domain assignment, billing or production promotion is part of this work.

## Implementation

- `tokens.css`, `selection.css`: exact proof palette and geometry, semantic material roles, responsive composition.
- `page.tsx`, `selection-field.tsx`, `pilot-path.tsx`: approved hero, path narrative, pilot, quiet bridge, founder and audit flow.
- `operating-model.tsx`, `operating-art.tsx`: default approval boundary, restriction, approved continuation and context handoff states.
- `selection-depth.tsx`: small fine-pointer inclination with interpolation, recentering and off-screen/hidden/reduced-motion cleanup.
- Header/footer: real navigation, native compact disclosure, Escape handling and cross-route anchors.
- Form: delivery contract unchanged, textarea sizing corrected, American English and explicit optional website format hint.
- Privacy: spelling changes only, no legal meaning or provider changes.
- `brand-story.css`: original 17 brand/black-hole rules preserved. Renderer, component, shaders, cache and fallback assets have no Git content diff.
- Next.js and its ESLint configuration patched from 16.3.3 to 16.3.8 after the package audit reported a critical next/og advisory. The site uses a static OG asset, not ImageResponse. No framework architecture change.

## Skill application

| Skill                        | Application                                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| design-taste-frontend        | Approved composition, restraint and product-specific path vocabulary.                              |
| redesign-existing-projects   | Existing form, FAQ, metadata, privacy, routes and renderer preserved.                              |
| Impeccable                   | Context, independent design assessment, detector assessment and concrete correction pass.          |
| emil-design-eng              | Precise responsive sizing, semantic controls, touch targets and errors.                            |
| review-animations            | Existing-geometry continuity, interruptibility, keyboard and reduced-motion review.                |
| improve-animations           | Reviewed pointer settling and state timing after implementation; no extra choreography.            |
| find-animation-opportunities | Rejected bridge, founder, form and FAQ flourishes. Existing explanatory path motion is sufficient. |
| mobile-native                | 16px controls, touch-safe navigation and normal mobile-web scrolling only.                         |

Approved V2 takes priority over generic skill defaults about typography, eyebrows, gradient avoidance and native-app conventions. No unrelated skill-led redesign. Questions skipped: business facts and art direction are explicitly approved.

## Review and corrections

Method: dual-agent. Assessment A `/root/design_review_a` completed before Assessment B findings entered synthesis. Assessment B `/root/design_review_b` ran the installed Impeccable detector on page, operating model and layout markup: zero findings. No browser overlay was injected because the available CUA evaluation surface is read-only. Independent native browser inspection was completed. No detector server or temporary injection artifacts were created.

| Before                                                          | After                                                                        |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Pilot inherited dark foreground, approximately 1.03:1 contrast. | Explicit light pilot foreground, 11.24:1 contrast.                           |
| Headline wrapped into four lines at 320px with a scrollbar.     | 38px narrow-screen headline retains the three approved lines.                |
| Tiny prototype metadata and supporting copy.                    | Readable production labels and control sizing.                               |
| Shared input sizing could constrain the textarea.               | Textarea has its own 128px minimum, automatic height and vertical resizing.  |
| Website format could cause avoidable native rejection.          | Visible, associated `https://` hint; existing validation contract preserved. |

Assessment A rated the pre-correction implementation 28/36 applicable heuristic points. Product-specific strengths: deliberate approval boundary, factual operating detail, low-friction audit. No broad aesthetic recommendations were applied.

## Motion and performance

Operating routes use interruptible 420-640ms stroke transitions for explanation, with 120-240ms opacity/stop feedback. Only a handful of SVG paths repaint. No animation queues or layout-size animation. Keyboard activation and reduced motion remove transitions while preserving all content. Hero depth uses one rAF loop only while settling, stops off-screen or hidden, and is inactive on coarse pointers. No new production animation dependency. Black-hole performance guards remain unchanged.

## Repeatable QA

Run `npm run build`, then `npm run test:browser`. The test configuration starts a local production server on 4321 if needed. Chrome must be installed. Use `QA_BASE_URL` to test another authorized deployment. Browser artifacts stay under ignored `test-results/`. All test Formspree requests are intercepted, including success, field error, rate limit and network failure. No real inquiry is sent.

Local results on Next.js 16.3.8:

- Production build, typecheck and unit/content tests pass.
- 19 unit/content/HTML tests, no skipped tests when `FORM_FALLBACK_URL` points to the local production server.
- 13 browser checks cover 1440/1024/768/390/320, all operating states, rapid interruption, keyboard, compact navigation, anchors, privacy direct reload, reduced motion, native validation, mocked provider outcomes and no-JavaScript fallback.
- No horizontal page overflow across required widths. No page or hydration errors in the composition checks.
- Lint has zero errors and five existing generated-shader warnings. Protected shader output was not altered to silence them.
- Contrast measurements are recorded in DESIGN.md. Form borders exceed 3:1; meaningful text samples exceed 4.5:1.
- No live Formspree or inbox-delivery verification. Physical-phone and formal screen-reader testing remain user review items.

The dependency audit has no remaining critical finding after the Next patch. It still reports 13 transitive/tooling findings (11 high, 2 moderate). Broad package remediation is outside this design implementation and should be handled separately before production approval.

## Preview gate

Only a protected, non-indexable Vercel Preview may be deployed. Production retains its existing aliases and deployment. The Preview URL and hosted evidence will be appended after deployment. User visual approval remains required before any production promotion.

## Hosted Preview result

- URL: https://zero-ember-lb4jtn959-revenue-recovery.vercel.app
- Deployment: `dpl_7W1qCRmMqSmU7vY32Wm737KEAPqA`
- Source: `3b93add660d91085d4d32f89d7a5690f56cc5ead`
- Target: Preview, Ready. Remote build passed on Next.js 16.3.8.
- Team/project: ZERO EMBER (`revenue-recovery`) / `zero-ember`.
- Standard Protection unchanged: `prod_deployment_urls_and_all_previews`.
- The unsigned-in browser redirects to Vercel Authentication. No bypass was created and no protection setting was changed.
- Production remains `dpl_5Fw8BC7gPkM5kWrdPTh8kcNnCUAg`, with the same four aliases including `zeroember.com` and `www.zeroember.com`.
- `main` remains at the original checkpoint. Only the implementation branch was pushed. Git integration remains disconnected.
- Hosted browser verification completed after user sign-in on October 4, 2026. Screenshots at 1440, 768 and 390px are saved as `preview-1440.jpg`, `preview-768.jpg` and `preview-390.jpg` under the workspace `outputs/selective-light-implementation-2026-10-03` folder.

The local skip link was also checked at rest: its bottom edge is above the viewport and focus is on the body. A full-page screenshot can include it as a capture artifact; it is not displayed during normal unfocused viewing.

### Authenticated hosted checks

- Homepage and privacy page load with the approved implementation. Both declare `noindex, nofollow` and use the generated Preview origin for their canonical URLs. Homepage social image uses the same HTTPS origin.
- Hosted operating controls reach held, approved and interested-reply states and reset to quiet/client review.
- No horizontal overflow at requested screenshot widths. Layout widths are 1425, 753 and 375px after the browser scrollbar.
- No warnings or errors captured in the browser console during these checks. Fonts report loaded.
- No live Formspree submission, credentials export, automation bypass, protection change or production deployment.
- The browser blocked direct `robots.txt` navigation with `ERR_BLOCKED_BY_CLIENT`. Hosted robots and sitemap contents are not claimed as verified; existing configuration and local tests remain the evidence for those endpoints.
- This is a documentation-only follow-up to the existing Preview. No redeployment is needed.
