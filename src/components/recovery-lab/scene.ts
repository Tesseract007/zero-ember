import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { views, type ViewId, type AtelierController } from "./views";

type Options = {
  host: HTMLDivElement;
  interaction: HTMLDivElement;
  onReady: () => void;
  onDetail: (success: boolean) => void;
  onFailure: () => void;
};

// M0 has no narrative clock, mechanism animation, or ambient loop.
export function createAtelier({
  host,
  interaction,
  onReady,
  onDetail,
  onFailure,
}: Options): AtelierController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#bfc6bc");
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute(
    "aria-label",
    "An architectural recovery atelier. Archive, review, a closed consent lock, elevated follow-up, lower return, context loom and sales dock. Use the eight inspection view buttons to explore without dragging.",
  );
  host.appendChild(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 150);
  // Keep the original interaction rectangle and drag sensitivity, independent of render overscan.
  const controls = new OrbitControls(camera, interaction);
  controls.enableDamping = true;
  controls.dampingFactor = 0.085;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.rotateSpeed = 0.42;
  interaction.style.touchAction = "pan-y";
  const coarse = matchMedia("(pointer: coarse)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  controls.enableRotate = !coarse.matches;

  scene.add(new THREE.HemisphereLight("#f4efdc", "#667668", 0.45));
  const key = new THREE.DirectionalLight("#fff5df", 2.1);
  key.position.set(-6, 12, 6);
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
  key.shadow.bias = -0.00015;
  key.shadow.normalBias = 0.045;
  scene.add(key);
  const edge = new THREE.DirectionalLight("#f3f7ec", 0.7);
  edge.position.set(5, 7, -7);
  scene.add(edge);
  const fill = new THREE.DirectionalLight("#b6c8bd", 0.3);
  fill.position.set(-8, 3, -3);
  scene.add(fill);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.32;
  room.dispose();
  pmrem.dispose();
  const groundGeometry = new THREE.PlaneGeometry(18, 18);
  const groundMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    toneMapped: false,
  });
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.visible = false;
  scene.add(ground);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const roots: THREE.Object3D[] = [];
  let disposed = false,
    visible = true,
    ready = false,
    raf = 0,
    settle = 0;
  let pose: (typeof views)[number] = views[0];
  let tween: {
    start: number;
    from: THREE.Vector3;
    target: THREE.Vector3;
    to: THREE.Vector3;
    look: THREE.Vector3;
    fromFov: number;
    toFov: number;
  } | null = null;
  const convert = (p: readonly number[]) => new THREE.Vector3(p[0], p[2], -p[1]);
  const freeRange = () => {
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = 0.1;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
  };
  const clampRange = () => {
    // Overview supports all-angle architectural inspection; close-ups stay restrained.
    if (pose.id === "hero") {
      freeRange();
      return;
    }
    const a = controls.getAzimuthalAngle(),
      p = controls.getPolarAngle();
    controls.minAzimuthAngle = a - 0.36;
    controls.maxAzimuthAngle = a + 0.36;
    controls.minPolarAngle = Math.max(0.16, p - 0.18);
    controls.maxPolarAngle = Math.min(Math.PI / 2 - 0.07, p + 0.18);
  };
  const targetPosition = () => {
    const p = convert(pose.position),
      t = convert(pose.target);
    if (pose.id === "hero" && camera.aspect < 1.35)
      p.sub(t)
        .multiplyScalar(1.35 / camera.aspect)
        .add(t);
    // Frame responsive views without putting the model into atmospheric fog.
    return p;
  };
  function setPose(immediate: boolean) {
    freeRange();
    const toFov = pose.id === "hero" ? 23.5 : ["archive", "review"].includes(pose.id) ? 36 : 33;
    const to = targetPosition(),
      look = convert(pose.target);
    if (immediate || reduced.matches) {
      tween = null;
      camera.fov = toFov;
      camera.updateProjectionMatrix();
      camera.position.copy(to);
      controls.target.copy(look);
      controls.update();
      clampRange();
    } else
      tween = {
        start: performance.now(),
        from: camera.position.clone(),
        target: controls.target.clone(),
        to,
        look,
        fromFov: camera.fov,
        toFov,
      };
    request();
  }
  function render(now: number) {
    raf = 0;
    if (disposed || !visible || document.hidden) return;
    if (tween) {
      const t = Math.min(1, (now - tween.start) / 1150),
        e = t * t * t * (t * (t * 6 - 15) + 10);
      camera.position.lerpVectors(tween.from, tween.to, e);
      controls.target.lerpVectors(tween.target, tween.look, e);
      camera.fov = THREE.MathUtils.lerp(tween.fromFov, tween.toFov, e);
      camera.updateProjectionMatrix();
      if (t === 1) {
        tween = null;
        controls.update();
        clampRange();
      }
    }
    controls.update();
    renderer.render(scene, camera);
    host.dataset.drawCalls = String(renderer.info.render.calls);
    host.dataset.triangles = String(renderer.info.render.triangles);
    if (tween || now < settle) request();
  }
  function request() {
    if (!disposed && visible && !document.hidden && !raf) raf = requestAnimationFrame(render);
  }
  const change = () => request();
  const start = () => {
    tween = null;
    settle = performance.now() + 1000;
  };
  const end = () => {
    settle = performance.now() + 1000;
    request();
  };
  controls.addEventListener("change", change);
  controls.addEventListener("start", start);
  controls.addEventListener("end", end);
  function resize() {
    const renderBounds = host.getBoundingClientRect();
    const frame = interaction.getBoundingClientRect();
    const { width, height } = renderBounds;
    if (!width || !height || !frame.height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, width < 700 ? 1 : 1.5));
    renderer.setSize(width, height, false);
    // Overscan extends the projection behind the editorial overlays while the
    // original interaction area preserves orbit sensitivity and transition timing.
    camera.setViewOffset(width, frame.height, 0, renderBounds.top - frame.top, width, height);
    setPose(true);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resizeObserver.observe(interaction);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else request();
  });
  intersection.observe(host);
  const visibility = () => {
    if (document.hidden && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      if (tween) setPose(true);
      request();
    }
  };
  const preference = () => {
    controls.enableRotate = !coarse.matches;
    if (reduced.matches) setPose(true);
  };
  document.addEventListener("visibilitychange", visibility);
  coarse.addEventListener("change", preference);
  reduced.addEventListener("change", preference);
  const lost = (event: Event) => {
    event.preventDefault();
    onFailure();
    dispose();
  };
  renderer.domElement.addEventListener("webglcontextlost", lost);
  function disposeRoot(root: THREE.Object3D) {
    const materials = new Set<THREE.Material>(),
      geometries = new Set<THREE.BufferGeometry>();
    root.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      geometries.add(node.geometry);
      for (const material of Array.isArray(node.material) ? node.material : [node.material])
        materials.add(material);
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => {
      for (const value of Object.values(m)) if (value instanceof THREE.Texture) value.dispose();
      m.dispose();
    });
  }
  async function loadAsset(url: string, details: boolean) {
    const gltf = await loader.loadAsync(url);
    if (disposed) {
      disposeRoot(gltf.scene);
      return;
    }
    gltf.scene.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      node.castShadow = !details;
      node.receiveShadow = true;
      node.frustumCulled = true;
    });
    roots.push(gltf.scene);
    scene.add(gltf.scene);
    renderer.shadowMap.needsUpdate = true;
    request();
  }
  resize();
  // M0 is still. Regenerate this area-light contact bake if the world changes.
  new THREE.TextureLoader()
    .loadAsync("/recovery-v3/contact-shadow.webp")
    .then((texture) => {
      if (disposed) {
        texture.dispose();
        return;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      groundMaterial.map = texture;
      groundMaterial.needsUpdate = true;
      ground.visible = true;
      request();
    })
    .catch(() => {
      // Grounded architectural masses and vertex contact AO remain as fallback.
    });
  loadAsset("/recovery-v3/atelier-core.glb", false)
    .then(() => {
      if (disposed) return;
      ready = true;
      onReady();
      return loadAsset("/recovery-v3/atelier-detail.glb", true).then(() => {
        if (!disposed) onDetail(true);
      });
    })
    .catch(() => {
      if (disposed) return;
      if (ready) onDetail(false);
      else {
        onFailure();
        dispose();
      }
    });
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    coarse.removeEventListener("change", preference);
    reduced.removeEventListener("change", preference);
    renderer.domElement.removeEventListener("webglcontextlost", lost);
    controls.dispose();
    roots.forEach(disposeRoot);
    groundGeometry.dispose();
    groundMaterial.map?.dispose();
    groundMaterial.dispose();
    key.shadow.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }
  return {
    view(id: ViewId) {
      pose = views.find((v) => v.id === id) ?? views[0];
      setPose(false);
    },
    reset() {
      setPose(false);
    },
    dispose,
  };
}
