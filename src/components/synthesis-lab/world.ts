import * as THREE from "three";
import { makeMaterials } from "./materials";
import {
  axle,
  block,
  canopy,
  consolidate,
  kineticPulse,
  polygon,
  ribbon,
  section,
  slab,
  strut,
  type Point,
} from "./geometry";

import { views } from "./views";

export function createWorld() {
  const root = new THREE.Group(),
    fabric = new THREE.Group(),
    motion = new THREE.Group();
  root.name = "Recovery Atelier architectural synthesis";
  root.add(fabric, motion);
  const m = makeMaterials();
  const pi = Math.PI;

  // Three connected ground-bearing landforms leave a real central void.
  // Their edges are plan geometry, not a common tabletop plinth.
  const west: [number, number][] = [
    [-9, -4.5],
    [-7.4, -5.5],
    [-3.5, -5.1],
    [-1.7, -4.3],
    [-1.7, -2.05],
    [-3.5, -1.85],
    [-4.4, 0.15],
    [-6.5, 0.8],
    [-9, 0.1],
  ];
  slab(fabric, "Archive mineral ground", west, 1.55, 1.5, m.stone, 0.08);
  slab(fabric, "Archive basalt upper stratum", west, 1.69, 0.1, m.basalt, 0.025);
  slab(fabric, "Archive honed working terrace", west, 1.9, 0.18, m.chalk, 0.035);
  // Narrow reveals give material thickness a readable scale.
  for (const x of [-8.1, -6.2, -4.3])
    block(
      fabric,
      "Mineral construction joint",
      [0.022, 1.18, 0.015],
      [x, 0.7, 0.12],
      m.bronze,
      0.002,
    );
  const east: [number, number][] = [
    [1.45, -4.8],
    [3.2, -5.7],
    [7.4, -5.2],
    [9.3, -3.7],
    [8.8, -1.55],
    [6.7, -1.0],
    [4.4, -1.5],
    [1.45, -2.0],
  ];
  slab(fabric, "Correspondence terrace foundation", east, 1.25, 1.2, m.stone, 0.07);
  const front: [number, number][] = [
    [-6.7, 2.5],
    [-4.0, 1.8],
    [-1.0, 1.45],
    [2.8, 0.7],
    [5.6, 1.4],
    [5.4, 3.7],
    [2.7, 5.2],
    [-0.6, 4.8],
    [-3.2, 5.6],
    [-6.3, 4.9],
  ];
  slab(fabric, "Context and receiving mineral terrain", front, 0.76, 0.72, m.stone, 0.08);
  slab(fabric, "Context upper honed stratum", front, 0.88, 0.1, m.chalk, 0.025);
  // An open-ended, stone-sided approach joins Archive to human review.
  ribbon(
    fabric,
    "Considered upper route",
    [
      [-7.7, 2, -2.9],
      [-5.7, 2.2, -2.5],
      [-3.7, 2.7, -2.7],
      [-1.7, 3, -3.15],
    ],
    1.08,
    0.3,
    m.chalk,
  );
  ribbon(
    fabric,
    "Upper route dark soffit",
    [
      [-7.7, 1.7, -2.9],
      [-5.7, 1.9, -2.5],
      [-3.7, 2.4, -2.7],
      [-1.7, 2.7, -3.15],
    ],
    1.14,
    0.12,
    m.basalt,
  );

  // Archive: a carved, open fan of niches. Indexed folios stay in their own sockets.
  const archiveWall = new THREE.Shape();
  archiveWall.moveTo(-9.1, 0);
  archiveWall.lineTo(-9.1, 2.1);
  archiveWall.bezierCurveTo(-8.65, 3.25, -6.8, 3.7, -5.35, 2.8);
  archiveWall.lineTo(-5.35, 2.25);
  archiveWall.bezierCurveTo(-6.6, 2.8, -8.2, 2.65, -8.55, 1.8);
  archiveWall.lineTo(-8.55, 0);
  archiveWall.closePath();
  section(fabric, "Carved Archive shelter", archiveWall, 2.1, [0, 1.8, -3.7], m.stone, 0.065);
  section(
    fabric,
    "Archive inner mineral reveal",
    archiveWall,
    0.06,
    [0, 1.8, -2.62],
    m.bronze,
    0.012,
  );
  const folios: { g: THREE.Group; y: number; z: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const x = -8.35 + i * 0.47,
      z = -3.85 + i * 0.16,
      y = 2.08 + i * 0.035;
    block(fabric, "Archive socket", [0.4, 0.18, 1.3], [x, y - 0.08, z], m.graphite, 0.03);
    block(
      fabric,
      "Archive registration upright",
      [0.065, 1.45, 0.1],
      [x - 0.19, y + 0.62, z - 0.57],
      m.enamel,
    );
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.z = -0.12;
    motion.add(g);
    const folio = block(
      g,
      "Stored ivory folio",
      [0.21, 1.27, 0.83],
      [0, 0.66, 0],
      i % 3 === 0 ? m.darkPaper : m.paper,
      0.025,
    );
    folio.rotation.y = -0.12;
    block(g, "Embossed archival spine", [0.035, 1.14, 0.06], [0.12, 0.66, 0.34], m.bronze, 0.007);
    for (let j = 0; j < 3; j++)
      block(
        g,
        "Folio edge layers",
        [0.012, 1.11, 0.7],
        [-0.065 + j * 0.04, 0.66, 0.01],
        m.chalk,
        0.002,
      );
    folios.push({ g, y, z });
  }
  // Rear faces have a recessed library rhythm instead of a plain model back.
  for (let i = 0; i < 5; i++)
    block(
      fabric,
      "Archive rear carved register",
      [0.43, 1.1, 0.04],
      [-8.3 + i * 0.55, 3.4, -4.78],
      m.basalt,
      0.018,
    );

  // Review has a sunken reading court, a maintained hold and a blind exclusion recess.
  const reviewShape = new THREE.Shape();
  reviewShape.moveTo(-1.55, 0);
  reviewShape.lineTo(-1.25, 2.3);
  reviewShape.lineTo(-0.5, 2.6);
  reviewShape.lineTo(1.4, 1.73);
  reviewShape.lineTo(1.6, 0);
  reviewShape.lineTo(0.98, 0);
  reviewShape.lineTo(0.79, 1.32);
  reviewShape.lineTo(-0.54, 1.93);
  reviewShape.lineTo(-0.88, 1.75);
  reviewShape.lineTo(-0.94, 0);
  reviewShape.closePath();
  section(
    fabric,
    "Review open cut stone shoulder",
    reviewShape,
    0.62,
    [-4.25, 2.12, -3.83],
    m.stone,
    0.06,
  );
  section(
    fabric,
    "Review inner enamel edge",
    reviewShape,
    0.045,
    [-4.25, 2.12, -3.49],
    m.enamel,
    0.008,
  );
  slab(
    fabric,
    "Review recessed floor",
    [
      [-5.7, -3.2],
      [-2.65, -3.2],
      [-2.65, -0.95],
      [-4.9, -0.45],
      [-5.7, -1.2],
    ],
    2.32,
    0.55,
    m.basalt,
    0.06,
  );
  const reading = new THREE.Group();
  reading.position.set(-4.22, 2.65, -1.9);
  motion.add(reading);
  for (const x of [-0.93, 0.93]) {
    strut(
      fabric,
      "Review reading support",
      [-4.22 + x, 2.3, -2.5],
      [-4.22 + x, 2.68, -1.9],
      0.085,
      m.graphite,
    );
    axle(reading, [x, 0, 0], 0.14, 0.22, m.copper);
  }
  block(reading, "Pivoted review reading surface", [1.9, 0.15, 1.25], [0, 0.06, 0], m.teal, 0.06);
  block(reading, "Illustrative review folio", [1.2, 0.07, 0.84], [-0.12, 0.18, 0], m.paper, 0.025);
  const reviewRegister = block(
    reading,
    "Local reading register",
    [0.065, 0.13, 0.92],
    [0.65, 0.2, 0],
    m.copper,
    0.015,
  );
  block(fabric, "Human hold recessed seat", [0.8, 0.16, 1.1], [-2.86, 2.49, -1.49], m.graphite);
  block(fabric, "Held record", [0.6, 0.1, 0.83], [-2.86, 2.61, -1.49], m.darkPaper);
  block(
    fabric,
    "Maintained human hold shoulder",
    [0.82, 0.33, 0.15],
    [-2.86, 2.72, -1.03],
    m.bronze,
  );
  block(fabric, "Exclusion blind recess", [0.92, 0.12, 0.83], [-5.29, 2.43, -0.84], m.graphite);
  block(fabric, "Terminal exclusion wall", [1.04, 0.83, 0.23], [-5.29, 2.83, -0.3], m.stone);
  block(
    fabric,
    "Excluded illustrative leaf",
    [0.59, 0.07, 0.53],
    [-5.29, 2.53, -0.82],
    m.darkPaper,
  );

  // Consent has ground-bearing abutments, an actual gap and articulated interlocking leaves.
  // No ambient clock can change permission. Only the explicit approval input drives this assembly.
  for (const z of [-4.55, -1.8]) {
    const support = polygon([
      [-1.92, 0],
      [-1.73, 5.65],
      [-0.9, 6.2],
      [-0.43, 5.82],
      [-0.66, 0],
    ]);
    section(fabric, "Consent tapered mineral abutment", support, 0.57, [0, 0.05, z], m.stone, 0.06);
    section(
      fabric,
      "Consent abutment outer cut",
      polygon([
        [-1.63, 0],
        [-1.48, 5.6],
        [-1.21, 5.81],
        [-1.07, 0],
      ]),
      0.035,
      [0, 0.08, z + 0.31],
      m.basalt,
      0.008,
    );
  }
  block(fabric, "Consent west landing", [0.72, 0.32, 2.65], [-1.63, 2.85, -3.15], m.enamel);
  block(fabric, "Consent east landing", [0.66, 0.32, 2.65], [1.53, 2.85, -3.15], m.enamel);
  const gateShape = polygon([
    [0, 0],
    [1.34, 0],
    [1.34, 1.55],
    [1.52, 1.55],
    [1.52, 2.48],
    [1.34, 2.48],
    [1.34, 3.12],
    [0.1, 3.3],
  ]);
  const gates: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(-0.86, 3.03, -3.15 + side * 1.39);
    g.rotation.y = side === 1 ? pi / 2 : -pi / 2;
    motion.add(g);
    const complementaryLeaf =
      side === 1
        ? polygon([
            [0, 0],
            [1.34, 0],
            [1.34, 1.5],
            [1.2, 1.5],
            [1.2, 2.53],
            [1.34, 2.53],
            [1.34, 3.12],
            [0.1, 3.3],
          ])
        : gateShape;
    section(g, "Interlocking Consent leaf", complementaryLeaf, 0.28, [0, 0, 0], m.enamel, 0.025);
    section(
      g,
      "Consent inset face",
      polygon([
        [0.2, 0.24],
        [1.1, 0.24],
        [1.1, 2.8],
        [0.2, 2.95],
      ]),
      0.025,
      [0, 0, 0.163],
      m.basalt,
      0.02,
    );
    block(g, "Consent copper seam", [0.043, 2.84, 0.04], [1.27, 1.56, 0.17], m.copper, 0.006);
    for (const y of [0.24, 2.9])
      strut(g, "Supported gate hinge", [0, y, -0.24], [0, y, 0.24], 0.13, m.nickel);
    gates.push(g);
  }
  const pins: THREE.Mesh[] = [];
  for (const z of [-4.43, -1.87]) {
    const pin = strut(
      motion,
      "Consent retaining pin",
      [-1.1, 4.65, z],
      [-0.51, 4.65, z],
      0.1,
      m.copper,
    );
    pins.push(pin);
    block(fabric, "Pin guide housing", [0.26, 0.3, 0.33], [-1.19, 4.65, z], m.graphite, 0.045);
  }
  const bridge = new THREE.Group();
  bridge.position.set(-1.28, 2.98, -3.15);
  motion.add(bridge);
  block(bridge, "Stowed permission span", [2.52, 0.2, 2.15], [1.26, -0.1, 0], m.chalk, 0.04);
  for (const z of [-0.98, 0.98]) {
    block(
      bridge,
      "Span edge graphite structure",
      [2.52, 0.21, 0.08],
      [1.26, -0.11, z],
      m.graphite,
      0.015,
    );
    block(bridge, "Span copper contact", [0.12, 0.035, 0.2], [2.42, 0.017, z], m.copper, 0.008);
  }
  for (const z of [-4.18, -2.12])
    strut(
      fabric,
      "Stowed bridge supported axle",
      [-1.36, 2.99, z],
      [-1.1, 2.99, z],
      0.13,
      m.bronze,
    );

  // Follow-up: one terraced gallery, with three differently recessed correspondence bays.
  const galleryPlan: [number, number][] = [
    [1.78, -4.52],
    [3.25, -5.14],
    [7.2, -4.68],
    [8.82, -3.65],
    [8.4, -1.72],
    [6.5, -1.61],
    [4.6, -2.05],
    [1.78, -2.05],
  ];
  slab(fabric, "Elevated correspondence gallery", galleryPlan, 3.03, 0.36, m.chalk, 0.055);
  slab(fabric, "Gallery continuous folded soffit", galleryPlan, 2.66, 0.15, m.enamel, 0.025);
  const roofPath: Point[] = [
    [1.75, 5.28, -3.56],
    [3.5, 5.89, -3.84],
    [5.5, 6.05, -3.56],
    [7.35, 5.67, -3.05],
    [9.05, 4.94, -2.7],
  ];
  const roofSurface = canopy(fabric, roofPath, 2.65, 0.24, m.stone);
  canopy(fabric, roofPath, 2.61, 0.045, m.enamel, -0.246);
  const bayData = [
    { x: 2.95, z: -3.48, w: 1.8, h: 2.55, turn: -0.05 },
    { x: 5.15, z: -3.37, w: 1.92, h: 2.9, turn: -0.13 },
    { x: 7.38, z: -2.94, w: 1.78, h: 2.48, turn: -0.32 },
  ];
  const shutters: THREE.Group[] = [],
    registers: THREE.Mesh[] = [];
  for (let i = 0; i < bayData.length; i++) {
    const b = bayData[i];
    const bay = new THREE.Group();
    bay.position.set(b.x, 3.05, b.z);
    bay.rotation.y = b.turn;
    fabric.add(bay);
    const buttress = polygon([
      [-0.14, -2.95],
      [0.42, -2.95],
      [0.67, 0.2],
      [0.57, b.h - 0.29],
      [0.13, b.h - 0.07],
      [-0.14, b.h - 0.26],
    ]);
    const rearFold = section(
      bay,
      "Gallery load-bearing rear fold",
      buttress,
      b.w * 0.84,
      [0, 0, -0.87],
      m.basalt,
      0.045,
    );
    rearFold.rotation.y = pi / 2;
    // Fit the actual bearing edge to the swept soffit, rather than independent guessed heights.
    fabric.updateMatrixWorld(true);
    const positions = rearFold.geometry.getAttribute("position");
    const ray = new THREE.Raycaster();
    const point = new THREE.Vector3();
    for (let v = 0; v < positions.count; v++) {
      if (positions.getY(v) < b.h - 0.4) continue;
      point.fromBufferAttribute(positions, v).applyMatrix4(rearFold.matrixWorld);
      ray.set(new THREE.Vector3(point.x, 20, point.z), new THREE.Vector3(0, -1, 0));
      const hit = ray.intersectObject(roofSurface, false)[0];
      if (!hit) continue;
      point.y = hit.point.y - 0.23;
      rearFold.worldToLocal(point);
      positions.setXYZ(v, point.x, point.y, point.z);
    }
    positions.needsUpdate = true;
    rearFold.geometry.computeVertexNormals();
    rearFold.geometry.computeBoundingSphere();
    block(
      bay,
      "Recessed correspondence lining",
      [b.w - 0.12, b.h - 0.36, 0.16],
      [0, (b.h - 0.36) / 2, -0.64],
      i === 1 ? m.teal : m.enamel,
      0.07,
    );
    block(bay, "Correspondence working stone", [b.w - 0.2, 0.19, 1.3], [0, 0.25, 0.1], m.chalk);
    const shutter = new THREE.Group();
    shutter.position.set(b.x, 3.05 + b.h - 0.47, b.z + 0.62);
    shutter.rotation.y = b.turn;
    motion.add(shutter);
    block(
      shutter,
      "Hinged correspondence shutter",
      [b.w - 0.25, 0.76, 0.065],
      [0, -0.38, 0],
      i === 1 ? m.teal : m.enamel,
      0.035,
    );
    for (const x of [-b.w / 2 + 0.2, b.w / 2 - 0.2]) {
      strut(shutter, "Shutter hinge pin", [x - 0.1, 0, 0], [x + 0.1, 0, 0], 0.065, m.copper);
      block(shutter, "Shutter visible edge", [0.027, 0.66, 0.09], [x, -0.37, 0], m.nickel, 0.004);
    }
    const reg = block(
      motion,
      "Correspondence registration tongue",
      [1.08, 0.075, 0.55],
      [b.x, 3.42, b.z + 0.08],
      m.paper,
      0.02,
    );
    reg.rotation.y = b.turn;
    shutters.push(shutter);
    registers.push(reg);
    // One smoked, side-mounted insert reveals depth without hiding the mechanism.
    if (i === 1)
      block(
        bay,
        "Smoked architectural side insert",
        [0.035, 1.3, 1.4],
        [b.w / 2 - 0.07, 0.95, 0.12],
        m.glass,
        0.006,
      ).castShadow = false;
  }
  // The upper outbound working strip stops at the reply descent. It never loops to Archive.
  ribbon(
    fabric,
    "Approved gallery route",
    [
      [1.86, 3.1, -3.1],
      [3.8, 3.1, -2.6],
      [5.9, 3.1, -2.4],
      [8.1, 3.1, -2.2],
    ],
    0.44,
    0.06,
    m.graphite,
  );

  // Lower return: a wide structural channel with an exposed descent at the far end.
  const returnPoints: Point[] = [
    [8.1, 2.91, -1.87],
    [8.8, 2.38, -0.45],
    [8.5, 1.38, 1.65],
    [6.3, 1.2, 3.1],
    [4.2, 1.2, 3.1],
    [3.05, 1.24, 2.4],
  ];
  ribbon(fabric, "Distinct lower return mineral channel", returnPoints, 1.12, 0.28, m.stone);
  ribbon(
    fabric,
    "Inbound recessed graphite bed",
    returnPoints.map(([x, y, z]) => [x, y + 0.028, z] as Point),
    0.67,
    0.04,
    m.graphite,
  );
  // Modest supports have broad, grounded feet and tapered structural tops.
  for (const [x, y, z] of [
    [8.7, 1.25, 0.6],
    [7.0, 0.6, 2.8],
    [4.75, 0.6, 3.14],
  ]) {
    const s = polygon([
      [-0.5, -y],
      [0.54, -y],
      [0.29, y - 0.18],
      [-0.22, y - 0.18],
    ]);
    section(fabric, "Return mineral pier", s, 0.65, [x, y, z], m.basalt, 0.04);
  }
  const returnGuide = block(
    motion,
    "Inbound local registration witness",
    [0.12, 0.11, 0.64],
    [6.25, 1.32, 3.12],
    m.copper,
    0.018,
  );

  // Context is the principal chamber: two substantial, open, swept mineral blades.
  // The diagonal void remains open from both fronts and the reverse inspection view.
  const wing = new THREE.Shape();
  wing.moveTo(-1.5, 0);
  wing.lineTo(-1.75, 3.25);
  wing.bezierCurveTo(-1.92, 4.8, -0.1, 6.8, 1.13, 7.08);
  wing.lineTo(3.66, 5.45);
  wing.lineTo(3.4, 4.97);
  wing.lineTo(1.15, 6.17);
  wing.bezierCurveTo(-0.13, 5.43, -0.73, 4.3, -0.54, 3.12);
  wing.lineTo(0.25, 0.14);
  wing.lineTo(-0.34, 0);
  wing.closePath();
  const chamber = new THREE.Group();
  chamber.position.set(1.65, 0.91, 0.8);
  chamber.rotation.y = -0.23;
  fabric.add(chamber);
  section(chamber, "Context swept mineral buttress", wing, 0.64, [-0.8, 0, -0.75], m.stone, 0.075);
  section(chamber, "Context enamel inner reveal", wing, 0.055, [-0.8, 0, -0.38], m.enamel, 0.012);
  const counter = section(
    chamber,
    "Low counterfold grounding Context",
    polygon([
      [-0.22, 0],
      [1.1, 0],
      [0.65, 2.45],
      [0.15, 2.66],
      [-0.15, 2.3],
    ]),
    0.6,
    [2.35, 0, 0.38],
    m.basalt,
    0.06,
  );
  counter.rotation.y = 0.15;
  // Open ribs follow the cantilever and have grounded bearings, not floating arches.
  const rib = new THREE.Shape();
  rib.moveTo(-1.35, 0.12);
  rib.lineTo(-1.57, 3.3);
  rib.bezierCurveTo(-1.7, 4.77, 0.04, 6.57, 1.15, 6.86);
  rib.lineTo(3.48, 5.38);
  rib.lineTo(3.43, 5.22);
  rib.lineTo(1.14, 6.66);
  rib.bezierCurveTo(0.05, 6.31, -1.5, 4.71, -1.37, 3.29);
  rib.lineTo(-1.15, 0.12);
  rib.closePath();
  for (const z of [-0.45, 0.28])
    section(
      chamber,
      "Supported cantilever graphite rib",
      rib,
      0.075,
      [-0.8, 0, z],
      m.graphite,
      0.012,
    );
  for (const p of [
    [-2.2, 1.15],
    [-2.32, 3.1],
    [-1.64, 4.9],
    [-0.25, 6.31],
    [1.65, 6.0],
  ])
    strut(chamber, "Context cross-tie", [p[0], p[1], -1.12], [p[0], p[1], 0.48], 0.05, m.bronze);
  // Mineral bed and an inset enamel well have a broad physical connection to the terrain.
  slab(
    fabric,
    "Context receiving dais",
    [
      [-0.7, 1.1],
      [1.4, 0.8],
      [3.9, 1.5],
      [3.8, 3.4],
      [1.5, 4.1],
      [-0.8, 3.6],
    ],
    1.28,
    0.38,
    m.basalt,
    0.07,
  );
  slab(
    fabric,
    "Context honed inner bed",
    [
      [-0.33, 1.55],
      [1.4, 1.2],
      [3.4, 1.76],
      [3.4, 3.07],
      [1.4, 3.62],
      [-0.36, 3.18],
    ],
    1.39,
    0.1,
    m.chalk,
    0.035,
  );
  const loom = new THREE.Group();
  loom.position.set(1.6, 1.52, 2.4);
  loom.rotation.y = -0.22;
  motion.add(loom);
  block(
    loom,
    "Context supported spine housing",
    [2.75, 0.33, 0.67],
    [0, 0.1, -0.67],
    m.graphite,
    0.07,
  );
  strut(
    loom,
    "Common information-leaf hinge",
    [-1.6, 0.36, -0.66],
    [1.6, 0.36, -0.66],
    0.1,
    m.nickel,
  );
  for (const x of [-1.3, 1.3]) {
    axle(loom, [x, 0.36, -0.66], 0.26, 0.28, m.bronze).rotation.y = pi / 2;
    strut(
      loom,
      "Context transverse registration shaft",
      [x, 0.36, -0.78],
      [x, 0.36, 0.89],
      0.085,
      m.nickel,
    );
  }
  const information: THREE.Group[] = [];
  const leafNames = [
    "Original inquiry",
    "Relevant reply history",
    "Relevant response context",
    "Agreed next step",
  ];
  for (let i = 0; i < 4; i++) {
    const leaf = new THREE.Group();
    leaf.position.set(0, 0.32 + i * 0.1, -0.66);
    loom.add(leaf);
    const s = new THREE.Shape();
    s.moveTo(-1.13, 0);
    s.lineTo(1.13, 0);
    s.lineTo(1.26, 1.46);
    s.quadraticCurveTo(0.7, 1.7, 0, 1.64);
    s.lineTo(-1.26, 1.46);
    s.closePath();
    const paper = section(
      leaf,
      leafNames[i],
      s,
      0.055,
      [0, 0, 0],
      i === 2 ? m.darkPaper : i === 3 ? m.teal : m.paper,
      0.02,
    );
    paper.rotation.x = pi / 2;
    // Embossed lines and folded spines are real geometry, not fabricated record contents.
    for (let j = 0; j < 5; j++)
      block(
        leaf,
        "Information embossed register",
        [1.48 - j * 0.1, 0.008, 0.012],
        [0, 0.038, 0.36 + j * 0.16],
        i === 3 ? m.darkPaper : m.chalk,
        0.002,
      );
    for (const x of [-1.14, 1.14])
      block(
        leaf,
        "Information support edge",
        [0.035, 0.045, 1.47],
        [x, 0.005, 0.72],
        m.nickel,
        0.006,
      );
    leaf.rotation.x = -(0.1 + i * 0.28);
    information.push(leaf);
  }
  const binding = new THREE.Group();
  binding.position.set(0, 0.35, -0.69);
  loom.add(binding);
  // Two shaped copper arms share a real transverse axle. The assembly stays registered.
  const bindingShape = new THREE.Shape();
  bindingShape.moveTo(0, 0);
  bindingShape.lineTo(0.2, 0);
  bindingShape.lineTo(0.2, 1.44);
  bindingShape.quadraticCurveTo(0.35, 2.18, 1.03, 2.3);
  bindingShape.lineTo(1.78, 2.4);
  bindingShape.lineTo(1.82, 2.55);
  bindingShape.lineTo(1.02, 2.47);
  bindingShape.quadraticCurveTo(0.1, 2.37, 0, 1.5);
  bindingShape.closePath();
  for (const x of [-1.43, 1.43]) {
    const arm = section(
      binding,
      "Articulated copper binding arm",
      bindingShape,
      0.09,
      [x, 0, 0],
      m.copper,
      0.022,
    );
    arm.rotation.y = -pi / 2;
    axle(binding, [x, 0.1, 0.02], 0.16, 0.22, m.nickel).rotation.y = pi / 2;
  }
  strut(
    binding,
    "Context binding crosshead",
    [-1.43, 2.46, 1.7],
    [1.43, 2.46, 1.7],
    0.07,
    m.copper,
  );
  const aligners = [-1, 1].map((side) =>
    block(
      loom,
      "Context registering guide",
      [0.12, 0.22, 1.06],
      [side * 1.51, 0.18, 0.23],
      m.bronze,
      0.025,
    ),
  );

  // An inward, terminating stone apron joins Context to the human court.
  ribbon(
    fabric,
    "Terminal handoff apron",
    [
      [0.05, 1.12, 3.54],
      [-1.5, 1.02, 4.0],
      [-3.5, 1.01, 3.85],
    ],
    1.27,
    0.25,
    m.chalk,
  );
  const salesShape = new THREE.Shape();
  salesShape.moveTo(-6.65, 2.7);
  salesShape.bezierCurveTo(-7.1, 4.6, -5.95, 5.62, -4.3, 5.6);
  salesShape.lineTo(-3.5, 5.15);
  salesShape.lineTo(-3.6, 4.65);
  salesShape.bezierCurveTo(-5.9, 5.13, -6.12, 4.22, -5.95, 2.75);
  salesShape.closePath();
  const sales = section(
    fabric,
    "Terminal receiving court mineral wall",
    salesShape,
    1.55,
    [0, 1.48, 0],
    m.stone,
    0.06,
  );
  sales.rotation.x = pi / 2;
  slab(
    fabric,
    "Sales receiving court floor",
    [
      [-6.5, 2.7],
      [-3.3, 2.8],
      [-3.1, 4.7],
      [-4.5, 5.25],
      [-6.3, 4.7],
    ],
    1.04,
    0.17,
    m.chalk,
    0.035,
  );
  block(
    fabric,
    "Empty terminal receiving inlay",
    [1.95, 0.075, 1.18],
    [-4.68, 1.13, 3.82],
    m.enamel,
    0.09,
  );
  block(
    fabric,
    "Single terminal copper stop",
    [0.09, 0.18, 1.08],
    [-5.62, 1.22, 3.82],
    m.copper,
    0.02,
  );
  // No exit, track or selling mechanism follows this point.

  consolidate(fabric);
  const report = { staticMeshes: fabric.children.length, materialFamilies: 6 };
  const update = (time: number, approval: number) => {
    folios.forEach(({ g, y, z }, i) => {
      const pulse = kineticPulse(time, 8.7 + i * 0.73, i * 2.3);
      g.position.y = y + pulse * (i % 2 ? 0.11 : 0.21);
      g.position.z = z + pulse * 0.16;
    });
    const r = kineticPulse(time, 9.8, 3.4);
    reading.rotation.x = -0.1 - r * 0.16;
    reviewRegister.position.x = 0.65 - kineticPulse(time, 9.8, 1.9) * 0.19;
    shutters.forEach((s, i) => {
      s.rotation.x =
        -kineticPulse(time, [7.1, 10.2, 12.9][i], [0.5, 4.3, 8.1][i]) * [0.62, 0.86, 0.51][i];
      registers[i].position.z =
        bayData[i].z + 0.08 + kineticPulse(time, [7.1, 10.2, 12.9][i], [0.1, 3.9, 7.7][i]) * 0.22;
    });
    returnGuide.position.x = 6.25 - kineticPulse(time, 11.7, 6.3) * 0.33;
    const register = kineticPulse(time, 13.1, 4.7);
    aligners.forEach((g, i) => (g.position.x = (i ? 1 : -1) * (1.51 - register * 0.13)));
    binding.rotation.x = -register * 0.055;
    information.forEach(
      (leaf, i) => (leaf.rotation.x = -(0.1 + i * 0.28) - kineticPulse(time, 13.1, 4.7) * 0.035),
    );
    const a = THREE.MathUtils.clamp(approval, 0, 1);
    const unlock = THREE.MathUtils.smootherstep(a, 0, 0.26);
    const open = THREE.MathUtils.smootherstep(a, 0.22, 0.74);
    const span = THREE.MathUtils.smootherstep(a, 0.66, 1);
    pins.forEach((p) => (p.position.x = -0.805 - unlock * 0.43));
    gates[0].rotation.y = -pi / 2 + open * 1.38;
    gates[1].rotation.y = pi / 2 - open * 1.38;
    bridge.rotation.z = (-(1 - span) * pi) / 2;
  };
  update(0, 0);
  return { root, views, update, report };
}
