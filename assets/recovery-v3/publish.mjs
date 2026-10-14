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
  const { data: contact, info } = await sharp(
    path.join(process.env.ZE_M0_WORK, "contact-shadow.png"),
  )
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // The finite catcher must reach transparent at its perimeter, not reveal a quad.
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const edge = Math.min(x, y, info.width - 1 - x, info.height - 1 - y);
      const t = Math.min(1, edge / (Math.min(info.width, info.height) * 0.16));
      contact[(y * info.width + x) * 4 + 3] *= t * t * (3 - 2 * t);
    }
  }
  await sharp(contact, { raw: info })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(publicDir, "contact-shadow.webp"));
  await writeFile(
    path.join(publicDir, "contact-shadow.webp.json"),
    JSON.stringify(
      {
        prompt:
          "Origin: Ground shadow catcher rendered from the original Recovery Atelier Blender scene, using its area lights. Orthographic coverage is 18 by 18 scene units. No external or AI-generated imagery.",
      },
      null,
      2,
    ) + "\n",
  );
  await sharp(path.join(process.env.ZE_M0_WORK, "hero-blender.png"))
    .webp({ quality: 88 })
    .withMetadata({
      exif: {
        IFD0: {
          ImageDescription:
            "Zero Ember V3 M1 kinetic world. Original authored Blender scene rendered by assets/recovery-v3/author.py. Source: recovery-atelier-m0.blend. No external image or generated image used.",
        },
      },
    })
    .toFile(path.join(publicDir, "hero-poster.webp"));
  await writeFile(
    path.join(publicDir, "hero-poster.webp.json"),
    JSON.stringify(
      {
        prompt:
          "Origin: Original Zero Ember V3 M1 kinetic world authored in Blender by assets/recovery-v3/author.py, rendered from recovery-atelier-m0.blend. No external imagery or image-generation model used.",
      },
      null,
      2,
    ) + "\n",
  );
}
