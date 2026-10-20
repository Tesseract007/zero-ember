import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

export type Point = [number, number, number];
export type Plan = [number, number][];

function architecturalUV(geometry: THREE.BufferGeometry) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  if (g !== geometry) geometry.dispose();
  const p = g.getAttribute("position"),
    normal = g.getAttribute("normal");
  const uv = new Float32Array(p.count * 2);
  for (let face = 0; face < p.count; face += 3) {
    const a = Math.abs(normal.getX(face) + normal.getX(face + 1) + normal.getX(face + 2)),
      b = Math.abs(normal.getY(face) + normal.getY(face + 1) + normal.getY(face + 2)),
      c = Math.abs(normal.getZ(face) + normal.getZ(face + 1) + normal.getZ(face + 2));
    const scale = 0.42;
    for (let i = face; i < face + 3; i++) {
      uv[i * 2] = (a > b && a > c ? p.getZ(i) : p.getX(i)) * scale;
      uv[i * 2 + 1] = (b >= a && b > c ? p.getZ(i) : p.getY(i)) * scale;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}
export function mesh(
  parent: THREE.Object3D,
  name: string,
  geometry: THREE.BufferGeometry,
  at: Point,
  material: THREE.Material,
  uv = true,
) {
  const object = new THREE.Mesh(uv ? architecturalUV(geometry) : geometry, material);
  object.name = name;
  object.position.set(...at);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}
export function block(
  parent: THREE.Object3D,
  name: string,
  size: Point,
  at: Point,
  material: THREE.Material,
  radius = 0.045,
) {
  return mesh(
    parent,
    name,
    new RoundedBoxGeometry(...size, 2, Math.min(radius, ...size.map((v) => v * 0.24))),
    at,
    material,
  );
}
export function section(
  parent: THREE.Object3D,
  name: string,
  shape: THREE.Shape,
  depth: number,
  at: Point,
  material: THREE.Material,
  bevel = 0.035,
) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    curveSegments: 36,
    bevelEnabled: bevel > 0,
    bevelSegments: 2,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  g.translate(0, 0, -depth / 2);
  return mesh(parent, name, g, at, material);
}
export function polygon(points: Plan) {
  const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  s.closePath();
  return s;
}
export function slab(
  parent: THREE.Object3D,
  name: string,
  outline: Plan,
  top: number,
  depth: number,
  material: THREE.Material,
  bevel = 0.05,
) {
  const s = polygon(outline.map(([x, z]) => [x, -z]));
  const m = section(parent, name, s, depth, [0, top - depth / 2, 0], material, bevel);
  m.rotation.x = -Math.PI / 2;
  return m;
}
export function strut(
  parent: THREE.Object3D,
  name: string,
  a: Point,
  b: Point,
  radius: number,
  material: THREE.Material,
  endRadius = radius,
) {
  const start = new THREE.Vector3(...a),
    end = new THREE.Vector3(...b);
  const d = end.clone().sub(start);
  const m = mesh(
    parent,
    name,
    new THREE.CylinderGeometry(endRadius, radius, d.length(), 16),
    start.clone().add(end).multiplyScalar(0.5).toArray() as Point,
    material,
  );
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
export function axle(
  parent: THREE.Object3D,
  at: Point,
  radius: number,
  length: number,
  material: THREE.Material,
) {
  const m = mesh(
    parent,
    "Recessed pivot bearing",
    new THREE.CylinderGeometry(radius, radius, length, 40),
    at,
    material,
  );
  m.rotation.x = Math.PI / 2;
  return m;
}
export function ribbon(
  parent: THREE.Object3D,
  name: string,
  points: Point[],
  width: number,
  depth: number,
  material: THREE.Material,
) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    "centripetal",
  );
  const vertices: number[] = [],
    indices: number[] = [],
    count = 96;
  for (let i = 0; i <= count; i++) {
    const p = curve.getPoint(i / count),
      t = curve.getTangent(i / count);
    const n = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(width / 2);
    for (const [sign, down] of [
      [-1, 0],
      [1, 0],
      [-1, 1],
      [1, 1],
    ])
      vertices.push(p.x + n.x * sign, p.y - depth * down, p.z + n.z * sign);
    if (i < count) {
      const k = i * 4;
      indices.push(
        k,
        k + 4,
        k + 1,
        k + 1,
        k + 4,
        k + 5,
        k + 2,
        k + 3,
        k + 6,
        k + 3,
        k + 7,
        k + 6,
        k,
        k + 2,
        k + 4,
        k + 2,
        k + 6,
        k + 4,
        k + 1,
        k + 5,
        k + 3,
        k + 3,
        k + 5,
        k + 7,
      );
    }
  }
  indices.push(
    0,
    1,
    2,
    1,
    3,
    2,
    count * 4,
    count * 4 + 2,
    count * 4 + 1,
    count * 4 + 1,
    count * 4 + 2,
    count * 4 + 3,
  );
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  // The swept cross-section is clockwise when seen from outside.
  const index = geometry.getIndex()!;
  for (let i = 0; i < index.count; i += 3) {
    const second = index.getX(i + 1);
    index.setX(i + 1, index.getX(i + 2));
    index.setX(i + 2, second);
  }
  const creased = toCreasedNormals(geometry, 0.45);
  geometry.dispose();
  return mesh(parent, name, creased, [0, 0, 0], material);
}
export function arc(
  parent: THREE.Object3D,
  name: string,
  radius: number,
  thickness: number,
  depth: number,
  a: number,
  b: number,
  at: Point,
  material: THREE.Material,
) {
  const s = new THREE.Shape();
  s.absarc(0, 0, radius + thickness / 2, a, b, false);
  s.absarc(0, 0, radius - thickness / 2, b, a, true);
  s.closePath();
  return section(parent, name, s, depth, at, material, 0.015);
}

