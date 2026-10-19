import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { beam, profile, solid, surface, tube } from "./kit";
import type { Point, Study } from "./types";

const pi = Math.PI;

function mesh(
  parent: THREE.Object3D,
  name: string,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: Point = [0, 0, 0],
) {
  const object = new THREE.Mesh(geometry, material);
  object.name = name;
  object.position.set(...position);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function section(
  parent: THREE.Object3D,
  name: string,
  shape: THREE.Shape,
  depth: number,
  position: Point,
  material: THREE.Material,
  bevel = 0.035,
) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    curveSegments: 72,
    bevelEnabled: bevel > 0,
    bevelSegments: 3,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.deleteAttribute("normal");
  const smooth = mergeVertices(geometry, 0.0001);
  smooth.computeVertexNormals();
  geometry.dispose();
  return mesh(parent, name, smooth, material, position);
}

function informationLeaf(
  parent: THREE.Object3D,
  name: string,
  width: number,
  depth: number,
  curl: number,
  material: THREE.Material,
  position: Point,
) {
  const vertices: number[] = [];
  const indices: number[] = [];
  const uvs: number[] = [];
  const segments = 32;
  for (let side = 0; side < 2; side++) {
    for (let u = 0; u <= segments; u++) {
      const t = u / segments;
      const x = (t - 0.5) * width;
      const turn = Math.sin((t * pi) / 2) * curl;
      const taper = 1 - 0.09 * Math.pow(t, 3);
      for (let v = 0; v < 2; v++) {
        vertices.push(x, turn - side * 0.025, (v - 0.5) * depth * taper);
        uvs.push(t, v);
      }
    }
  }
  const offset = (segments + 1) * 2;
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    indices.push(
      a + offset,
      a + 2 + offset,
      a + 1 + offset,
      a + 1 + offset,
      a + 2 + offset,
      a + 3 + offset,
    );
    indices.push(a, a + 2, a + offset, a + 2, a + 2 + offset, a + offset);
    indices.push(a + 1, a + offset + 1, a + 3, a + 3, a + offset + 1, a + offset + 3);
  }
  indices.push(0, offset, 1, 1, offset, offset + 1);
  const end = segments * 2;
  indices.push(end, end + 1, end + offset, end + 1, end + 1 + offset, end + offset);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return mesh(parent, name, geometry, material, position);
}

function crescentShape(height: number, spread: number, wall: number) {
  const s = new THREE.Shape();
  s.moveTo(-spread * 0.78, 0);
  s.bezierCurveTo(
    -spread * 1.13,
    height * 0.3,
    -spread * 0.78,
    height * 0.91,
    spread * 0.14,
    height,
  );
  s.bezierCurveTo(
    spread * 0.47,
    height * 1.02,
    spread * 0.75,
    height * 0.92,
    spread * 0.87,
    height * 0.75,
  );
  s.lineTo(spread * 0.7, height * 0.76);
  s.bezierCurveTo(
    spread * 0.36,
    height * 0.94,
    -spread * 0.3,
    height * 0.84,
    -spread * 0.58,
    height * 0.51,
  );
  s.bezierCurveTo(
    -spread * 0.8,
    height * 0.27,
    -spread * 0.7 + wall,
    height * 0.11,
    -spread * 0.58 + wall,
    0,
  );
  s.closePath();
  return s;
}

