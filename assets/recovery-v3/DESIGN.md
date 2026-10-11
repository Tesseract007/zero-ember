---
name: Recovery Atelier M0
description: Isolated architectural miniature for static visual review at /recovery-system-lab.
colors:
  calcite: "#d9d0ba"
  ceramic: "#ede4d0"
  enamel: "#183f34"
  graphite: "#26312e"
  alloy: "#8d9b93"
  copper: "#b46942"
  smoked-mineral: "#365a49"
  studio-floor: "#c1c7bc"
  lab-background: "#bfc6bc"
  lab-ink: "#173c30"
  lab-muted: "#49604e"
  mode-active-text: "#f1e9d9"
  view-active: "#e1e4d9"
  view-hover: "#d4d9ce"
  focus: "#803f27"
typography:
  display:
    fontFamily: '"Manrope Variable", sans-serif'
    fontSize: "clamp(28px, 2.65vw, 42px)"
    fontWeight: 520
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  title:
    fontFamily: '"Manrope Variable", sans-serif'
    fontSize: "18px"
    fontWeight: 600
    letterSpacing: "-0.02em"
  body:
    fontFamily: '"Manrope Variable", sans-serif'
    fontSize: "12px"
    lineHeight: 1.7
  label:
    fontFamily: '"Manrope Variable", sans-serif'
    fontSize: "13px"
rounded:
  mode: "3px"
  view: "2px"
spacing:
  control-gap: "8px"
  mobile-gutter: "20px"
  desktop-gutter: "40px"
components:
  mode:
    backgroundColor: "transparent"
    textColor: "{colors.lab-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.mode}"
    padding: "10px 17px"
  mode-active:
    backgroundColor: "{colors.lab-ink}"
    textColor: "{colors.mode-active-text}"
    typography: "{typography.label}"
    rounded: "{rounded.mode}"
    padding: "10px 17px"
  view:
    backgroundColor: "transparent"
    textColor: "{colors.lab-muted}"
    rounded: "{rounded.view}"
    padding: "8px 9px"
  view-active:
    backgroundColor: "{colors.view-active}"
    textColor: "{colors.lab-ink}"
    rounded: "{rounded.view}"
    padding: "8px 9px"
  view-hover:
    backgroundColor: "{colors.view-hover}"
    textColor: "{colors.lab-ink}"
---

# Design System: Recovery Atelier M0

## Overview

**Creative North Star: "Kinetic Recovery Atelier"**

This file describes only the V3 lab world and its inspection shell. It does not replace root `DESIGN.md`, govern the homepage, or establish production approval. The implemented selection is the terraced atelier, paired interlocking consent leaves with pins and a stowed bridge, and a four-material folio with a copper spine.

**Key Characteristics:**
- Asymmetric architectural miniature with detailed, grounded mechanisms.
- Elevated outbound architecture and a distinct lower return layer.
- Static mechanisms, closed consent, and an exploded context inspection pose.

## Colors

The frontmatter preserves authored sRGB colors. Material response is recorded in the local sidecar; color alone does not describe the rendered material.

### Primary
Copper marks selected-cartridge continuity, lock witness rings, the binding spine and the dock datum. It remains a restrained metal accent.

### Secondary
Evergreen enamel carries structural castings, rails and interlocking leaves. Smoked mineral differentiates record and context layers.

### Neutral
Calcite forms the architectural shell; ceramic gives records and guide jaws satin edges. Graphite exposes mechanism cavities; neutral alloy identifies pivots, guides and precision registration. The browser background and Blender studio floor are separate source colors. Lab ink, muted labels and quiet selected-view surfaces belong to the DOM shell.

## Typography

Self-hosted Manrope remains the sole lab typeface. Display introduces the world; title identifies the selected inspection view; body explains that view in accessible DOM, with a maximum width of 78ch. Heading support uses 13px text at 1.65 line height. The wordmark uses 14px, weight 750 and 0.09em tracking. View indices use 10px tabular numerals. At 700px and below, the view title becomes 17px.

## Layout

The scene leads. Desktop gutters use the frontmatter spacing tokens. The stage is `calc(100svh - 340px)`, with a 480px minimum and 1000px maximum; its minimum becomes 720px from 1600px. At 700px and below, the stage is 370px, copy stacks, and the eight view controls form four columns. The poster changes from cover to contain.

The archive sits rear-left, review left-centre, consent at the centre, relay right-rear, context lower-centre, and sales dock front-left. Return geometry occupies a lower spatial layer. The central consent spine is the tallest landmark. Eight camera positions and targets are normative in the sidecar, in Blender Z-up coordinates; runtime converts each point to `[x, z, -y]`. Hero field of view is 25 degrees; inspection views use 30 degrees. Below aspect 1.35, hero camera distance scales by `1.35 / aspect`.

## Elevation & Depth

Depth comes from real castings, mounting shoes, recesses, overhangs, bevels and contact shadows. Published vertex AO supplies local contact; runtime PCF shadows cover the model, while a static 1024px Cycles area-light bake provides soft ground falloff. This bake belongs to the still M0 world and must be revisited before moving mechanisms. The runtime uses a room environment without a postprocessing chain. Blender stills use Cycles and AgX; the browser uses ACES filmic at exposure 0.98. They are separate rendering paths. The sidecar records exact lighting and material settings.

## Shapes

Architectural foundations use clipped polygonal footprints. Consent leaves interlock physically; the bridge remains stowed. The modeled default bevel is 0.035 scene units with three segments, while individual precision parts use smaller explicit radii. The four context leaves share a packet root and remain separated for inspection. UI corners stay almost square.

## Components

Explore inspection is the active M0 surface. Mode buttons, numbered view selectors and reset controls are native DOM controls. Selected states use `aria-pressed`; focus uses a 2px outline and 5px offset. Text remains outside the canvas. The eight views provide a non-drag alternative.

View selection has a 1150ms quintic smootherstep camera transition. Reduced motion applies the camera pose immediately. Fine pointers may rotate within the current inspection range; coarse pointers retain vertical scrolling and disable drag rotation. There is no zoom, pan, narrative clock, mechanism animation or ambient loop. Core and detail assets load progressively; a static poster supports loading or failure.

## Do's and Don'ts

- Do preserve the separate outbound and return levels, closed consent state and six recognizable environments.
- Do keep the editable Blender source separate from optimized runtime assets.
- Do treat these tokens as local to the isolated V3 lab.
- Don't add ambient systems, approval transformations, Boundaries or One Estimate choreography before explicit M0 approval.
- Don't introduce a loop, racetrack, neon, large glowing surfaces, excessive glass or particles as substitute detail.
- Don't change the homepage, root design system, V1, V2 or protected black-hole renderer.
