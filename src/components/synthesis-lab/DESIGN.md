---
name: Recovery Synthesis Lab
description: The Register Court, an isolated architectural study of permission and returned context.
colors:
  stone: "#bcae94"
  chalk: "#ddd3ba"
  evergreen: "#263c35"
  enamel: "#215349"
  peacock: "#41767a"
  graphite: "#303936"
  nickel: "#a0aaa3"
  copper: "#ad7b5e"
  bronze: "#66503d"
  ivory: "#f0e5cd"
  sage-folio: "#739486"
  smoked-glass: "#96b5b0"
  ui-page: "#e6e6dc"
  ui-ink: "#213a32"
  ui-primary: "#294b3c"
  ui-on-primary: "#f4efdf"
  ui-open: "#79533e"
  ui-secondary: "#244d39"
  ui-line: "#39584555"
  ui-focus: "#9b5a3d"
typography:
  display:
    fontFamily: '"Manrope Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "clamp(23px, 2vw, 31px)"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.035em"
  headline:
    fontFamily: '"Manrope Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "clamp(25px, 2.6vw, 37px)"
    fontWeight: 500
    lineHeight: 1.23
    letterSpacing: "-0.035em"
  body:
    fontFamily: '"Manrope Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "15px"
    lineHeight: 1.8
  label:
    fontFamily: '"Manrope Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "12px"
    lineHeight: 1.6
rounded:
  control: "0px"
components:
  button-approval:
    backgroundColor: "{colors.ui-primary}"
    textColor: "{colors.ui-on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  button-approval-open:
    backgroundColor: "{colors.ui-open}"
    textColor: "{colors.ui-on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  button-secondary:
    textColor: "{colors.ui-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  button-camera:
    backgroundColor: "#e7e7dcdf"
    textColor: "#294a3d"
    rounded: "{rounded.control}"
    height: "38px"
    width: "38px"
  inspection-tab:
    textColor: "#52665b"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "9px 13px"
  inspection-tab-active:
    textColor: "#203e31"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "9px 13px"
  quality-select:
    textColor: "#254532"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "9px 5px"
---

# Design System: Recovery Synthesis Lab

## Overview

**Creative North Star: "The Register Court"**

Warm mineral anchors, blackened evergreen structure, peacock enamel interiors, graphite articulation, brushed copper registration and ivory information leaves form an open architectural study. Exposed supports and deliberate gaps make judgment, permission and returned context legible.

This document governs only the synthesis-lab components and /recovery-synthesis-lab. It records a separate experimental world. The root DESIGN.md remains the production design authority; this document does not authorize changes to the homepage, black hole, A/B/C or functional M2 checkpoint.

Approval is a reversible illustrative input that changes this model only. The study contains no customer data, live sending, results or complete One Estimate journey. Production promotion still requires separate explicit approval.

**Key Characteristics:**

- Open terrain and a clear central void.
- Material contrast with visible bearings, joints and registration.
- A shallow editorial frame around the architecture.
- Local mechanical motion with an explicit permission stop.

## Colors

Primary evergreen and enamel give structure and correspondence their dark interior weight. Peacock distinguishes selected correspondence and information surfaces. Copper and bronze identify registration, seams and bearings. Stone, chalk and ivory hold the lighter terrain and leaves; graphite and nickel articulate the mechanisms. Smoked glass is a limited translucent side insert.

Material colors are the nominal inputs in `materials.ts`; procedural maps, lighting and tone mapping determine their rendered appearance. The interface uses its own restrained green and mineral colors from `viewer.module.css`.

**The Local Authority Rule.** Apply this system only inside the synthesis lab. Do not promote its palette, geometry or surface composition into the production design system.

## Typography

The lab inherits self-hosted Manrope through `--font-sans`. Display type identifies the study without competing with the scene. The headline role belongs to the explanatory section; body copy explains the illustrative model. Compact labels carry inspection, camera and quality controls. At the mobile breakpoint the title becomes 22px and explanatory body copy becomes 14px.

## Layout

