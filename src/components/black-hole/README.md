# Zero Ember black-hole media

Adapted from the MIT-licensed optimized-black-hole and black-hole examples in
https://github.com/vercel-labs/vgpu/tree/main/apps/docs/examples/optimized-black-hole
Retrieved 25 September 2026. Original license is preserved in LICENSE.

The core is fixed in screen space. Pointer yaw rotates material coordinates using
axial symmetry; vertical input changes the actual orbit inclination and retraces
the gravitational rays, including the subpixel photon-ring refinement. There is
no screen-space reprojection, texture dragging, temporal history or image blending.
Geometry is reused while inclination is stationary. Distant stars are not rotated
with material yaw. The sky cancels the orbit rotation to avoid dragging the entire star field.

The full disk is framed with internal composition margin and aspect-aware field
of view. Desktop rendering is capped at 640 by 520 and 30 fps, with at most one GPU
submission in flight. Phones animate the same idle overview at up to 24 fps and
640 by 520 without pointer tracking. Loading stays lazy and rendering pauses when
off-screen or hidden. Reduced motion and WebGPU failures use a matching static scene.

Material refinements follow NASA visual references for differential rotation,
asymmetric beaming, lensed rear-disk images and narrow photon rings:
https://www.nasa.gov/universe/nasa-visualization-shows-a-black-holes-warped-world/

Adaptive ray integration and four subpixel refinement samples balance motion cost
and ring coverage; fluid eddies and variable optical thickness
remain shading approximations. Ambient time advances 20 percent faster.

Shader source is compiled into checked-in shader modules with npm run shaders:build
(and before production builds). The fallback is captured from those same shaders
and settings using node scripts/render-black-hole-fallback.mjs on a GPU-capable
machine. Regenerate it when changing the palette or resting composition.

The original example's partial uniform writes were adapted to the pinned vgpu
0.5.0 requirement for complete uniform structures. No shader loader or unrelated
Next.js configuration changes are needed.
