import * as THREE from "three";
import { beam, profile, solid, surface, tube } from "./kit";
import type { Point, Study } from "./types";

// A tensioned archive with a cut upper passage and an independent lower return.
export function createSuspended(): Study {
  const root = new THREE.Group();
  root.name = "SuspendedArchive";
  const porcelain = surface("#dddccf", 0.82, 0.02, "stone");
  const chalk = surface("#eeeae0", 0.91, 0, "paper");
  const green = surface("#244d48", 0.63, 0.09, "enamel");
  const teal = surface("#628f87", 0.72, 0.06, "enamel");
  const graphite = surface("#253837", 0.65, 0.29, "brushed");
  const copper = surface("#a86942", 0.51, 0.65, "brushed");
  const darkPaper = surface("#54736b", 0.94, 0, "paper");
  const membrane = surface("#6b9b93", 0.83, 0.01, "paper");
  membrane.transparent = true;
  membrane.opacity = 0.32;
  membrane.depthWrite = false;
  membrane.side = THREE.DoubleSide;

  function ribbon(
    parent: THREE.Object3D,
    name: string,
    points: Point[],
    width: number,
    thickness: number,
    material: THREE.Material,
    segments = 70,
  ) {
    const curve = new THREE.CatmullRomCurve3(
      points.map((point) => new THREE.Vector3(...point)),
      false,
      "centripetal",
    );
    const vertices: number[] = [];
    const uv: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      for (const [across, down] of [
        [-1, 0],
        [1, 0],
        [-1, -1],
        [1, -1],
      ]) {
        vertices.push(
          p.x + side.x * width * across * 0.5,
          p.y + thickness * down,
          p.z + side.z * width * across * 0.5,
        );
        uv.push(t * 4, across > 0 ? 1 : 0);
      }
      if (i < segments) {
        const a = i * 4;
        for (const [j, k] of [
          [0, 1],
          [3, 2],
          [2, 0],
          [1, 3],
        ]) {
          indices.push(a + j, a + k, a + 4 + j, a + k, a + 4 + k, a + 4 + j);
        }
      }
    }
    indices.push(0, 2, 1, 1, 2, 3);
    const end = segments * 4;
    indices.push(end, end + 1, end + 2, end + 1, end + 3, end + 2);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function band(
    parent: THREE.Object3D,
    name: string,
    path: [number, number][],
    thickness: number,
    depth: number,
    position: Point,
    material: THREE.Material,
  ) {
    const curve = new THREE.CatmullRomCurve3(
      path.map(([x, y]) => new THREE.Vector3(x, y, 0)),
      false,
      "centripetal",
    );
    const outer: [number, number][] = [],
      inner: [number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const at = curve.getPoint(i / 48),
        tangent = curve.getTangent(i / 48);
      outer.push([at.x - (tangent.y * thickness) / 2, at.y + (tangent.x * thickness) / 2]);
      inner.push([at.x + (tangent.y * thickness) / 2, at.y - (tangent.x * thickness) / 2]);
    }
    return profile(
      parent,
      name,
      [...outer, ...inner.reverse()],
      depth,
      position,
      material,
      Math.min(thickness * 0.12, 0.008),
    );
  }

  function axle(
    parent: THREE.Object3D,
    name: string,
    position: Point,
    radius: number,
    length: number,
  ) {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 24), graphite);
    axle.name = name;
    axle.rotation.x = Math.PI / 2;
    axle.position.set(...position);
    axle.castShadow = true;
    parent.add(axle);
    for (const side of [-1, 1]) {
      const washer = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.3, 0.009, 6, 24), copper);
      washer.position.set(position[0], position[1], position[2] + side * length * 0.46);
      parent.add(washer);
    }
  }

  // Three unequal structural feet take the vault load. They are folds, not legs.
  profile(
    root,
    "ArchiveFoldFoundation",
    [
      [-5.35, 0.06],
      [-4.7, 0.06],
      [-4.48, 1.55],
      [-3.84, 3.05],
      [-3.63, 3.89],
      [-3.83, 4.05],
      [-4.24, 3.26],
      [-4.87, 1.55],
    ],
    0.64,
    [0, 0, -1.75],
    graphite,
    0.055,
  );
  profile(
    root,
    "DecisionFoldFoundation",
    [
      [-0.18, 0.06],
      [0.52, 0.06],
      [0.85, 1.62],
      [0.99, 3.12],
      [1.32, 4.47],
      [1.06, 4.58],
      [0.53, 3.15],
      [0.31, 1.64],
    ],
    0.46,
    [0, 0, -2.02],
    graphite,
    0.05,
  );
  profile(
    root,
    "CorrespondenceFoldFoundation",
    [
      [4.57, 0.06],
      [5.16, 0.06],
      [4.86, 1.72],
      [4.15, 3.38],
      [3.84, 3.94],
      [3.61, 3.88],
      [3.89, 3.1],
      [4.38, 1.52],
    ],
    0.64,
    [0, 0, -0.88],
    graphite,
    0.06,
  );

  const vault: Point[] = [
    [-4.96, 2.66, -1.08],
    [-4.05, 3.86, -1.44],
    [-2.22, 4.66, -1.65],
    [0.05, 4.82, -1.5],
    [2.25, 4.49, -1.08],
    [3.96, 3.8, -0.63],
    [4.73, 2.49, -0.46],
  ];
  ribbon(root, "PorcelainVault", vault, 0.31, 0.085, porcelain);
  const upperSpine = vault.map(([x, y, z]) => [x, y + 0.09, z - 0.21] as Point);
  ribbon(root, "GraphiteCompressionSpine", upperSpine, 0.14, 0.17, graphite);
  ribbon(
    root,
    "VaultUnderside",
    vault.map(([x, y, z]) => [x, y - 0.135, z] as Point),
    0.24,
    0.025,
    green,
  );
  // A shorter branching shell creates a real opening, not a closed orbit.
  ribbon(
    root,
    "SplitVaultWing",
    [
      [-3.83, 3.68, -1.23],
      [-2.73, 4.05, -0.34],
      [-1.15, 3.92, 0.31],
      [0.41, 3.45, 0.45],
      [1.49, 2.53, 0.46],
    ],
    0.19,
    0.06,
    porcelain,
  );
  tube(
    root,
    "VaultBranchBinding",
    [
      [-3.92, 3.67, -1.21],
      [-3.62, 3.89, -1.2],
      [-3.37, 4.04, -1.14],
    ],
    0.035,
    copper,
  );

  // Open interlaced roof anatomy ties the branching vaults together.
  const backRib = new THREE.CatmullRomCurve3(vault.map((v) => new THREE.Vector3(...v)));
  const frontRib = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.83, 3.68, -1.23),
    new THREE.Vector3(-2.73, 4.05, -0.34),
    new THREE.Vector3(-1.15, 3.92, 0.31),
    new THREE.Vector3(0.41, 3.45, 0.45),
    new THREE.Vector3(1.49, 2.53, 0.46),
  ]);
  for (let i = 0; i < 9; i++) {
    const a = backRib.getPoint(0.16 + i * 0.055);
    const b = frontRib.getPoint(0.06 + i * 0.104);
    const middle = a.clone().lerp(b, 0.48);
    middle.x -= 0.13;
    middle.y += 0.18;
    ribbon(
      root,
      `WovenVaultRib${i}`,
      [a.toArray() as Point, middle.toArray() as Point, b.toArray() as Point],
      i % 3 === 0 ? 0.11 : 0.055,
      0.026,
      i % 3 === 0 ? porcelain : graphite,
      32,
    );
    solid(root, "VaultTongueJoint", [0.11, 0.045, 0.14], a.toArray() as Point, graphite, 0.008);
  }
  // Splayed compression splines articulate the piers instead of painted blocks.
  for (const z of [-1.98, -1.52]) {
    tube(
      root,
      "ArchivePierSpline",
      [
        [-5.01, 0.13, z],
        [-4.73, 1.55, z],
        [-4.05, 3.29, z],
        [-3.72, 3.99, z],
      ],
      0.032,
      porcelain,
    );
  }
  for (const z of [-1.15, -0.63]) {
    tube(
      root,
      "CorrespondencePierSpline",
      [
        [4.89, 0.14, z],
        [4.61, 1.56, z],
        [4.02, 3.19, z],
        [3.77, 3.88, z],
      ],
      0.035,
      porcelain,
    );
  }
  const leftPassage: Point[] = [
    [-5.15, 2.03, -0.68],
    [-4.06, 2.06, -0.99],
    [-2.45, 2.06, -1.09],
    [-0.87, 2.06, -1.06],
  ];
  const rightPassage: Point[] = [
    [-0.14, 2.06, -1.06],
    [1.54, 2.06, -1.08],
    [3.16, 2.06, -0.89],
    [4.39, 2.06, -0.65],
  ];
  ribbon(root, "ArchiveReviewGallery", leftPassage, 1.18, 0.17, porcelain);
  ribbon(root, "ApprovedCorrespondenceGallery", rightPassage, 1.06, 0.17, porcelain);
  ribbon(
    root,
    "ArchiveGalleryUnderfold",
    leftPassage.map(([x, y, z]) => [x, y - 0.18, z] as Point),
    0.91,
    0.12,
    green,
  );
  ribbon(
    root,
    "CorrespondenceGalleryUnderfold",
    rightPassage.map(([x, y, z]) => [x, y - 0.18, z] as Point),
    0.82,
    0.12,
    green,
  );

  // Fine hangers terminate at visible saddles on the structural spine.
  for (const [x, topY, z] of [
    [-3.28, 4.3, -1.55],
    [-1.76, 4.73, -1.62],
    [1.89, 4.5, -1.16],
    [3.43, 4.09, -0.83],
  ]) {
    beam(root, "VaultHanger", [x, 2.02, z], [x, topY, z], 0.022, graphite);
    solid(root, "HangerSaddle", [0.13, 0.09, 0.18], [x, 2.04, z], copper, 0.015);
  }

  // Nested curled folios sit under open protective ribs, never cartridge housings.
  const archiveFolios: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const x = -4.61 + i * 0.43;
    for (const side of [-1, 1]) {
      band(
        root,
        `ArchiveProtectiveRib${i}`,
        [
          [-0.25, 0.02],
          [-0.29, 0.52],
          [-0.04, 0.84],
          [0.27, 0.69],
        ],
        0.045,
        0.045,
        [x, 2.1, -0.93 + side * 0.35],
        graphite,
      );
    }
    const folio = new THREE.Group();
    folio.name = `StoredFolio${i}`;
    folio.position.set(x + 0.03, 2.12, -0.86);
    root.add(folio);
    for (let sheet = 0; sheet < 4; sheet++) {
      band(
        folio,
        "StoredHistoryLeaf",
        [
          [-0.18, 0.08],
          [-0.21, 0.31],
          [-0.03, 0.55],
          [0.19, 0.49],
        ],
        0.012,
        0.52 - sheet * 0.025,
        [0.01 * sheet, sheet * 0.022, 0],
        sheet === 0 ? darkPaper : chalk,
      );
    }
    band(
      folio,
      "ArchivalSpine",
      [
        [-0.18, 0.05],
        [-0.23, 0.31],
        [-0.04, 0.6],
      ],
      0.024,
      0.07,
      [0, 0, 0.29],
      teal,
    );
    axle(root, "ArchiveRegistrationPivot", [x - 0.2, 2.21, -0.86], 0.035, 0.68);
    archiveFolios.push(folio);
  }
  for (let i = 0; i < 2; i++) {
    const screen = profile(
      root,
      `MutedArchiveMembrane${i}`,
      [
        [-0.43, 0],
        [0.37, 0],
        [0.47, 1.5],
        [0.21, 1.93],
        [-0.3, 1.72],
      ],
      0.025,
      [-4.32 + i * 0.93, 2.06, -1.54],
      membrane,
      0.01,
    );
    screen.castShadow = false;
    beam(
      root,
      "MembraneTensionEdge",
      [-4.75 + i * 0.93, 2.06, -1.55],
      [-4.62 + i * 0.93, 3.78, -1.55],
      0.018,
      graphite,
    );
  }

  // A small physically held reading folio. It never travels into the passage.
  profile(
    root,
    "ReviewReadingFold",
    [
      [-0.6, 0],
      [0.62, 0],
      [0.49, 0.17],
      [-0.42, 0.32],
    ],
    0.86,
    [-1.64, 2.07, -1.02],
    green,
    0.04,
  );
  const reviewHinge = new THREE.Group();
  reviewHinge.position.set(-1.97, 2.36, -1.02);
  root.add(reviewHinge);
  solid(reviewHinge, "HeldReadingLeaf", [0.71, 0.065, 0.67], [0.36, 0, 0], chalk, 0.02);
  solid(root, "MaintainedHumanHold", [0.1, 0.28, 0.81], [-1.16, 2.2, -1.02], graphite, 0.02);
  profile(
    root,
    "ExclusionTerminalRecess",
    [
      [-0.32, 0],
      [0.33, 0],
      [0.33, 0.28],
      [0.23, 0.28],
      [0.23, 0.12],
      [-0.32, 0.12],
    ],
    0.55,
    [-2.39, 2.03, -0.26],
    green,
    0.02,
  );
  solid(root, "ExcludedFolioAtStop", [0.37, 0.055, 0.34], [-2.4, 2.17, -0.26], darkPaper, 0.018);

  // Two interlocked leaves block a genuine missing span. Only approval opens it.
  const consentLeaves: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.name = side < 0 ? "ConsentFrontLeaf" : "ConsentRearLeaf";
    leaf.position.set(-0.51, 2.04, -1.06 + side * 0.42);
    root.add(leaf);
    profile(
      leaf,
      "InterlockingOpaqueThreshold",
      [
        [-0.15, 0],
        [0.2, 0],
        [0.2, 0.69],
        [0.1, 0.85],
        [0.2, 1.02],
        [0.2, 1.96],
        [-0.12, 2.2],
        [-0.24, 1.71],
        [-0.15, 1.12],
        [-0.24, 0.86],
      ],
      0.86,
      [0, 0, 0],
      side < 0 ? green : porcelain,
      0.025,
    );
    solid(
      leaf,
      "ThresholdCopperTongue",
      [0.065, 0.72, 0.05],
      [0.23, 0.81, side > 0 ? -0.41 : 0.41],
      copper,
      0.01,
    );
    consentLeaves.push(leaf);
  }
  const bridge = new THREE.Group();
  bridge.name = "ExplicitApprovalBridge";
  bridge.position.set(-0.87, 2.06, -1.06);
  root.add(bridge);
  solid(bridge, "StowedPassage", [0.73, 0.09, 0.95], [0.365, -0.045, 0], graphite, 0.025);
  solid(bridge, "PassageMineralSurface", [0.68, 0.028, 0.87], [0.365, 0.012, 0], porcelain, 0.01);

  // Recessed slatted shells expose a small articulated correspondence register.
  const shutters: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const x = 1.11 + i * 1.1;
    const z = -1.04 + i * 0.1;
    const height = 1.14 - i * 0.13;
    const shell: [number, number][] = [
      [-0.46, 0.05],
      [-0.54, height * 0.45],
      [-0.35, height * 0.86],
      [0.05, height],
      [0.47, height * 0.75],
    ];
    for (const side of [-1, 1]) {
      band(
        root,
        `CorrespondenceShellRim${i}`,
        shell,
        0.08,
        0.05,
        [x, 2.08, z + side * 0.43],
        graphite,
      );
    }
    for (let rib = 0; rib < 8; rib++) {
      band(
        root,
        `CorrespondenceCurvedSlat${i}_${rib}`,
        shell,
        0.035,
        0.068,
        [x, 2.08, z - 0.37 + rib * 0.106],
        rib % 3 === 0 ? teal : porcelain,
      );
    }
    const shutter = new THREE.Group();
    shutter.name = `CorrespondenceRegister${i}`;
    shutter.position.set(x - 0.22, 2.08 + height * 0.4, z);
    root.add(shutter);
    axle(root, "RegisterHinge", [x - 0.22, 2.08 + height * 0.4, z], 0.046, 0.79);
    band(
      shutter,
      "ArticulatedReadingWing",
      [
        [0, 0],
        [0.2, 0.055],
        [0.48, -0.015],
        [0.57, -0.14],
      ],
      0.035,
      0.61,
      [0, 0, 0],
      green,
    );
    band(
      shutter,
      "CorrespondenceLeaf",
      [
        [0.07, 0.035],
        [0.28, 0.07],
        [0.49, -0.015],
      ],
      0.015,
      0.47,
      [0, 0, 0],
      chalk,
    );
    beam(shutter, "ReadingWingEdge", [0.05, 0.04, 0.32], [0.49, -0.025, 0.32], 0.012, copper);
    profile(
      root,
      "RecessedRegisterFoot",
      [
        [-0.3, 0],
        [0.3, 0],
        [0.23, 0.09],
        [-0.26, 0.12],
      ],
      0.71,
      [x, 2.1, z],
      green,
      0.015,
    );
    shutters.push(shutter);
  }

  // A lower return starts beneath Follow-up and ends at Context, never circling.
  const returnPath: Point[] = [
    [4.36, 1.97, -0.63],
    [4.69, 1.53, 0.17],
    [4.05, 1.05, 1.25],
    [2.57, 0.96, 2.02],
    [0.78, 0.96, 2.16],
  ];
  ribbon(root, "SeparateLowerReturn", returnPath, 0.65, 0.12, green);
  ribbon(
    root,
    "ReturnPorcelainUnderside",
    returnPath.map(([x, y, z]) => [x, y - 0.125, z] as Point),
    0.56,
    0.065,
    porcelain,
  );
  beam(root, "ReturnSuspensionOne", [4.12, 2.01, -0.63], [4.34, 1.03, 0.94], 0.024, graphite);
  beam(root, "ReturnSuspensionTwo", [2.44, 2.02, -0.94], [2.44, 0.92, 2.02], 0.022, graphite);
  solid(root, "InboundOriginFold", [0.15, 0.28, 0.6], [4.36, 1.96, -0.63], graphite, 0.025);

  // Four fan-folded information leaves share one substantial structural binding.
  const contextBase: Point[] = [
    [1.12, 0.96, 2.18],
    [0.1, 0.96, 2.22],
    [-1.36, 0.83, 2.18],
    [-2.74, 0.72, 1.88],
  ];
  ribbon(root, "ContextToTerminalCourt", contextBase, 1.05, 0.2, porcelain);
  profile(
    root,
    "ContextRootFold",
    [
      [-0.25, 0],
      [0.34, 0],
      [0.47, 0.81],
      [0.23, 1.06],
      [-0.04, 0.96],
    ],
    0.72,
    [0.53, 0.06, 2.15],
    graphite,
    0.04,
  );
  const folio = new THREE.Group();
  folio.name = "FourPartContextFolio";
  folio.position.set(0.68, 1.1, 2.12);
  root.add(folio);
  for (let i = 0; i < 4; i++) {
    const layer = new THREE.Group();
    layer.rotation.z = -0.42 + i * 0.26;
    layer.position.z = (i - 1.5) * 0.15;
    folio.add(layer);
    const fold: [number, number][] = [
      [-0.02, 0.12],
      [-0.08, 0.54],
      [0.09, 0.97],
      [-0.02, 1.33],
      [0.11, 1.68],
      [0.04, 2.1],
    ];
    for (let leaf = 0; leaf < 3; leaf++) {
      band(
        layer,
        `ContextFoldedLeaf${i}_${leaf}`,
        fold,
        0.018,
        0.75 - leaf * 0.025,
        [leaf * 0.018, leaf * 0.014, 0],
        leaf === 0 ? [chalk, darkPaper, teal, porcelain][i] : chalk,
      );
    }
    band(layer, `ContextStructuralEdge${i}`, fold, 0.035, 0.035, [-0.015, 0, -0.39], graphite);
    band(
      layer,
      `ContextPaperShoulder${i}`,
      [
        [-0.02, 1.95],
        [0.04, 2.1],
        [0.25, 2.19],
      ],
      0.025,
      0.73,
      [0, 0, 0],
      [chalk, darkPaper, teal, porcelain][i],
    );
  }
  solid(folio, "ContextCopperBinding", [0.53, 0.16, 0.88], [0.025, 0.09, 0], copper, 0.028);
  solid(folio, "ContextDarkSpine", [0.13, 0.48, 0.9], [-0.16, 0.23, 0], graphite, 0.022);
  const contextRegister = new THREE.Group();
  contextRegister.position.set(0.68, 1.06, 2.12);
  root.add(contextRegister);
  solid(contextRegister, "SupportingContextRegister", [0.92, 0.09, 1.06], [0, 0, 0], green, 0.028);

  // A terminal crescent receives one bound object. It has no onward extension.
  profile(
    root,
    "ReceivingCourtFoundation",
    [
      [-0.53, 0],
      [0.64, 0],
      [0.49, 0.54],
      [0.21, 0.73],
      [-0.35, 0.62],
    ],
    1.12,
    [-2.73, 0.05, 1.88],
    green,
    0.055,
  );
  const court = new THREE.Group();
  court.position.set(-2.75, 0.77, 1.88);
  court.rotation.y = -0.15;
  root.add(court);
  profile(
    court,
    "TerminalOpenCradle",
    [
      [-0.76, 0.18],
      [-0.69, -0.02],
      [-0.47, -0.13],
      [0.59, -0.13],
      [0.76, 0.04],
      [0.78, 0.48],
      [0.63, 0.49],
      [0.61, 0.12],
      [0.47, 0.02],
      [-0.46, 0.02],
      [-0.6, 0.15],
      [-0.62, 0.4],
      [-0.75, 0.4],
    ],
    1.16,
    [0, 0, 0],
    porcelain,
    0.035,
  );
  solid(court, "SingleReceivingBed", [1.11, 0.06, 0.91], [0, 0.035, 0], graphite, 0.025);
  solid(court, "FinalCopperRegister", [0.05, 0.08, 0.94], [-0.51, 0.1, 0], copper, 0.01);
  // The purposeful open space remains empty until a later journey is authored.

  const phase = (t: number, period: number, offset: number) => (t / period + offset) % 1;
  const smooth = (v: number) => {
    const n = THREE.MathUtils.clamp(v, 0, 1);
    return n * n * (3 - 2 * n);
  };
  const dwell = (p: number) => smooth(p / 0.2) * (1 - smooth((p - 0.57) / 0.29));

  return {
    root,
    background: "#a7bbb2",
    ground: "#829c90",
    key: "#fff0d8",
    fill: "#bfddd4",
    exposure: 0.94,
    views: [
      {
        id: "overview",
        label: "Complete archive",
        position: [10.9, 8.5, 12.8],
        target: [0, 2.25, 0.2],
        note: "History is sheltered above. Permission cuts the upper passage. The lower return has its own direction.",
      },
      {
        id: "consent",
        label: "Closed threshold",
        position: [-5.2, 5.6, 4.8],
        target: [-0.5, 2.74, -1.05],
        note: "Two interlocked leaves and a stowed bridge interrupt the passage. Only the explicit illustration of approval opens it.",
      },
      {
        id: "context",
        label: "Bound context",
        position: [5.4, 4.8, 7.7],
        target: [0.66, 2.08, 2.08],
        note: "Four differentiated information leaves belong to one copper-bound folio, held above the independent return.",
      },
      {
        id: "handoff",
        label: "Terminal receiving court",
        position: [-6.5, 3.8, 6.8],
        target: [-2.45, 1.06, 1.94],
        note: "A single calm receiving cradle is the end of the architecture. There is no onward processing path.",
      },
    ],
    update(time, approval) {
      const approved = THREE.MathUtils.clamp(approval, 0, 1);
      consentLeaves[0].position.z = -1.48 - approved * 0.88;
      consentLeaves[1].position.z = -0.64 + approved * 0.88;
      bridge.rotation.z = (1 - approved) * Math.PI * 0.5;
      archiveFolios.forEach((item, index) => {
        item.position.y =
          2.12 + dwell(phase(time, 11.6 + index * 1.8, index * 0.23)) * (index % 2 ? 0.055 : 0.12);
      });
      reviewHinge.rotation.z = 0.06 + dwell(phase(time, 13.7, 0.34)) * 0.12;
      shutters.forEach((shutter, index) => {
        shutter.rotation.z =
          -0.08 - dwell(phase(time, 7.7 + index * 2.8, index * 0.31)) * (0.16 + index * 0.035);
      });
      contextRegister.position.y = 1.06 + dwell(phase(time, 16.2, 0.72)) * 0.035;
    },
  };
}
