# Selective Light V2: Phase 2

## Safety and authority

Base: `3b93add660d91085d4d32f89d7a5690f56cc5ead`. Branch: `experience/cinematic-v2`.
Production stays at `dpl_J3CAcAWjNecmoQNV6XPqyQFrVymq`. Preview only.
The black-hole component, stylesheet, renderer, shaders, cached geometry, image assets and performance lifecycle have no tracked changes from the base commit.

## Phase A: incumbent audit

Live homepage and source inspected before edits on October 5, 2026.

| Before                                                              | Phase 2 direction                                                                           | Why                                                                      |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Hero paths share one projected layer; pointer rotates the whole SVG | Separate dormant depth, grounded plane and selected foreground, with modest camera response | Selection should feel physical without a portal or extra visual language |
| Hero ends at a full-width rule, then the diagram begins             | A short local continuation, followed by a clear client-decision boundary                    | Connect selection to scrutiny without a page-long decorative line        |
| Operating changes mostly draw strokes                               | Persistent geometry, paired traveling context, quiet background and decisive stop           | Demonstrate continuation and handoff; keep held records out of outreach  |
| Pilot is a static route with an oversized duration                  | Explore the three contained responsibilities using the existing route                       | Make scope and closure tangible, without simulating a live campaign      |
| Brand bridge is a narrow pale strip                                 | More breathing room, a disappearing trajectory and a dark threshold                         | Prepare for the existing black hole without reproducing it               |
| Header has no chapter awareness                                     | Solid, compact sticky navigation with current-section indication                            | Preserve orientation and easy audit access                               |

Preserve palette, Manrope, headline, page routes, anchor destinations, form contract, privacy and factual business positioning. Existing design variance and density stay fixed; motion increases selectively from restrained to narrative.

## Phase B: motion contract

Tokens: fast 140ms, UI 220ms, narrative 720ms, cinematic 1400ms, idle 18s. UI uses `cubic-bezier(.23,1,.32,1)`; spatial continuation uses `cubic-bezier(.77,0,.175,1)`.

| Role       | Meaning                                      | Implementation boundary                                                       |
| ---------- | -------------------------------------------- | ----------------------------------------------------------------------------- |
| Reveal     | A structure enters consideration             | Geometry resolves from a visible resting state, never hidden factual copy     |
| Continue   | Explicit approval permits movement           | Persistent routes and paired marker advance only in approved/reply states     |
| Stop       | Exclusion or uncertainty stays out           | Immediate removal of forward motion; held geometry settles below the decision |
| Handoff    | Conversation and context return together     | Two linked marks share the return path                                        |
| Focus      | Chosen condition becomes legible             | Irrelevant geometry quiets; selected controls remain explicit                 |
| Depth      | Field has foreground and background          | Bounded, time-based pointer inertia, smooth reset, no React frame updates     |
| Transition | Operational explanation gives way to meaning | Short continuity at hero exit; isolated residual line at brand threshold      |
| Quiet      | Reading and action need stability            | Founder, FAQ, audit text and fields do not drift, stagger or parallax         |

Motion is enhancement. Reduced motion uses the final static geometry. Keyboard state changes are immediate. Visibility observers pause idle motion outside the viewport or in hidden tabs. No scroll interception, wheel handling, forced progression, new dependencies or animation-gated controls.

## Skill reconciliation

Explicit brief overrides generic skill defaults for new fonts, dark-mode toggles, glass, scroll pinning, invented data and replacing the established contrast sequence. Mobile-native is limited to mobile web ergonomics, stable layout and capability-gated hover. Animation discovery/improvement skills provide advisory plans; the user's explicit implementation instruction authorizes executing them without an extra approval pause. Impeccable reports no automatic hook in this session, so its detector runs manually on the finished UI. Its Platform schema warning is unrelated and left unchanged.

## Critique checkpoints

| Checkpoint        | Critique and correction                                                                                                                                                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero              | Keep one selected pair prominent, reduce secondary path emphasis, separate distance and foreground. Reject more geometry extending into the headline. Replace refresh-dependent interpolation with time-based inertia.                         |
| Hero to operation | The first detached diagonal marks looked accidental. Replace them with a short curved pair aligned beneath the right-side continuation cue. No page-long connecting line.                                                                      |
| Operating states  | Slow inherited opacity allowed stale handoff geometry to linger. Separate fast opacity from narrative path timing, clear motion immediately in a held state, and carry paired context through a persistent route.                              |
| Pilot             | The duration competed with the heading. Reduce its scale, preserve contained scope, add three reversible responsibility choices and a visible selected checkmark so feedback does not depend on color. Reserve detail height to prevent jumps. |
| Brand threshold   | The original strip did not provide enough pause. Expand the pale interval, quiet the residual paths and introduce a restrained dark threshold outside the protected renderer.                                                                  |
| Full page         | Preserve reading stillness after the brand chapter. Retain a stable header height rather than a scroll-induced resize. No further ornamental animation.                                                                                        |

Independent Assessment A reviewed source and the final browser build at 1707 by 898 and 390 by 844 without seeing detector output. Result: no blocking authored-design finding, heuristic score 30/36. Independent Assessment B ran the Impeccable detector once per target and checked desktop states/navigation separately. Page target: zero findings. Components target: one pre-existing advisory on the unused small button variant at `src/components/ui/button.tsx:26`, outside this homepage. No detector error or new blocker. That unrelated variant was deliberately not changed.

