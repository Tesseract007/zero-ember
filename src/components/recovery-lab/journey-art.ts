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
  [38, [5.46, -0.4, 0.97]],
  [39, [4.65, -1.18, 0.96]],
  [41, [0.96, -1.97, 0.91]],
  [43, [-2.4, -2.65, 0.96]],
  [55.5, [-2.4, -2.65, 0.96]],
  [59.5, [-4.22, -3.28, 0.85]],
  [64, [-4.22, -3.28, 0.85]],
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
  // A folded return envelope has an opposing prow, not a second outbound folio.
  const reply = group("RelevantResponseContext");
  part(reply, "ReturnedEnvelope", [1.05, 0.065, 1.08], [0, 0, 0], smoke);
  part(reply, "InboundFold", [0.18, 0.08, 1.02], [0.43, 0.03, 0], green);
  const replyFlap = group("ResponseFold", reply, [-0.46, 0.04, 0]);
  part(replyFlap, "ResponseWing", [0.89, 0.035, 0.96], [0.43, 0, 0], green);
  part(replyFlap, "InboundCopperEdge", [0.035, 0.02, 0.85], [0.85, 0.025, 0], copper);
  // Reply history is a linked accordion, with exposed stepped edges and joints.
  const history = group("RelevantReplyHistory");
  const historyLeaves: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const leaf = group("HistoryLeaf" + i, history, [-0.38 + i * 0.38, 0, 0]);
    part(leaf, "HistoricalFold", [0.37, 0.052, 1.04], [0, 0, 0], i === 1 ? smoke : ivory);
    part(leaf, "HistoryJoint", [0.024, 0.064, 0.92], [0.17, 0, 0], dark);
    part(leaf, "HistoryIndex", [0.18, 0.012, 0.035], [0, 0.036, 0.49], green);
    historyLeaves.push(leaf);
  }
  // Next step is a protective hinged cover with a cut shoulder and offset index.
  const next = group("AgreedNextStep");
  part(next, "CommitmentCover", [1.26, 0.072, 1.18], [0, 0, 0], green);
  part(next, "InsetMineralTitle", [0.81, 0.02, 0.76], [0.08, 0.046, -0.04], mineral);
  part(next, "NextStepIndex", [0.27, 0.03, 0.16], [0.48, 0.05, 0.5], ivory);
  part(next, "OneNextStep", [0.34, 0.012, 0.027], [0.24, 0.06, 0.24], copper);
  const binding = group("ContextBinding");
  part(binding, "ContinuousCopperSpine", [0.07, 0.58, 1.02], [-0.66, 0.25, 0], copper);
  part(binding, "BindingFoot", [0.34, 0.03, 1.02], [-0.52, -0.045, 0], copper);
  const bindingTop = group("BindingUpperFold", binding, [-0.66, 0.54, 0]);
  part(bindingTop, "BindingReturn", [0.34, 0.028, 1.02], [0.15, 0, 0], copper);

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
  const nextWing = group("NextStepReadingWing", atelier, [0, 0.43, 0.59]);
  const replyWing = group("ResponseReadingWing", atelier, [0, 0.28, -0.54]);
  for (const z of [-0.45, 0.45]) {
    part(historyWing, "HistoryArticulatedSupport", [0.62, 0.038, 0.045], [0.29, -0.045, z], dark);
    part(atelier, "HistoryPivotPillar", [0.07, 0.31, 0.09], [0.585, -0.015, z], green);
  }
  for (const x of [-0.48, 0.48]) {
    part(nextWing, "CoverArticulatedSupport", [0.045, 0.04, 0.65], [x, -0.065, 0.3], dark);
    part(replyWing, "ResponseArticulatedSupport", [0.044, 0.04, 0.6], [x, -0.06, 0.27], dark);
    part(atelier, "CoverPivotFold", [0.09, 0.59, 0.12], [x, 0.12, 0.59], green);
    part(atelier, "ResponsePivotFold", [0.09, 0.44, 0.12], [x, 0.045, -0.54], green);
  }
  // Open stone ribs expose a recess when their content leaves, rather than
  // leaving two blank panels that resemble another completed document.
  for (const z of [-0.49, 0.49])
    part(atelier, "HistoryShelterRib", [1.23, 0.09, 0.13], [1.22, 0.06, z], mineral);
  part(atelier, "HistoryOuterFold", [0.14, 0.13, 1.1], [1.77, 0.04, 0], green);
  for (const x of [-0.57, 0.57])
    part(atelier, "CoverShelterRib", [0.13, 0.1, 1.23], [x, 0.3, 1.19], mineral);
  part(atelier, "CoverOuterFold", [1.22, 0.16, 0.14], [0, 0.27, 1.72], green);
  // Underside inlay becomes the quiet face of the closed cover.
  part(next, "ClosedCoverInlay", [0.86, 0.018, 0.78], [0.08, -0.049, 0], mineral);
  part(next, "ClosedCoverWitness", [0.31, 0.012, 0.026], [0.25, -0.064, 0.25], copper);
  const alignment = group("PairedAlignmentFolds", atelier);
  const leftGuide = part(alignment, "SourceGuide", [0.07, 0.24, 1.15], [-0.78, 0.04, 0], green);
  const backGuide = part(alignment, "HeadGuide", [1.25, 0.19, 0.065], [0, 0.045, -0.69], green);
  const spineRest = part(atelier, "BindingRecess", [0.18, 0.07, 1.1], [-1.01, -0.12, 0], dark);
  // Empty architecture at the end. No flat white substitute resembling a package.
  const receiving = group("TerminalReceivingCourt", support);
  receiving.position.copy(v([-4.22, -3.28, 0.69]));
  part(receiving, "RecessedCourtInlay", [1.52, 0.018, 1.41], [0, 0, 0], dark);
  const receiptEdge = part(
    receiving,
    "TerminalReceipt",
    [0.045, 0.065, 1.17],
    [-0.78, 0.025, 0],
    copper,
  );
  const receiptFold = part(receiving, "TerminalRest", [1.38, 0.045, 0.1], [0, 0.014, -0.72], green);
  const arrivalSill = span(
    "FinalSupportedHandoff",
    [-2.4, -2.65, 0.79],
    [-4.22, -3.28, 0.69],
    1.32,
    support,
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
      // Response visibly rises from a recessed arrival at the outbound terminus,
      // folds shut, then joins the source. Both descend into the lower return.
      reply.visible = time >= 34;
      reply.position
        .copy(p)
        .add(
          temp.set(
            0.42 * (1 - beat(time, 34, 36.5)),
            0.23 - 0.35 * (1 - beat(time, 34, 35)) + 0.44 * windowBeat(time, 34, 35, 35.5, 36.5),
            0,
          ),
        );
      reply.rotation.set(0, 0, -0.55 * (1 - beat(time, 34, 36.5)));
      replyFlap.rotation.z = 0.72 * (1 - beat(time, 35, 36.5));
      replyCradle.visible = time >= 34 && time < 43;
      replyCradle.position.copy(p).add(temp.set(0, 0.12, 0));
      liftColumn.scale.y = 1 - 0.82 * beat(time, 36.5, 38);
      liftColumn.position.set(5.46, 0.46 + 0.7 * liftColumn.scale.y, 0.4);

      const departing = time >= 55.5,
        base = departing ? p : assemblyBase;
      const historyClose = beat(time, 46, 48.5),
        responseSeat = beat(time, 48.5, 50.5),
        nextClose = beat(time, 50.5, 52.8);
      // Wings present distinct content, then close it onto the retained inquiry.
      const h = Math.PI * historyClose,
        n = Math.PI * nextClose;
      const responseOpen = Math.PI * 0.8 * windowBeat(time, 43, 45, 48.5, 50.5);
      history.position
        .copy(base)
        .add(temp.set(0.585 + 0.585 * Math.cos(h), 0.16 + 0.585 * Math.sin(h), 0));
      history.rotation.set(0, 0, h);
      historyLeaves.forEach((leaf, i) => {
        leaf.rotation.z = (i === 1 ? -0.3 : 0.2) * (1 - historyClose);
      });
      next.position
        .copy(base)
        .add(temp.set(0, 0.43 + 0.59 * Math.sin(n), 0.59 + 0.59 * Math.cos(n)));
      next.rotation.set(-n, 0, 0);
      historyWing.rotation.z = h;
      nextWing.rotation.x = -n;
      replyWing.rotation.x = -responseOpen;
      if (time >= 43) {
        reply.position
          .copy(base)
          .add(
            temp.set(
              0,
              0.28 + 0.54 * Math.sin(responseOpen),
              -0.54 + 0.54 * Math.cos(responseOpen),
            ),
          );
        reply.rotation.set(-responseOpen, 0, 0);
        replyFlap.rotation.z = 0.35 * (1 - responseSeat);
      }
      // The copper binding is staged visibly in its own architectural recess.
      binding.position.copy(base).add(temp.set(-0.35 * (1 - beat(time, 53, 54)), 0, 0));
      bindingTop.rotation.z = -1.25 * (1 - beat(time, 53.7, 54.8));
      const registered = windowBeat(time, 42, 44, 54.5, 55.5);
      leftGuide.position.x = -0.82 + 0.16 * registered;
      backGuide.position.z = -0.75 + 0.12 * registered;
      // After release the instrument opens back into an empty, unmistakable bed.
      const release = beat(time, 54.8, 56.2);
      historyWing.rotation.z = h * (1 - release);
      nextWing.rotation.x = -n * (1 - release);
      // Retract hinge cheeks before the bound packet transfers west.
      historyWing.position.x = 0.585 + 0.22 * release;
      nextWing.position.z = 0.59 + 0.22 * release;
      replyWing.position.z = -0.54 - 0.16 * release;
      spineRest.visible = true;
      arrivalSill.visible = true;
      receiptEdge.position.y = 0.025 + 0.07 * beat(time, 59.5, 60.6);
      receiptFold.position.z = -0.78 + 0.06 * beat(time, 59.5, 60.6);
    },
  };
}
