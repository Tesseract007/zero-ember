import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { views } from "./views";

export type Quality = "high" | "balanced" | "reduced";
export type Pose = "arrival" | "register" | "bound";
export type Report = {
  phase: string;
  seconds: number;
  running: boolean;
  approved: boolean;
  consentSeconds: number;
  reducedMotion: boolean;
  fps: number;
  p95ms: number;
  triangles: number;
  calls: number;
  meshes: number;
  materials: number;
  textures: number;
  assetBytes: number;
  clips: string[];
  textureBytes: number;
  loadedMs: number;
};
export type Controller = {
  view(id: string): void;
  approve(value: boolean): void;
  demonstrate(): void;
  pose(value: Pose): void;
  pause(value: boolean): void;
  reset(): void;
  zoom(scale: number): void;
  quality(value: Quality): void;
  destroy(): void;
};
type ClipControl = { action: THREE.AnimationAction; first: number; length: number };

export async function mountHero(
  host: HTMLDivElement,
  report: (r: Report) => void,
  fail: () => void,
): Promise<Controller> {
  const started = performance.now();
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute(
    "aria-label",
    "Blender-authored architectural model: closed Consent, a lower reply route and four supported Context leaves. Use inspection and demonstration buttons below.",
  );
  renderer.domElement.style.touchAction = "pan-y";
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#8c9990");
  const camera = new THREE.PerspectiveCamera(32, 1, 0.08, 1200);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = 1.5;
  controls.rotateSpeed = 0.55;
  const coarse = matchMedia("(pointer: coarse)");
  controls.enableRotate = !coarse.matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.38;
  room.dispose();
  pmrem.dispose();
  RectAreaLightUniformsLib.init();
  for (const [pos, color, intensity, size] of [
    [[-5, 10, 6], "#ffead2", 9, 7],
    [[5, 7, 1], "#c2dcff", 4, 5],
    [[1, 9, -6], "#ffe8cb", 8, 5],
  ] as [number[], string, number, number][]) {
    const light = new THREE.RectAreaLight(color, intensity, size, size);
    light.position.set(pos[0], pos[1], pos[2]);
    light.lookAt(0, 1.8, 0);
    scene.add(light);
  }
  const key = new THREE.DirectionalLight("#ffead2", 1.9);
  key.position.set(-5, 10, 6);
  key.target.position.set(0, 1.8, 0);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 32 });
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0001;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 4;
  key.shadow.blurSamples = 8;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight("#c2dcff", 0.6);
  fill.position.set(5, 7, 1);
  scene.add(fill);
  const rim = new THREE.DirectionalLight("#ffe8cb", 0.9);
  rim.position.set(1, 9, -6);
  scene.add(rim);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(2000, 2000),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(0.24, 0.28, 0.26), roughness: 0.8 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  ground.receiveShadow = true;
  scene.add(ground);
  let destroyed = false,
    visible = true,
    approved = false,
    paused = false,
    running = false,
    elapsed = 0,
    consent = 0,
    desiredConsent = 0,
    quality: Quality = "balanced";
  let tween: {
    startP: THREE.Vector3;
    startT: THREE.Vector3;
    endP: THREE.Vector3;
    endT: THREE.Vector3;
    age: number;
  } | null = null;
  let currentView = "overview",
    raf = 0,
    previous = performance.now(),
    lastReport = 0;
  const samples: number[] = [];
  const assetUrl = "/assets/recovery-blender-hero/concordance.glb";
  let gltf;
  try {
    gltf = await new GLTFLoader().loadAsync(assetUrl);
  } catch (error) {
    controls.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    ground.geometry.dispose();
    (ground.material as THREE.Material).dispose();
    throw error;
  }
  const asset = gltf.scene;
  scene.add(asset);
  let meshes = 0,
    triangles = 0,
    textureBytes = 0;
  const materials = new Set<THREE.Material>(),
    textures = new Set<THREE.Texture>();
  asset.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    meshes++;
    o.castShadow = true;
    o.receiveShadow = true;
    triangles += (o.geometry.index?.count ?? o.geometry.getAttribute("position").count) / 3;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of list) {
      materials.add(m);
      for (const v of Object.values(m)) {
        if (v instanceof THREE.Texture) {
          textures.add(v);
          v.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        }
      }
    }
  });
  for (const t of textures) {
    const im = t.image as { width?: number; height?: number };
    textureBytes += ((im?.width ?? 0) * (im?.height ?? 0) * 4 * 4) / 3;
  }
  const mixer = new THREE.AnimationMixer(asset);
  const clips: Record<string, ClipControl> = {};
  for (const clip of gltf.animations) {
    const first = Math.min(...clip.tracks.map((t) => t.times[0]));
    const action = mixer.clipAction(clip);
    action.play();
    action.paused = true;
    action.clampWhenFinished = true;
    action.setLoop(THREE.LoopOnce, 1);
    clips[clip.name] = { action, first, length: clip.duration - first };
  }
  for (const name of ["Consent_Illustration", "Context_Assembly", "Inbound_Return"]) {
    if (!clips[name]) throw new Error(`Missing exported clip: ${name}`);
  }
  const setTime = (name: string, t: number) => {
    const c = clips[name];
    c.action.time = c.first + THREE.MathUtils.clamp(t, 0, c.length);
  };
  const phase = () =>
    elapsed < 0.3
      ? "Ready to receive"
      : elapsed < 6
        ? "A reply arrives below"
        : elapsed < 13.8
          ? "Four contributions register"
          : elapsed < 16
            ? "The layers settle"
            : elapsed < 17.8
              ? "Binding approaches"
              : elapsed < 20.5
                ? "Context held together"
                : "Ready for the human handoff";
  const apply = () => {
    setTime("Consent_Illustration", consent);
    setTime("Inbound_Return", elapsed);
    setTime("Context_Assembly", Math.max(0, elapsed - 6));
    mixer.update(0);
  };
  // Modest contact occlusion restores the joint depth of the native studio render.
  // It changes light at contacts, not the exported geometry or material parameters.
  const renderTarget = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, renderTarget);
  const colorPass = new RenderPass(scene, camera);
  const contactPass = new GTAOPass(scene, camera, 1, 1);
  contactPass.updateGtaoMaterial({ radius: 0.45, thickness: 1.4, distanceFallOff: 1, samples: 16 });
  contactPass.blendIntensity = 0.8;
  contactPass.updatePdMaterial({ radius: 5, samples: 12 });
  const outputPass = new OutputPass();
  composer.addPass(colorPass);
  composer.addPass(contactPass);
  composer.addPass(outputPass);
  renderer.info.autoReset = false;
  const render = () => {
    renderer.info.reset();
    composer.render();
  };
  const resize = () => {
    const w = host.clientWidth,
      h = host.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, quality === "high" ? 2 : quality === "balanced" ? 1.5 : 1),
    );
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
  };
  const setView = (id: string, instant = false) => {
    const v = views.find((v) => v.id === id) ?? views[0];
    currentView = v.id;
    const p = new THREE.Vector3(...v.position),
      t = new THREE.Vector3(...v.target);
    if (camera.aspect < 1.3)
      p.sub(t)
        .multiplyScalar(1.55 / camera.aspect)
        .add(t);
    if (instant || reduce.matches) {
      camera.position.copy(p);
      controls.target.copy(t);
      tween = null;
      controls.update();
    } else
      tween = {
        startP: camera.position.clone(),
        startT: controls.target.clone(),
        endP: p,
        endT: t,
        age: 0,
      };
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  setView("overview", true);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    previous = performance.now();
    if (visible && !raf) raf = requestAnimationFrame(tick);
  });
  observer.observe(host);
  const onVisibility = () => {
    previous = performance.now();
    if (!document.hidden && !raf) raf = requestAnimationFrame(tick);
  };
  document.addEventListener("visibilitychange", onVisibility);
  const onStart = () => {
    tween = null;
  };
  controls.addEventListener("start", onStart);
  const onReduce = () => {
    if (reduce.matches) {
      running = false;
      paused = false;
      tween = null;
      consent = desiredConsent;
      apply();
    }
  };
  reduce.addEventListener("change", onReduce);
  const onCoarse = () => {
    controls.enableRotate = !coarse.matches;
  };
  coarse.addEventListener("change", onCoarse);
  const onLost = (event: Event) => {
    event.preventDefault();
    fail();
  };
  renderer.domElement.addEventListener("webglcontextlost", onLost);
  const loadedMs = performance.now() - started;
  const resource = performance
    .getEntriesByType("resource")
    .find((r) => r.name.endsWith(assetUrl)) as PerformanceResourceTiming | undefined;
  const assetBytes = resource?.decodedBodySize ?? 0;
  const emit = () => {
    const sorted = [...samples].sort((a, b) => a - b),
      mean = samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : 0;
    report({
      phase: phase(),
      seconds: elapsed,
      running,
      approved,
      consentSeconds: consent,
      reducedMotion: reduce.matches,
      fps: mean ? 1000 / mean : 0,
      p95ms: sorted[Math.floor(sorted.length * 0.95)] ?? 0,
      triangles,
      calls: renderer.info.render.calls,
      meshes,
      materials: materials.size,
      textures: textures.size,
      assetBytes,
      textureBytes: Math.round(textureBytes),
      clips: Object.keys(clips),
      loadedMs,
    });
    host.dataset.ready = "true";
    host.dataset.pose = elapsed.toFixed(2);
    host.dataset.consent = consent.toFixed(2);
    host.dataset.view = currentView;
  };
  function tick(now: number) {
    raf = 0;
    if (destroyed || !visible || document.hidden) return;
    const ms = now - previous;
    previous = now;
    const dt = Math.min(ms / 1000, 0.05);
    if (ms > 0) {
      samples.push(ms);
      if (samples.length > 180) samples.shift();
    }
    if (!paused) {
      if (running && !reduce.matches) {
        elapsed = Math.min(22.04, elapsed + dt);
        if (elapsed >= 22.04) running = false;
      }
      if (Math.abs(consent - desiredConsent) > 0.0001) {
        consent = reduce.matches
          ? desiredConsent
          : THREE.MathUtils.clamp(
              consent + Math.sign(desiredConsent - consent) * dt,
              Math.min(consent, desiredConsent),
              Math.max(consent, desiredConsent),
            );
      }
    }
    if (tween) {
      tween.age = Math.min(1, tween.age + dt / 0.95);
      const t = tween.age * tween.age * (3 - 2 * tween.age);
      camera.position.lerpVectors(tween.startP, tween.endP, t);
      controls.target.lerpVectors(tween.startT, tween.endT, t);
      if (tween.age >= 1) tween = null;
    }
    apply();
    controls.update();
    render();
    if (now - lastReport > 300) {
      emit();
      lastReport = now;
    }
    raf = requestAnimationFrame(tick);
  }
  apply();
  render();
  emit();
  raf = requestAnimationFrame(tick);
  return {
    view: (id) => setView(id),
    approve: (value) => {
      approved = value;
      desiredConsent = value ? clips.Consent_Illustration.length : 0;
      if (reduce.matches) {
        consent = desiredConsent;
        apply();
      }
      emit();
    },
    demonstrate: () => {
      elapsed = 0;
      paused = false;
      running = !reduce.matches;
      apply();
      emit();
    },
    pose: (value) => {
      elapsed = { arrival: 0, register: 15.8, bound: 22.04 }[value];
      running = false;
      paused = false;
      apply();
      emit();
    },
    pause: (value) => {
      paused = value;
      emit();
    },
    reset: () => {
      approved = false;
      desiredConsent = 0;
      consent = 0;
      elapsed = 0;
      running = false;
      paused = false;
      apply();
      setView("overview");
      emit();
    },
    zoom: (scale) => {
      tween = null;
      const offset = camera.position.clone().sub(controls.target).multiplyScalar(scale);
      offset.clampLength(2.8, 42);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    },
    quality: (value) => {
      quality = value;
      contactPass.enabled = value !== "reduced";
      samples.length = 0;
      const size = value === "high" ? 4096 : value === "balanced" ? 2048 : 1024;
      key.shadow.mapSize.set(size, size);
      key.shadow.map?.dispose();
      key.shadow.map = null;
      resize();
    },
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onReduce);
      coarse.removeEventListener("change", onCoarse);
      controls.removeEventListener("start", onStart);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      controls.dispose();
      mixer.stopAllAction();
      mixer.uncacheRoot(asset);
      asset.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      ground.geometry.dispose();
      (ground.material as THREE.Material).dispose();
      environment.dispose();
      key.shadow.map?.dispose();
      colorPass.dispose();
      contactPass.dispose();
      outputPass.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