function ribbon(
  parent: THREE.Object3D,
  name: string,
  points: Point[],
  width: number,
  depth: number,
  material: THREE.Material,
) {
  const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const vertices: number[] = [];
  const indices: number[] = [];
  const uv: number[] = [];
  const count = 72;
  for (let i = 0; i <= count; i++) {
    const p = path.getPoint(i / count);
    const t = path.getTangent(i / count);
    const side = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(width / 2);
    for (const [direction, lift] of [
      [-1, 0],
      [1, 0],
      [-1, -depth],
      [1, -depth],
    ]) {
      vertices.push(p.x + side.x * direction, p.y + lift, p.z + side.z * direction);
      uv.push((i / count) * 8, direction > 0 ? 1 : 0);
    }
    if (i < count) {
      const a = i * 4;
      indices.push(a, a + 4, a + 1, a + 1, a + 4, a + 5);
      indices.push(a + 2, a + 3, a + 6, a + 3, a + 7, a + 6);
      indices.push(a, a + 2, a + 4, a + 2, a + 6, a + 4);
      indices.push(a + 1, a + 5, a + 3, a + 3, a + 5, a + 7);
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
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return mesh(parent, name, geometry, material);
}

function hinge(
  parent: THREE.Object3D,
  name: string,
  position: Point,
  length: number,
  material: THREE.Material,
  axis: "x" | "z" = "x",
) {
  const joint = mesh(
    parent,
    name,
    new THREE.CylinderGeometry(0.052, 0.052, length, 20),
    material,
    position,
  );
  if (axis === "x") joint.rotation.z = pi / 2;
  else joint.rotation.x = pi / 2;
  for (const direction of [-1, 1]) {
    const ring = mesh(
      parent,
      `${name} collar`,
      new THREE.CylinderGeometry(0.088, 0.088, 0.065, 20),
      material,
      [
        position[0] + (axis === "x" ? (direction * length) / 2 : 0),
        position[1],
        position[2] + (axis === "z" ? (direction * length) / 2 : 0),
      ],
    );
    if (axis === "x") ring.rotation.z = pi / 2;
    else ring.rotation.x = pi / 2;
  }
}

function cycle(time: number, length: number, phase: number) {
  const t = ((time + phase) % length) / length;
  const ease = (n: number) => n * n * (3 - 2 * n);
  if (t < 0.2) return ease(t / 0.2);
  if (t < 0.44) return 1;
  if (t < 0.72) return 1 - ease((t - 0.44) / 0.28);
  return 0;
}

export function createInstrument(): Study {
  const root = new THREE.Group();
  root.name = "Correspondence Instrument";

  const green = surface("#17483e", 0.28, 0.23, "enamel");
  const deep = surface("#092d2a", 0.36, 0.22, "enamel");
  const teal = surface("#51736a", 0.36, 0.14, "enamel");
  const bone = surface("#d5ccb6", 0.7, 0.02, "stone");
  const paper = surface("#ece0c6", 0.83, 0, "paper");
  const graphite = surface("#242c2d", 0.39, 0.72, "brushed");
  const steel = surface("#8d9990", 0.34, 0.74, "brushed");
  const bronze = surface("#98704a", 0.36, 0.68, "brushed");
  const copper = surface("#b36e42", 0.31, 0.79, "brushed");

  // A joined cast body has changing section and real gaps. It is not a circuit.
  ribbon(
    root,
    "Cast archival spine",
    [
      [-5.35, 0.46, -0.2],
      [-3.9, 0.7, -0.8],
      [-2.15, 0.87, -0.9],
      [-0.78, 1.14, -0.65],
    ],
    1.36,
    0.43,
    deep,
  );
  ribbon(
    root,
    "Archive mineral lining",
    [
      [-5.35, 0.49, -0.2],
      [-3.9, 0.73, -0.8],
      [-2.15, 0.9, -0.9],
      [-0.78, 1.17, -0.65],
    ],
    0.99,
    0.075,
    bone,
  );
  ribbon(
    root,
    "Correspondence body",
    [
      [0.73, 1.17, -0.65],
      [2, 1.05, -0.65],
      [3.9, 0.95, -0.4],
      [4.95, 0.8, 0.2],
    ],
    1.45,
    0.58,
    green,
  );
  ribbon(
    root,
    "Correspondence inset",
    [
      [0.73, 1.21, -0.65],
      [2, 1.09, -0.65],
      [3.9, 0.99, -0.4],
      [4.95, 0.84, 0.2],
    ],
    0.85,
    0.06,
    graphite,
  );
  ribbon(
    root,
    "Lower inbound mineral trough",
    [
      [4.42, 0.25, 1.18],
      [3.6, 0.31, 1.54],
      [2.95, 0.35, 1.7],
      [1.12, 0.4, 1.92],
      [-0.85, 0.55, 2.13],
    ],
    0.86,
    0.25,
    bone,
  );
  ribbon(
    root,
    "Inbound dark recessed bed",
    [
      [4.42, 0.28, 1.18],
      [3.6, 0.34, 1.54],
      [2.95, 0.38, 1.7],
      [1.12, 0.43, 1.92],
      [-0.85, 0.58, 2.13],
    ],
    0.52,
    0.08,
    deep,
  );
  tube(
    root,
    "Inbound directional reveal",
    [
      [4.42, 0.29, 1.18],
      [3.6, 0.35, 1.54],
      [2.94, 0.39, 1.7],
      [1.1, 0.44, 1.92],
      [-0.85, 0.59, 2.13],
    ],
    0.015,
    bronze,
  );

  // The Archive opens toward inspection rather than hiding the stored leaves under a lid.
  const archive = new THREE.Group();
  archive.position.set(-4.45, 0.65, -0.4);
  archive.rotation.y = -0.38;
  root.add(archive);
  section(
    archive,
    "Archive rear enamel spine",
    crescentShape(1.9, 0.97, 0.15),
    0.32,
    [0.22, 0.08, -0.46],
    green,
    0.045,
  );
  for (let i = 0; i < 5; i++) {
    const rib = section(
      archive,
      `Archive open structural rib ${i}`,
      crescentShape(1.9, 0.97, 0.11),
      0.045,
      [0.22, 0.08, -0.34 + i * 0.19],
      i === 4 ? steel : graphite,
      0.012,
    );
    rib.scale.x = 1 - i * 0.02;
  }
  for (let i = 0; i < 6; i++) {
    const leaf = informationLeaf(
      archive,
      `Stored curved folio ${i}`,
      1.03,
      0.61,
      0.1 + i * 0.015,
      i % 2 ? teal : paper,
      [0.15 + i * 0.02, 0.28 + i * 0.14, 0.31],
    );
    leaf.rotation.z = (i - 2) * 0.025;
    beam(
      archive,
      `Folio lateral registration ${i}`,
      [-0.42, 0.25 + i * 0.14, 0.06],
      [-0.42, 0.25 + i * 0.14, 0.62],
      0.026,
      steel,
    );
  }
  const archiveRegister = new THREE.Group();
  archiveRegister.position.set(0.13, 1.18, 0.29);
  archive.add(archiveRegister);
  informationLeaf(archiveRegister, "Local indexing folio", 1.03, 0.61, 0.18, paper, [0, 0, 0]);
  solid(
    archiveRegister,
    "Indexing bound edge",
    [0.07, 0.055, 0.62],
    [-0.49, 0.015, 0],
    bronze,
    0.012,
  );
  hinge(archive, "Archive registration root", [-0.41, 0.98, 0.29], 0.76, steel, "z");

  // Review is a shallow, open reading cradle. Hold and exclusion have no forward exits.
  const review = new THREE.Group();
  review.position.set(-2.3, 0.93, -0.65);
  root.add(review);
  const bowl = new THREE.Shape();
  bowl.moveTo(-0.7, 0);
  bowl.bezierCurveTo(-0.9, 0.3, -0.65, 0.66, -0.36, 0.72);
  bowl.lineTo(-0.29, 0.61);
  bowl.bezierCurveTo(-0.54, 0.53, -0.62, 0.26, -0.49, 0.16);
  bowl.lineTo(0.63, 0.16);
  bowl.lineTo(0.63, 0);
  bowl.closePath();
  section(review, "Consideration curved reading support", bowl, 1, [0, 0, 0], bone, 0.025);
  const reading = new THREE.Group();
  reading.position.set(-0.25, 0.23, 0);
  review.add(reading);
  solid(reading, "Review registration surface", [0.95, 0.065, 0.81], [0.38, 0, 0], teal, 0.03);
  solid(reading, "Unsent reading folio", [0.59, 0.045, 0.55], [0.38, 0.06, 0], paper, 0.015);
  hinge(review, "Review physical reading pivot", [-0.25, 0.23, 0], 0.97, steel, "z");
  profile(
    root,
    "Human hold enclosed alcove",
    [
      [-0.65, 0],
      [0.65, 0],
      [0.65, 0.48],
      [0.43, 0.67],
      [0.43, 0.17],
      [-0.43, 0.17],
      [-0.43, 0.67],
      [-0.65, 0.48],
    ],
    0.73,
    [-2.5, 0.79, -1.8],
    deep,
    0.04,
  );
  solid(
    root,
    "Held record stays within human review",
    [0.65, 0.07, 0.42],
    [-2.5, 1.01, -1.8],
    paper,
    0.02,
  );
  solid(
    root,
    "Hold fixed cross restraint",
    [0.8, 0.08, 0.085],
    [-2.5, 1.16, -1.65],
    graphite,
    0.015,
  );
  profile(
    root,
    "Terminal exclusion pocket",
    [
      [-0.48, 0],
      [0.48, 0],
      [0.48, 0.68],
      [0.29, 0.68],
      [0.29, 0.17],
      [-0.29, 0.17],
      [-0.29, 0.68],
      [-0.48, 0.68],
    ],
    0.6,
    [-3.35, 0.43, 0.48],
    graphite,
    0.03,
  );
  solid(root, "Suppressed archive slip", [0.43, 0.08, 0.34], [-3.35, 0.66, 0.48], teal, 0.012);

  // The route terminates on both sides of a void. Only explicit UI approval opens it.
  const consent = new THREE.Group();
  consent.position.set(0, 1.19, -0.65);
  root.add(consent);
  const cheek = new THREE.Shape();
  cheek.moveTo(-0.58, -0.88);
  cheek.lineTo(0.42, -0.88);
  cheek.bezierCurveTo(0.68, 0.1, 0.35, 1.35, -0.04, 1.85);
  cheek.bezierCurveTo(-0.45, 1.5, -0.4, 0.05, -0.58, -0.88);
  cheek.closePath();
  for (const sign of [-1, 1]) {
    section(
      consent,
      `Consent flared anchoring cheek ${sign}`,
      cheek,
      0.28,
      [0, 0, sign * 1.03],
      deep,
      0.055,
    );
    const insert = section(
      consent,
      `Consent inset anchor face ${sign}`,
      cheek,
      0.03,
      [0, 0, sign * 1.235],
      steel,
      0.02,
    );
    insert.scale.set(0.66, 0.88, 1);
  }
  const gates = [-1, 1].map((sign) => {
    const assembly = new THREE.Group();
    assembly.position.set(sign * 0.075, 0.04, sign * 0.49);
    consent.add(assembly);
    const leaf = new THREE.Shape();
    leaf.moveTo(-0.61, 0);
    leaf.lineTo(0.62, 0);
    leaf.bezierCurveTo(0.67, 0.62, 0.46, 1.11, 0.58, 1.61);
    leaf.bezierCurveTo(0.7, 2.06, 0.21, 2.36, -0.19, 2.18);
    leaf.bezierCurveTo(-0.68, 1.87, -0.55, 1.2, -0.61, 0);
    leaf.closePath();
    const backing = section(
      assembly,
      `Solid permission barrier ${sign}`,
      leaf,
      0.19,
      [0, 0, 0],
      graphite,
      0.045,
    );
    backing.rotation.y = pi / 2;
    const relief = new THREE.Path();
    relief.moveTo(-0.36, 0.32);
    relief.lineTo(0.26, 0.32);
    relief.bezierCurveTo(0.2, 0.95, 0.45, 1.58, 0.06, 1.94);
    relief.bezierCurveTo(-0.31, 1.73, -0.26, 0.99, -0.36, 0.32);
    leaf.holes.push(relief);
    const face = section(
      assembly,
      `Sculpted recessed enamel consent leaf ${sign}`,
      leaf,
      0.08,
      [0.15, 0, 0],
      sign < 0 ? green : teal,
      0.025,
    );
    face.rotation.y = pi / 2;
    tube(
      assembly,
      `Consent curved registration seam ${sign}`,
      [
        [0.205, 0.09, -sign * 0.56],
        [0.205, 0.66, -sign * 0.49],
        [0.205, 1.19, -sign * 0.44],
        [0.205, 1.72, -sign * 0.51],
      ],
      0.018,
      copper,
    );
    return assembly;
  });
  const consentPins = [-1, 1].map((sign) => {
    const pins = new THREE.Group();
    pins.position.set(0.32, 0, sign * 0.46);
    consent.add(pins);
    for (const y of [0.56, 1.39]) {
      const pin = mesh(
        pins,
        "Engaged consent pin",
        new THREE.CylinderGeometry(0.06, 0.06, 1.03, 24),
        steel,
        [0, y, 0],
      );
      pin.rotation.x = pi / 2;
      const socket = mesh(
        pins,
        "Consent pin socket",
        new THREE.CylinderGeometry(0.11, 0.11, 0.17, 24),
        graphite,
        [0, y, sign * 0.42],
      );
      socket.rotation.x = pi / 2;
      const end = mesh(
        pins,
        "Pin restrained copper witness",
        new THREE.CylinderGeometry(0.071, 0.071, 0.035, 24),
        copper,
        [0, y, sign * 0.52],
      );
      end.rotation.x = pi / 2;
    }
    return pins;
  });
  const bridge = new THREE.Group();
  bridge.position.set(-0.66, -0.04, 0);
  consent.add(bridge);
  solid(bridge, "Stowed permission span", [1.32, 0.12, 0.7], [0.66, 0, 0], graphite, 0.018);
  solid(bridge, "Permission span inset", [1.2, 0.025, 0.5], [0.66, 0.075, 0], bone, 0.012);
  hinge(consent, "Permission span pivot", [-0.66, -0.04, 0], 0.89, steel, "z");

  // A single asymmetric correspondence shell exposes three different working recesses.
  const relay = new THREE.Group();
  relay.position.set(2.97, 0.91, -0.69);
  root.add(relay);
  const relayShape = new THREE.Shape();
  relayShape.moveTo(-1.69, 0.03);
  relayShape.bezierCurveTo(-1.52, 2.17, 0.15, 2.94, 1.78, 1.39);
  relayShape.lineTo(1.63, 1.28);
  relayShape.bezierCurveTo(0.31, 2.32, -1.04, 1.8, -1.28, 0.03);
  relayShape.closePath();
  section(relay, "Correspondence rear enamel canopy", relayShape, 0.35, [0, 0, -0.47], green, 0.05);
  const liner = section(
    relay,
    "Correspondence light inner ceramic",
    relayShape,
    0.22,
    [0, -0.055, -0.43],
    bone,
    0.025,
  );
  liner.scale.set(0.97, 0.94, 1);
  for (let i = 0; i < 5; i++) {
    section(
      relay,
      `Shell load rib ${i + 1}`,
      relayShape,
      0.06,
      [0, 0.02, -0.66 + i * 0.32],
      i === 4 ? steel : graphite,
      0.016,
    );
  }
  const shutters: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const px = -0.76 + i * 0.77;
    const py = i === 1 ? 0.26 : 0.13;
    solid(
      relay,
      `Correspondence recessed bearing ${i}`,
      [0.61, 0.12, 0.71],
      [px, py, 0.06 + i * 0.06],
      graphite,
      0.025,
    );
    const shutter = new THREE.Group();
    shutter.position.set(px, py + 0.12, -0.17);
    relay.add(shutter);
    solid(
      shutter,
      `Correspondence registration wing ${i}`,
      [0.53, 0.055, 0.67],
      [0, 0, 0.32],
      i === 1 ? teal : bone,
      0.022,
    );
    solid(
      shutter,
      `Correspondence quiet metal lip ${i}`,
      [0.48, 0.045, 0.035],
      [0, 0.025, 0.64],
      steel,
      0.008,
    );
    hinge(relay, `Registration wing pivot ${i}`, [px, py + 0.12, -0.17], 0.6, steel);
    shutters.push(shutter);
  }

  // A cutback binding crescent exposes the anatomy of four semantically distinct layers.
  const context = new THREE.Group();
  context.position.set(-0.94, 0.49, 2.12);
  context.rotation.y = -0.3;
  root.add(context);
  section(
    context,
    "Context rear enamel backbone",
    crescentShape(3.61, 1.68, 0.18),
    0.34,
    [0.25, 0, -0.72],
    deep,
    0.065,
  );
  for (let i = 0; i < 5; i++) {
    const rib = section(
      context,
      `Context exposed load rib ${i + 1}`,
      crescentShape(3.61 - i * 0.06, 1.68 - i * 0.03, 0.1),
      0.062,
      [0.25, 0, -0.53 + i * 0.23],
      i === 4 ? steel : graphite,
      0.016,
    );
    rib.rotation.z = i * 0.009;
  }
  section(
    context,
    "Context limited front enamel edge",
    crescentShape(3.37, 1.57, 0.1),
    0.09,
    [0.25, 0, 0.43],
    green,
    0.024,
  );
  const cradle = new THREE.Shape();
  cradle.moveTo(-0.84, 0);
  cradle.lineTo(0.8, 0);
  cradle.lineTo(0.8, 0.22);
  cradle.bezierCurveTo(0.28, 0.2, -0.38, 0.34, -0.46, 0.78);
  cradle.lineTo(0.64, 0.78);
  cradle.lineTo(0.64, 0.96);
  cradle.lineTo(-0.73, 0.96);
  cradle.bezierCurveTo(-1.0, 0.6, -0.99, 0.3, -0.84, 0);
  section(
    context,
    "Context cast cantilever reading cradle",
    cradle,
    1.13,
    [0.24, 0.18, 0.38],
    deep,
    0.045,
  );
  for (const z of [-0.2, 0.96]) {
    section(
      context,
      "Reading cradle exposed structural cheek",
      cradle,
      0.035,
      [0.24, 0.18, z],
      steel,
      0.01,
    );
  }
  solid(
    context,
    "Context satin bearing inset",
    [1.31, 0.045, 0.97],
    [0.23, 1.16, 0.38],
    steel,
    0.025,
  );
  const folio = new THREE.Group();
  folio.position.set(0.21, 1.23, 0.4);
  context.add(folio);
  for (let i = 0; i < 3; i++) {
    informationLeaf(folio, `Original inquiry paper edge ${i}`, 1.34, 0.98, 0.035, paper, [
      0,
      i * 0.03,
      0,
    ]);
  }
  informationLeaf(
    folio,
    "Original inquiry flexible evergreen backing",
    1.37,
    1,
    0.035,
    teal,
    [0, -0.04, 0],
  );
  const history = new THREE.Group();
  history.position.set(-0.62, 0.16, 0);
  folio.add(history);
  for (let i = 0; i < 5; i++) {
    const leaf = informationLeaf(
      history,
      `Reply history pleat ${i}`,
      0.29,
      0.92,
      0.025,
      i % 2 ? steel : teal,
      [0.14 + i * 0.26, i % 2 ? 0.085 : 0.025, 0],
    );
    leaf.rotation.z = (i % 2 ? -1 : 1) * 0.25;
  }
  const reply = new THREE.Group();
  reply.position.set(-0.03, 0.42, 0);
  folio.add(reply);
  const wing = new THREE.Shape();
  wing.moveTo(-0.63, -0.43);
  wing.lineTo(0.57, -0.34);
  wing.lineTo(0.67, 0.04);
  wing.lineTo(0.04, 0.43);
  wing.lineTo(-0.6, 0.37);
  wing.closePath();
  const response = section(
    reply,
    "Relevant reply sculpted information membrane",
    wing,
    0.032,
    [0, 0, 0],
    graphite,
    0.012,
  );
  response.rotation.x = -pi / 2;
  response.rotation.z = 0.13;
  tube(
    reply,
    "Response contextual folded seam",
    [
      [-0.62, 0.06, -0.41],
      [-0.12, 0.09, 0.0],
      [0.6, 0.17, 0.35],
    ],
    0.014,
    bronze,
  );
  const next = new THREE.Shape();
  next.moveTo(-0.66, -0.46);
  next.lineTo(0.64, -0.4);
  next.quadraticCurveTo(0.79, -0.25, 0.66, -0.1);
  next.lineTo(0.58, 0.43);
  next.lineTo(-0.66, 0.46);
  next.closePath();
  const aperture = new THREE.Path();
  aperture.moveTo(-0.48, -0.28);
  aperture.lineTo(-0.48, 0.27);
  aperture.lineTo(0.4, 0.25);
  aperture.lineTo(0.48, -0.23);
  aperture.closePath();
  next.holes.push(aperture);
  const nextLeaf = section(
    folio,
    "Agreed next step open registration frame",
    next,
    0.042,
    [0.03, 0.7, 0.01],
    bone,
    0.018,
  );
  nextLeaf.rotation.x = -pi / 2;
  nextLeaf.rotation.z = 0.14;
  solid(
    folio,
    "Next step projecting witness",
    [0.08, 0.045, 0.19],
    [0.72, 0.77, -0.26],
    copper,
    0.012,
  );
  const binding = new THREE.Group();
  binding.position.set(-0.56, 1.13, 0.4);
  context.add(binding);
  const band = new THREE.Shape();
  band.moveTo(0, 0);
  band.lineTo(0.07, 0);
  band.lineTo(0.07, 0.92);
  band.bezierCurveTo(0.09, 1.1, 0.25, 1.17, 0.4, 1.18);
  band.lineTo(1.28, 1.27);
  band.lineTo(1.29, 1.34);
  band.lineTo(0.36, 1.25);
  band.bezierCurveTo(0.11, 1.21, 0, 1.12, 0, 0.91);
  band.closePath();
  for (const z of [-0.39, 0.39]) {
    section(binding, "Narrow curved context binding band", band, 0.065, [0, 0, z], copper, 0.016);
    const socket = mesh(
      binding,
      "Context binding pivot socket",
      new THREE.CylinderGeometry(0.12, 0.12, 0.1, 32),
      graphite,
      [0.02, 0.15, z],
    );
    socket.rotation.x = pi / 2;
    const pin = mesh(
      binding,
      "Context pin satin end",
      new THREE.CylinderGeometry(0.057, 0.057, 0.13, 24),
      steel,
      [0.02, 0.15, z],
    );
    pin.rotation.x = pi / 2;
  }
  beam(
    binding,
    "Context integral hinge axle",
    [0.02, 0.15, -0.48],
    [0.02, 0.15, 0.48],
    0.035,
    steel,
  );
  const alignment = new THREE.Group();
  alignment.position.set(0.99, 1.2, 0.39);
  context.add(alignment);
  for (const z of [-0.36, 0.36]) {
    profile(
      alignment,
      "Curved context alignment follower",
      [
        [0, 0],
        [0.12, 0],
        [0.12, 0.46],
        [0.02, 0.61],
        [-0.03, 0.57],
        [0.035, 0.4],
      ],
      0.065,
      [0, 0, z],
      graphite,
      0.012,
    );
    const contact = mesh(
      alignment,
      "Context registration contact roller",
      new THREE.CylinderGeometry(0.06, 0.06, 0.12, 24),
      teal,
      [-0.015, 0.51, z],
    );
    contact.rotation.x = pi / 2;
  }

  // The receiving court is carved and terminal, connected only to Context.
  ribbon(
    root,
    "Context to receiving court base",
    [
      [-1.2, 0.51, 2.19],
      [-2.5, 0.47, 2.44],
      [-4.1, 0.41, 2.26],
    ],
    1.4,
    0.26,
    deep,
  );
  const court = new THREE.Group();
  court.position.set(-4.18, 0.44, 2.22);
  court.rotation.y = 0.2;
  root.add(court);
  const courtShape = new THREE.Shape();
  courtShape.moveTo(-1.02, 0);
  courtShape.bezierCurveTo(-1.05, 0.5, -0.87, 1.1, -0.61, 1.13);
  courtShape.quadraticCurveTo(-0.46, 1.08, -0.56, 0.95);
  courtShape.bezierCurveTo(-0.71, 0.79, -0.79, 0.51, -0.73, 0.19);
  courtShape.lineTo(0.91, 0.19);
  courtShape.lineTo(0.91, 0);
  courtShape.closePath();
  section(court, "Terminal continuous receiving shell", courtShape, 1.45, [0, 0, 0], bone, 0.06);
  solid(
    court,
    "Empty terminal court recessed cushion",
    [1.22, 0.07, 1.04],
    [0.07, 0.23, 0],
    graphite,
    0.035,
  );
  for (const z of [-0.73, 0.73]) {
    section(court, "Terminal shell edge reveal", courtShape, 0.025, [0, 0.005, z], steel, 0.008);
  }
  solid(
    court,
    "Single terminal receipt witness",
    [0.07, 0.05, 0.83],
    [-0.57, 0.31, 0],
    copper,
    0.015,
  );
  // Deliberately no onward line, exit, or automatic handoff.

  return {
    root,
    background: "#142623",
    ground: "#152522",
    key: "#fff0d7",
    fill: "#a7c7ca",
    exposure: 1.05,
    views: [
      {
        id: "overview",
        label: "Whole instrument",
        position: [8.7, 7.5, 16.1],
        target: [-0.5, 1.65, 0.65],
        note: "One asymmetrical body. Higher correspondence stops at closed Consent; the lower return folds toward the binding crescent and a terminal court.",
      },
      {
        id: "consent",
        label: "Closed permission seam",
        position: [5.3, 4.9, 7.4],
        target: [0, 2.05, -0.65],
        note: "Two interlocking enamel leaves and a stowed span block the only onward route. Opening requires the explicit illustrative approval control.",
      },
      {
        id: "context",
        label: "Binding crescent",
        position: [4.5, 4.7, 8.4],
        target: [-0.94, 1.8, 2.12],
        note: "Four material layers stay registered inside a curved copper spine. A supported alignment surface prepares locally without assembling or sending a record.",
      },
      {
        id: "handoff",
        label: "The terminal court",
        position: [-8.1, 4.5, 8.1],
        target: [-3, 1.2, 2.2],
        note: "The inward return ends in one connected, empty receiving court. Context has a destination, with no onward mechanism or implied sale.",
      },
    ],
    update(time, approval) {
      const permitted = THREE.MathUtils.clamp(approval, 0, 1);
      consentPins.forEach((pins, i) => {
        pins.position.z = (i ? 1 : -1) * (0.46 + permitted * 0.62);
      });
      gates[0].position.z = -0.49 - permitted * 0.79;
      gates[1].position.z = 0.49 + permitted * 0.79;
      bridge.rotation.z = (-pi / 2) * (1 - permitted);
      archiveRegister.position.z = 0.24 + cycle(time, 8.7, 0) * 0.17;
      reading.rotation.z = cycle(time, 10.1, 3.8) * 0.11;
      shutters.forEach((shutter, i) => {
        shutter.rotation.x =
          -cycle(time, [6.9, 9.3, 11.7][i], i * 2.4 + 1.4) * [0.31, 0.44, 0.25][i];
      });
      alignment.position.x = 0.99 - cycle(time, 12.4, 5.5) * 0.12;
    },
  };
}
