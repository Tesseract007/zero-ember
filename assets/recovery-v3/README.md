# Recovery Atelier, M0

The terraced atelier was selected over the elevated and vertical-campus blockouts. Interlocking blades, pins and a deployable bridge give consent a closed physical state. The four-material folio with a copper spine was selected over uniform plates or an enclosing frame. Balanced calcite, enamel and graphite preserves readable machinery without losing the silhouette.

`recovery-atelier-m0.blend` is the editable canonical scene. `author.py` is its reproducible Blender 4.5 LTS recipe. It saves the source before joining meshes for publication. Named mechanism parents and `ZE_ANCHOR_*` nodes are retained for later milestones. Camera and target objects describe eight inspection views.

Set `ZE_M0_WORK` to a local output folder, run Blender with `-b --python assets/recovery-v3/author.py -- build`, then run `node assets/recovery-v3/publish.mjs`. The publisher validates and Meshopt-compresses two progressive GLBs, produces a poster, and publishes one 1024px ground-shadow texture baked with the scene's area lights. No third-party models or imagery are used. Runtime uses the existing Three.js library and its bundled Meshopt decoder. Object shadows use PCF; the static contact bake avoids a continuous ground-shadow blur pass. Regenerate the bake when the world changes and revisit moving-object shadows before later animation milestones.

The current world is a static visual study. The context packet is in an exploded inspection pose. Ambient systems, approval transformation, Boundaries and One Estimate remain gated behind M0 approval. Do not infer completed choreography from named mechanisms.
