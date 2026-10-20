import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createWorld } from "./world";
import { views } from "./views";

export type Quality = "high" | "balanced" | "reduced";
export type Controller = {
  view: (id: string) => void;
  approve: (value: boolean) => void;
  pause: (value: boolean) => void;
  quality: (value: Quality) => void;
  zoom: (factor: number) => void;
  reset: () => void;
  destroy: () => void;
};

export function mountAtelier(
  host: HTMLElement,
  onReady: () => void,
  onFailure: () => void,
): Controller {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    "The Recovery Atelier. An illustrative split-level architectural world. Use the inspection buttons for keyboard-accessible views.",
  );
  canvas.style.touchAction = "pan-y";
  host.appendChild(canvas);
  const world = createWorld();
  const scene = new THREE.Scene();
  const background = "#a8afa1";
  scene.background = new THREE.Color(background);
  scene.fog = new THREE.Fog(background, 56, 125);
  scene.add(world.root);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ color: "#8f9b8b", roughness: 0.96, metalness: 0 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.045;
  floor.receiveShadow = true;
  scene.add(floor);
  const environmentScene = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(environmentScene, 0.08);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.46;
  environmentScene.dispose();
  pmrem.dispose();
  const key = new THREE.DirectionalLight("#fff0d5", 2.8);
  key.position.set(-10, 18, 10);
  key.target.position.set(0, 2, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -15,
    right: 15,
    top: 13,
    bottom: -13,
    near: 2,
    far: 48,
  });
  key.shadow.bias = -0.00015;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 2.5;
  scene.add(key, key.target);
  const fill = new THREE.HemisphereLight("#c7d9d8", "#464c3d", 0.74);
  scene.add(fill);
  const rim = new THREE.DirectionalLight("#c4e0e2", 2.0);
  rim.position.set(5, 9, -13);
  scene.add(rim);
  const warm = new THREE.DirectionalLight("#d7b69b", 0.48);
  warm.position.set(8, 4, 10);
  scene.add(warm);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 180);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.085;
  controls.rotateSpeed = 0.48;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI * 0.48;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)");
  controls.enableRotate = !coarse.matches;
  let quality: Quality = "balanced",
    paused = false,
    active = true,
    disposed = false,
    drawing = false,
    raf = 0,
    last = 0,
    time = 0;
  let approval = 0,
    approvalTarget = 0,
    viewId = "overview",
    transitioning = false;
  const destination = new THREE.Vector3(),
    lookAt = new THREE.Vector3();
  const corners: THREE.Vector3[] = [];
  world.root.updateMatrixWorld(true);
  world.root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const p = object.geometry.getAttribute("position");
    for (let i = 0; i < p.count; i += Math.max(1, Math.floor(p.count / 160)))
      corners.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(object.matrixWorld));
  });
  const fit = (position: THREE.Vector3, target: THREE.Vector3) => {
    const direction = position.clone().sub(target).normalize();
    const probe = new THREE.PerspectiveCamera(camera.fov, camera.aspect, 0.1, 180);
    let distance = position.distanceTo(target);
    for (let i = 0; i < 4; i++) {
      probe.position.copy(target).addScaledVector(direction, distance);
      probe.lookAt(target);
      probe.updateMatrixWorld();
      let extent = 0;
      for (const point of corners) {
        const p = point.clone().project(probe);
        extent = Math.max(extent, Math.abs(p.x) / 0.86, Math.abs(p.y) / 0.78);
      }
      distance *= Math.max(0.7, Math.min(1.5, extent));
    }
    return target.clone().addScaledVector(direction, distance);
  };
  const choose = (id: string, instant = false) => {
    const v = views.find((v) => v.id === id) || views[0];
    viewId = v.id;
    lookAt.set(...v.target);
    destination.set(...v.position);
    if (["overview", "opposite", "reverse", "rear", "overhead"].includes(id))
      destination.copy(fit(destination, lookAt));
    else if (camera.aspect < 1.3)
      destination
        .sub(lookAt)
        .multiplyScalar(1.3 / camera.aspect)
        .add(lookAt);
    transitioning = true;
    if (instant || reduced.matches) {
      camera.position.copy(destination);
      controls.target.copy(lookAt);
      controls.update();
      transitioning = false;
    }
    host.dataset.view = viewId;
    host.dataset.camera = transitioning ? "moving" : "settled";
    wake();
  };
  const size = () => {
    const w = Math.max(1, host.clientWidth),
      h = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, quality === "high" ? 1.75 : quality === "balanced" ? 1.25 : 1),
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  let frames = 0,
    measureStart = 0,
    intervals: number[] = [];
  const render = (stamp: number) => {
    raf = 0;
    if (disposed || !active || document.hidden) return;
    const fps = quality === "reduced" ? 30 : 60;
    if (last && stamp - last < 1000 / fps - 0.8) {
      raf = requestAnimationFrame(render);
      return;
    }
    drawing = true;
    const delta = last ? Math.min((stamp - last) / 1000, 0.06) : 0;
    if (last) intervals.push(stamp - last);
    last = stamp;
    if (!paused && !reduced.matches) time += delta;
    // Permission is an explicit, reversible input. Ambient mechanisms cannot write it.
    approval = reduced.matches
      ? approvalTarget
      : THREE.MathUtils.damp(approval, approvalTarget, 2.5, delta);
    if (Math.abs(approval - approvalTarget) < 0.0005) approval = approvalTarget;
    if (transitioning) {
      const t = 1 - Math.exp(-delta * 4.1);
      camera.position.lerp(destination, t);
      controls.target.lerp(lookAt, t);
      if (
        camera.position.distanceTo(destination) < 0.004 &&
        controls.target.distanceTo(lookAt) < 0.004
      ) {
        camera.position.copy(destination);
        controls.target.copy(lookAt);
        transitioning = false;
      }
    }
    world.update(time, approval);
    const changed = controls.update();
    renderer.render(scene, camera);
    frames++;
    if (stamp - measureStart > 3000) {
      host.dataset.fps = String(Math.round((frames * 1000) / (stamp - measureStart)));
      host.dataset.drawCalls = String(renderer.info.render.calls);
      host.dataset.triangles = String(renderer.info.render.triangles);
      if (intervals.length) {
        intervals.sort((a, b) => a - b);
        host.dataset.frameP95 = intervals[Math.floor(intervals.length * 0.95)].toFixed(1);
      }
      frames = 0;
      intervals = [];
      measureStart = stamp;
    }
    host.dataset.approval = approval.toFixed(3);
    host.dataset.motion = reduced.matches ? "reduced" : paused ? "paused" : "active";
    host.dataset.elapsed = time.toFixed(3);
    host.dataset.quality = quality;
    host.dataset.camera = transitioning ? "moving" : "settled";
    drawing = false;
    if ((!paused && !reduced.matches) || changed || transitioning || approval !== approvalTarget)
      raf = requestAnimationFrame(render);
  };
  function wake() {
    if (!raf && !disposed && !drawing && active && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(render);
    }
  }
  const start = () => {
    transitioning = false;
    host.dataset.view = "orbit";
  };
  controls.addEventListener("start", start);
  controls.addEventListener("change", wake);
  const visibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    } else {
      measureStart = performance.now();
      frames = 0;
      intervals = [];
      wake();
    }
  };
  document.addEventListener("visibilitychange", visibility);
  const changeMotion = () => {
    time = 0;
    if (reduced.matches && transitioning) choose(viewId, true);
    wake();
  };
  reduced.addEventListener("change", changeMotion);
  const changePointer = () => {
    controls.enableRotate = !coarse.matches;
  };
  coarse.addEventListener("change", changePointer);
  const observer = new IntersectionObserver(
    ([entry]) => {
      active = entry.isIntersecting;
      if (active) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    },
    { rootMargin: "120px" },
  );
  observer.observe(host);
  const resize = new ResizeObserver(() => {
    size();
    choose(viewId, true);
    wake();
  });
  resize.observe(host);
  const lost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(raf);
    raf = 0;
    onFailure();
  };
  canvas.addEventListener("webglcontextlost", lost);
  size();
  choose("overview", true);
  renderer.render(scene, camera);
  host.dataset.ready = "true";
  onReady();
  wake();
  const reset = () => {
    approvalTarget = 0;
    time = 0;
    choose("overview");
  };
  return {
    view: choose,
    approve(value) {
      approvalTarget = value ? 1 : 0;
      wake();
    },
    pause(value) {
      paused = value;
      wake();
    },
    quality(value) {
      quality = value;
      size();
      const n = value === "high" ? 4096 : value === "balanced" ? 2048 : 1024;
      key.shadow.mapSize.set(n, n);
      key.shadow.map?.dispose();
      key.shadow.map = null;
      wake();
    },
    zoom(factor) {
      transitioning = true;
      lookAt.copy(controls.target);
      const distance = THREE.MathUtils.clamp(camera.position.distanceTo(lookAt) * factor, 6, 55);
      destination
        .copy(camera.position)
        .sub(lookAt)
        .normalize()
        .multiplyScalar(distance)
        .add(lookAt);
      if (reduced.matches) {
        camera.position.copy(destination);
        transitioning = false;
        controls.update();
      }
      wake();
    },
    reset,
    destroy() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", changeMotion);
      coarse.removeEventListener("change", changePointer);
      canvas.removeEventListener("webglcontextlost", lost);
      controls.dispose();
      const gs = new Set<THREE.BufferGeometry>(),
        ms = new Set<THREE.Material>(),
        ts = new Set<THREE.Texture>();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          gs.add(o.geometry);
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((mat) => {
            ms.add(mat);
            Object.values(mat).forEach((v) => {
              if (v instanceof THREE.Texture) ts.add(v);
            });
          });
        }
      });
      gs.forEach((g) => g.dispose());
      ms.forEach((m) => m.dispose());
      ts.forEach((t) => t.dispose());
      environment.dispose();
      key.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
