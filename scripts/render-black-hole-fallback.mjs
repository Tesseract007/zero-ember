import * as vgpu from "vgpu";
import { init } from "vgpu/node";
import sharp from "sharp";
import {
  createEffects,
  createTargets,
  prewarm,
  renderChain,
  setBakeUniforms,
  setBindings,
  setPostUniforms,
  setShadeUniforms,
} from "../src/components/black-hole/pipeline.ts";
import { defaultHeroSettings } from "../src/components/black-hole/settings.ts";
const gpu = await init();
try {
  const output = vgpu.target(gpu, { size: [1000, 1000], format: "rgba8unorm" });
  const effects = createEffects(vgpu, gpu),
    targets = createTargets(vgpu, gpu, output.size),
    settings = defaultHeroSettings();
  setBindings(effects, targets);
  setBakeUniforms(effects, targets, settings);
  setPostUniforms(effects, targets, settings);
  setShadeUniforms(effects, targets, settings, 2.5, 0);
  await prewarm(effects, targets, output);
  vgpu.frame(gpu, (f) => renderChain(f, effects, targets, output, true));
  await gpu.gpu.queue.onSubmittedWorkDone();
  await gpu.settled();
  const bytes = await output.colors[0].read({ mipLevel: 0, region: "all" });
  await sharp(bytes, { raw: { width: 1000, height: 1000, channels: 4 } })
    .webp({ quality: 95 })
    .toFile("public/black-hole.webp");
  console.log("Fallback captured from the production shader.");
} finally {
  gpu.dispose();
}
