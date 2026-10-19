import * as THREE from "three";
import { arcWall, beam, profile, solid, surface, tube } from "./kit";
import type { Study, Point } from "./types";

export function createCut(): Study {
  const root = new THREE.Group();
  const basalt = surface("#24342e", 0.86, 0.06, "stone");
  const limestone = surface("#b8ad96", 0.87, 0, "stone");
  const ivory = surface("#e9e1ce", 0.78, 0, "paper");
  const slate = surface("#364d45", 0.7, 0.12, "stone");
  const bronze = surface("#9b6649", 0.52, 0.72, "brushed");
  const graphite = surface("#242b2b", 0.58, 0.55, "brushed");
  const dark = surface("#121e1b", 0.91, 0, "stone");
  const section = (
    name: string,
    shape: THREE.Shape,
    depth: number,
    position: Point,
    material: THREE.Material,
  ) => {
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      steps: 1,
      curveSegments: 64,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelThickness: 0.025,
      bevelSize: 0.025,
    });
    geometry.translate(0, 0, -depth / 2);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };
  // Two nonconcentric cut masses make a ravine, not a closed circulation loop.
  arcWall(root, "archive hewn crescent", 2.25, 0.64, 2.45, 0.3, 2.5, [-2.65, 1.3, -0.35], basalt);
  arcWall(
    root,
    "mineral inner lining",
    1.87,
    0.11,
    1.65,
    0.32,
    2.42,
    [-2.65, 1.75, -0.35],
    limestone,
  );
  arcWall(root, "archive foot", 2.24, 0.83, 0.22, 0.3, 2.5, [-2.65, 0.2, -0.35], graphite);
  // Actual apertures cut through a shared mass, with a sheltered working ledge above.
  const carved = new THREE.Shape();
  carved.moveTo(-4.9, 0);
  carved.bezierCurveTo(-5.1, 1.5, -4.65, 2.95, -3.7, 3.18);
  carved.bezierCurveTo(-2.1, 3.51, -1.45, 2.83, -0.76, 2.6);
  carved.lineTo(-0.62, 0);
  carved.closePath();
  const aperture = new THREE.Path();
  aperture.moveTo(-4.25, 0.53);
  aperture.lineTo(-1.25, 0.53);
  aperture.lineTo(-1.34, 1.88);
  aperture.bezierCurveTo(-2.14, 2.71, -4.2, 2.74, -4.25, 1.46);
  aperture.closePath();
  carved.holes.push(aperture);
  section("carved archive retaining mass", carved, 0.42, [0, 0.02, -2.55], basalt);
  for (let i = 0; i < 11; i++) {
    const a = 0.4 + i * 0.23;
    const r = 2.59;
    beam(
      root,
      "radial stone construction seam",
      [-2.65 + Math.cos(a) * r, 0.2, -0.35 - Math.sin(a) * r],
      [-2.65 + Math.cos(a) * r, 2.48, -0.35 - Math.sin(a) * r],
      0.012,
      graphite,
    );
  }
  profile(
    root,
    "cut supporting geology",
    [
      [-5.05, 0],
      [-4.65, 0.72],
      [-3.2, 1],
      [-1.6, 0.55],
      [-0.2, 0.1],
      [-0.4, -0.2],
      [-4.8, -0.2],
    ],
    1.45,
    [0, 0.27, -0.9],
    basalt,
    0.06,
  );
  profile(
    root,
    "outbound elevated mass",
    [
      [-1.7, 0],
      [-1.5, 1.75],
      [-0.8, 2.65],
      [1.4, 2.65],
      [3.2, 2],
      [4.8, 1.4],
      [4.9, 0.5],
      [3.6, 0.4],
      [2.6, 1.3],
      [1.5, 1.85],
      [-0.5, 1.85],
      [-0.75, 0],
    ],
    0.72,
    [0, 0.15, -1.15],
    basalt,
    0.04,
  );
  profile(
    root,
    "honed upper edge",
    [
      [-1.5, 1.73],
      [-0.8, 2.61],
      [1.4, 2.61],
      [3.2, 1.96],
      [4.8, 1.36],
      [4.8, 1.49],
      [3.2, 2.09],
      [1.4, 2.74],
      [-0.8, 2.74],
      [-1.58, 1.8],
    ],
    0.76,
    [0, 0.15, -1.15],
    limestone,
    0.014,
  );
  // Archive leaves have deep visible spacing and a shared spine.
  const leaves: THREE.Group[] = [];
  for (let i = 0; i < 9; i++) {
    const a = 0.53 + i * 0.235;
    const g = new THREE.Group();
    g.position.set(-2.65 + Math.cos(a) * 1.62, 1.35, -0.35 - Math.sin(a) * 1.62);
    g.rotation.y = -a;
    solid(g, "archived history", [0.1, 1.2, 0.68], [0, 0, 0], i === 3 ? ivory : slate, 0.016);
    solid(g, "spine seam", [0.145, 0.035, 0.7], [0, -0.34, 0], graphite, 0.006);
    for (let line = 0; line < 3; line++)
      solid(
        g,
        "folio registration edge",
        [0.012, 0.018, 0.5],
        [0.06, -0.27 + line * 0.11, 0.03],
        limestone,
        0.003,
      );
    root.add(g);
    leaves.push(g);
  }
  // Review is a readable inhabited aperture, with one held recess and one blind end.
  arcWall(root, "review enclosing wall", 1.04, 0.3, 1.6, 0.3, 3.85, [-1.55, 1.37, 0.05], slate);
  const reading = solid(
    root,
    "review reading plane",
    [1.35, 0.09, 0.92],
    [-1.55, 1.22, 0.1],
    limestone,
    0.025,
  );
  reading.rotation.z = -0.08;
  for (let i = 0; i < 5; i++)
    beam(
      root,
      "radial reading lamella",
      [-2.1 + i * 0.2, 1.18, -0.25],
      [-2.1 + i * 0.2, 1.18, 0.49],
      0.017,
      graphite,
    );
  for (const x of [-2.17, -0.92])
    beam(root, "reading trunnion", [x, 1.05, 0.1], [x, 1.39, 0.1], 0.047, bronze);
  solid(root, "uncertain folio held", [0.48, 0.075, 0.65], [-1.98, 1.37, 0.25], ivory, 0.016);
  solid(root, "fixed human hold", [0.065, 0.31, 0.72], [-2.24, 1.43, 0.25], bronze, 0.015);
  solid(root, "exclusion blind pocket", [0.5, 0.12, 0.63], [-2.8, 0.67, 0.7], graphite, 0.02);
  solid(root, "exclusion terminal wall", [0.1, 0.53, 0.64], [-3.08, 0.91, 0.7], basalt, 0.02);
  // The high permission cleft. Two leaves physically meet; a bridge is vertical until explicit approval.
  const lock = new THREE.Group();
  lock.position.set(0.15, 2.02, -0.5);
  root.add(lock);
  arcWall(lock, "consent mineral cheek", 0.99, 0.3, 2.45, -0.15, 1.62, [0, 0.5, 0], limestone);
  arcWall(lock, "consent dark cheek", 0.99, 0.3, 2.45, 1.81, 1.61, [0, 0.5, 0], basalt);
  const gateA = profile(
    lock,
    "closed permission left",
    [
      [-0.75, -0.65],
      [-0.04, -0.65],
      [0.06, 0.1],
      [-0.04, 1.62],
      [-0.75, 1.62],
    ],
    0.22,
    [-0.03, 0, 0.3],
    graphite,
    0.025,
  );
  const gateB = profile(
    lock,
    "closed permission right",
    [
      [0.04, -0.65],
      [0.75, -0.65],
      [0.75, 1.62],
      [0.04, 1.62],
      [0.14, 0.1],
    ],
    0.22,
    [-0.03, 0, 0.3],
    slate,
    0.025,
  );
  solid(lock, "permission seam", [0.025, 1.8, 0.03], [0.03, 0.48, 0.425], bronze, 0.004);
  const bridge = new THREE.Group();
  bridge.position.set(0, -0.62, 0.43);
  lock.add(bridge);
  solid(bridge, "stowed passage", [1.25, 0.09, 1.45], [0, 0, 0.725], graphite, 0.02);
  bridge.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 4; i++)
    solid(lock, "joint inset", [0.05, 0.05, 0.26], [-0.53, 0.1 + i * 0.31, 0.37], bronze, 0.01);
  for (let i = 0; i < 7; i++) {
    const a = -0.03 + i * 0.22;
    beam(
      lock,
      "threshold reveal seam",
      [Math.cos(a) * 1.15, -0.65, -Math.sin(a) * 1.15],
      [Math.cos(a) * 1.15, 1.73, -Math.sin(a) * 1.15],
      0.009,
      graphite,
    );
  }
  // Correspondence is sheltered within a single sloped vault, not repeated tables.
  arcWall(root, "correspondence vault", 1.54, 0.17, 2.65, 0.18, 2.26, [3.04, 1.45, -0.25], slate);
  const shutters: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const group = new THREE.Group();
    group.position.set(2.22 + i * 0.68, 1.75 - i * 0.16, -0.15 - i * 0.21);
    root.add(group);
    const shutter = solid(
      group,
      "recessed correspondence leaf",
      [0.5, 0.64, 0.085],
      [0, 0.25, 0],
      i === 1 ? limestone : graphite,
      0.018,
    );
    shutter.rotation.y = -0.18;
    beam(group, "hinge", [-0.26, -0.08, 0], [-0.26, 0.6, 0], 0.032, bronze);
    for (let slat = 0; slat < 5; slat++)
      solid(
        group,
        "correspondence overlapping lamella",
        [0.48, 0.055, 0.035],
        [0, slat * 0.11, 0.055],
        graphite,
        0.008,
      );
    shutters.push(group);
  }
  // The return is a low open trough crossing forward, separated in height and direction.
  const returnPoints: Point[] = [
    [4.05, 0.85, -0.6],
    [4.35, 0.55, 0.4],
    [3.45, 0.43, 1.55],
    [1.8, 0.43, 2.05],
    [0.65, 0.47, 2.2],
  ];
  tube(root, "lower reply trough", returnPoints, 0.12, basalt);
  tube(
    root,
    "return inset",
    returnPoints.map(([x, y, z]) => [x, y + 0.115, z] as Point),
    0.028,
    bronze,
  );
  for (let i = 0; i < 7; i++) {
    const x = 1.2 + i * 0.44,
      z = 2.04 - (i / 6) ** 2 * 0.56;
    profile(
      root,
      "return ravine buttress",
      [
        [-0.13, 0],
        [0.17, 0],
        [0.09, 0.36],
        [-0.1, 0.4],
      ],
      0.32,
      [x, -0.04, z],
      dark,
      0.012,
    );
  }
  // Context's radial pleats are a bound folio, with fixed semantic layers.
  const folioRoot = new THREE.Group();
  folioRoot.position.set(0.05, 0.82, 2.12);
  root.add(folioRoot);
  arcWall(folioRoot, "context cradle", 1.25, 0.22, 0.5, 0.1, 2.55, [0, 0, 0], basalt);
  // Curved exterior bindings remain connected to the same four information leaves.
  for (const offset of [-0.25, 0.32]) {
    tube(
      folioRoot,
      "continuous folio bound spine",
      [
        [0.18, 0.17, offset],
        [0.06, 0.82, offset],
        [0.29, 1.63, offset],
        [0.64, 2.02, offset],
      ],
      0.03,
      bronze,
    );
  }
  const ribs: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Group();
    rib.rotation.z = -0.58 + i * 0.24;
    rib.position.set(-0.25 + i * 0.16, 0.14, -i * 0.12);
    profile(
      rib,
      ["original inquiry", "reply history", "response context", "agreed next step"][i],
      [
        [0, 0],
        [0.18, 1.45],
        [0.62, 2.1],
        [1.01, 1.9],
        [0.92, 0.18],
      ],
      0.045,
      [0, 0, 0],
      i % 2 ? ivory : limestone,
      0.02,
    );
    solid(rib, "folio spine", [0.045, 1.5, 0.12], [0.15, 0.8, 0], bronze, 0.009);
    for (let crease = 0; crease < 4; crease++)
      beam(
        rib,
        "context engraved fold",
        [0.23 + crease * 0.14, 0.31, 0.027],
        [0.27 + crease * 0.14, 1.48, 0.027],
        0.006,
        slate,
      );
    folioRoot.add(rib);
    ribs.push(rib);
  }
  arcWall(folioRoot, "binding arc", 0.56, 0.055, 0.13, -0.1, 3.3, [0.36, 0.48, -0.18], bronze);
  // A low, carved receiving niche terminates the return. There is no onward exit.
  arcWall(root, "receiving court", 1.2, 0.35, 1.05, 0.4, 3.75, [-2.58, 0.65, 2.55], limestone);
  solid(root, "receiving inlay", [1.27, 0.11, 1.17], [-2.58, 0.22, 2.55], dark, 0.08);
  for (let i = 0; i < 4; i++)
    solid(
      root,
      "completed context layer",
      [0.81, 0.045, 0.57],
      [-2.52, 0.35 + i * 0.055, 2.55],
      ivory,
      0.015,
    );
  solid(root, "single context binding", [0.12, 0.29, 0.61], [-2.52, 0.48, 2.55], bronze, 0.02);
  tube(
    root,
    "context to human handoff",
    [
      [-0.8, 0.35, 2.6],
      [-1.18, 0.31, 2.8],
      [-1.7, 0.3, 2.75],
    ],
    0.085,
    slate,
  );

  return {
    root,
    background: "#b5ada0",
    ground: "#a99d8b",
    key: "#fff0d8",
    fill: "#b4c6cc",
    exposure: 1.08,
    views: [
      {
        id: "overview",
        label: "Whole world",
        position: [10.1, 8, 13.4],
        target: [0, 1.6, 0.4],
        note: "A permission cleft rises above a deep, separate return. The completed folio settles into a carved terminal court.",
      },
      {
        id: "consent",
        label: "Consent",
        position: [5.5, 5.5, 7.8],
        target: [0.05, 2.45, -0.25],
        note: "Dense leaves close the cut. The passage remains stowed until you explicitly demonstrate illustrative approval.",
      },
      {
        id: "context",
        label: "Context + return",
        position: [5.5, 4.4, 8.5],
        target: [0.85, 1.35, 1.9],
        note: "A lower inbound trough reaches four bound information layers. Local registration demonstrates the folio's kinetic potential.",
      },
      {
        id: "handoff",
        label: "Human handoff",
        position: [-6, 4.2, 7.5],
        target: [-2.3, 0.8, 2.45],
        note: "The receiving court is a definitive end. Its complete packet is illustrative, not a customer record or a result.",
      },
    ],
    update(time, approval) {
      leaves.forEach((g, i) => {
        const p = (time * 0.17 + i * 0.19) % 1;
        const rise = p < 0.22 ? Math.sin((p / 0.22) * Math.PI) * 0.17 : 0;
        g.position.y = 1.35 + rise;
      });
      shutters.forEach((g, i) => {
        const p = (time / (5.7 + i * 1.3) + i * 0.34) % 1;
        const a = p < 0.5 ? Math.sin(p * 2 * Math.PI) : 0;
        g.rotation.y = a * (0.18 + i * 0.04);
      });
      ribs.forEach((g, i) => {
        const p = (time / 8.7 + i * 0.17) % 1;
        g.rotation.z = -0.58 + i * 0.24 + (p < 0.3 ? Math.sin((p / 0.3) * Math.PI) * 0.06 : 0);
      });
      gateA.position.x = -0.03 - approval * 0.75;
      gateB.position.x = -0.03 + approval * 0.75;
      bridge.rotation.x = (-(1 - approval) * Math.PI) / 2;
    },
  };
}
