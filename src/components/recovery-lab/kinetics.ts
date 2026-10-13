import * as THREE from "three";
import type { M1Snapshot } from "./m1";

const smooth = (x: number) => {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const phase = (time: number, period: number, offset: number) =>
  (1 - Math.cos((time / period + offset) * Math.PI * 2)) / 2;

type Registration = {
  node: THREE.Object3D;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  kind: "archive" | "review" | "relay" | "context" | "pin";
  index: number;
};

// Samples absolute time, rather than accumulating rotations or frame-dependent increments.
// Held and excluded records are deliberately absent from ambient registration.
export class AtelierKinetics {
  private registrations: Registration[] = [];
  private leaves: { pivot: THREE.Group; side: number }[] = [];
  private bridges: { node: THREE.Object3D; quaternion: THREE.Quaternion }[] = [];
  private turn = new THREE.Quaternion();
  private up = new THREE.Vector3(0, 1, 0);
  private right = new THREE.Vector3(1, 0, 0);
  private hinge = new THREE.Quaternion();

  bind(root: THREE.Object3D) {
    const register = (node: THREE.Object3D, kind: Registration["kind"], index = 0) => {
      this.registrations.push({
        node,
        kind,
        index,
        position: node.position.clone(),
        quaternion: node.quaternion.clone(),
      });
    };
    const nodes: THREE.Object3D[] = [];
    root.traverse((node) => nodes.push(node));
    for (let i = 0; i < 3; i++) {
      const leaf = nodes.find((n) => n.name === `ZE_RELAY_BAY_${i}_Limestone_record`);
      if (!leaf) continue;
      const margin = nodes.find((n) => n.name === `ZE_RELAY_BAY_${i}_Graphite`);
      const registration = new THREE.Group();
      registration.name = `M1_CorrespondenceRegistration_${i}`;
      registration.position.copy(leaf.position).add(new THREE.Vector3(0, 0, -0.27));
      leaf.parent!.add(registration);
      registration.updateMatrixWorld(true);
      registration.attach(leaf);
      if (margin) registration.attach(margin);
      register(registration, "relay", i);
    }
    for (const node of nodes) {
      if (
        ["ZE_ARCHIVE_Record_0_1", "ZE_ARCHIVE_Record_1_2", "ZE_ARCHIVE_Record_2_0"].includes(
          node.name,
        )
      )
        register(node, "archive", Number(node.name.split("_").at(-2)));
      if (node.name === "ZE_REVIEW_SELECTED") register(node, "review");
      if (node.name === "ZE_CONTEXT_PACKET") register(node, "context");
      if (/^ZE_CONSENT_PIN_\d+$/.test(node.name)) {
        // The collar stays seated; only the pin and its copper witness withdraw.
        for (const child of node.children)
          if (!child.name.endsWith("_Graphite"))
            register(child, "pin", node.name.endsWith("166") ? 1 : 0);
      }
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

  sample(time: number, strength: number, permission: number) {
    for (const r of this.registrations) {
      r.node.position.copy(r.position);
      r.node.quaternion.copy(r.quaternion);
      switch (r.kind) {
        case "archive": {
          const p = phase(time, 8.8 + r.index * 2.3, r.index * 0.23);
          r.node.position.x += strength * 0.09 * p;
          r.node.position.y += strength * 0.016 * p;
          this.turn.setFromAxisAngle(this.up, strength * 0.035 * p);
          r.node.quaternion.multiply(this.turn);
          break;
        }
        case "review": {
          const p = phase(time, 12.7, 0.31);
          r.node.position.y += strength * 0.055 * p;
          this.turn.setFromAxisAngle(this.right, strength * 0.12 * p);
          r.node.quaternion.multiply(this.turn);
          break;
        }
        case "relay": {
          const p = phase(time, 7.4 + r.index * 2.8, 0.17 + r.index * 0.29);
          r.node.position.z -= strength * 0.04 * p;
          r.node.position.y += strength * 0.006 * p;
          this.turn.setFromAxisAngle(this.right, -strength * 0.16 * p);
          r.node.quaternion.multiply(this.turn);
          break;
        }
        case "context": {
          const p = phase(time, 16.9, 0.64);
          this.turn.setFromAxisAngle(this.up, strength * 0.013 * p);
          r.node.quaternion.multiply(this.turn);
          break;
        }
        case "pin": {
          r.node.position.x -= 0.17 * smooth(permission / 0.22);
          if (permission === 0)
            r.node.position.x -= strength * 0.003 * phase(time, 6.3, r.index * 0.37);
          break;
        }
      }
    }
    const opening = smooth((permission - 0.15) / 0.6);
    // Fold back toward the clear review landing, away from the far abutment ribs.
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