export function kineticPulse(t: number, period: number, phase: number) {
  const p = ((t + phase) % period) / period;
  const s = (a: number, b: number) => THREE.MathUtils.smootherstep(p, a, b);
  return s(0.12, 0.34) * (1 - s(0.61, 0.88));
}

export function canopy(
  parent: THREE.Object3D,
  points: Point[],
  width: number,
  thickness: number,
  material: THREE.Material,
  offset = 0,
) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    "centripetal",
  );
  const vertices: number[] = [],
    indices: number[] = [],
    segments = 64,
    across = 12;
  for (let side = 0; side < 2; side++)
    for (let i = 0; i <= segments; i++)
      for (let j = 0; j <= across; j++) {
        const p = curve.getPoint(i / segments),
          t = curve.getTangent(i / segments),
          v = (j / across) * 2 - 1;
        const normal = new THREE.Vector3(-t.z, 0, t.x).normalize();
        const w = width * (0.85 + Math.sin((i / segments) * Math.PI) * 0.15);
        vertices.push(
          p.x + (normal.x * v * w) / 2,
          p.y + 0.19 * (1 - v * v) + offset - side * thickness,
          p.z + (normal.z * v * w) / 2,
        );
      }
  const layer = (segments + 1) * (across + 1);
  for (let i = 0; i < segments; i++)
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j,
        b = a + across + 1;
      indices.push(
        a,
        a + 1,
        b,
        a + 1,
        b + 1,
        b,
        a + layer,
        b + layer,
        a + 1 + layer,
        a + 1 + layer,
        b + layer,
        b + 1 + layer,
      );
    }
  for (let i = 0; i < segments; i++)
    for (const j of [0, across]) {
      const a = i * (across + 1) + j,
        b = a + across + 1;
      if (j === 0) indices.push(a, b, a + layer, b, b + layer, a + layer);
      else indices.push(a, a + layer, b, b, a + layer, b + layer);
    }
  for (const i of [0, segments])
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j;
      if (i === 0) indices.push(a, a + layer, a + 1, a + 1, a + layer, a + 1 + layer);
      else indices.push(a, a + 1, a + layer, a + 1, a + 1 + layer, a + layer);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  const creased = toCreasedNormals(g, 0.45);
  g.dispose();
  return mesh(parent, "Continuous swept correspondence shelter", creased, [0, 0, 0], material);
}

// Static geometry is consolidated by material. Moving assemblies keep their pivots.
export function consolidate(root: THREE.Group) {
  root.updateMatrixWorld(true);
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const originals = new Set<THREE.BufferGeometry>();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || Array.isArray(o.material)) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    buckets.get(o.material)!.push(g);
    originals.add(o.geometry);
  });
  root.clear();
  for (const [mat, geometries] of buckets) {
    const combined = mergeGeometries(geometries, false);
    geometries.forEach((g) => g.dispose());
    if (combined) mesh(root, "Consolidated architectural fabric", combined, [0, 0, 0], mat, false);
  }
  originals.forEach((g) => g.dispose());
}
