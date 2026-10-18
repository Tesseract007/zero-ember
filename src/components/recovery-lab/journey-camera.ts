import * as THREE from "three";
import { beat } from "./m2";

// Screen direction stays consistent: outbound travels right, return travels left.
// Repeated poses are intentional rests, not an orbit that never stops.
const shots = [
  { at: 0, p: [-8.8, -18.5, 12.5], t: [-0.1, 0.15, 1.5], f: 23.5 },
  { at: 1.2, p: [-8.8, -18.5, 12.5], t: [-0.1, 0.15, 1.5], f: 23.5 },
  { at: 4.5, p: [-6.1, -4.2, 4.9], t: [-3.35, 0.5, 1.5], f: 37 },
  { at: 6, p: [-5, -4.5, 4.6], t: [-2.7, 0.4, 1.7], f: 37 },
  { at: 10, p: [-5, -4.5, 4.6], t: [-2.7, 0.4, 1.7], f: 37 },
  { at: 15.5, p: [-4.4, -4.7, 5.4], t: [-0.05, 0.85, 2.3], f: 40 },
  { at: 20, p: [-4.4, -4.7, 5.4], t: [-0.05, 0.85, 2.3], f: 40 },
  { at: 23.4, p: [-5.6, -3.4, 7.6], t: [-0.15, 0.85, 2], f: 38 },
  { at: 26, p: [-5.6, -3.4, 7.6], t: [-0.15, 0.85, 2], f: 38 },
  { at: 29, p: [1.4, -5.9, 6.3], t: [2.5, 1, 2.6], f: 40 },
  { at: 33.5, p: [6.5, -5.4, 5.6], t: [4.7, 0.9, 2.55], f: 40 },
  // Establish both levels before the reply reverses. The camera holds while
  // the object crosses the world, so object direction is not cancelled by tracking.
  { at: 36.5, p: [0.8, -10.8, 6.2], t: [1.25, -0.9, 1.45], f: 30 },
  { at: 44, p: [0.8, -10.8, 6.2], t: [1.25, -0.9, 1.45], f: 30 },
  { at: 47.5, p: [-0.8, -7.4, 4.4], t: [-2.15, -2.65, 1.25], f: 36 },
  { at: 53, p: [-0.8, -7.4, 4.4], t: [-2.15, -2.65, 1.25], f: 36 },
  { at: 59, p: [-3.4, -7.5, 3.7], t: [-2.35, -2.65, 1.3], f: 36 },
  { at: 65.5, p: [-3.4, -7.5, 3.7], t: [-2.35, -2.65, 1.3], f: 36 },
  { at: 70, p: [-5.2, -8.9, 4.8], t: [-3.7, -3, 1.1], f: 33 },
  { at: 74, p: [-6.3, -7.7, 3.8], t: [-4.1, -3.15, 1.2], f: 34 },
  { at: 78, p: [-6.3, -7.7, 3.8], t: [-4.1, -3.15, 1.2], f: 34 },
].map((s) => ({
  ...s,
  p: new THREE.Vector3(s.p[0], s.p[2], -s.p[1]),
  t: new THREE.Vector3(s.t[0], s.t[2], -s.t[1]),
}));
export function sampleJourneyCamera(
  time: number,
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
) {
  const found = shots.findIndex((s) => s.at >= time),
    index = found < 0 ? shots.length - 1 : Math.max(1, found);
  const a = shots[index - 1],
    b = shots[index],
    u = beat(time, a.at, b.at);
  camera.position.lerpVectors(a.p, b.p, u);
  target.lerpVectors(a.t, b.t, u);
  camera.fov = THREE.MathUtils.lerp(a.f, b.f, u);
  if (camera.aspect < 1.15)
    camera.position
      .sub(target)
      .multiplyScalar(1.15 / camera.aspect)
      .add(target);
  camera.updateProjectionMatrix();
  camera.lookAt(target);
}
