import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  chapterAt,
  chapterPoses,
  chapters,
  duration,
  type SceneController,
  type SceneState,
  type Zone,
} from "./story";
import { createTerrain, ease, type Point } from "./terrain";

type Options = {
  host: HTMLElement;
  anchors: Partial<Record<Zone, HTMLElement>>;
  contextAnchors: (HTMLElement | null)[];
  onState: (state: SceneState) => void;
  onFailure: () => void;
};
const v = (p: Point) => new THREE.Vector3(...p);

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
  { host, anchors, contextAnchors, onState, onFailure }: Options,
  renderer: THREE.WebGLRenderer,
): SceneController {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute(
    "aria-label",
    "An asymmetric decision terrain. The same estimate stops before a closed client-approval seam, continues only after the wall opens, then returns above the outbound route as a bound four-layer context packet. Adjacent buttons provide every stage without dragging.",
  );
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#c9cfc1");
  scene.fog = new THREE.Fog("#c9cfc1", 31, 65);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 90);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = controls.enableZoom = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.rotateSpeed = 0.35;
  controls.minPolarAngle = Math.PI * 0.21;
  controls.maxPolarAngle = Math.PI * 0.39;
  controls.minAzimuthAngle = -0.5;
  controls.maxAzimuthAngle = 0.62;
  controls.minDistance = 9;
  controls.maxDistance = 45;
  const coarse = matchMedia("(pointer: coarse)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  controls.enabled = !coarse.matches;
  controls.enableDamping = !reduced.matches;
  renderer.domElement.style.touchAction = "pan-y";

  const terrain = createTerrain(scene);
  const groundGeometry = new THREE.PlaneGeometry(180, 180);
  const groundMaterial = new THREE.MeshStandardMaterial({ color: "#c9cfc1", roughness: 1 });
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.13;
  ground.receiveShadow = true;
  scene.add(ground);
  scene.add(new THREE.HemisphereLight("#f3eedc", "#354539", 1.35));
  const key = new THREE.DirectionalLight("#fff1d5", 3.1);
  key.position.set(-6, 11, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -10,
    right: 10,
    top: 9,
    bottom: -9,
    near: 0.5,
    far: 35,
  });
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.028;
  key.shadow.radius = 3;
  scene.add(key);
  const fill = new THREE.DirectionalLight("#adbdac", 0.85);
  fill.position.set(5, 5, -7);
  scene.add(fill);
  const environmentScene = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(environmentScene, 0.06);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.32;
  environmentScene.dispose();
  pmrem.dispose();

  let state: SceneState = {
    mode: "explore",
    time: 0,
    playing: false,
    reduced: reduced.matches,
    focus: null,
  };
  let lastChapter = 0,
    raf = 0,
    previous = 0,
    width = 1,
    height = 1,
    distance = 19.2,
    boundaryMix = 0,
    settle = 1;
  let disposed = false,
    visible = true,
    cameraAuto = true;
  const desiredTarget = v([-0.5, 1.05, -0.05]);
  const desiredPosition = new THREE.Vector3();
  const lookDirection = v([0.18, 0.78, 1]).normalize();
  const direction = lookDirection.clone();
  const projected = new THREE.Vector3();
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
    const dt = previous ? Math.min((now - previous) / 1000, 0.08) : 1 / 60;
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
    boundaryMix = state.reduced ? mixTarget : THREE.MathUtils.damp(boundaryMix, mixTarget, 4, dt);
    const t = state.mode === "estimate" ? state.time : 0;
    const pose = terrain.pose(t, boundaryMix, state.mode === "estimate");
    if (cameraAuto) {
      let focusScale = 1;
      direction.copy(lookDirection);
      if (state.mode === "estimate" && !state.reduced) {
        // Establish, approach, stop, then anticipate the return. No orbiting around the object.
        const approach = ease(1.2, 4.8, t);
        const outbound = ease(9.4, 12.2, t);
        const assembly = ease(12.3, 14.8, t);
        const handoff = ease(18.8, 22.4, t);
        desiredTarget.set(
          -1.5 * approach + 2.6 * outbound + 0.7 * assembly - 4.4 * handoff,
          1.04 + 0.18 * assembly,
          -0.15 - 0.25 * approach + 1.58 * assembly + 0.65 * handoff,
        );
        focusScale = 1 - 0.17 * approach - 0.13 * assembly + 0.08 * handoff;
        direction
          .set(0.18 - 0.15 * approach + 0.23 * assembly, 0.78 - 0.1 * approach + 0.04 * handoff, 1)
          .normalize();
      } else if (state.focus) {
        desiredTarget.copy(terrain.locations[state.focus]);
        desiredTarget.y = 1.15;
        desiredTarget.x *= 0.75;
        desiredTarget.z *= 0.65;
        focusScale = 0.84;
        if (state.focus === "review") direction.set(-0.18, 1.05, 1).normalize();
        if (state.focus === "excluded") direction.set(-0.22, 0.84, 1).normalize();
      } else {
        desiredTarget.set(-0.5, 1.05, -0.05);
        if (state.mode === "boundaries") direction.set(-0.17, 1.02, 1).normalize();
      }
      desiredPosition.copy(desiredTarget).addScaledVector(direction, distance * focusScale);
      const speed = state.reduced ? 1 : 1 - Math.exp(-dt * 2.45);
      camera.position.lerp(desiredPosition, speed);
      controls.target.lerp(desiredTarget, speed);
    }
    const controlChanged = controls.update();
    camera.updateMatrixWorld();
    const allowed: Zone[] = state.focus
      ? [state.focus]
      : state.mode === "boundaries"
        ? ["excluded", "review", "decision"]
        : state.mode === "estimate"
          ? t < 2.5
            ? ["backlog"]
            : t < 9.7
              ? ["decision"]
              : t < 12.3
                ? ["followup"]
                : t < 19
                  ? []
                  : ["handoff"]
          : ["decision", "handoff"];
    Object.entries(anchors).forEach(([name, element]) => {
      if (!element) return;
      projected.copy(terrain.locations[name as Zone]);
      if (name === "review") projected.z -= boundaryMix * 0.42;
      if (name === "excluded") projected.z += boundaryMix * 0.35;
      projected.project(camera);
      const shown =
        allowed.includes(name as Zone) &&
        projected.z < 1 &&
        Math.abs(projected.x) < 0.91 &&
        Math.abs(projected.y) < 0.86;
      element.hidden = !shown;
      if (shown) {
        element.style.left = `${(projected.x * 0.5 + 0.5) * width}px`;
        element.style.top = `${(-projected.y * 0.5 + 0.5) * height}px`;
      }
    });
    // Labels are attached to the actual context layers, only while their assembly is being read.
    contextAnchors.forEach((element, i) => {
      if (!element) return;
      const shown = state.mode === "estimate" && t >= 14.7 + i * 0.3 && t < 19;
      element.hidden = !shown;
      if (shown) {
        projected.copy(pose.layerWorld[i]).project(camera);
        element.style.left = `${(projected.x * 0.5 + 0.5) * width}px`;
        element.style.top = `${(-projected.y * 0.5 + 0.5) * height}px`;
      }
    });
    renderer.render(scene, camera);
    settle = Math.max(0, settle - dt);
    const moving =
      cameraAuto &&
      (camera.position.distanceTo(desiredPosition) > 0.004 ||
        controls.target.distanceTo(desiredTarget) > 0.004);
    if (
      state.playing ||
      moving ||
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
      15.4,
      16.6 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect),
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
    controls.enableDamping = !state.reduced;
    if (state.reduced) {
      state.playing = false;
      cameraAuto = true;
    }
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
    terrain.dispose();
    groundGeometry.dispose();
    groundMaterial.dispose();
    key.shadow.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    [...Object.values(anchors), ...contextAnchors].forEach((el) => {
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
