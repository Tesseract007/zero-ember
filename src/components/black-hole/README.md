# Zero Ember black-hole media

Adapted from the MIT-licensed vercel-labs/vgpu black-hole examples.
Original license is preserved in LICENSE.
https://github.com/vercel-labs/vgpu/tree/main/apps/docs/examples/optimized-black-hole

Interaction was refined against the full user-provided 22-second recording of
21st.dev/@vgpu. Both axes now orbit a fixed look-at target. A fixed oblique disk
frame makes horizontal orbit change its projected inclination and orientation.
Yaw spans +/-1.25 radians; elevation spans +/-1.08 around the resting elevation.
The camera eases with a 0.14-second time constant and returns to rest on leave.

Light paths use the Schwarzschild orbital equation u'' = 1.5u^2 - u, integrated
with RK4. Plane crossings use Hermite interpolation. This is a cinematic thin-disk
model, not a full Kerr or magnetohydrodynamic simulation. Both front and secondary
disk intersections and the escaping sky ray are recomputed with camera changes.
No cached-image displacement, temporal accumulation or scene dragging is used.
Nine subpixel samples refine geometric edges and critical rays. A 12 percent
overscan protects bloom and render boundaries; focal length is 15 percent larger
than the 44f9e46 baseline without reducing camera range.

Persistent orbital density arms, differential rotation, layered advected noise
and small eddies control emission and opacity, including lensed arcs. The copper,
orange and gold palette reserves ivory for the hottest dense inner features.
Visual references:
https://svs.gsfc.nasa.gov/14619/
https://www.nasa.gov/universe/nasa-visualization-shows-a-black-holes-warped-world/

Desktop requests a high-performance GPU, up to display cadence, with a maximum
1100 by 900 output. Three submissions may overlap; the cap only prevents runaway
queues on overloaded GPUs. No geometry updates are skipped on submitted frames.
Touch devices animate the same idle scene at up to 30 fps and 640 by 640 without
pointer tracking. Rendering pauses off-screen and in hidden tabs. Resources and
listeners are disposed on teardown. Reduced motion and genuine renderer failures
use the same deliberately captured static state.

The square fallback is captured from production shaders at time 2.5 and neutral
camera. CSS contains it using the same minimum-axis fit as the live camera.
It bypasses image re-encoding and uses a versioned URL to avoid stale cached art.
The renderer holds that frame during its opacity reveal before advancing time.

npm run shaders:build regenerates checked-in shader modules (also run by prebuild).
node scripts/render-black-hole-fallback.mjs regenerates public/black-hole.webp.
The fallback must be regenerated whenever idle camera, material or grading changes.