The header, stage, inspection row, explanatory control strip and lower description form a normal scrolling page. The stage sits within 1.5% side margins. Its desktop height is `calc(100svh - 235px)`, bounded by 590px and 1280px. The description uses a 1fr / 1.3fr grid with a 10% gap.

At 1100px and below, controls tighten and the stage minimum becomes 560px. At 700px and below, the stage becomes `clamp(300px, 47svh, 380px)`, navigation wraps from the left, actions wrap, and the description becomes one column. At 1900px and above, the stage height becomes `calc(100svh - 230px)`. Scene framing adapts to aspect ratio; coarse pointers use the inspection buttons instead of drag orbit.

The architectural composition belongs to this surface: Archive and Review occupy the raised left terrain, Consent interrupts the upper passage, correspondence forms the right gallery, and the lower route arrives at Context before the terminal receiving court.

## Elevation & Depth

Depth comes from modeled thickness, open voids, recessed joints, material response and directional shadows. The editorial frame uses thin rules and flat controls without CSS drop shadows.

Six procedural finish families cover mineral, basalt, enamel, metal, copper and folio surfaces. `materials.ts` generates seeded 512px color, bump and roughness maps once per scene mount. They are runtime data textures, not shipping raster files. The lab has no raster asset provenance entries to supply. `scene.ts` supplies the environment, warm key light, cool fill and rim light, and ACES filmic tone mapping.

## Shapes

Square interface controls retain the reset's zero corner radius. Architecture uses beveled solids, curved sections, swept channels, folded supports and visible pivots. The geometry helpers distinguish rounded blocks from extruded sections and slabs; their dimensions are scene units, not interface radius tokens.

## Components

- **Approval:** the primary button starts as "Illustrative approval". Its pressed state uses the open-state color and reads "Close Consent". Pins withdraw, leaves open, then the stowed span connects the passage.
- **Pause:** freezes ambient mechanism time. Explicit permission changes and camera inspection remain available. Reduced motion stops ambient time and applies camera and permission changes immediately.
- **Camera:** square icon buttons move closer, move farther, or reset to the overview and close Consent. Wheel input remains page scrolling.
- **Inspection:** eleven labeled views expose the whole atelier, its functional areas and alternate approaches. A pressed tab has a copper bottom rule. The explanatory note updates in a polite live region.
- **Quality:** a native select offers High, Balanced and Reduced. Balanced is the default. Quality changes pixel ratio, shadow resolution and the target frame rate, without changing permission or route semantics.
- **Fallback:** loading and failure states use status text. A rendering failure explains the review, approval and return relationship and provides "Reload the study".
- **Context instrument:** four supported leaves represent Original inquiry, Relevant reply history, Relevant response context and Agreed next step. Their registration is local illustrative motion, not a complete transport sequence.

Buttons and the select darken on hover. Controls and links use the copper focus outline with a visible offset. Unavailable scene controls are disabled until ready and after failure.

**The Permission Rule.** Ambient motion cannot open Consent. Only the explicit illustrative approval input changes its state; closing Consent or resetting the view restores the stop.

**The Terminal Route Rule.** The lower return enters Context and ends at the human receiving court. It does not reconnect to Archive or imply a promised sale.

## Do's and Don'ts

### Do:

- Do preserve the physical gap, visible mechanism supports and separate inbound route.
- Do keep permission state independent of ambient motion and rendering quality.
- Do retain keyboard inspection controls, page scrolling, reduced motion and the text fallback.
- Do treat materials and embossed information marks as procedural illustrations.

### Don't:

- Don't replace the open terrain with a common tabletop base or enclosing overhead arch.
- Don't imply live operations, real customer records, approval outside the model or guaranteed outcomes.
- Don't present the local information-leaf motion as the complete One Estimate journey.
- Don't apply this experimental world to production without separate explicit approval.

Source record: `materials.ts`, `geometry.ts`, `world.ts`, `scene.ts`, `views.ts`, `viewer.tsx`, `viewer.module.css`, the inherited font/reset, and `src/app/recovery-synthesis-lab/page.tsx`. The surface brief remains `.impeccable/surfaces/recovery-synthesis.md`.
