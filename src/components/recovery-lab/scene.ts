import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  chapters,
  chapterPoses,
  chapterAt,
  duration,
  type SceneController,
  type SceneState,
  type Zone,
} from "./story";

type Options = {
  host: HTMLElement;
  anchors: Partial<Record<Zone, HTMLElement>>;
  onState: (state: SceneState) => void;
  onFailure: () => void;
};
type Point = [number, number, number];
const smooth = (a: number, b: number, t: number) => THREE.MathUtils.smoothstep(t, a, b);
const v = (p: Point) => new THREE.Vector3(...p);

// Deliberately local to the lab. No global renderer, shared canvas or homepage lifecycle.
export function createRecoveryScene(options: Options): SceneController {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  try {
    return constructScene(options, renderer);
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    throw error;
  }
}

function constructScene(
  { host, anchors, onState, onFailure }: Options,
  renderer: THREE.WebGLRenderer,
): SceneController {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute(
    "aria-label",
    "Architectural recovery model. One estimate approaches client approval, follows an approved route and returns as a bound context packet. Use the adjacent buttons to explore each boundary or step through the journey.",
  );
  renderer.domElement.style.touchAction = "pan-y";
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e3e7dc");
  scene.fog = new THREE.Fog("#e3e7dc", 29, 58);
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 90);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.rotateSpeed = 0.38;
  controls.minPolarAngle = Math.PI * 0.19;
  controls.maxPolarAngle = Math.PI * 0.39;
  controls.minAzimuthAngle = -0.5;
  controls.maxAzimuthAngle = 0.55;
  controls.minDistance = 10;
  controls.maxDistance = 40;
  const coarse = matchMedia("(pointer: coarse)");
  controls.enabled = !coarse.matches;
  renderer.domElement.style.touchAction = "pan-y";

  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const material = (color: string, roughness = 0.72, metalness = 0) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    materials.add(m);
    return m;
  };
  const stone = material("#d8ddcd", 0.84);
  const pale = material("#eef0e4", 0.74);
  const green = material("#193b2c", 0.65);
  const deep = material("#10261d", 0.82);
  const copper = material("#b76c47", 0.34, 0.58);
  const warm = material("#d99060", 0.45, 0.25);
  warm.emissive.set("#7f3315");
  warm.emissiveIntensity = 0.12;
  const quiet = material("#859582", 0.9);
  const darkLine = material("#365b42", 0.85);
  const world = new THREE.Group();
  scene.add(world);
  const mesh = (
    geometry: THREE.BufferGeometry,
    mat: THREE.Material,
    parent: THREE.Object3D = world,
  ) => {
    geometries.add(geometry);
    const object = new THREE.Mesh(geometry, mat);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  };
  const slab = (
    points: [number, number][],
    height: number,
    y: number,
    mat: THREE.Material,
    parent: THREE.Object3D = world,
  ) => {
    const shape = new THREE.Shape();
    points.forEach(([x, z], i) => (i ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: true,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      bevelSegments: 2,
      steps: 1,
    });
    geo.rotateX(-Math.PI / 2);
    const object = mesh(geo, mat, parent);
    object.position.y = y;
    return object;
  };
  const ribbon = (
    points: Point[],
    mat: THREE.Material,
    radius = 0.018,
    parent: THREE.Object3D = world,
  ) => {
    const curve = new THREE.CatmullRomCurve3(points.map(v), false, "centripetal");
    const object = mesh(new THREE.TubeGeometry(curve, 100, radius, 6, false), mat, parent);
    object.castShadow = false;
    return { curve, object };
  };
  const fold = (points: Point[], mat: THREE.Material, parent: THREE.Object3D = world) => {
    // Extruded polygon, not a zero-thickness plane. The reverse and cut edges catch real light.
    const normal = v(points[1])
      .sub(v(points[0]))
      .cross(v(points[2]).sub(v(points[0])))
      .normalize()
      .multiplyScalar(0.055);
    const vertices = [...points.map(v), ...points.map((p) => v(p).sub(normal))];
    const positions: number[] = [];
    const tri = (a: number, b: number, c: number) =>
      positions.push(...vertices[a].toArray(), ...vertices[b].toArray(), ...vertices[c].toArray());
    for (let i = 1; i < points.length - 1; i++) {
      tri(0, i, i + 1);
      tri(points.length, points.length + i + 1, points.length + i);
    }
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      tri(i, points.length + i, j);
      tri(j, points.length + i, points.length + j);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return mesh(geo, mat, parent);
  };

  const ground = mesh(new THREE.PlaneGeometry(200, 200), material("#e3e7dc", 1), scene);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.17;
  ground.castShadow = false;

  // A single cut landscape. The inner void separates outbound work from the return terrace.
  slab(
    [
      [-6.7, -2.2],
      [-3.4, -3.5],
      [0.4, -3.1],
      [2.1, -2.5],
      [5.7, -1.5],
      [6.35, 0.1],
      [5.55, 2.45],
      [2.6, 3.8],
      [-1.2, 3.55],
      [-3.7, 2.65],
      [-4.25, 1.7],
      [-1.5, 1.8],
      [2.8, 2.5],
      [4.2, 1.5],
      [4.65, 0.1],
      [3.6, -0.6],
      [0.2, -0.8],
      [-3.4, 0.55],
      [-6.7, -0.5],
    ],
    0.34,
    0,
    deep,
  );
  slab(
    [
      [-6.3, -2.1],
      [-3.5, -3.15],
      [-1.1, -2.65],
      [-0.1, -1.3],
      [-2.9, 0.2],
      [-6.3, -0.65],
    ],
    0.18,
    0.35,
    stone,
  );
  slab(
    [
      [-1.4, -1.25],
      [1.1, -2.3],
      [4.95, -1.25],
      [5.6, 0.15],
      [4.7, 1.7],
      [3.9, 1.35],
      [4.35, 0.1],
      [3.35, -0.5],
      [0.25, -0.5],
      [-0.65, 0.15],
    ],
    0.17,
    0.35,
    green,
  );
  slab(
    [
      [4.85, 1.6],
      [5.05, 2.1],
      [2.6, 3.35],
      [-1.1, 3.12],
      [-3.25, 2.38],
      [-3.5, 1.98],
      [-1.4, 2.18],
      [2.65, 2.82],
    ],
    0.18,
    0.35,
    pale,
  );
  // Quiet incisions, with no ornamental grid or machinery.
  for (let i = 0; i < 6; i++) {
    const x = -5.85 + i * 0.43;
    ribbon(
      [
        [x, 0.55, -1.85],
        [x + 0.7, 0.55, -1.7],
        [x + 1.25, 0.55, -1.15],
      ],
      quiet,
      0.008,
    );
  }
  const dormant = new THREE.Group();
  world.add(dormant);
  for (let i = 0; i < 9; i++) {
    const x = -5.75 + (i % 3) * 0.86;
    const z = -2.17 + Math.floor(i / 3) * 0.42;
    const slip = slab(
      [
        [-0.32, -0.13],
        [0.24, -0.13],
        [0.34, 0.02],
        [0.24, 0.13],
        [-0.32, 0.13],
      ],
      0.045,
      0.56 + (i % 2) * 0.025,
      i % 3 ? pale : quiet,
      dormant,
    );
    slip.position.x = x;
    slip.position.z = z;
    slip.rotation.y = -0.24;
  }

  // Folded approval architecture: an asymmetric rise, a knife edge and a restrained moving leaf.
  const mantle = new THREE.Group();
  world.add(mantle);
  fold(
    [
      [-1.65, 0.53, -2.55],
      [-0.72, 3.12, -1.67],
      [0.06, 2.65, -1.42],
      [-0.72, 0.53, -1.03],
    ],
    green,
    mantle,
  );
  fold(
    [
      [-0.72, 3.12, -1.67],
      [1.26, 1.57, -2.3],
      [1.5, 0.53, -2.7],
      [0.06, 2.65, -1.42],
    ],
    deep,
    mantle,
  );
  fold(
    [
      [-1.65, 0.53, -2.55],
      [-0.72, 3.12, -1.67],
      [-0.81, 2.68, -1.48],
      [-1.72, 0.53, -2.29],
    ],
    stone,
    mantle,
  );
  ribbon(
    [
      [-1.65, 0.56, -2.54],
      [-0.72, 3.13, -1.67],
    ],
    copper,
    0.013,
    mantle,
  );
  ribbon(
    [
      [-0.72, 3.13, -1.67],
      [1.25, 1.58, -2.3],
    ],
    copper,
    0.013,
    mantle,
  );
  const leaf = new THREE.Group();
  leaf.position.set(-0.72, 0.56, -1.02);
  world.add(leaf);
  fold(
    [
      [0, 0, 0],
      [0.47, 1.18, 0.18],
      [0.72, 0.91, 1.15],
      [0.25, 0, 1.28],
    ],
    stone,
    leaf,
  );
  ribbon(
    [
      [0.47, 1.19, 0.18],
      [0.72, 0.92, 1.15],
    ],
    copper,
    0.014,
    leaf,
  );

  const exclusions = new THREE.Group();
  world.add(exclusions);
  slab(
    [
      [-2.35, -2.4],
      [-1.8, -3.25],
      [-0.42, -4.05],
      [0.33, -3.8],
      [-1.28, -2.76],
    ],
    0.12,
    0.36,
    stone,
    exclusions,
  );
  fold(
    [
      [-0.55, 0.48, -4.1],
      [0.28, 0.48, -3.89],
      [0.28, 1.12, -3.89],
      [-0.55, 1.12, -4.1],
    ],
    deep,
    exclusions,
  );
  const review = new THREE.Group();
  world.add(review);
  slab(
    [
      [0.8, -2.5],
      [1.1, -3.75],
      [2.43, -3.32],
      [2.0, -2.6],
    ],
    0.12,
    0.36,
    stone,
    review,
  );
  fold(
    [
      [1.1, 0.49, -3.73],
      [1.37, 0.93, -3.63],
      [2.4, 0.76, -3.3],
      [2.43, 0.49, -3.32],
    ],
    green,
    review,
  );
  const stopLine = ribbon(
    [
      [-2.5, 0.57, -1.43],
      [-2.13, 0.56, -2.39],
      [-0.3, 0.52, -3.83],
    ],
    darkLine,
    0.015,
  ).object;
  const holdLine = ribbon(
    [
      [-1.9, 0.57, -1.1],
      [0.1, 0.57, -2.36],
      [1.45, 0.51, -3.12],
    ],
    darkLine,
    0.015,
  ).object;

  const outPoints: Point[] = [
    [-5.15, 0.66, -0.89],
    [-3.2, 0.66, -0.6],
    [-1.3, 0.66, -0.14],
    [-0.4, 0.66, -0.13],
    [1.1, 0.66, -0.6],
    [3.1, 0.66, -0.38],
    [4.35, 0.66, 0.15],
  ];
  const returnPoints: Point[] = [
    [4.35, 0.66, 0.15],
    [4.7, 0.67, 1.2],
    [3.75, 0.71, 2.13],
    [2.1, 0.72, 2.75],
    [0.5, 0.72, 2.66],
    [-1.45, 0.72, 2.5],
    [-2.35, 0.72, 2.27],
  ];
  const outbound = ribbon(outPoints, darkLine, 0.025);
  const incoming = ribbon(returnPoints, quiet, 0.018);
  const activeOut = ribbon(outPoints, warm, 0.03).object;
  const activeReturn = ribbon(returnPoints, copper, 0.026).object;
  const countOut = activeOut.geometry.index!.count;
  const countReturn = activeReturn.geometry.index!.count;
  // Four nested planes join the estimate, with one physical copper binding across the packet.
  const packet = new THREE.Group();
  world.add(packet);
  const packetShape: [number, number][] = [
    [-0.39, -0.22],
    [0.25, -0.22],
    [0.4, -0.06],
    [0.4, 0.22],
    [-0.39, 0.22],
  ];
  slab(packetShape, 0.065, 0, copper, packet);
  slab(
    [
      [-0.35, -0.18],
      [0.23, -0.18],
      [0.35, -0.04],
      [0.35, 0.18],
      [-0.35, 0.18],
    ],
    0.035,
    0.066,
    pale,
    packet,
  );
  const layers = Array.from({ length: 4 }, (_, i) => {
    const layer = slab(packetShape, 0.032, 0.12 + i * 0.055, i === 3 ? pale : stone, packet);
    return layer;
  });
  const binding = new THREE.Group();
  packet.add(binding);
  fold(
    [
      [-0.12, 0.39, -0.245],
      [0.01, 0.39, -0.245],
      [0.01, 0.39, 0.245],
      [-0.12, 0.39, 0.245],
    ],
    copper,
    binding,
  );
  fold(
    [
      [-0.12, 0.04, 0.245],
      [0.01, 0.04, 0.245],
      [0.01, 0.39, 0.245],
      [-0.12, 0.39, 0.245],
    ],
    copper,
    binding,
  );
  fold(
    [
      [-0.12, 0.04, -0.245],
      [-0.12, 0.39, -0.245],
      [0.01, 0.39, -0.245],
      [0.01, 0.04, -0.245],
    ],
    copper,
    binding,
  );
  // An open receiving fold, not a screen or a software panel.
  fold(
    [
      [-3.15, 0.56, 2.07],
      [-3.35, 1.2, 1.67],
      [-1.9, 1.49, 2.05],
      [-1.73, 0.56, 2.48],
    ],
    green,
  );
  ribbon(
    [
      [-3.35, 1.21, 1.67],
      [-1.9, 1.5, 2.05],
    ],
    copper,
    0.012,
  );

  const hemi = new THREE.HemisphereLight("#f7f0df", "#35503b", 2.0);
  scene.add(hemi);
  const key = new THREE.DirectionalLight("#fff3dc", 3.5);
  key.position.set(-5, 10, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 0.5, far: 35 });
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.035;
  key.shadow.radius = 3;
  scene.add(key);
  const fill = new THREE.DirectionalLight("#b4c3ad", 1.0);
  fill.position.set(6, 4, -6);
  scene.add(fill);
  const reflection = new THREE.PointLight("#d58a66", 0.65, 3.5, 2);
  reflection.position.set(-0.2, 1.0, -0.6);
  scene.add(reflection);
  const environmentScene = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(environmentScene, 0.06);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.28;
  environmentScene.dispose();
  pmrem.dispose();

  const locations: Record<Zone, THREE.Vector3> = {
    backlog: v([-4.6, 0.65, -1.6]),
    decision: v([-0.55, 2.65, -1.4]),
    excluded: v([-0.2, 1.14, -4]),
    review: v([1.6, 0.94, -3.2]),
    followup: v([3.0, 0.7, -0.4]),
    handoff: v([-2.25, 1.5, 2.25]),
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let state: SceneState = {
    mode: "explore",
    time: 0,
    playing: false,
    reduced: reduced.matches,
    focus: null,
  };
  let lastChapter = 0;
  let disposed = false;
  let visible = true;
  let raf = 0;
  let previous = 0;
  let width = 1,
    height = 1;
  let distance = 22;
  let cameraAuto = true;
  let boundaryMix = 0;
  let settle = 1;
  const desiredTarget = v([-0.15, 0.5, -0.05]);
  const desiredPosition = new THREE.Vector3();
  const lookDirection = v([0.18, 0.75, 1]).normalize();
  const projected = new THREE.Vector3();
  const scratch = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const notify = () => onState({ ...state });
  const request = () => {
    if (!raf && !disposed && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };

  function frame(now: number) {
    raf = 0;
    if (disposed || !visible || document.hidden) {
      previous = 0;
      return;
    }
    const dt = previous ? Math.min((now - previous) / 1000, 0.06) : 1 / 60;
    previous = now;
    if (state.playing && !state.reduced) {
      state.time = Math.min(duration, state.time + dt);
      const chapter = chapterAt(state.time);
      if (chapter !== lastChapter) {
        lastChapter = chapter;
        notify();
      }
      if (state.time === duration) {
        state.playing = false;
        notify();
      }
    }
    const mixTarget = state.mode === "boundaries" ? 1 : 0;
    boundaryMix = state.reduced ? mixTarget : THREE.MathUtils.damp(boundaryMix, mixTarget, 5, dt);
    // Reveal the stops by lifting the outer fold, never by making all surfaces glass.
    mantle.position.y = boundaryMix * 0.7;
    exclusions.position.y = boundaryMix * 0.13;
    review.position.y = boundaryMix * 0.13;
    stopLine.scale.y = holdLine.scale.y = 1 + boundaryMix * 0.19;
    const t = state.mode === "estimate" ? state.time : 0;
    const travel =
      t < 2
        ? 0
        : t < 4.2
          ? 0.43 * smooth(2, 4.2, t)
          : t < 7.8
            ? 0.43
            : 0.43 + 0.57 * smooth(7.8, 10.2, t);
    const returning = smooth(10.2, 12.2, t) * 0.55 + smooth(14.7, 17.8, t) * 0.45;
    const curve = t < 10.2 ? outbound.curve : incoming.curve;
    const u = t < 10.2 ? travel : returning;
    curve.getPointAt(Math.min(1, u), packet.position);
    curve.getTangentAt(Math.min(1, u), tangent);
    packet.rotation.y = -Math.atan2(tangent.z, tangent.x);
    packet.scale.setScalar(state.mode === "estimate" ? 1.12 : 1);
    const assembled = smooth(12.2, 14.4, t);
    layers.forEach((layer, i) => {
      layer.visible = t >= 12.2;
      const join = smooth(12.2 + i * 0.27, 13.4 + i * 0.27, t);
      layer.position.y = 0.12 + i * 0.055 + (1 - join) * (0.8 + i * 0.22);
      layer.position.x = (1 - join) * (0.45 + i * 0.22);
      layer.rotation.z = (1 - join) * 0.11;
    });
    binding.visible = assembled > 0.98;
    leaf.rotation.x = -smooth(7.1, 7.8, t) * 1.29;
    activeOut.geometry.setDrawRange(
      0,
      Math.floor((countOut * (state.mode === "estimate" ? travel : 0.045)) / 6) * 6,
    );
    activeReturn.geometry.setDrawRange(0, Math.floor((countReturn * returning) / 6) * 6);
    if (cameraAuto) {
      if (state.mode === "estimate") {
        // Look slightly ahead without locking the estimate to the center of the frame.
        curve.getPointAt(Math.min(1, u + 0.12), scratch);
        desiredTarget.set(scratch.x * 0.42, 0.55, scratch.z * 0.4);
      } else if (state.focus) desiredTarget.copy(locations[state.focus]).multiplyScalar(0.65);
      else desiredTarget.set(-0.15, 0.5, -0.05);
      const focusScale =
        state.mode === "estimate"
          ? 1 - 0.18 * smooth(1, 4, t) + 0.08 * smooth(15, 18, t)
          : state.focus
            ? 0.8
            : 1;
      desiredPosition.copy(desiredTarget).addScaledVector(lookDirection, distance * focusScale);
      const speed = state.reduced ? 1 : 1 - Math.exp(-dt * 2.5);
      camera.position.lerp(desiredPosition, speed);
      controls.target.lerp(desiredTarget, speed);
    }
    const controlChanged = controls.update();
    camera.updateMatrixWorld();
    const allowed: Zone[] = state.focus
      ? [state.focus]
      : state.mode === "boundaries"
        ? ["decision", "excluded", "review"]
        : state.mode === "estimate"
          ? t < 2
            ? ["backlog"]
            : t < 7.1
              ? ["decision"]
              : t < 10.2
                ? ["followup"]
                : t < 14.7
                  ? ["followup"]
                  : ["handoff"]
          : ["backlog", "decision", "handoff"];
    Object.entries(anchors).forEach(([name, element]) => {
      if (!element) return;
      projected.copy(locations[name as Zone]);
      if (name === "decision") projected.y += boundaryMix * 0.7;
      projected.project(camera);
      const shown =
        allowed.includes(name as Zone) &&
        projected.z < 1 &&
        Math.abs(projected.x) < 0.93 &&
        Math.abs(projected.y) < 0.88;
      element.hidden = !shown;
      if (shown) {
        element.style.left = `${(projected.x * 0.5 + 0.5) * width}px`;
        element.style.top = `${(-projected.y * 0.5 + 0.5) * height}px`;
      }
    });
    renderer.render(scene, camera);
    settle = Math.max(0, settle - dt);
    const cameraMoving =
      cameraAuto &&
      (camera.position.distanceTo(desiredPosition) > 0.005 ||
        controls.target.distanceTo(desiredTarget) > 0.005);
    if (
      state.playing ||
      cameraMoving ||
      controlChanged ||
      Math.abs(boundaryMix - mixTarget) > 0.001 ||
      settle > 0
    )
      request();
    else previous = 0;
  }

  const resize = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    distance = Math.max(
      19.8,
      14.8 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect),
    );
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    cameraAuto = true;
    settle = 0.2;
    request();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
      if (!visible) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else request();
    },
    { rootMargin: "80px" },
  );
  observer.observe(host);
  const visibility = () => {
    previous = 0;
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else request();
  };
  const preference = () => {
    state.reduced = reduced.matches;
    if (state.reduced) {
      state.playing = false;
      controls.enableDamping = false;
    } else controls.enableDamping = true;
    notify();
    request();
  };
  const pointerPreference = () => {
    controls.enabled = !coarse.matches;
    renderer.domElement.style.touchAction = "pan-y";
  };
  const interrupt = () => {
    cameraAuto = false;
    state.playing = false;
    previous = 0;
    notify();
    request();
  };
  const change = () => request();
  const end = () => {
    settle = 0.6;
    request();
  };
  const lost = (event: Event) => {
    event.preventDefault();
    dispose();
    onFailure();
  };
  document.addEventListener("visibilitychange", visibility);
  reduced.addEventListener("change", preference);
  coarse.addEventListener("change", pointerPreference);
  renderer.domElement.addEventListener("webglcontextlost", lost);
  controls.addEventListener("start", interrupt);
  controls.addEventListener("change", change);
  controls.addEventListener("end", end);
  resize();
  desiredPosition.copy(desiredTarget).addScaledVector(lookDirection, distance);
  camera.position.copy(desiredPosition);
  controls.target.copy(desiredTarget);
  controls.enableDamping = !state.reduced;
  controls.update();
  notify();

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    observer.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    reduced.removeEventListener("change", preference);
    coarse.removeEventListener("change", pointerPreference);
    renderer.domElement.removeEventListener("webglcontextlost", lost);
    controls.removeEventListener("start", interrupt);
    controls.removeEventListener("change", change);
    controls.removeEventListener("end", end);
    controls.dispose();
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    key.shadow.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    Object.values(anchors).forEach((el) => {
      if (el) el.hidden = true;
    });
  }
  return {
    mode(mode) {
      state = { ...state, mode, time: 0, playing: false, focus: null };
      lastChapter = 0;
      cameraAuto = true;
      notify();
      request();
    },
    play() {
      if (state.reduced) return;
      if (state.time >= duration) state.time = 0;
      state.playing = true;
      state.focus = null;
      cameraAuto = true;
      notify();
      request();
    },
    pause() {
      state.playing = false;
      notify();
      request();
    },
    replay() {
      state.time = 0;
      state.playing = !state.reduced;
      state.focus = null;
      cameraAuto = true;
      lastChapter = 0;
      notify();
      request();
    },
    step(direction) {
      state.time =
        chapterPoses[
          THREE.MathUtils.clamp(chapterAt(state.time) + direction, 0, chapters.length - 1)
        ];
      state.playing = false;
      state.focus = null;
      lastChapter = chapterAt(state.time);
      cameraAuto = true;
      notify();
      request();
    },
    focus(zone) {
      state.focus = zone;
      state.playing = false;
      cameraAuto = true;
      notify();
      request();
    },
    reset() {
      state.focus = null;
      state.playing = false;
      cameraAuto = true;
      if (state.mode === "estimate") state.time = 0;
      notify();
      request();
    },
    dispose,
  };
}
