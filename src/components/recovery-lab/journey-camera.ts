import * as THREE from "three";
import { beat } from "./m2";

// One visual axis through the world, with a deliberate still interval at Consent.
// Coordinates retain the Blender author's convention: X, depth, height.
const shots = [
  { at: 0, p: [-8.8, -18.5, 12.5], t: [-0.1, 0.15, 1.5], f: 23.5 },
  { at: 3.5, p: [-7.8, -7.2, 6.2], t: [-3.6, 0.7, 1.3], f: 34 },
  { at: 8.5, p: [-5.8, -7.2, 5.7], t: [-2.2, 0.5, 1.75], f: 35 },
  { at: 12, p: [-3.9, -8.6, 6.4], t: [0.05, 0.85, 2.15], f: 34 },
  { at: 19.3, p: [-3.9, -8.6, 6.4], t: [0.05, 0.85, 2.15], f: 34 },
  { at: 22.5, p: [4.7, -9.6, 6.8], t: [2.65, 1, 2.35], f: 35 },
  { at: 26, p: [8, -8.4, 6.1], t: [4.35, 0.5, 2], f: 34 },
  { at: 29, p: [7, -9, 5.7], t: [2.6, -0.7, 1.1], f: 34 },
  { at: 31.5, p: [1, -9.7, 5.5], t: [-1.5, -2.25, 0.95], f: 32 },
  { at: 34, p: [-1.2, -8.8, 4.5], t: [-2.35, -2.6, 1.03], f: 31 },
  { at: 36.5, p: [-1.2, -8.8, 4.5], t: [-2.35, -2.6, 1.03], f: 31 },
  { at: 41.5, p: [-6.8, -8.5, 4.7], t: [-3.75, -2.85, 1], f: 32 },
  { at: 42, p: [-6.8, -8.5, 4.7], t: [-3.75, -2.85, 1], f: 32 },
] as const;
const convert = (p: readonly number[]) => new THREE.Vector3(p[0], p[2], -p[1]);
export function sampleJourneyCamera(
  time: number,
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
) {
  const index = Math.max(
    1,
    shots.findIndex((s) => s.at >= time),
  );
  const a = shots[index - 1],
    b = shots[index];
  const u = beat(time, a.at, b.at);
  camera.position.lerpVectors(convert(a.p), convert(b.p), u);
  target.lerpVectors(convert(a.t), convert(b.t), u);
  camera.fov = THREE.MathUtils.lerp(a.f, b.f, u);
  if (camera.aspect < 1.15)
    camera.position
      .sub(target)
      .multiplyScalar(1.15 / camera.aspect)
      .add(target);
  camera.updateProjectionMatrix();
  camera.lookAt(target);
}
