import * as THREE from "three";

type Pose = { node: THREE.Object3D; position: THREE.Vector3; quaternion: THREE.Quaternion };
export type InstrumentSet = {
  root: THREE.Group;
  archive: { folio: Pose; datum: Pose; index: number }[];
  reading: THREE.Group;
  relay: { shutter: THREE.Group; leaf: Pose; index: number }[];
  context: { front: Pose; side: THREE.Group };
  exclusion: THREE.Group;
  hold: THREE.Group;
};

// Runtime subassemblies sit in the authored terrain. The canonical world and its
// customer-record destinations remain unchanged; these are local instruments.
export function makeInstruments(world: THREE.Object3D): InstrumentSet {
  const root = new THREE.Group();
  root.name = "M1_ArchitecturalInstruments";
  world.add(root);
  const stone = new THREE.MeshStandardMaterial({ color: "#c9c2af", roughness: 0.9 });
  const ivory = new THREE.MeshStandardMaterial({ color: "#e8e0cb", roughness: 0.82 });
  const green = new THREE.MeshStandardMaterial({ color: "#183b31", roughness: 0.86 });
  const graphite = new THREE.MeshStandardMaterial({
    color: "#26312e",
    roughness: 0.72,
    metalness: 0.18,
  });
  const copper = new THREE.MeshStandardMaterial({
    color: "#a65f3b",
    roughness: 0.58,
    metalness: 0.48,
  });
  const geometry = new Map<string, THREE.BufferGeometry>();
  const plate = (w: number, h: number, d: number) => {
    const key = `${w}:${h}:${d}`;
    if (!geometry.has(key)) {
      const cut = Math.min(0.018, w / 12, d / 12);
      const shape = new THREE.Shape();
      shape.moveTo(-w / 2 + cut, -d / 2);
      shape.lineTo(w / 2 - cut, -d / 2);
      shape.lineTo(w / 2, -d / 2 + cut);
      shape.lineTo(w / 2, d / 2 - cut);
      shape.lineTo(w / 2 - cut, d / 2);
      shape.lineTo(-w / 2 + cut, d / 2);
      shape.lineTo(-w / 2, d / 2 - cut);
      shape.lineTo(-w / 2, -d / 2 + cut);
      shape.closePath();
      const g = new THREE.ExtrudeGeometry(shape, {
        depth: h,
        bevelEnabled: true,
        bevelSize: Math.min(0.005, h / 5),
        bevelThickness: Math.min(0.005, h / 5),
        bevelSegments: 1,
        steps: 1,
      });
      g.rotateX(-Math.PI / 2);
      g.translate(0, -h / 2, 0);
      geometry.set(key, g);
    }
    return geometry.get(key)!;
  };
  const piece = (
    parent: THREE.Object3D,
    name: string,
    size: number[],
    position: number[],
    material: THREE.Material,
  ) => {
    const mesh = new THREE.Mesh(plate(size[0], size[1], size[2]), material);
    mesh.name = name;
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const pivot = (name: string, position: number[]) => {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(position[0], position[1], position[2]);
    root.add(group);
    return group;
  };
  const pose = (node: THREE.Object3D): Pose => ({
    node,
    position: node.position.clone(),
    quaternion: node.quaternion.clone(),
  });
  const archive = [] as InstrumentSet["archive"];
  for (const [i, name] of [
    "ZE_ARCHIVE_Record_0_1",
    "ZE_ARCHIVE_Record_1_2",
    "ZE_ARCHIVE_Record_2_0",
  ].entries()) {
    const folio = world.getObjectByName(name)!;
    const p = folio.getWorldPosition(new THREE.Vector3());
    // Each stored folio has a short in-place index, ending at a fixed datum.
    const bed = pivot(`M1_ArchiveIndex_${i}`, [p.x, p.y - 0.018, p.z]);
    piece(bed, "RecessedIndexBed", [0.5, 0.027, 0.94], [0, 0, 0.15], graphite);
    piece(bed, "FixedDatum", [0.48, 0.065, 0.055], [0, 0.04, 0.56], stone);
    const datum = piece(bed, "MovingIndexFold", [0.47, 0.08, 0.042], [0, 0.044, -0.3], green);
    piece(datum, "MineralIndexEdge", [0.44, 0.012, 0.024], [0, 0.047, 0], ivory);
    archive.push({ folio: pose(folio), datum: pose(datum), index: i });
  }

  // A reading plane opens within Review's existing dark recess. The folio stays
  // on this surface throughout the action, supported by its hinged fold.
  const reading = pivot("M1_ReadingPlane", [-2.67, 1.378, 0.07]);
  piece(reading, "ReadingMineralPlane", [0.86, 0.037, 0.81], [0, 0, -0.35], green);
  piece(reading, "ReadingRearDatum", [0.81, 0.063, 0.045], [0, 0.025, -0.748], stone);
  piece(root, "ReadingHingeRebate", [0.91, 0.048, 0.075], [-2.67, 1.377, 0.07], graphite);
  const record = world.getObjectByName("ZE_REVIEW_SELECTED")!;
  reading.updateMatrixWorld(true);
  reading.attach(record);
  record.position.y += 0.036;
  const cheek = piece(
    reading,
    "FoldedReadingCheek",
    [0.035, 0.18, 0.31],
    [-0.409, -0.08, -0.29],
    graphite,
  );
  cheek.rotation.x = 0.34;

  const relay = [] as InstrumentSet["relay"];
  const bays = [
    { x: 2.3, front: 0.82, hinge: 3.03, width: 0.83, drop: 0.57 },
    { x: 3.64, front: 1.48, hinge: 3.22, width: 0.87, drop: 0.63 },
    { x: 4.925, front: 1.12, hinge: 3.3, width: 0.73, drop: 0.69 },
  ];
  for (const [i, bay] of bays.entries()) {
    // A folded soffit shutter opens beneath its own roof. The mineral
    // leading edge stays exposed beneath the roof, even in the overview.
    const shutter = pivot(`M1_CorrespondenceFold_${i}`, [bay.x, bay.hinge, -bay.front - 0.08]);
    piece(
      shutter,
      "EvergreenCorrespondenceFold",
      [bay.width, bay.drop, 0.047],
      [0, -bay.drop / 2, 0],
      green,
    );
    piece(
      shutter,
      "ExposedMineralFold",
      [bay.width - 0.055, 0.095, 0.075],
      [0, -bay.drop + 0.05, 0.009],
      stone,
    );
    piece(
      shutter,
      "RecessedFoldJoint",
      [bay.width - 0.09, 0.021, 0.051],
      [0, -bay.drop + 0.113, -0.025],
      graphite,
    );
    piece(
      root,
      "SoffitHingeRebate",
      [bay.width, 0.036, 0.067],
      [bay.x, bay.hinge + 0.017, -bay.front - 0.08],
      graphite,
    );
    const leaf = world.getObjectByName(`ZE_RELAY_BAY_${i}_Limestone_record`)!;
    const margin = world.getObjectByName(`ZE_RELAY_BAY_${i}_Graphite`);
    const group = pivot(
      `M1_CorrespondenceRegistration_${i}`,
      leaf.getWorldPosition(new THREE.Vector3()).toArray(),
    );
    group.updateMatrixWorld(true);
    group.attach(leaf);
    if (margin) group.attach(margin);
    piece(group, "RegistrationDatum", [bay.width * 0.7, 0.042, 0.045], [0, -0.008, 0.3], green);
    relay.push({ shutter, leaf: pose(group), index: i });
  }

  // A terminal cover closes down onto the exclusion recess. The unbroken wall
  // and excluded record never move; this local lid has no continuation path.
  const exclusion = pivot("M1_ExclusionTerminalCover", [-3.5, 1.84, 1.51]);
  piece(exclusion, "TerminalCover", [0.72, 0.038, 0.61], [0, 0, -0.29], green);
  piece(exclusion, "TerminalContactEdge", [0.66, 0.06, 0.04], [0, -0.012, -0.59], stone);
  piece(root, "ExclusionHingeSeam", [0.74, 0.037, 0.046], [-3.5, 1.822, 1.525], graphite);

  // One architectural fold shelters uncertainty. It rises into a maintained
  // stop during Human hold; it never moves or releases the held record.
  const hold = pivot("M1_HumanHoldingFold", [-1.69, 1.2, 1.57]);
  piece(hold, "HoldingFold", [0.78, 0.06, 0.41], [0, 0, -0.2], green);
  piece(hold, "HoldingMineralEdge", [0.72, 0.062, 0.038], [0, 0.007, -0.39], stone);
  piece(root, "HoldingRebate", [0.85, 0.03, 0.054], [-1.69, 1.2, 1.58], graphite);

  // The completed packet is still. Two guides meet its outer edges, registering
  // the whole object without separating, assembling or transporting its layers.
  const contextBase = pivot("M1_ContextRegistration", [-2.7, 0.83, 2.62]);
  const front = piece(
    contextBase,
    "ContextFrontGuide",
    [1.06, 0.16, 0.064],
    [0.3, 0.075, 0.79],
    green,
  );
  piece(front, "ContextGuideEdge", [1.0, 0.018, 0.073], [0, 0.085, 0], ivory);
  piece(contextBase, "GuideRecess", [1.22, 0.024, 0.31], [0.3, -0.018, 0.7], graphite);
  const side = new THREE.Group();
  side.name = "M1_ContextSideRegister";
  side.position.set(1.13, 0, 0.05);
  contextBase.add(side);
  piece(side, "ContextSideFold", [0.046, 0.27, 0.52], [0, 0.13, 0], stone);
  piece(side, "ContextWitness", [0.057, 0.048, 0.33], [-0.002, 0.265, 0], copper);
  piece(contextBase, "SideGuideSeat", [0.39, 0.035, 0.57], [1.03, -0.011, 0.05], graphite);

  return { root, archive, reading, relay, context: { front: pose(front), side }, exclusion, hold };
}
