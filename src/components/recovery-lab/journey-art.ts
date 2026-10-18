import * as THREE from "three";
import { beat, windowBeat } from "./m2";

type Point = readonly [number, number, number];
type Key = readonly [number, Point];
const v = (p: Point) => new THREE.Vector3(p[0], p[2], -p[1]);
// Author-space coordinates. Each transfer meets a real terrace or moving support.
const route: readonly Key[] = [
  [0, [-3.64, 0.66, 0.86]],
  [1, [-3.64, 0.66, 0.86]],
  [3.2, [-3.64, 0.66, 1.48]],
  [4.3, [-3.44, 0.42, 1.48]],
  [6, [-2.67, 0.34, 1.48]],
  [10.5, [-2.67, 0.34, 1.48]],
  [12.2, [-1.65, 0.34, 1.66]],
  [15.2, [-0.88, 0.85, 1.93]],
  [26, [-0.88, 0.85, 1.93]],
  [27.7, [1.3, 0.85, 2.13]],
  [28.4, [2.28, 1.12, 2.33]],
  [29.2, [2.28, 0.7, 2.25]],
  [30.1, [3.64, 0.95, 2.27]],
  [31.1, [3.64, 1.67, 2.48]],
  [31.9, [3.64, 1, 2.27]],
  [32.8, [4.925, 1.5, 2.4]],
  [34, [5.46, 0.83, 2.22]],
  [36.5, [5.46, 0.83, 2.22]],
  [39.3, [5.46, -0.4, 0.97]],
  [40, [4.65, -1.18, 0.96]],
  [43.4, [0.96, -1.97, 0.91]],
  [46, [-2.4, -2.65, 0.96]],
  [66, [-2.4, -2.65, 0.96]],
  [71, [-4.4, -3.28, 0.87]],
  [72.5, [-4.4, -3.28, 0.83]],
  [78, [-4.4, -3.28, 0.83]],
];
const routePoints = route.map(([time, point]) => ({ time, point: v(point) }));
export function positionAt(time: number, result: THREE.Vector3) {
  for (let i = 1; i < routePoints.length; i++) {
    const a = routePoints[i - 1],
      b = routePoints[i];
    if (time <= b.time) return result.lerpVectors(a.point, b.point, beat(time, a.time, b.time));
  }
  return result.copy(routePoints.at(-1)!.point);
}

