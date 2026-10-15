import * as THREE from "three";
import { beat, windowBeat } from "./m2";

type Point = readonly [number, number, number];
type Key = readonly [number, Point];
const v = (p: Point) => new THREE.Vector3(p[0], p[2], -p[1]);

// All paths use the architectural author's coordinates. Contact heights include
// the folio's underside and its thin supported registration shoe.
const outbound: readonly Key[] = [
  [0, [-3.64, 0.66, 0.84]],
  [1, [-3.64, 0.66, 0.84]],
  [2.5, [-3.64, 0.66, 1.44]],
  [3.5, [-3.44, 0.42, 1.44]],
  [4.8, [-2.67, 0.34, 1.46]],
  [8, [-2.67, 0.34, 1.46]],
  [9.4, [-1.65, 0.34, 1.64]],
  [11.6, [-0.88, 0.85, 1.91]],
  [19.25, [-0.88, 0.85, 1.91]],
  [20.5, [1.3, 0.85, 2.09]],
  [21.4, [2.28, 1.12, 2.31]],
  [22, [2.28, 0.7, 2.22]],
  [22.6, [3.64, 0.95, 2.23]],
  [23.25, [3.64, 1.67, 2.44]],
  [23.8, [3.64, 1, 2.23]],
  [24.6, [4.925, 1.5, 2.36]],
  [25.5, [5.46, 0.83, 2.18]],
  [26.9, [5.46, 0.83, 2.18]],
  [28.2, [5.46, -0.4, 0.93]],
  [29.15, [4.65, -1.18, 0.89]],
  [30.5, [0.96, -1.97, 0.82]],
  [31.5, [-2.4, -2.65, 0.91]],
  [36.5, [-2.4, -2.65, 0.91]],
  [39, [-4.22, -3.28, 0.79]],
  [42, [-4.22, -3.28, 0.79]],
];

export function positionAt(time: number, result: THREE.Vector3) {
  for (let i = 1; i < outbound.length; i++) {
    if (time <= outbound[i][0]) {
      const a = outbound[i - 1],
        b = outbound[i];
      return result.lerpVectors(v(a[1]), v(b[1]), beat(time, a[0], b[0]));
    }
  }
  return result.copy(v(outbound.at(-1)![1]));
}

