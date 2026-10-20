import * as THREE from "three";

type Finish = "mineral" | "basalt" | "enamel" | "metal" | "copper" | "folio";

// Seeded, tileable surface fields. Generated once, never redrawn during animation.
function hash(x: number, y: number) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x: number, y: number, period: number) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const sx = x - ix,
    sy = y - iy;
  const u = sx * sx * (3 - 2 * sx),
    v = sy * sy * (3 - 2 * sy);
  const at = (a: number, b: number) => hash((a + period) % period, (b + period) % period);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(at(ix, iy), at(ix + 1, iy), u),
    THREE.MathUtils.lerp(at(ix, iy + 1), at(ix + 1, iy + 1), u),
    v,
  );
}
function texture(data: Uint8Array, n: number, color = false) {
  const result = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  result.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  result.wrapS = result.wrapT = THREE.RepeatWrapping;
  result.magFilter = THREE.LinearFilter;
  result.minFilter = THREE.LinearMipmapLinearFilter;
  result.generateMipmaps = true;
  result.anisotropy = 4;
  result.needsUpdate = true;
  return result;
}

export function makeMaterials() {
  const make = (hex: string, kind: Finish, roughness: number, metalness: number) => {
    const n = 512;
    const colors = new Uint8Array(n * n * 4);
    const heights = new Uint8Array(n * n * 4);
    const rough = new Uint8Array(n * n * 4);
    const c = new THREE.Color(hex).convertLinearToSRGB();
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = x / n,
          v = y / n;
        const broad = noise(u * 8, v * 8, 8);
        const mid = noise(u * 32, v * 32, 32);
        const fine = hash(x, y);
        const vein = Math.pow(
          Math.abs(Math.sin(u * Math.PI * 6 + Math.sin(v * Math.PI * 4) * 0.7 + broad * 2)),
          18,
        );
        const brush = noise(u * 4, v * 256, 256);
        let value = 1,
          height = fine * 0.16 + mid * 0.3,
          r = roughness;
        if (kind === "mineral") {
          value = 0.93 + broad * 0.065 + mid * 0.025 - vein * 0.018;
          height += broad * 0.16 + (fine < 0.025 ? -0.4 : 0);
          r += (mid - 0.5) * 0.2;
        } else if (kind === "basalt") {
          value = 0.86 + broad * 0.22 + mid * 0.07;
          height += broad * 0.2;
        } else if (kind === "metal" || kind === "copper") {
          value = 0.99 + brush * 0.007 + fine * 0.003;
          height = brush * 0.05 + fine * 0.025;
          r += (brush - 0.5) * 0.06;
        } else if (kind === "enamel") {
          value = 0.96 + broad * 0.04;
          height = mid * 0.15;
          r += (broad - 0.5) * 0.04;
        } else {
          value = 0.92 + broad * 0.06 + fine * 0.03;
          height = fine * 0.22 + Math.sin(v * Math.PI * 256) * 0.12;
        }
        const at = (y * n + x) * 4;
        colors[at] = Math.min(255, Math.round(c.r * value * 255));
        colors[at + 1] = Math.min(255, Math.round(c.g * value * 255));
        colors[at + 2] = Math.min(255, Math.round(c.b * value * 255));
        heights[at] = heights[at + 1] = heights[at + 2] = Math.round(120 + height * 100);
        rough[at] =
          rough[at + 1] =
          rough[at + 2] =
            Math.round(THREE.MathUtils.clamp(r, 0.05, 1) * 255);
        colors[at + 3] = heights[at + 3] = rough[at + 3] = 255;
      }
    return new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      map: texture(colors, n, true),
      bumpMap: texture(heights, n),
      bumpScale:
        kind === "mineral"
          ? 0.035
          : kind === "basalt"
            ? 0.024
            : kind === "metal" || kind === "copper"
              ? 0.003
              : 0.006,
      roughnessMap: texture(rough, n),
      roughness: 1,
      metalness,
      clearcoat: kind === "enamel" ? 0.32 : 0,
      clearcoatRoughness: 0.24,
      envMapIntensity: kind === "metal" || kind === "copper" ? 1.4 : 0.7,
    });
  };
  return {
    stone: make("#bcae94", "mineral", 0.81, 0.01),
    chalk: make("#ddd3ba", "mineral", 0.71, 0.01),
    basalt: make("#263c35", "basalt", 0.77, 0.08),
    enamel: make("#215349", "enamel", 0.29, 0.18),
    teal: make("#41767a", "enamel", 0.34, 0.16),
    graphite: make("#303936", "metal", 0.45, 0.68),
    nickel: make("#a0aaa3", "metal", 0.37, 0.78),
    copper: make("#ad7b5e", "copper", 0.32, 0.88),
    bronze: make("#66503d", "copper", 0.46, 0.85),
    paper: make("#f0e5cd", "folio", 0.86, 0),
    darkPaper: make("#739486", "folio", 0.79, 0),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#96b5b0",
      roughness: 0.24,
      metalness: 0.08,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 0.75,
    }),
  };
}
export type Materials = ReturnType<typeof makeMaterials>;
