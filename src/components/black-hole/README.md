# Zero Ember black-hole media

Adapted from the MIT-licensed optimized-black-hole and black-hole examples in
https://github.com/vercel-labs/vgpu/tree/main/apps/docs/examples/optimized-black-hole
Retrieved 25 September 2026. Original license is preserved in LICENSE.

Geometry is baked on initialization and resize. Pointer yaw rotates the decoded
scene for shading, without running the gravitational integration every frame.
The browser renderer is loaded near the section, caps resolution and runs at up
to 30 frames per second only while visible. Pointer input is local to the section.
Phones and coarse pointers animate the same overview at up to 24 fps without
pointer tracking, capped at 640 by 520 pixels. Reduced motion and WebGPU failures
use the matching static scene. Desktop yaw response is 1.9 times the initial
release, with vertical camera look at 45 percent strength. Small camera look
rotations reproject cached rays; this is an artistic approximation, not a new
physical orbit integration per frame.

Material refinements follow NASA visual references for differential rotation,
asymmetric beaming, lensed rear-disk images and narrow photon rings:
https://www.nasa.gov/universe/nasa-visualization-shows-a-black-holes-warped-world/

Ray integration is finer at bake time; fluid eddies and variable optical thickness
remain shading approximations. Ambient time advances 20 percent faster.

Shader source is compiled into checked-in shader modules with npm run shaders:build
(and before production builds). The fallback is captured from those same shaders
and settings using node scripts/render-black-hole-fallback.mjs on a GPU-capable
machine. Regenerate it when changing the palette or resting composition.

The original example's partial uniform writes were adapted to the pinned vgpu
0.5.0 requirement for complete uniform structures. No shader loader or unrelated
Next.js configuration changes are needed.
