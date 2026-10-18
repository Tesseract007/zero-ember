import * as THREE from "three";
import type { M1Snapshot } from "./m1";
import { makeInstruments, type InstrumentSet } from "./instruments";
import { beat, windowBeat } from "./m2";

const smooth = (x: number) => {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const cycle = (time: number, period: number, offset: number) => ((time + offset) % period) / period;
// Absolute-time strokes include actual rests and contacts. Different instruments
// have different phase structures, rather than a common breathing waveform.
function stroke(
  p: number,
  stops: readonly (readonly [number, number])[],
  character: "weighted" | "indexed" | "glide" = "weighted",
) {
  for (let i = 1; i < stops.length; i++) {
    if (p <= stops[i][0]) {
      const [a, from] = stops[i - 1],
        [b, to] = stops[i];
      const t = THREE.MathUtils.clamp((p - a) / (b - a), 0, 1);
      const ease =
        character === "indexed"
          ? 1 - Math.pow(1 - t * t, 3)
          : character === "glide"
            ? t * t * (3 - 2 * t)
            : smooth(t);
      return THREE.MathUtils.lerp(from, to, ease);
    }
  }
  return stops.at(-1)![1];
}
const indexStroke = [
  [0, 0],
  [0.08, 0],
  [0.28, 1],
  [0.48, 1],
  [0.64, 0.08],
  [0.73, 0],
  [1, 0],
] as const;
const indexLift = [
  [0, 0],
  [0.07, 0],
  [0.14, 1],
  [0.31, 1],
  [0.38, 0],
  [0.54, 0],
  [0.6, 0.65],
  [0.7, 0],
  [1, 0],
] as const;
const correspondenceStroke = [
  [0, 0],
  [0.29, 0],
  [0.42, 1],
  [0.55, 1],
  [0.67, 0],
  [1, 0],
] as const;
const guideStroke = [
  [0, 0],
  [0.15, 0],
  [0.36, 1],
  [0.62, 1],
  [0.78, 0],
  [1, 0],
] as const;

// Large actions have their own scores. Index leaves expose history, reading
// wings make room for consideration, and correspondence roofs unfold overhead.
const archiveScores = [
  [
    [0, 0],
    [0.06, 0],
    [0.23, 0.76],
    [0.36, 0.76],
    [0.43, 1],
    [0.56, 1],
    [0.8, 0],
    [1, 0],
  ],
  [
    [0, 0],
    [0.17, 0],
    [0.42, 1],
    [0.62, 1],
    [0.71, 0.42],
    [0.77, 0.42],
    [0.93, 0],
    [1, 0],
  ],
] as const;
const wingScore = [
  [0, 0],
  [0.08, 0],
  [0.31, 1],
  [0.65, 1],
  [0.91, 0],
  [1, 0],
] as const;
const readingScore = [
  [0, 0],
  [0.26, 0],
  [0.43, 1],
  [0.59, 1],
  [0.73, 0],
  [1, 0],
] as const;
const roofScores = [
  [
    [0, 0.06],
    [0.09, 0.06],
    [0.3, 1],
    [0.52, 1],
    [0.82, 0.06],
    [1, 0.06],
  ],
  [
    [0, 0.12],
    [0.18, 0.12],
    [0.37, 0.7],
    [0.51, 0.7],
    [0.59, 1],
    [0.7, 1],
    [0.93, 0.12],
    [1, 0.12],
  ],
  [
    [0, 0.08],
    [0.05, 0.08],
    [0.23, 1],
    [0.43, 1],
    [0.65, 0.36],
    [0.78, 0.36],
    [0.94, 0.08],
    [1, 0.08],
  ],
] as const;

type Weights = [number, number, number, number];
type Pin = { node: THREE.Object3D; position: THREE.Vector3 };

export class AtelierKinetics {
  private instruments: InstrumentSet | null = null;
  private pins: Pin[] = [];
  private leaves: { pivot: THREE.Group; side: number }[] = [];
  private bridges: { node: THREE.Object3D; quaternion: THREE.Quaternion }[] = [];
  private hinge = new THREE.Quaternion();
  private turn = new THREE.Quaternion();
  private right = new THREE.Vector3(1, 0, 0);
  private up = new THREE.Vector3(0, 1, 0);
  private inspection = 0;
  private inspectionFrom = 0;
  private inspectionTo = 0;
  private from: Weights = [1, 1, 1, 1];
  private to: Weights = [1, 1, 1, 1];
  private weights: Weights = [1, 1, 1, 1];
  private blendStart = -1;
  private holdFrom = 0.6;
  private holdTo = 0.6;
  private holdAngle = 0.6;
  private holdStart = -1;
  private exclusionStart = -10;
  private terminalAngle = 0;
  private terminalFrom = 0;
  private terminalRelease = -10;
  private key = "";
  private reduced = false;

  bind(root: THREE.Object3D) {
    if (!root.getObjectByName("ZE_ARCHIVE")) return;
    this.instruments = makeInstruments(root);
    const nodes: THREE.Object3D[] = [];
    root.traverse((node) => nodes.push(node));
    for (const node of nodes) {
      if (/^ZE_CONSENT_PIN_\d+$/.test(node.name))
        for (const child of node.children)
          if (!child.name.endsWith("_Graphite"))
            this.pins.push({ node: child, position: child.position.clone() });
      if (node.name === "ZE_CONSENT_BRIDGE")
        this.bridges.push({ node, quaternion: node.quaternion.clone() });
      if (["ZE_CONSENT_LEAF_A", "ZE_CONSENT_LEAF_B"].includes(node.name)) {
        const side = node.name.endsWith("A") ? -1 : 1;
        const pivot = new THREE.Group();
        pivot.name = `M1_${node.name}_Hinge`;
        pivot.position.copy(node.position).add(new THREE.Vector3(-0.37, 0, side < 0 ? 0.88 : -0.9));
        node.parent!.add(pivot);
        pivot.updateMatrixWorld(true);
        pivot.attach(node);
        this.leaves.push({ pivot, side });
      }
    }
  }

  select(state: M1Snapshot, time: number, immediate = false) {
    const key = `${state.mode}:${state.view}:${state.boundary}:${state.approved}:${state.reduced}`;
    if (key === this.key && !immediate) return;
    const wasExcluded = this.key.includes(":excluded:");
    this.key = key;
    this.reduced = state.reduced;
    this.from = [...this.weights];
    const inspect = state.view !== "hero" && (state.mode === "explore" || state.boundary === null);
    this.to = state.reduced
      ? [0, 0, 0, 0]
      : state.mode === "explore"
        ? inspect
          ? [0.65, 0.65, 0.65, 0.65]
          : [1, 1, 1, 1]
        : state.approved
          ? [0.12, 0, 0.16, 0.14]
          : state.boundary === "relationships"
            ? [0.5, 0.35, 0.55, 0.65]
            : [0.28, 0, 0.23, 0.3];
    if (inspect && !state.reduced) {
      const i = { archive: 0, review: 1, relay: 2, context: 3 }[state.view as string];
      if (i !== undefined) this.to[i] = 1;
    }
    this.blendStart = time;
    this.inspectionFrom = this.inspection;
    this.inspectionTo = ["excluded", "held-for-review"].includes(state.condition) ? 1 : 0;
    this.holdFrom = this.holdAngle;
    this.holdTo = state.condition === "held-for-review" ? 1.47 : 0.6;
    this.holdStart = time;
    if (state.condition === "excluded") {
      this.exclusionStart = time;
      this.terminalFrom = this.terminalAngle;
    } else if (wasExcluded) {
      this.terminalFrom = this.terminalAngle;
      this.terminalRelease = time;
      this.exclusionStart = -10;
    }
    if (state.reduced || immediate) {
      this.weights = [...this.to];
      this.inspection = this.inspectionFrom = this.inspectionTo;
      this.from = [...this.to];
      this.holdAngle = this.holdTo;
      this.holdFrom = this.holdTo;
      this.terminalAngle = 0;
      this.terminalFrom = 0;
      this.exclusionStart = -10;
      this.terminalRelease = -10;
      this.blendStart = this.holdStart = time - 1;
    }
  }

  reset(state: M1Snapshot) {
    this.key = "";
    this.terminalAngle = this.terminalFrom = 0;
    this.terminalRelease = this.exclusionStart = -10;
    this.select(state, 0, true);
  }

  // Sampled after ambient presentation. Narrative time owns every active joint;
  // paused and manually stepped states therefore resolve to identical poses.
  sampleJourney(time: number) {
    const s = this.instruments;
    if (!s) return;
    const wing = windowBeat(time, 3, 5.5, 10.5, 12);
    s.reviewWings.forEach((pose, i) => {
      pose.node.quaternion.copy(pose.quaternion);
      this.turn.setFromAxisAngle(this.up, (i ? -0.94 : 1.13) * wing);
      pose.node.quaternion.multiply(this.turn);
    });
    s.reading.rotation.x = 0.43 * windowBeat(time, 6.3, 7.5, 9, 10.5);
    s.archiveLeaves.forEach((pose, i) => {
      const preparation = windowBeat(time, 0.25 + i * 0.35, 1.8 + i * 0.3, 4.3, 6);
      pose.node.quaternion.copy(pose.quaternion);
      this.turn.setFromAxisAngle(this.right, preparation * (i ? 0.55 : 0.7));
      pose.node.quaternion.multiply(this.turn);
    });
    s.relayRoofs.forEach(({ roof, tip }, i) => {
      const open = windowBeat(time, 25 + i * 1.7, 27 + i * 1.7, 30 + i * 1.3, 34 + i * 0.8);
      roof.node.quaternion.copy(roof.quaternion);
      this.turn.setFromAxisAngle(this.right, -open * [0.88, 0.72, 0.98][i]);
      roof.node.quaternion.multiply(this.turn);
      tip.node.quaternion.copy(tip.quaternion);
      this.turn.setFromAxisAngle(this.right, beat(open, 0.18, 1) * 0.24);
      tip.node.quaternion.multiply(this.turn);
      const leaf = s.relay[i].leaf;
      leaf.node.position.copy(leaf.position);
      leaf.node.position.z +=
        0.26 * windowBeat(time, 27 + i * 1.6, 28 + i * 1.6, 29.2 + i * 1.6, 31 + i * 1.6);
    });
    // M2 permission choreography has causal phases. The gate cannot move
    // until the retaining pins clear; the span follows the fully open leaves.
    for (const pin of this.pins) {
      pin.node.position.copy(pin.position);
      pin.node.position.x -= 0.17 * beat(time, 20, 21.1);
    }
    for (const { pivot, side } of this.leaves)
      pivot.rotation.y = -side * 1.38 * beat(time, 21.2, 23.3);
    for (const { node, quaternion } of this.bridges) {
      this.hinge.identity();
      node.quaternion.copy(quaternion).slerp(this.hinge, beat(time, 23.4, 25.4));
    }
    // The alternative outcomes remain physically held, never silently released.
    s.hold.rotation.x = 1.47;
    s.exclusion.rotation.x = 0;
    const register = windowBeat(time, 46, 48, 64.5, 66);
    s.context.front.node.position.copy(s.context.front.position);
    s.context.front.node.position.z -= 0.205 * register;
    s.context.side.position.x = 1.13 - 0.19 * register;
    s.context.side.rotation.z = -0.22 * (1 - register);
  }

  needsFrame(time: number) {
    return (
      !this.reduced &&
      (time - this.blendStart < 0.65 ||
        time - this.holdStart < 0.85 ||
        time - this.exclusionStart < 1.65 ||
        time - this.terminalRelease < 0.65)
    );
  }

  sample(time: number, presentation: number, permission: number) {
    const blend = smooth((presentation - this.blendStart) / 0.65);
    for (let i = 0; i < 4; i++)
      this.weights[i] = THREE.MathUtils.lerp(this.from[i], this.to[i], blend);
    this.inspection = THREE.MathUtils.lerp(this.inspectionFrom, this.inspectionTo, blend);
    this.holdAngle = THREE.MathUtils.lerp(
      this.holdFrom,
      this.holdTo,
      smooth((presentation - this.holdStart) / 0.85),
    );
    if (this.exclusionStart >= 0) {
      const age = Math.min(1, (presentation - this.exclusionStart) / 1.65);
      this.terminalAngle = stroke(age, [
        [0, this.terminalFrom],
        [0.22, 0.65],
        [0.44, 0.65],
        [0.9, 0],
        [1, 0],
      ]);
    } else {
      this.terminalAngle = THREE.MathUtils.lerp(
        this.terminalFrom,
        0,
        smooth((presentation - this.terminalRelease) / 0.65),
      );
    }
    const s = this.instruments;
    if (s) {
      for (let i = 0; i < s.archiveLeaves.length; i++) {
        const leaf = s.archiveLeaves[i];
        const p = cycle(time, i ? 12.7 : 8.6, i ? 5.1 : 0.6);
        const amount = stroke(p, archiveScores[i], i ? "weighted" : "indexed") * this.weights[0];
        leaf.node.quaternion.copy(leaf.quaternion);
        this.turn.setFromAxisAngle(this.right, amount * (i ? 0.57 : 0.75));
        leaf.node.quaternion.multiply(this.turn);
      }
      const reviewPhase = cycle(time, 9.8, 2.1);

      for (let i = 0; i < s.reviewWings.length; i++) {
        const wing = s.reviewWings[i];
        const reveal = Math.max(
          this.inspection,
          stroke(cycle(time, 9.8, i ? 1.64 : 2.1), wingScore, i ? "glide" : "weighted") *
            this.weights[1],
        );
        wing.node.quaternion.copy(wing.quaternion);
        this.turn.setFromAxisAngle(this.up, (i ? -1 : 1) * reveal * (i ? 0.94 : 1.13));
        wing.node.quaternion.multiply(this.turn);
      }
      for (const { folio, datum, index } of s.archive) {
        const p = cycle(time, [5.3, 7.1, 8.9][index], [0.2, 2.7, 5.2][index]);
        const travel = stroke(p, indexStroke) * this.weights[0];
        const lift = stroke(p, indexLift) * this.weights[0];
        folio.node.position.copy(folio.position);
        folio.node.position.z += 0.23 * travel;
        folio.node.position.y += 0.055 * lift;
        folio.node.quaternion.copy(folio.quaternion);
        this.turn.setFromAxisAngle(this.right, 0.17 * lift);
        folio.node.quaternion.multiply(this.turn);
        datum.node.position.copy(datum.position);
        datum.node.position.z += 0.23 * travel;
        datum.node.position.y += 0.025 * lift;
      }
      s.reading.rotation.x = 0.66 * stroke(reviewPhase, readingScore, "glide") * this.weights[1];
      for (const { leaf, index } of s.relay) {
        const p = cycle(time, [7.3, 11.2, 9.1][index], [1.4, 5.7, 3.2][index]);
        const open =
          stroke(p, roofScores[index], index === 2 ? "glide" : "weighted") * this.weights[2];
        const roof = s.relayRoofs[index];
        roof.roof.node.quaternion.copy(roof.roof.quaternion);
        this.turn.setFromAxisAngle(this.right, -open * [0.88, 0.72, 0.98][index]);
        roof.roof.node.quaternion.multiply(this.turn);
        // The distal fold is a second real joint. It folds back as its parent
        // rises, exposing the layered soffit while retaining architectural weight.
        roof.tip.node.quaternion.copy(roof.tip.quaternion);
        this.turn.setFromAxisAngle(this.right, smooth(Math.max(0, open - 0.18) / 0.82) * 0.24);
        roof.tip.node.quaternion.multiply(this.turn);
        const register = stroke(p, correspondenceStroke) * this.weights[2];
        leaf.node.position.copy(leaf.position);
        leaf.node.position.z += 0.26 * register;
        leaf.node.position.y += 0.028 * register;
      }
      const p = cycle(time, 7.7, 4.5);
      const engage = stroke(p, guideStroke) * this.weights[3];
      s.context.front.node.position.copy(s.context.front.position);
      s.context.front.node.position.z -= 0.205 * engage;
      // A second, delayed registration meets the side without opening the folio.
      s.context.side.position.x =
        1.13 - 0.19 * stroke(cycle(time, 7.7, 3.85), guideStroke) * this.weights[3];
      s.context.side.rotation.z = -0.22 * (1 - engage);
      s.exclusion.rotation.x = this.terminalAngle;
      s.hold.rotation.x = this.holdAngle;
    }
    // Closed Consent has no ambient withdrawal. Pins, leaves and the stowed
    // bridge change only when the semantic model explicitly grants illustration.
    for (const pin of this.pins) {
      pin.node.position.copy(pin.position);
      pin.node.position.x -= 0.17 * smooth(permission / 0.22);
    }
    const opening = smooth((permission - 0.15) / 0.6);
    for (const { pivot, side } of this.leaves) pivot.rotation.y = -side * opening * 1.38;
    for (const { node, quaternion } of this.bridges) {
      this.hinge.identity();
      node.quaternion.copy(quaternion).slerp(this.hinge, smooth((permission - 0.55) / 0.45));
    }
  }
}

export function makeBoundaryArchitecture() {
  const root = new THREE.Group();
  root.name = "M1_BoundaryInlays";
  const graphite = new THREE.MeshStandardMaterial({
    color: "#43554a",
    roughness: 0.85,
    metalness: 0.08,
  });
  const copper = new THREE.MeshStandardMaterial({
    color: "#9b6546",
    roughness: 0.65,
    metalness: 0.3,
  });
  const stone = new THREE.MeshStandardMaterial({ color: "#c9c2af", roughness: 0.9 });
  const toWorld = (p: number[]) => new THREE.Vector3(p[0], p[2], -p[1]);
  const parts = new Map<string, THREE.Group>();
  const path = (id: string, points: number[][], material: THREE.Material) => {
    const group = new THREE.Group();
    for (let i = 1; i < points.length; i++) {
      const a = toWorld(points[i - 1]),
        b = toWorld(points[i]);
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, a.distanceTo(b), 6),
        material,
      );
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
      group.add(mesh);
    }
    root.add(group);
    parts.set(id, group);
    return group;
  };
  path(
    "excluded",
    [
      [-2.7, -0.1, 1.43],
      [-3.5, -0.33, 1.4],
      [-3.5, -1.24, 1.33],
    ],
    graphite,
  );
  path(
    "held",
    [
      [-2.57, -0.3, 1.41],
      [-2.08, -0.62, 1.37],
      [-1.7, -1.2, 1.28],
    ],
    graphite,
  );
  path(
    "consent",
    [
      [-1.47, 0.86, 1.61],
      [-0.51, 0.86, 1.61],
    ],
    copper,
  );
  path(
    "outbound",
    [
      [1.62, 0.76, 2.12],
      [2.38, 0.97, 2.14],
      [3.23, 1.69, 2.33],
      [4.9, 1.24, 2.26],
    ],
    graphite,
  );
  path(
    "return",
    [
      [5.47, -0.5, 0.83],
      [4.66, -1.21, 0.8],
      [1.23, -1.91, 0.76],
      [0.79, -2.37, 0.65],
      [-1.46, -2.71, 0.65],
    ],
    copper,
  );
  // A tapered cut makes direction legible without moving a customer record.
  const arrow = (position: number[], angle: number, parent: THREE.Group) => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.07, -0.05);
    shape.lineTo(0.13, 0);
    shape.lineTo(-0.07, 0.05);
    shape.closePath();
    const mesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: false }),
      copper,
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = angle;
    mesh.position.copy(toWorld(position));
    parent.add(mesh);
  };
  arrow([3.8, 1.53, 2.29], 0, parts.get("outbound")!);
  arrow([3.0, -1.55, 0.79], Math.PI, parts.get("return")!);
  // Only the illustrative authorized pose receives this sloping approach apron.
  const geometry = new THREE.BufferGeometry();
  const vertices = [
    -0.49, 1.61, -0.36, 0.4, 1.94, -0.36, 0.4, 1.94, -1.36, -0.49, 1.61, -1.36, -0.49, 1.5, -0.36,
    0.4, 1.83, -0.36, 0.4, 1.83, -1.36, -0.49, 1.5, -1.36,
  ];
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex([
    0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 4, 5, 0, 5, 1, 1, 5, 6, 1, 6, 2, 2, 6, 7, 2, 7, 3, 3, 7,
    4, 3, 4, 0,
  ]);
  geometry.computeVertexNormals();
  const apron = new THREE.Mesh(geometry, stone);
  apron.castShadow = true;
  apron.receiveShadow = true;
  apron.visible = false;
  root.add(apron);
  return {
    root,
    sample(state: M1Snapshot, permission: number) {
      root.visible = state.mode === "boundaries" || permission > 0;
      const id = state.boundary;
      for (const [name, group] of parts) {
        group.visible =
          id === name ||
          ["overview", "relationships"].includes(id ?? "") ||
          (name === "outbound" && (state.approved || state.view === "relay")) ||
          (name === "return" && ["return", "context", "dock"].includes(state.view));
      }
      apron.visible = permission > 0.98;
    },
  };
}
