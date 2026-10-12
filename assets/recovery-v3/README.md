# Recovery Atelier, M0

The terraced atelier was selected over the elevated and vertical-campus blockouts. M0.2 joins the western reading terraces and lower receiving court, carves three staggered correspondence spaces into an eastern ridge, and preserves the open consent cleft. Interlocking blades, pins and an upright stowed bridge keep consent physically closed. Matte calcite, evergreen mineral and graphite distinguish shared architecture from the compact bound folio.

`recovery-atelier-m0.blend` is the editable canonical scene. `author.py` is its reproducible Blender 4.5 LTS recipe. It saves the source before joining meshes for publication. Named mechanism parents and `ZE_ANCHOR_*` nodes are retained for later milestones. Camera and target objects describe eight inspection views.

Set `ZE_M0_WORK` to a local output folder, run Blender with `-b --python assets/recovery-v3/author.py -- build`, then run `node assets/recovery-v3/publish.mjs`. The publisher validates and Meshopt-compresses two progressive GLBs, produces a poster, and publishes one 1024px ground-shadow texture baked with the scene's area lights. No third-party models or imagery are used. Runtime uses the existing Three.js library and its bundled Meshopt decoder. Object shadows use PCF; the static contact bake avoids a continuous ground-shadow blur pass. Regenerate the bake when the world changes and revisit moving-object shadows before later animation milestones.

The current world is a static visual study. Four touching context layers form one completed copper-bound folio at the receiving court. Ambient systems, approval transformation, Boundaries and One Estimate remain gated behind visual approval. Do not infer completed choreography from named mechanisms.
