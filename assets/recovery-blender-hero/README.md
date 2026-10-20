# The Concordance

An isolated architectural asset study of Consent, lower Return and Context.
The Blender file is the source of truth. Three.js imports the delivered GLB;
it creates only the viewer's lighting, environment and ground.

## Editable source

Open `concordance.blend` in Blender 5.2.2 LTS. No plugin is needed to open it.
All 21 authored texture images are packed, with relative external copies in
`textures/`. Units are metres; Blender is Z-up and the GLB is Y-up.

Collections separate terrain, Consent, the enclosure, Context instrument,
binding, lower Return, joints and the studio. The two mineral shells retain
their control cages, subdivision and thickness modifiers. Swept seams,
registration sectors, individual parts, bevels and material assignments remain
editable. Studio lights, floor and cameras are not exported.

Four `Context_Leaf_*` parents carry independent bearing collars, radial supports,
guides and distinct information surfaces. A fixed spine supports them throughout
registration. `Binding_Slide` moves on two supported linear guides. Its four
bow pivots close in pairs; two captive tongues complete the connection.

## Animation contract

Three exported clips are independent:

- `Consent_Illustration`: approximately five seconds. Pins withdraw, leaves
  separate, then a supported span deploys. Reversing restores the locked state.
- `Inbound_Return`: approximately six seconds. One reply follows the separate,
  open-ended lower channel to its receiver.
- `Context_Assembly`: approximately sixteen seconds. Four leaves register with
  staggered timing, settle vertically, receive the binder and engage its tongues.

Blender's ordinary timeline previews its NLA tracks together. That is an authoring
convenience, not application permission. The browser starts Consent closed and
only plays its clip after an explicit illustrative control. Return and Context
are a separate 22-second local demonstration, not the full One Estimate journey.
No real customer data or business operation is connected.

The browser supports pause, reset, nine inspection cameras, restrained orbit,
button zoom and three still poses. Reduced motion disables continuous playback
and camera sweeps, preserving the same decision and assembly states.

## Reproduction

From the repository root:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' --background --factory-startup --python-exit-code 1 --python assets/recovery-blender-hero/author.py -- --stage finish --output <new-output-folder>
```

To publish an edited native source, load it with `--background <source.blend>`
and run `publish.py -- --source-dir <native-folder> --glb <delivery.glb>`.
Delivery triangulation does not alter the saved native construction.
`gltf_compat.py` repairs zero-length tangents at collapsed UV corners without
changing positions, UVs, normals, materials or animation.

`inspect.py` reopens the native scene read-only and samples cross-group
intersections between the four leaves and binder. This is a scoped clearance
check, not a fabrication certification or exhaustive collision solver.

## Materials and rendering

Seven original seeded UV texture families provide base color, roughness and
normal maps. The eight materials distinguish honed mineral, evergreen enamel,
blackened titanium, satin nickel, brushed copper, two information ceramics and
elastomer. Texture tiles represent two metres. No external texture license or
asset dependency is required. Metalness is a material constant; enamel uses
the glTF clearcoat extension.

Native look development uses Cycles with AgX and three large studio sources.
The viewer uses AgX, area-light reflections, a PMREM environment, shadowed
directional light and modest screen-space contact occlusion. Reduced quality
omits contact occlusion. Real-time shadows and reflected surroundings differ
from Cycles; the browser is the acceptance surface.

This is an artistic prototype. Mesh consolidation, texture compression,
broader hardware profiling and a complete mobile presentation remain later
production work. It does not integrate with the homepage or protected black hole.
