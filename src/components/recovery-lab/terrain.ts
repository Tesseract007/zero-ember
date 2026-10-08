import * as THREE from "three";

export type Point = [number, number, number];
type Footprint = [number, number][];
const vector = (p: Point) => new THREE.Vector3(...p);
export const ease = (a: number, b: number, t: number) => THREE.MathUtils.smootherstep(t, a, b);

// An open terrain, never a circuit. Outbound and return occupy different elevations.
export function createTerrain(scene: THREE.Scene) {
  const world = new THREE.Group();
  scene.add(world);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const material = (color: string, roughness = 0.8, metalness = 0) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    materials.add(m);
    return m;
  };
  const basalt = material("#15362b", 0.72);
  const cut = material("#284c3d", 0.64);
  const shadow = material("#0d211b", 0.88);
  const limestone = material("#b6bba8", 0.91);
  const stone = material("#d4d3bf", 0.85);
  const paper = material("#efead8", 0.68);
  const quiet = material("#677a65", 0.94);
  const copper = material("#b76d48", 0.38, 0.56);
  const active = material("#d89b70", 0.48, 0.3);
  active.emissive.set("#6e3219");
  active.emissiveIntensity = 0.09;
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = world) => {
    geometries.add(g);
    const item = new THREE.Mesh(g, m);
    item.castShadow = item.receiveShadow = true;
    parent.add(item);
    return item;
  };
  const slab = (
    points: Footprint,
    depth: number,
    y: number,
    m: THREE.Material,
    parent: THREE.Object3D = world,
  ) => {
    const shape = new THREE.Shape();
    points.forEach(([x, z], i) => (i ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: Math.min(0.028, depth * 0.2),
      bevelThickness: Math.min(0.024, depth * 0.2),
      steps: 1,
    });
    g.rotateX(-Math.PI / 2);
    const item = mesh(g, m, parent);
    item.position.y = y;
    return item;
  };
  const fold = (
    points: Point[],
    thickness: number,
    m: THREE.Material,
    parent: THREE.Object3D = world,
  ) => {
    const normal = vector(points[1])
      .sub(vector(points[0]))
      .cross(vector(points[2]).sub(vector(points[0])))
      .normalize()
      .multiplyScalar(thickness);
    const vertices = [...points.map(vector), ...points.map((p) => vector(p).sub(normal))];
    const positions: number[] = [];
    const tri = (a: number, b: number, c: number) =>
      positions.push(...vertices[a].toArray(), ...vertices[b].toArray(), ...vertices[c].toArray());
    const n = points.length;
    for (let i = 1; i < n - 1; i++) {
      tri(0, i, i + 1);
      tri(n, n + i + 1, n + i);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      tri(i, n + i, j);
      tri(j, n + i, n + j);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.computeVertexNormals();
    return mesh(g, m, parent);
  };
  const route = (points: Point[], m: THREE.Material, radius = 0.014) => {
    const curve = new THREE.CatmullRomCurve3(points.map(vector), false, "centripetal");
    const item = mesh(new THREE.TubeGeometry(curve, 90, radius, 6, false), m);
    item.castShadow = false;
    return { curve, mesh: item, count: item.geometry.index!.count };
  };

  // Three offset strata terminate independently. No enclosing plinth or connected perimeter.
  slab(
    [
      [-7, -2.25],
      [-4.2, -3.05],
      [-2.05, -2.35],
      [-1.28, -0.18],
      [-4.85, 0.22],
      [-7, -0.25],
    ],
    0.27,
    0,
    shadow,
  );
  slab(
    [
      [-6.8, -2.22],
      [-4.1, -2.83],
      [-2.22, -2.16],
      [-1.45, -0.29],
      [-4.85, 0.08],
      [-6.8, -0.37],
    ],
    0.12,
    0.27,
    limestone,
  );
  slab(
    [
      [-6.35, -2.38],
      [-4.12, -2.73],
      [-2.45, -2.11],
      [-2.04, -1.13],
      [-5.22, -0.54],
      [-6.35, -0.74],
    ],
    0.13,
    0.4,
    stone,
  );
  slab(
    [
      [-3.35, -1.12],
      [-1.2, -1.43],
      [0.45, -1.21],
      [0.6, -0.08],
      [-1.55, 0.11],
      [-3.65, -0.42],
    ],
    0.22,
    0.26,
    stone,
  );
  // Restrained dormant folios are staggered in depth, not a grid of stations.
  const recordShape: Footprint = [
    [-0.55, -0.32],
    [0.34, -0.32],
    [0.56, -0.12],
    [0.56, 0.3],
    [-0.55, 0.3],
  ];
  const dormant = new THREE.Group();
  world.add(dormant);
  [
    [-6.05, -1.65],
    [-5.66, -2.05],
    [-4.97, -2.2],
    [-4.18, -2.08],
    [-3.65, -1.81],
    [-5.45, -1.25],
  ].forEach(([x, z], i) => {
    const item = slab(
      recordShape,
      0.065,
      0.61 + (i % 3) * 0.018,
      i % 2 ? limestone : quiet,
      dormant,
    );
    item.position.x = x;
    item.position.z = z;
    item.rotation.y = -0.16 + (i % 3) * 0.055;
    item.scale.set(0.83, 1, 0.83);
  });

  // The principal landmark is a severed folded wall. A full-height seam denies passage.
  const rear = new THREE.Group();
  const front = new THREE.Group();
  world.add(rear, front);
  fold(
    [
      [-0.3, 0.32, -3.0],
      [-0.94, 3.63, -2.63],
      [-0.47, 2.72, -0.54],
      [0.04, 0.32, -0.54],
    ],
    0.18,
    basalt,
    rear,
  );
  fold(
    [
      [-0.94, 3.63, -2.63],
      [0.23, 3.14, -2.73],
      [0.67, 0.32, -3.0],
      [-0.3, 0.32, -3.0],
    ],
    0.13,
    cut,
    rear,
  );
  fold(
    [
      [-0.94, 3.63, -2.63],
      [-0.47, 2.72, -0.54],
      [-0.34, 2.64, -0.54],
      [-0.81, 3.55, -2.63],
    ],
    0.038,
    limestone,
    rear,
  );
  fold(
    [
      [-0.47, 2.72, -0.54],
      [0.04, 0.32, -0.54],
      [0.27, 0.32, -0.54],
      [-0.24, 2.72, -0.54],
    ],
    0.028,
    copper,
    rear,
  );
  fold(
    [
      [0.045, 0.32, -0.52],
      [-0.465, 2.72, -0.52],
      [-0.12, 2.28, 0.84],
      [0.59, 0.32, 1.36],
    ],
    0.19,
    basalt,
    front,
  );
  fold(
    [
      [-0.465, 2.72, -0.52],
      [0.39, 2.39, -0.44],
      [0.85, 1.96, 0.89],
      [-0.12, 2.28, 0.84],
    ],
    0.12,
    cut,
    front,
  );
  fold(
    [
      [-0.12, 2.28, 0.84],
      [0.85, 1.96, 0.89],
      [1.23, 0.32, 1.49],
      [0.59, 0.32, 1.36],
    ],
    0.12,
    shadow,
    front,
  );
  fold(
    [
      [-0.12, 2.28, 0.84],
      [0.59, 0.32, 1.36],
      [0.67, 0.32, 1.37],
      [-0.035, 2.28, 0.84],
    ],
    0.025,
    stone,
    front,
  );

  // Two genuine dead ends. One sealed, one an open, recessed holding pocket.
  const exclusions = new THREE.Group();
  world.add(exclusions);
  slab(
    [
      [-4.19, -0.38],
      [-3.47, -0.28],
      [-3.54, 1.45],
      [-4.67, 1.31],
    ],
    0.16,
    0.15,
    limestone,
    exclusions,
  );
  fold(
    [
      [-4.7, 0.3, 1.33],
      [-3.51, 0.3, 1.47],
      [-3.42, 1.07, 1.3],
      [-4.61, 0.9, 1.16],
    ],
    0.15,
    shadow,
    exclusions,
  );
  slab(recordShape, 0.075, 0.33, quiet, exclusions).position.set(-4.1, 0.33, 0.7);
  const holding = new THREE.Group();
  world.add(holding);
  slab(
    [
      [-2.84, -2.35],
      [-1.83, -3.77],
      [-0.7, -3.68],
      [-0.85, -2.51],
      [-1.8, -2.04],
    ],
    0.17,
    0.15,
    limestone,
    holding,
  );
  fold(
    [
      [-1.84, 0.32, -3.74],
      [-1.88, 0.83, -3.93],
      [-0.68, 0.83, -3.84],
      [-0.7, 0.32, -3.65],
    ],
    0.09,
    basalt,
    holding,
  );
  fold(
    [
      [-0.7, 0.32, -3.65],
      [-0.68, 0.83, -3.84],
      [-0.36, 0.65, -2.72],
      [-0.84, 0.32, -2.51],
    ],
    0.08,
    cut,
    holding,
  );
  slab(recordShape, 0.07, 0.34, stone, holding).position.set(-1.3, 0.34, -3.09);
  const stop = route(
    [
      [-4.9, 0.44, -0.43],
      [-4.12, 0.36, -0.15],
      [-4.1, 0.34, 0.78],
    ],
    quiet,
    0.025,
  );
  const hold = route(
    [
      [-3.5, 0.58, -1.63],
      [-2.4, 0.39, -2.55],
      [-1.38, 0.34, -3.06],
    ],
    quiet,
    0.025,
  );

  // Outbound work ends at a single tapered headland, not a bend into a circulation loop.
  slab(
    [
      [0.3, -1.35],
      [2.4, -1.7],
      [5.65, -2.22],
      [6.38, -1.17],
      [5.55, -0.7],
      [2.4, -0.72],
      [0.3, -0.04],
    ],
    0.34,
    0.05,
    shadow,
  );
  slab(
    [
      [0.4, -1.24],
      [2.5, -1.57],
      [5.59, -2.04],
      [6.16, -1.24],
      [5.54, -0.9],
      [2.4, -0.84],
      [0.4, -0.15],
    ],
    0.14,
    0.39,
    stone,
  );
  fold(
    [
      [1.4, 0.07, -1.52],
      [2.4, 0.07, -1.7],
      [2.4, 0.38, -1.7],
      [1.4, 0.38, -1.52],
    ],
    0.07,
    cut,
  );
  const outPoints: Point[] = [
    [-5.3, 0.74, -0.87],
    [-3.6, 0.67, -0.6],
    [-1.45, 0.66, -0.54],
    [0.75, 0.66, -0.54],
    [2.75, 0.66, -1.15],
    [5.34, 0.66, -1.45],
  ];
  const out = route(outPoints, quiet, 0.019);
  const activeOut = route(outPoints, active, 0.027);

  // A freestanding return shelf crosses the foreground above the dormant strata.
  // Its far end is physically separate from outbound work. A reply crosses the gap.
  slab(
    [
      [-4.75, 2.83],
      [-3.76, 2.08],
      [1.6, 0.94],
      [4.89, 0.7],
      [5.38, 1.13],
      [1.66, 1.81],
      [-3.45, 3.55],
      [-4.59, 3.53],
    ],
    0.2,
    1.0,
    basalt,
  );
  slab(
    [
      [-4.39, 2.97],
      [-3.61, 2.28],
      [1.7, 1.1],
      [4.8, 0.91],
      [5.0, 1.08],
      [1.57, 1.65],
      [-3.48, 3.29],
      [-4.3, 3.33],
    ],
    0.065,
    1.22,
    limestone,
  );
  // Two knife supports reveal the cantilever. Neither can read as machinery.
  fold(
    [
      [0.0, 0.02, 1.48],
      [0.83, 0.02, 1.48],
      [1.55, 1.01, 1.17],
      [0.14, 1.01, 1.42],
    ],
    0.13,
    shadow,
  );
  fold(
    [
      [-3.54, 0.02, 2.58],
      [-2.58, 0.02, 2.47],
      [-2.28, 1.01, 2.36],
      [-3.61, 1.01, 2.69],
    ],
    0.1,
    shadow,
  );
  const responsePoints: Point[] = [
    [5.34, 0.66, -1.45],
    [5.02, 1.1, -0.7],
    [4.7, 1.52, 0.3],
    [3.95, 1.51, 1.11],
    [2.14, 1.51, 1.39],
  ];
  const returnPoints: Point[] = [
    [2.14, 1.51, 1.39],
    [0.7, 1.51, 1.8],
    [-1.3, 1.51, 2.38],
    [-3.69, 1.51, 2.91],
  ];
  const incoming = route(returnPoints, quiet, 0.018);
  const activeReturn = route(returnPoints, active, 0.026);
  const response = new THREE.CatmullRomCurve3(responsePoints.map(vector), false, "centripetal");

  // The receiving fold is wider than an estimate: it accepts the complete bound context.
  const receiver = new THREE.Group();
  world.add(receiver);
  slab(
    [
      [-4.96, 2.2],
      [-3.8, 1.9],
      [-2.64, 2.02],
      [-2.77, 3.12],
      [-4.3, 3.55],
      [-4.9, 3.13],
    ],
    0.15,
    1.11,
    basalt,
    receiver,
  );
  fold(
    [
      [-4.73, 1.26, 2.3],
      [-4.91, 2.14, 1.61],
      [-3.16, 2.34, 1.45],
      [-2.73, 1.26, 1.99],
    ],
    0.13,
    stone,
    receiver,
  );
  fold(
    [
      [-4.73, 1.26, 2.3],
      [-4.91, 2.14, 1.61],
      [-5.04, 2.1, 1.63],
      [-4.86, 1.26, 2.32],
    ],
    0.05,
    basalt,
    receiver,
  );
  slab(
    [
      [-4.53, 2.74],
      [-3.04, 2.5],
      [-2.79, 3.09],
      [-4.1, 3.53],
      [-4.62, 3.34],
    ],
    0.07,
    1.3,
    paper,
    receiver,
  );

  const estimate = new THREE.Group();
  world.add(estimate);
  slab(recordShape, 0.085, 0, copper, estimate);
  slab(
    [
      [-0.51, -0.28],
      [0.32, -0.28],
      [0.51, -0.1],
      [0.51, 0.27],
      [-0.51, 0.27],
    ],
    0.057,
    0.091,
    paper,
    estimate,
  );
  // A single cut in the same original folio remains recognizable through the full journey.
  slab(
    [
      [-0.42, -0.29],
      [-0.28, -0.29],
      [-0.28, 0.28],
      [-0.42, 0.28],
    ],
    0.009,
    0.153,
    copper,
    estimate,
  );
  const packetShape: Footprint = [
    [-0.69, -0.4],
    [0.47, -0.4],
    [0.7, -0.17],
    [0.7, 0.39],
    [-0.69, 0.39],
  ];
  const layers = Array.from({ length: 4 }, (_, i) =>
    slab(packetShape, 0.053, 0.21 + i * 0.1, i === 3 ? paper : i % 2 ? stone : limestone, estimate),
  );
  const binding = new THREE.Group();
  estimate.add(binding);
  fold(
    [
      [-0.47, 0.62, -0.44],
      [-0.29, 0.62, -0.44],
      [-0.29, 0.62, 0.44],
      [-0.47, 0.62, 0.44],
    ],
    0.022,
    copper,
    binding,
  );
  fold(
    [
      [-0.47, 0.03, 0.44],
      [-0.29, 0.03, 0.44],
      [-0.29, 0.62, 0.44],
      [-0.47, 0.62, 0.44],
    ],
    0.02,
    copper,
    binding,
  );
  fold(
    [
      [-0.47, 0.03, -0.44],
      [-0.47, 0.62, -0.44],
      [-0.29, 0.62, -0.44],
      [-0.29, 0.03, -0.44],
    ],
    0.02,
    copper,
    binding,
  );

  const locations = {
    backlog: vector([-5.4, 0.8, -1.9]),
    decision: vector([-0.5, 2.95, -1.6]),
    excluded: vector([-4.11, 1.03, 1.3]),
    review: vector([-1.25, 0.85, -3.6]),
    followup: vector([4.65, 0.6, -1.57]),
    handoff: vector([-3.9, 2.25, 2.13]),
  };
  const responsePoint = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const layerWorld = Array.from({ length: 4 }, () => new THREE.Vector3());
  const outboundTangent = out.curve.getTangentAt(1);
  const startRotation = -Math.atan2(outboundTangent.z, outboundTangent.x);
  const returnRotation = Math.PI + 0.22;
  function pose(time: number, boundary: number, guided: boolean) {
    const t = guided ? time : 0;
    // Approval must physically finish opening before the estimate can move again.
    const permission = ease(8.5, 9.7, t);
    rear.position.z = -permission * 0.62 - boundary * 0.56;
    front.position.z = permission * 0.74;
    front.position.y = -permission * 0.9;
    front.position.x = permission * 0.12;
    front.rotation.y = -permission * 0.13;
    holding.position.z = -boundary * 0.42;
    exclusions.position.z = boundary * 0.35;
    dormant.position.y = -boundary * 0.08;
    stop.mesh.material = boundary > 0.2 ? stone : quiet;
    hold.mesh.material = boundary > 0.2 ? stone : quiet;
    const outbound =
      t < 2.5
        ? 0
        : t < 5
          ? 0.37 * ease(2.5, 5, t)
          : t < 9.7
            ? 0.37
            : 0.37 + 0.63 * ease(9.7, 12.3, t);
    const reverse = ease(12.3, 14.7, t);
    const returned = ease(19, 22.4, t);
    if (t < 12.3) out.curve.getPointAt(outbound, estimate.position);
    else if (t < 14.7) response.getPointAt(reverse, estimate.position);
    else incoming.curve.getPointAt(returned, estimate.position);
    estimate.position.y += ease(0.25, 1.8, t) * 0.12 * (1 - ease(2.5, 4, t));
    // The reversal is a turn toward a separate, elevated return route.
    out.curve.getTangentAt(outbound, tangent);
    const outAngle = -Math.atan2(tangent.z, tangent.x);
    estimate.rotation.y =
      t < 12.3
        ? outAngle
        : THREE.MathUtils.lerp(startRotation, returnRotation, ease(12.3, 13.9, t));
    estimate.scale.setScalar(1 + 0.09 * ease(14.7, 17.8, t));
    const assemble = ease(14.7, 18.5, t);
    layers.forEach((layer, i) => {
      layer.visible = t >= 14.7;
      const join = ease(15.0 + i * 0.37, 17.05 + i * 0.37, t);
      const spread = 1 - join;
      layer.position.set(
        spread * (i % 2 === 0 ? -1.2 : 1.2),
        0.21 + i * 0.1 + spread * (0.55 + i * 0.44),
        spread * (i < 2 ? -0.65 : 0.65),
      );
      layer.rotation.y = spread * (i % 2 === 0 ? 0.2 : -0.2);
      layer.rotation.z = spread * (i % 2 === 0 ? 0.09 : -0.09);
    });
    binding.visible = t >= 18;
    binding.scale.y = Math.max(0.01, ease(18, 18.65, t));
    estimate.position.y += 0.27 * ease(14.7, 16, t) * (1 - ease(21, 22.4, t));
    estimate.position.y -= 0.1 * ease(21.3, 22.4, t);
    const draw = (r: typeof activeOut, p: number) =>
      r.mesh.geometry.setDrawRange(0, Math.floor((r.count * p) / 6) * 6);
    draw(activeOut, guided ? outbound : 0.035);
    draw(activeReturn, returned);
    estimate.updateMatrixWorld(true);
    layers.forEach((layer, i) => layer.getWorldPosition(layerWorld[i]));
    responsePoint.copy(estimate.position);
    return { permission, assemble, returned, position: responsePoint, layerWorld };
  }
  return {
    world,
    locations,
    pose,
    materials,
    geometries,
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
