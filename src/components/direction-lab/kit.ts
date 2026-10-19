import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Point } from "./types";

type Grain = "stone" | "brushed" | "enamel" | "paper" | "plain";

export function surface(color: string, roughness = 0.6, metalness = 0, kind: Grain = "plain") {
  const material = new THREE.MeshPhysicalMaterial({ color, roughness, metalness });
  if (kind === "plain") return material;
  const n = 256;
  const pixels = new Uint8Array(n * n * 4);
  let seed = 701;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 4294967295;
      const directional =
        kind === "brushed"
          ? Math.sin(y * 3.71) * 0.65
          : Math.sin(x * 0.13 + Math.sin(y * 0.05)) * 0.15;
      const value = Math.round(
        223 + (noise - 0.5) * (kind === "stone" ? 38 : 18) + directional * 18,
      );
      const i = (y * n + x) * 4;
      pixels[i] = pixels[i + 1] = pixels[i + 2] = value;
      pixels[i + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(pixels, n, n);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(kind === "paper" ? 3 : 5, kind === "brushed" ? 2 : 5);
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  material.bumpMap = map;
  material.bumpScale = kind === "stone" ? 0.018 : kind === "paper" ? 0.007 : 0.004;
  material.roughnessMap = map;
  if (kind === "stone" || kind === "paper") {
    const colorPixels = new Uint8Array(pixels.length);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = (y * n + x) * 4;
        const fine = (pixels[i] - 223) * 0.35;
        const vein =
          Math.sin(x * 0.061 + Math.sin(y * 0.037) * 3.1) * Math.sin(y * 0.029 + x * 0.011);
        const value = Math.round(238 + fine + vein * (kind === "stone" ? 10 : 3));
        colorPixels[i] = colorPixels[i + 1] = colorPixels[i + 2] = value;
        colorPixels[i + 3] = 255;
      }
    }
    const colorMap = new THREE.DataTexture(colorPixels, n, n);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
    colorMap.repeat.set(1.25, 1.25);
    colorMap.magFilter = THREE.LinearFilter;
    colorMap.minFilter = THREE.LinearMipmapLinearFilter;
    colorMap.generateMipmaps = true;
    colorMap.needsUpdate = true;
    material.map = colorMap;
  }
  if (kind === "enamel") {
    material.clearcoat = 0.32;
    material.clearcoatRoughness = 0.27;
  }
  if (kind === "brushed") {
    material.anisotropy = 0.32;
    material.anisotropyRotation = Math.PI / 2;
  }
  return material;
}

function attach(
  parent: THREE.Object3D,
  name: string,
  geometry: THREE.BufferGeometry,
  position: Point,
  material: THREE.Material,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function solid(
  parent: THREE.Object3D,
  name: string,
  size: Point,
  position: Point,
  material: THREE.Material,
  bevel = 0.05,
) {
  const radius = Math.min(bevel, ...size.map((v) => v * 0.22));
  return attach(parent, name, new RoundedBoxGeometry(...size, 2, radius), position, material);
}

export function profile(
  parent: THREE.Object3D,
  name: string,
  points: [number, number][],
  depth: number,
  position: Point,
  material: THREE.Material,
  bevel = 0.03,
) {
  const shape = new THREE.Shape(points.map((p) => new THREE.Vector2(...p)));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    steps: 1,
    curveSegments: 36,
  });
  geometry.translate(0, 0, -depth / 2);
  return attach(parent, name, geometry, position, material);
}

export function beam(
  parent: THREE.Object3D,
  name: string,
  a: Point,
  b: Point,
  radius: number,
  material: THREE.Material,
) {
  const start = new THREE.Vector3(...a),
    end = new THREE.Vector3(...b);
  const direction = end.clone().sub(start);
  const center = start.clone().add(end).multiplyScalar(0.5);
  const mesh = attach(
    parent,
    name,
    new THREE.CylinderGeometry(radius, radius, direction.length(), 12),
    center.toArray() as Point,
    material,
  );
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

export function tube(
  parent: THREE.Object3D,
  name: string,
  points: Point[],
  radius: number,
  material: THREE.Material,
) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    "centripetal",
  );
  return attach(
    parent,
    name,
    new THREE.TubeGeometry(curve, 64, radius, 8, false),
    [0, 0, 0],
    material,
  );
}

export function arcWall(
  parent: THREE.Object3D,
  name: string,
  radius: number,
  thickness: number,
  height: number,
  start: number,
  length: number,
  position: Point,
  material: THREE.Material,
) {
  const points: [number, number][] = [];
  const count = Math.max(24, Math.ceil(Math.abs(length) * 22));
  for (let i = 0; i <= count; i++) {
    const a = start + (length * i) / count;
    points.push([Math.cos(a) * (radius + thickness / 2), Math.sin(a) * (radius + thickness / 2)]);
  }
  for (let i = count; i >= 0; i--) {
    const a = start + (length * i) / count;
    points.push([Math.cos(a) * (radius - thickness / 2), Math.sin(a) * (radius - thickness / 2)]);
  }
  const mesh = profile(
    parent,
    name,
    points,
    height,
    position,
    material,
    Math.min(0.025, thickness * 0.1),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
