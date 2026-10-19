import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createCut } from "./cut";
import { createInstrument } from "./instrument";
import { createSuspended } from "./suspended";
import type { StudyView } from "./types";

export type Direction = "cut" | "instrument" | "suspended";
export type StudyController = {
  view: (id: string) => void;
  approve: (value: boolean) => void;
  pause: (value: boolean) => void;
  quality: (reduced: boolean) => void;
  destroy: () => void;
};

export function createScene(
  host: HTMLElement,
  direction: Direction,
  onReady: (views: StudyView[]) => void,
): StudyController {
  const study = { cut: createCut, instrument: createInstrument, suspended: createSuspended }[
    direction
  ]();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(study.background);
  scene.fog = new THREE.Fog(study.background, 30, 95);
  scene.add(study.root);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = study.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute(
    "aria-label",
    "Interactive illustrative architectural study. Use the named view buttons as an alternative to dragging.",
  );
  renderer.domElement.setAttribute("role", "img");
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 140);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.085;
  controls.rotateSpeed = 0.5;
  controls.minPolarAngle = 0.22;
  controls.maxPolarAngle = Math.PI * 0.48;
  const coarse = window.matchMedia("(pointer: coarse)");
  controls.enableRotate = !coarse.matches;
  renderer.domElement.style.touchAction = "pan-y";
  const groundMaterial = new THREE.MeshStandardMaterial({ color: study.ground, roughness: 0.98 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.19;
  ground.receiveShadow = true;
  scene.add(ground);
  const env = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(env, 0.045);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.42;
  env.dispose();
  generator.dispose();
  const key = new THREE.DirectionalLight(study.key, 3.1);
  key.position.set(-6, 11, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -9;
  key.shadow.camera.right = 9;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -9;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 40;
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 3;
  key.shadow.blurSamples = 6;
  scene.add(key);
  const fill = new THREE.HemisphereLight(study.fill, study.ground, 0.65);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(study.fill, 1.35);
  rim.position.set(4, 6, -8);
  scene.add(rim);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false,
    visible = true,
    destroyed = false,
    drawing = false,
    raf = 0,
    time = 0,
    last = 0,
    frames = 0,
    measureStart = 0;
  let requestedApproval = 0,
    approval = 0,
    lowQuality = false;
  let targetPosition = new THREE.Vector3(...study.views[0].position);
  let targetLook = new THREE.Vector3(...study.views[0].target);
  let transitioning = false,
    viewId = "overview";
  const size = () => {
    const w = host.clientWidth,
      h = host.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowQuality ? 1 : 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const view = (id: string) => {
    viewId = id;
    const v = study.views.find((v) => v.id === id) || study.views[0];
    const wide = host.clientWidth / host.clientHeight;
    targetLook = new THREE.Vector3(...v.target);
    targetPosition = new THREE.Vector3(...v.position);
    if (id === "overview") targetPosition.sub(targetLook).multiplyScalar(0.86).add(targetLook);
    if (wide < 1.2)
      targetPosition
        .sub(targetLook)
        .multiplyScalar(1.42 / wide)
        .add(targetLook);
    transitioning = true;
    if (reduced.matches) {
      camera.position.copy(targetPosition);
      controls.target.copy(targetLook);
      transitioning = false;
      controls.update();
    }
    wake();
  };
  camera.position.copy(targetPosition);
  controls.target.copy(targetLook);
  controls.update();
  const interrupt = () => {
    transitioning = false;
  };
  controls.addEventListener("start", interrupt);
  const draw = (stamp: number) => {
    raf = 0;
    if (destroyed || !visible || document.hidden) return;
    if (last && stamp - last < 1000 / (lowQuality ? 40 : 60) - 0.6) {
      raf = requestAnimationFrame(draw);
      return;
    }
    drawing = true;
    const delta = last ? Math.min((stamp - last) / 1000, 0.05) : 0;
    last = stamp;
    if (!paused && !reduced.matches) time += delta;
    approval = reduced.matches
      ? requestedApproval
      : THREE.MathUtils.damp(approval, requestedApproval, 5, delta);
    if (transitioning) {
      const factor = 1 - Math.exp(-delta * 4.4);
      camera.position.lerp(targetPosition, factor);
      controls.target.lerp(targetLook, factor);
      if (camera.position.distanceTo(targetPosition) < 0.003) {
        camera.position.copy(targetPosition);
        controls.target.copy(targetLook);
        transitioning = false;
      }
    }
    study.update(time, approval);
    const cameraChanged = controls.update();
    renderer.render(scene, camera);
    frames++;
    if (stamp - measureStart > 2000) {
      host.dataset.fps = String(Math.round((frames * 1000) / (stamp - measureStart)));
      host.dataset.drawCalls = String(renderer.info.render.calls);
      host.dataset.triangles = String(renderer.info.render.triangles);
      frames = 0;
      measureStart = stamp;
    }
    host.dataset.approval = approval.toFixed(3);
    host.dataset.motion = reduced.matches ? "reduced" : paused ? "paused" : "active";
    host.dataset.elapsed = time.toFixed(3);
    // Reduced motion and Pause render only while settling or responding to input.
    drawing = false;
    if (
      (!paused && !reduced.matches) ||
      cameraChanged ||
      transitioning ||
      Math.abs(approval - requestedApproval) > 0.001
    )
      raf = requestAnimationFrame(draw);
  };
  function wake() {
    if (!raf && !drawing && !destroyed && visible && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(draw);
    }
  }
  controls.addEventListener("change", wake);
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    } else wake();
  };
  document.addEventListener("visibilitychange", onVisibility);
  const onMotion = () => {
    time = 0;
    if (reduced.matches && transitioning) {
      camera.position.copy(targetPosition);
      controls.target.copy(targetLook);
      transitioning = false;
      controls.update();
    }
    wake();
  };
  reduced.addEventListener("change", onMotion);
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    },
    { rootMargin: "150px" },
  );
  observer.observe(host);
  const resize = new ResizeObserver(() => {
    size();
    view(viewId);
    wake();
  });
  resize.observe(host);
  size();
  onReady(study.views);
  view("overview");
  wake();
  return {
    view,
    approve(value) {
      requestedApproval = value ? 1 : 0;
      wake();
    },
    pause(value) {
      paused = value;
      wake();
    },
    quality(value) {
      lowQuality = value;
      size();
      key.shadow.mapSize.set(value ? 1024 : 2048, value ? 1024 : 2048);
      key.shadow.map?.dispose();
      key.shadow.map = null;
      wake();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      reduced.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
      controls.dispose();
      const geometries = new Set<THREE.BufferGeometry>(),
        materials = new Set<THREE.Material>(),
        textures = new Set<THREE.Texture>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry);
          const list = Array.isArray(object.material) ? object.material : [object.material];
          list.forEach((m) => {
            materials.add(m);
            Object.values(m).forEach((v) => {
              if (v instanceof THREE.Texture) textures.add(v);
            });
          });
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      environment.dispose();
      key.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