Impeccable critique directly informed the selected-path hierarchy, curved arrival, smaller pilot duration, non-color selection mark, longer pause and quiet ending. Automated detection did not prescribe those visual choices.

## Skills applied

| Skill                        | Concrete use                                                                                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| design-taste-frontend        | Retain material palette and Manrope; prioritize one path, avoid excessive lighting, preserve editorial hierarchy.                                               |
| redesign-existing-projects   | Add a bounded enhancement stylesheet and focused components, preserve routes, contracts, approved architecture and protected renderer.                          |
| Impeccable                   | Six critique checkpoints, independent authored review and separate detector review; corrections recorded above.                                                 |
| emil-design-eng              | Immediate state feedback, deterministic reversal, bounded pointer response, interruption-safe CSS transitions.                                                  |
| review-animations            | Identify stale opacity and frame-dependent interpolation; distinguish UI feedback from slower narrative motion.                                                 |
| improve-animations           | Apply shared timing, time-based inertia, reset and visibility cleanup, immediate held-state cancellation.                                                       |
| find-animation-opportunities | Limit narrative motion to selection, approved continuation, context return, pilot scope and brand threshold.                                                    |
| mobile-native                | Native touch-sized controls, selected checkmark, no hover dependency, stable detail height, normal mobile scrolling. No native-app drawer or conventions added. |
| React best practices         | Cache SVG references, avoid React updates per frame, clean up listeners/observers, retain server-rendered copy.                                                 |
| Vercel deployments           | Deploy only the committed branch to a protected Preview. No production promotion or configuration mutations.                                                    |

## Verification completed October 5-6, 2026

- Production build passed, static homepage and privacy route retained.
- Typecheck passed. Unit/source suite: 19 passed.
- Browser suite: 17 passed in Chrome, including 1440, 1024, 768, 390 and 320 widths, no horizontal overflow, operating conditions, rapid reversal, keyboard, mobile navigation, CTA anchors, privacy, reduced motion, no-JavaScript fallback, reload and back/forward navigation.
- Form success, field error, rate limit and network failure were mocked. Empty submission made no Formspree request. No live submission was sent.
- No console or hydration errors observed in the tested flows. Independent browser review likewise reported empty warning/error logs.
- Lint: zero errors, five existing generated-shader export warnings. Protected renderer files were not edited to silence them.
- Focus, native control semantics, readable static state, reduced motion and selected-state feedback checked. This is not a formal screen-reader audit or physical-device certification.
- Protected paths, public assets, package files, audit form and privacy source have no diff from the approved base. No new dependencies.

## Performance and responsive findings

Initial HTML-referenced JavaScript: 686,105 raw bytes, approximately 212,898 gzip bytes. Current production baseline: 679,049 raw bytes, approximately 211,050 gzip bytes. Increment: 7,056 raw bytes and 1,848 gzip bytes. These estimates exclude the unchanged lazy black-hole chunks and are not measured wire transfer.

One unthrottled local Chrome sample per width recorded LCP 236ms / CLS 0.00033 at 1440 and LCP 160ms / CLS 0.01396 at 390. These fast local results are diagnostic only, not field Core Web Vitals, mobile-network results or a Lighthouse score. No claim of universal frame-rate performance is made.

Pointer work runs only for fine-pointer input and stops after settling. Visibility observers pause idle animations offscreen or when the tab is hidden. CSS offset-path and small SVG stroke transitions can repaint; the implementation is not described as entirely compositor-only. Unsupported offset-path hides only the supplementary context marker, leaving the routes and explanation intact.

Tablet retains the selected-field composition and readable action. Mobile has an autonomous idle composition and the same operating choices without pointer input. Geometry labels remain small at phone widths, so adjacent HTML explanations are authoritative. Pilot details appear after the vertical sequence and can be below the fold when the first choice is tapped; the selected checkmark provides immediate local feedback. These are nonblocking review concerns. The stable header trades some vertical space for predictable navigation.

## Business copy and deliberately quiet areas

Added one problem-context sentence: "Older estimates can fall out of structured follow-up."
Added pilot instructions and stage details explaining agreement before export, client-approved follow-up, excluded opt-outs, human review for unclear replies, context-rich handoff and separately agreed continuation. These expand existing responsibilities without promising results or publishing pricing.

The headline, primary Free Recovery Audit CTA, free-audit data boundary, one-business-day response commitment, founder identity, privacy notice and form contract remain unchanged. No fabricated proof or customer figures were added. The operating example remains explicitly illustrative.

Founder, FAQ, form fields and business text deliberately stay still. They need reading clarity and trust, not a second visual climax. No text-by-text reveal, magnetic cursor, scroll interception, global particle system, extra shader, auto-advancing choices or animation-gated CTA was introduced. The black hole remains the principal emotional moment.

## Review assets and release boundary

The external review folder contains 33 PNG captures and seven short MP4 recordings: hero idle/pointer, hero-to-operation, all operating states, pilot progression, brand transition, black-hole entry and mobile interaction. Captures are from the tested local production build, not retouched mockups. Videos are actual browser frames encoded for review, not frame-rate benchmarks. The export resumed after a browser screencast shutdown race; existing completed clips were preserved.

The release handoff beside these assets records the final commit, protected Preview URL and deployment ID after deployment. Production remains at the deployment listed above pending separate user approval.