export function makeJourneyArt(world: THREE.Object3D) {
  const root = new THREE.Group();
  root.name = "M2_OneEstimate";
  world.add(root);
  root.visible = false;
  const mineral = new THREE.MeshStandardMaterial({ color: "#c9c1ac", roughness: 0.88 });
  const ivory = new THREE.MeshStandardMaterial({ color: "#e5d8bd", roughness: 0.83 });
  const green = new THREE.MeshStandardMaterial({ color: "#12392e", roughness: 0.74 });
  const smoke = new THREE.MeshStandardMaterial({
    color: "#738a7c",
    roughness: 0.79,
    metalness: 0.12,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: "#27342e",
    roughness: 0.71,
    metalness: 0.28,
  });
  const copper = new THREE.MeshStandardMaterial({
    color: "#a35d38",
    roughness: 0.52,
    metalness: 0.56,
  });
  const cache = new Map<string, THREE.BufferGeometry>();
  const group = (name: string, parent: THREE.Object3D = root, p: Point = [0, 0, 0]) => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(...p);
    parent.add(g);
    return g;
  };
  const part = (
    parent: THREE.Object3D,
    name: string,
    size: Point,
    p: Point,
    material: THREE.Material,
  ) => {
    const key = size.join(":");
    if (!cache.has(key)) {
      const [w, h, d] = size,
        c = Math.min(w, d) * 0.08,
        shape = new THREE.Shape();
      shape.moveTo(-w / 2, -d / 2 + c);
      shape.lineTo(-w / 2 + c, -d / 2);
      shape.lineTo(w / 2 - c, -d / 2);
      shape.lineTo(w / 2, -d / 2 + c);
      shape.lineTo(w / 2, d / 2 - c);
      shape.lineTo(w / 2 - c, d / 2);
      shape.lineTo(-w / 2 + c, d / 2);
      shape.lineTo(-w / 2, d / 2 - c);
      shape.closePath();
      const g = new THREE.ExtrudeGeometry(shape, {
        depth: h,
        bevelEnabled: true,
        bevelSize: 0.006,
        bevelThickness: 0.006,
        bevelSegments: 2,
        steps: 1,
      });
      g.rotateX(-Math.PI / 2);
      g.translate(0, -h / 2, 0);
      cache.set(key, g);
    }
    const mesh = new THREE.Mesh(cache.get(key), material);
    mesh.name = name;
    mesh.position.set(...p);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  // Profiled folded material, not another chamfered plate. Holes are real geometry.
  const profile = (
    parent: THREE.Object3D,
    name: string,
    outline: readonly (readonly [number, number])[],
    thickness: number,
    material: THREE.Material,
    holes: readonly (readonly (readonly [number, number])[])[] = [],
  ) => {
    const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z)));
    for (const hole of holes)
      shape.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, z))));
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelSize: 0.007,
      bevelThickness: 0.005,
      bevelSegments: 2,
      steps: 1,
    });
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, -thickness / 2, 0);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const span = (
    name: string,
    a: Point,
    b: Point,
    width: number,
    parent: THREE.Object3D = root,
    material: THREE.Material = mineral,
  ) => {
    const start = v(a),
      end = v(b),
      mid = start.clone().add(end).multiplyScalar(0.5);
    const mesh = part(
      parent,
      name,
      [width, 0.075, start.distanceTo(end)],
      [mid.x, mid.y, mid.z],
      material,
    );
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), end.sub(start).normalize());
    return mesh;
  };
  // The canonical architecture and M1 examples restore exactly when leaving M2.
  const staticNodes = [
    "ZE_ARCHIVE_ESTIMATE",
    "ZE_REVIEW_SELECTED",
    "ZE_CONTEXT_PACKET",
    "ZE_RETURN_REPLY",
    "M1_ContextRegistration",
    "ZE_DOCK_Limestone_record",
  ]
    .map((n) => world.getObjectByName(n))
    .filter((n): n is THREE.Object3D => !!n);
  const visibility = staticNodes.map((n) => n.visible);

  // The source's folded spine and exposed copper fore-edge remain recognizable
  // inside the completed packet. It is one object throughout, never a replacement.
  const estimate = group("OriginalInquiry");
  part(estimate, "EvergreenFolio", [0.91, 0.065, 1.04], [0, 0, 0], green);
  part(estimate, "RecessedSourceLeaves", [0.69, 0.08, 0.86], [0.045, 0.066, 0], ivory);
  part(estimate, "SourceSpine", [0.12, 0.18, 1.04], [-0.41, 0.057, 0], green);
  part(estimate, "CopperProvenanceEdge", [0.055, 0.022, 0.97], [-0.332, 0.126, 0], copper);
  const sourceFold = part(
    estimate,
    "TurnedSourceCorner",
    [0.24, 0.026, 0.22],
    [0.3, 0.12, 0.39],
    smoke,
  );
  sourceFold.rotation.z = -0.22;
  for (let i = 0; i < 3; i++)
    part(estimate, "SourceLeafEdge", [0.58, 0.009, 0.014], [0.06, 0.045 + i * 0.025, 0.438], dark);
  const shoe = group("SupportedSourceCradle");
  part(shoe, "RecessedTravelSill", [1.04, 0.07, 1.16], [0, -0.11, 0], mineral);
  part(shoe, "RecessedUndercarriage", [0.66, 0.05, 0.76], [0, -0.17, 0], dark);
  // A narrow keel and two asymmetric folded wings make the response legible
  // in silhouette. The original folio remains underneath, visibly separate.
  const reply = group("RelevantResponseContext");
  part(reply, "ResponseKeel", [0.075, 0.095, 1.24], [0, 0, 0], dark);
  part(reply, "ReturnedCopperSeam", [0.026, 0.012, 1.1], [0, 0.055, 0], copper);
  const responseWings: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const wing = group(side < 0 ? "ResponseVerso" : "ResponseRecto", reply);
    profile(
      wing,
      "FoldedResponseSkin",
      [
        [0, -0.62],
        [side * 0.5, -0.4],
        [side * 0.61, 0.35],
        [side * 0.32, 0.6],
        [0, 0.5],
      ],
      0.034,
      side < 0 ? smoke : mineral,
    );
    part(wing, "ReturnedFoldEdge", [0.035, 0.035, 0.74], [side * 0.42, -0.018, 0.05], green);
    responseWings.push(wing);
  }
  // The history is a pleated ribbon, with five linked leaves, graphite folds
  // and staggered index tabs. Its exposed edges survive inside the final packet.
  const history = group("RelevantReplyHistory");
  const historyLeaves: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const leaf = group("HistoryLeaf" + i, history);
    part(leaf, "HistoricalFold", [0.245, 0.028, 1.02 - i * 0.035], [0, 0, 0], ivory);
    part(leaf, "GraphiteVerso", [0.23, 0.012, 0.95 - i * 0.035], [0, -0.023, 0], dark);
    part(leaf, "HistoryJoint", [0.021, 0.04, 0.96 - i * 0.035], [0.119, 0, 0], smoke);
    part(leaf, "HistoryIndex", [0.16, 0.025, 0.11], [0, 0, 0.53 - i * 0.022], green);
    historyLeaves.push(leaf);
  }
  // A cut, open shoulder leaves the interior visible. One projecting index is
  // an actionable next step rather than a second solid book cover.
  const next = group("AgreedNextStep");
  profile(
    next,
    "OpenCommitmentShoulder",
    [
      [-0.65, -0.61],
      [0.48, -0.61],
      [0.64, -0.4],
      [0.64, 0.49],
      [0.38, 0.64],
      [-0.65, 0.64],
    ],
    0.065,
    green,
    [
      [
        [-0.38, -0.36],
        [-0.38, 0.32],
        [0.38, 0.32],
        [0.38, -0.36],
      ],
    ],
  );
  part(next, "SingleNextStepIndex", [0.25, 0.075, 0.65], [0.12, 0, 0.36], ivory);
  part(next, "IndexCopperWitness", [0.17, 0.015, 0.035], [0.12, -0.048, 0.62], copper);
  part(next, "IndexCopperWitnessRecto", [0.17, 0.015, 0.035], [0.12, 0.048, 0.62], copper);

  // One continuous C binding: the foot is already under the source. The spine
  // rises around a real bottom fold, then two staggered returns capture it.
  const binding = group("ContextBinding");
  part(binding, "BindingFoot", [0.35, 0.035, 1.13], [-0.5, -0.067, 0], copper);
  const bindingSide = group("RisingCopperSpine", binding, [-0.675, -0.065, 0]);
  part(bindingSide, "ContinuousCopperSpine", [0.065, 0.66, 1.13], [0, 0.33, 0], copper);
  part(bindingSide, "SpineRecess", [0.012, 0.38, 0.018], [-0.036, 0.34, 0], dark);
  const bindingTabs: THREE.Group[] = [];
  for (const z of [-0.36, 0.36]) {
    const tab = group("CopperRetainingFold", bindingSide, [0, 0.66, z]);
    part(tab, "BindingReturn", [0.38, 0.029, 0.3], [0.17, 0, 0], copper);
    part(tab, "RegistrationLip", [0.028, 0.055, 0.28], [0.34, -0.024, 0], copper);
    bindingTabs.push(tab);
  }

  const support = group("NarrativeTransferArchitecture");
  const lift = part(
    support,
    "ArchivePresentationFold",
    [0.5, 0.56, 0.62],
    [-3.64, 1.03, -0.66],
    green,
  );
  part(support, "ArchiveFoldSeat", [0.63, 0.055, 0.7], [-3.64, 0.735, -0.66], dark);
  span("ReadingTransferSeam", [-3.64, 0.66, 1.32], [-2.67, 0.34, 1.32], 1.05, support);
  span("EligibleReadingFold", [-2.1, 0.34, 1.34], [-1.62, 0.34, 1.5], 1.04, support);
  span("ConsentApproach", [-1.62, 0.34, 1.5], [-0.88, 0.85, 1.77], 1.04, support);
  const apron = span(
    "AuthorizedApproach",
    [-0.49, 0.85, 1.82],
    [0.4, 0.85, 1.99],
    1.04,
    support,
    green,
  );
  const replyCradle = group("ReplyReceivingLift", support);
  part(replyCradle, "InboundReceivingSill", [1.23, 0.07, 1.3], [0, -0.1, 0], mineral);
  part(replyCradle, "InboundBackFold", [0.09, 0.28, 1.28], [0.58, 0, 0], green);
  const liftColumn = part(support, "ReturnTransferFold", [0.36, 1.4, 0.5], [5.46, 1.4, 0.4], green);

  const returnPoints: readonly Point[] = [
    [5.46, -0.4, 0.76],
    [4.65, -1.18, 0.75],
    [0.96, -1.97, 0.7],
    [-2.4, -2.65, 0.75],
  ];
  for (let i = 1; i < returnPoints.length; i++) {
    span("LowerInboundRecess" + i, returnPoints[i - 1], returnPoints[i], 1.22, support, green);
    const a = returnPoints[i - 1],
      b = returnPoints[i];
    span(
      "QuietInboundDatum" + i,
      [a[0], a[1] - 0.55, a[2] + 0.015],
      [b[0], b[1] - 0.55, b[2] + 0.015],
      0.022,
      support,
      smoke,
    );
  }

  // A rooted, open binding instrument. East and south wings cradle their content
  // throughout their motion. The empty west court has no substitute packet.
  const assemblyBase = v([-2.4, -2.65, 0.96]);
  const atelier = group("ContextBindingAtelier", support);
  atelier.position.copy(assemblyBase);
  part(atelier, "RecessedCentralBed", [1.45, 0.08, 1.38], [0, -0.15, 0], dark);
  part(atelier, "RearStructuralFold", [1.7, 0.21, 0.12], [0, -0.12, -0.74], green);
  // Three edge pivots share the binding bed. Content remains supported while
  // each leaf folds; the pivots withdraw only after the spine has captured it.
  const historyWing = group("HistoryReadingWing", atelier, [0.585, 0.16, 0]);
  const nextWing = group("NextStepReadingWing", atelier, [0, 0.51, 0.59]);
  const replyWing = group("ResponseReadingWing", atelier, [0, 0.36, -0.54]);
  for (const z of [-0.45, 0.45]) {
    part(historyWing, "HistoryArticulatedSupport", [0.62, 0.038, 0.045], [0.29, -0.045, z], dark);
    part(atelier, "HistoryPivotPillar", [0.07, 0.31, 0.09], [0.585, -0.015, z], green);
  }
  for (const x of [-0.48, 0.48]) {
    part(nextWing, "CoverArticulatedSupport", [0.045, 0.04, 0.65], [x, -0.065, 0.3], dark);
    part(replyWing, "ResponseArticulatedSupport", [0.044, 0.04, 0.6], [x, -0.06, 0.27], dark);
    part(atelier, "CoverPivotFold", [0.09, 0.76, 0.12], [x, 0.13, 0.59], green);
    part(atelier, "ResponsePivotFold", [0.09, 0.6, 0.12], [x, 0.06, -0.54], green);
  }
  // Open stone ribs expose a recess when their content leaves, rather than
  // leaving two blank panels that resemble another completed document.
  for (const z of [-0.49, 0.49])
    part(atelier, "HistoryShelterRib", [1.23, 0.09, 0.13], [1.22, 0.06, z], mineral);
  part(atelier, "HistoryOuterFold", [0.14, 0.13, 1.1], [1.77, 0.04, 0], green);
  for (const x of [-0.57, 0.57])
    part(atelier, "CoverShelterRib", [0.13, 0.1, 1.23], [x, 0.3, 1.19], mineral);
  part(atelier, "CoverOuterFold", [1.22, 0.16, 0.14], [0, 0.27, 1.72], green);
  const alignment = group("PairedAlignmentFolds", atelier);
  const leftGuide = part(alignment, "SourceGuide", [0.07, 0.24, 1.15], [-0.78, 0.04, 0], green);
  const backGuide = part(alignment, "HeadGuide", [1.25, 0.19, 0.065], [0, 0.045, -0.69], green);
  const spineRest = part(atelier, "BindingRecess", [0.18, 0.07, 1.18], [-0.79, -0.12, 0], dark);
  // The original ivory dais is hidden in M2. A recessed court has no raised,
  // book-shaped centre, and cannot be mistaken for an existing handoff.
  const receiving = group("TerminalReceivingCourt", support);
  receiving.position.copy(v([-4.4, -3.28, 0.69]));
  profile(
    receiving,
    "CarvedReceivingCourt",
    [
      [-1.0, -0.8],
      [0.9, -0.8],
      [1.13, -0.5],
      [1.13, 0.68],
      [-0.72, 0.85],
      [-1.0, 0.5],
    ],
    0.065,
    mineral,
    [
      [
        [-0.79, -0.65],
        [-0.79, 0.65],
        [0.79, 0.65],
        [0.79, -0.65],
      ],
    ],
  );
  part(receiving, "RecessedCourtFloor", [1.64, 0.018, 1.36], [0, -0.016, 0], dark);
  for (const z of [-0.56, 0.56])
    part(receiving, "RecessedBearing", [1.4, 0.07, 0.045], [0, -0.02, z], green);
  const receiptEdge = part(
    receiving,
    "TerminalReceipt",
    [0.035, 0.065, 1.17],
    [-0.83, 0.02, 0],
    copper,
  );
  const receiptFold = part(
    receiving,
    "TerminalRest",
    [1.38, 0.045, 0.075],
    [0, 0.015, -0.72],
    green,
  );
  // Two embedded shoulders give the approach support without a third flat
  // document-like slab spanning the empty court.
  for (const offset of [-0.48, 0.48])
    span(
      "FinalSupportedHandoff",
      [-2.4, -2.65 + offset, 0.79],
      [-4.4, -3.28 + offset, 0.69],
      0.11,
      support,
      dark,
    );

  const p = new THREE.Vector3(),
    q = new THREE.Quaternion(),
    temp = new THREE.Vector3();
  const reading = world.getObjectByName("M1_ReadingPlane");
  let active = false;
  return {
    root,
    setActive(value: boolean) {
      if (value === active) return;
      active = value;
      root.visible = value;
      staticNodes.forEach((n, i) => {
        n.visible = value ? false : visibility[i];
      });
    },
    sample(time: number, permission: number) {
      positionAt(time, p);
      estimate.position.copy(p);
      estimate.rotation.set(0, 0, 0);
      shoe.position.copy(p);
      shoe.rotation.set(0, 0, 0);
      if (reading && time >= 6 && time <= 10.5) {
        reading.updateWorldMatrix(true, false);
        estimate.position.set(0, 0.1, -0.41).applyMatrix4(reading.matrixWorld);
        reading.getWorldQuaternion(q);
        estimate.quaternion.copy(q);
      }
      shoe.visible = !(time >= 6 && time <= 10.5);
      lift.scale.y = 0.035 + 0.965 * beat(time, 1, 3.2);
      lift.position.y = 0.75 + 0.28 * lift.scale.y;
      // The approach emerges only as the authorized bridge comes to rest.
      apron.scale.x = beat(permission, 0.78, 1);
      apron.visible = permission > 0.78;
      // First reveal the new reply as a faceted, open shape. It registers with
      // the same source, then both descend on the receiving lift. The camera
      // holds the outbound terrace and the complete leftward return together.
      reply.visible = time >= 34;
      const arrival = beat(time, 34, 36.5);
      reply.position.copy(p).add(temp.set(0.46 * (1 - arrival), 0.29, 0));
      reply.rotation.set(0, 0, -0.42 * (1 - arrival));
      responseWings.forEach((wing, i) => {
        wing.rotation.z = (i ? 1 : -1) * (0.67 - 0.22 * arrival);
      });
      replyCradle.visible = time >= 34 && time < 46;
      replyCradle.position.copy(p).add(temp.set(0, 0.12, 0));
      liftColumn.scale.y = 1 - 0.82 * beat(time, 36.5, 39.3);
      liftColumn.position.set(5.46, 0.46 + 0.7 * liftColumn.scale.y, 0.4);

      const departing = time >= 66,
        base = departing ? p : assemblyBase;
      const historyClose = beat(time, 49, 53),
        responseSeat = beat(time, 53, 56.5),
        nextClose = beat(time, 57, 60.5);
      const h = Math.PI * historyClose,
        n = Math.PI * nextClose;
      const responseOpen = Math.PI * 0.72 * windowBeat(time, 46, 48.5, 53, 56.5);
      history.position
        .copy(base)
        .add(temp.set(0.585 + 0.585 * Math.cos(h), 0.18 + 0.585 * Math.sin(h), 0));
      history.rotation.set(0, 0, h);
      // Connected pleats change pitch without disconnecting their shared edges.
      const pleat = 0.58 * (1 - historyClose) + 0.13;
      historyLeaves.forEach((leaf, i) => {
        leaf.position.set(
          (i - 2) * 0.245 * Math.cos(pleat),
          (i % 2 ? -1 : 0) * 0.245 * Math.sin(pleat),
          0,
        );
        leaf.rotation.z = (i % 2 ? 1 : -1) * pleat;
      });
      next.position
        .copy(base)
        .add(temp.set(0, 0.51 + 0.59 * Math.sin(n), 0.59 + 0.59 * Math.cos(n)));
      next.rotation.set(-n, 0, 0);
      historyWing.rotation.z = h;
      nextWing.rotation.x = -n;
      replyWing.rotation.x = -responseOpen;
      if (time >= 46) {
        reply.position
          .copy(base)
          .add(
            temp.set(
              0,
              0.36 + 0.54 * Math.sin(responseOpen),
              -0.54 + 0.54 * Math.cos(responseOpen),
            ),
          );
        reply.rotation.set(-responseOpen, 0, 0);
        responseWings.forEach((wing, i) => {
          wing.rotation.z =
            (i ? 1 : -1) *
            ((0.45 - 0.33 * beat(time, 46, 48.5)) * (1 - responseSeat) + 0.08 * responseSeat);
        });
      }
      // A real bottom hinge lifts the copper spine, followed by separate returns
      // and a short registration dwell. No flash or material swap signifies completion.
      binding.position.copy(base).add(temp.set(-0.11 * (1 - beat(time, 60, 61)), 0, 0));
      bindingSide.rotation.z = Math.PI * (1 - beat(time, 61, 62.8));
      bindingTabs.forEach((tab, i) => {
        tab.rotation.z = (Math.PI / 2) * (1 - beat(time, 62.8 + i * 0.45, 63.8 + i * 0.45));
      });
      const registered = windowBeat(time, 45, 47.5, 65, 66);
      leftGuide.position.x = -0.85 + 0.14 * registered;
      backGuide.position.z = -0.76 + 0.12 * registered;
      const release = beat(time, 64.5, 66);
      historyWing.rotation.z = h * (1 - release);
      nextWing.rotation.x = -n * (1 - release);
      historyWing.position.x = 0.585 + 0.22 * release;
      nextWing.position.z = 0.59 + 0.22 * release;
      replyWing.position.z = -0.54 - 0.16 * release;
      spineRest.visible = true;
      receiptEdge.position.x = -0.83 + 0.075 * beat(time, 71.5, 73);
      receiptFold.position.z = -0.78 + 0.06 * beat(time, 71.5, 73);
    },
  };
}
