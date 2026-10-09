import { execFileSync } from "node:child_process";
import { readFile, writeFile, stat, unlink } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const root = fileURLToPath(new URL("../../", import.meta.url));
const publicDir = path.join(root, "public/recovery-v3");
const cli = path.join(root, "node_modules/@gltf-transform/cli/bin/cli.js");
const outputs = [];
for (const name of ["atelier-core", "atelier-detail"]) {
  const raw = path.join(publicDir, `${name}.raw.glb`);
  const target = path.join(publicDir, `${name}.glb`);
  execFileSync(process.execPath, [cli, "meshopt", raw, target], { stdio: "inherit" });
  execFileSync(process.execPath, [cli, "validate", target], { stdio: "inherit" });
  outputs.push({ file: `/recovery-v3/${name}.glb`, bytes: (await stat(target)).size });
  await unlink(raw);
}
const manifestPath = path.join(root, "assets/recovery-v3/asset-manifest.json");
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
manifest.published = outputs;
manifest.compression = "EXT_meshopt_compression, canonical blend retained before optimization";
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
if (process.env.ZE_M0_WORK) {
  await sharp(path.join(process.env.ZE_M0_WORK, "hero-blender.png"))
    .webp({ quality: 88 })
    .withMetadata({
      exif: {
        IFD0: {
          ImageDescription:
            "Zero Ember V3 M0. Original authored Blender scene rendered by assets/recovery-v3/author.py. Source: recovery-atelier-m0.blend. No external image or generated image used.",
        },
      },
    })
    .toFile(path.join(publicDir, "hero-poster.webp"));
}