export function makeJourneyArt(world: THREE.Object3D) {
  const root = new THREE.Group();
  root.name = "M2_OneEstimate";
  world.add(root);
  root.visible = false;
  const mineral = new THREE.MeshStandardMaterial({ color: "#ddd4bd", roughness: 0.88 });
  const ivory = new THREE.MeshStandardMaterial({ color: "#f0e6d0", roughness: 0.84 });
  const green = new THREE.MeshStandardMaterial({ color: "#173d32", roughness: 0.76 });
  const smoke = new THREE.MeshStandardMaterial({ color: "#87988b", roughness: 0.92 });
  const dark = new THREE.MeshStandardMaterial({
    color: "#293732",
    roughness: 0.74,
    metalness: 0.2,
  });
  const copper = new THREE.MeshStandardMaterial({
    color: "#ad613b",
    roughness: 0.53,
    metalness: 0.52,
  });
  const cache = new Map<string, THREE.BufferGeometry>();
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
        c = Math.min(w, d) * 0.09;
      const shape = new THREE.Shape();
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
  const group = (name: string, parent: THREE.Object3D = root) => {
    const g = new THREE.Group();
    g.name = name;
    parent.add(g);
    return g;
  };
  const staticNodes = [
    "ZE_ARCHIVE_ESTIMATE",
    "ZE_REVIEW_SELECTED",
    "ZE_CONTEXT_PACKET",
    "ZE_RETURN_REPLY",
  ]
    .map((n) => world.getObjectByName(n))
    .filter((n): n is THREE.Object3D => !!n);
  const previousVisibility = staticNodes.map((n) => n.visible);
  const shoe = group("SupportedRegistrationShoe");
  part(shoe, "FoldedMineralSupport", [0.76, 0.055, 0.92], [0, -0.06, 0], mineral);
  part(shoe, "GraphiteUndercut", [0.59, 0.038, 0.72], [0, -0.105, 0], dark);
  const estimate = group("OriginalInquiry");
  part(estimate, "InquiryCover", [0.64, 0.035, 0.76], [0, 0, 0], green);
  part(estimate, "InquiryLeaf", [0.59, 0.046, 0.7], [0.008, 0.04, 0], ivory);
  part(estimate, "PersistentCopperWitness", [0.035, 0.014, 0.66], [-0.266, 0.07, 0], copper);
  for (let i = 0; i < 3; i++)
    part(estimate, "SourceEdgeSeam", [0.36, 0.007, 0.009], [0.06, 0.025 + i * 0.008, 0.356], dark);
  const reply = group("RelevantResponseContext");
  part(reply, "ReplyFold", [0.88, 0.055, 0.78], [0, 0, 0], green);
  part(reply, "ReplyInset", [0.72, 0.02, 0.6], [0.035, 0.037, 0], smoke);
  part(reply, "ReplyWitness", [0.024, 0.014, 0.58], [-0.33, 0.053, 0], copper);
  const history = group("RelevantReplyHistory");
  part(history, "HistoricalLeaf", [1.02, 0.058, 0.85], [0, 0, 0], smoke);
  for (let i = 0; i < 3; i++)
    part(history, "HistoricalEdge", [0.67, 0.006, 0.018], [0.07, -0.02 + i * 0.015, 0.42], dark);
  const next = group("AgreedNextStep");
  part(next, "NextStepCover", [1.09, 0.06, 0.9], [0, 0, 0], mineral);
  part(next, "TerminalInset", [0.5, 0.008, 0.025], [0.12, 0.035, 0.2], green);
  const binding = group("ContextBinding");
  part(binding, "CopperSpine", [0.044, 0.31, 0.72], [-0.56, 0.15, 0], copper);
  const bindingTop = group("BindingUpperFold", binding);
  bindingTop.position.set(-0.56, 0.31, 0);
  part(bindingTop, "BindingReturn", [0.25, 0.024, 0.72], [0.1, 0, 0], copper);
  part(binding, "BindingFoot", [0.24, 0.022, 0.72], [-0.46, -0.012, 0], copper);

  // Small structural additions support the transfer, without creating a track.
  const support = group("NarrativeTransferArchitecture");
  const lift = part(
    support,
    "ArchivePresentationFold",
    [0.32, 0.52, 0.48],
    [-3.64, 1.05, -0.66],
    green,
  );
  part(support, "ArchiveFoldSeat", [0.5, 0.04, 0.55], [-3.64, 0.746, -0.66], dark);
  const slope = (name: string, a: Point, b: Point, width: number, material: THREE.Material) => {
    const start = v(a),
      end = v(b);
    const normal = new THREE.Vector3(end.z - start.z, 0, start.x - end.x)
      .normalize()
      .multiplyScalar(width / 2);
    const top = [
      start.clone().add(normal),
      end.clone().add(normal),
      end.clone().sub(normal),
      start.clone().sub(normal),
    ];
    const bottom = top.map((p) => p.clone().add(new THREE.Vector3(0, -0.065, 0)));
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [...top, ...bottom].flatMap((p) => p.toArray()),
        3,
      ),
    );
    geometry.setIndex([
      0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3,
      0, 4, 3, 4, 7,
    ]);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    support.add(mesh);
    return mesh;
  };
  slope("ReadingTransferSeam", [-3.64, 0.66, 1.31], [-2.67, 0.34, 1.33], 0.76, mineral);
  slope("EligibleReadingFold", [-2.1, 0.34, 1.34], [-1.62, 0.34, 1.51], 0.79, mineral);
  slope("ConsentRegistrationApproach", [-1.62, 0.34, 1.51], [-0.88, 0.85, 1.78], 0.8, mineral);
  const apron = slope("ApprovedApron", [-0.49, 0.85, 1.82], [0.4, 0.85, 1.99], 0.94, green);
  const assemblyBase = v([-2.4, -2.65, 0.91]);
  const guides = [
    group("InquiryRegistration"),
    group("HistoryRegistration"),
    group("ContextRegistration"),
  ];
  guides.forEach((g, i) => {
    part(g, "FoldedAlignmentEdge", [0.055, 0.16, 0.53], [0, 0, 0], i === 1 ? mineral : green);
    part(g, "ContactArris", [0.065, 0.018, 0.46], [0, 0.086, 0], ivory);
  });
  const shelf = group("HistoryReadingRest");
  shelf.position.copy(assemblyBase).add(new THREE.Vector3(1.12, -0.12, 0.19));
  part(shelf, "HistoryStoneRest", [1.03, 0.07, 0.9], [0, 0, 0], mineral);
  const nextRest = group("NextStepRest");
  nextRest.position.copy(assemblyBase).add(new THREE.Vector3(0.18, -0.13, 0.58));
  part(nextRest, "NextStepSill", [1.13, 0.08, 0.55], [0, 0, 0], mineral);
  const receiving = group("TerminalReceivingFold");
  receiving.position.copy(v([-4.22, -3.28, 0.68]));
  const receiver = part(
    receiving,
    "ReceivingMineralSurface",
    [1.2, 0.035, 0.94],
    [0, 0.012, 0],
    ivory,
  );
  const witness = part(
    receiving,
    "TerminalCopperContinuity",
    [0.028, 0.015, 0.68],
    [-0.57, 0.04, 0],
    copper,
  );
  const datum = part(
    receiving,
    "TerminalRegistration",
    [0.055, 0.09, 0.73],
    [-0.65, 0.03, 0],
    green,
  );
  let active = false;
  const p = new THREE.Vector3();
  const tilt = new THREE.Quaternion();
  const setActive = (value: boolean) => {
    if (value === active) return;
    active = value;
    root.visible = value;
    staticNodes.forEach((n, i) => {
      n.visible = value ? false : previousVisibility[i];
    });
  };
  return {
    root,
    setActive,
    sample(time: number, permission: number) {
      positionAt(time, p);
      shoe.position.copy(p);
      estimate.position.copy(p);
      estimate.rotation.set(0, 0, 0);
      shoe.rotation.set(0, 0, 0);
      // Review articulates the physical reading surface and its supported folio together.
      const reading = world.getObjectByName("M1_ReadingPlane");
      if (reading && time >= 4.8 && time <= 8) {
        reading.updateWorldMatrix(true, false);
        estimate.position.set(0, 0.085, -0.41).applyMatrix4(reading.matrixWorld);
        reading.getWorldQuaternion(tilt);
        estimate.quaternion.copy(tilt);
      }
      shoe.visible = !(time >= 4.8 && time <= 8);
      lift.scale.y = 0.05 + 0.95 * beat(time, 1, 2.5);
      lift.position.y = 0.75 + 0.26 * lift.scale.y;
      apron.visible = permission >= 0.995;
      // A new reply fold registers beside the source before the lower route reverses direction.
      reply.visible = time >= 26;
      reply.position
        .copy(p)
        .add(
          new THREE.Vector3(
            0.36 * (1 - beat(time, 26, 26.9)),
            0.12 + 0.22 * (1 - beat(time, 26, 26.9)),
            0,
          ),
        );
      reply.rotation.set(0, 0, -0.55 * (1 - beat(time, 26, 26.9)));
      const settled = time >= 36.5;
      const base = settled ? p : assemblyBase;
      // Source remains visible at the bottom. History arrives from the east,
      // the returned reply seats above it, and the next-step cover closes last.
      history.position
        .copy(base)
        .add(
          new THREE.Vector3(
            1.12 * (1 - beat(time, 32, 33.5)),
            0.115 - 0.11 * (1 - beat(time, 32, 33.5)),
            0.19 * (1 - beat(time, 32, 33.5)),
          ),
        );
      history.rotation.set(0, 0.07 * (1 - beat(time, 32, 33.5)), 0);
      next.position
        .copy(base)
        .add(
          new THREE.Vector3(
            0.18 * (1 - beat(time, 34, 35.1)),
            0.275 - 0.24 * (1 - beat(time, 34, 35.1)),
            0.58 * (1 - beat(time, 34, 35.1)),
          ),
        );
      next.rotation.set(0.18 * (1 - beat(time, 34, 35.1)), 0, 0);
      if (time >= 31.5) {
        reply.position
          .copy(base)
          .add(
            new THREE.Vector3(
              0,
              0.12 +
                0.085 * beat(time, 33.2, 34.4) +
                0.32 * windowBeat(time, 31.5, 32.2, 33.2, 34.4),
              0,
            ),
          );
        reply.rotation.set(0, 0, 0);
      }
      binding.position.copy(base).add(new THREE.Vector3(-0.25 * (1 - beat(time, 35, 35.9)), 0, 0));
      binding.visible = true;
      bindingTop.rotation.z = -1.15 * (1 - beat(time, 35.4, 36.2));
      guides.forEach((g, i) => {
        const engage = windowBeat(time, 31.2 + i * 0.25, 32 + i * 0.3, 35.7, 36.5);
        g.position
          .copy(assemblyBase)
          .add(
            new THREE.Vector3(
              (i === 0 ? -1 : 1) * (0.78 - 0.2 * engage),
              0.1 + i * 0.035,
              (i - 1) * 0.22,
            ),
          );
        g.rotation.z = (i === 0 ? -1 : 1) * 0.18 * (1 - engage);
      });
      receiver.position.y = 0.012 + 0.06 * windowBeat(time, 36.5, 37.6, 38.8, 40.1);
      datum.position.x = -0.7 + 0.05 * beat(time, 38.9, 40.3);
      witness.scale.z = 0.18 + 0.82 * beat(time, 39.2, 41.3);
      witness.position.z = 0.28 * (1 - beat(time, 39.2, 41.3));
    },
  };
}
