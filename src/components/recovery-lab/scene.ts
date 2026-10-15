import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { views, type ViewId } from "./views";
import { M1Model, type M1Controller, type M1Snapshot, type Quality } from "./m1";
import { AtelierKinetics, makeBoundaryArchitecture } from "./kinetics";
import { JourneyModel, journeyPermission, type JourneySnapshot } from "./m2";
import { makeJourneyArt } from "./journey-art";
import { sampleJourneyCamera } from "./journey-camera";

type Options = {
  host: HTMLDivElement;
  interaction: HTMLDivElement;
  annotations: HTMLDivElement;
  onReady: () => void;
  onDetail: (success: boolean) => void;
  onFailure: () => void;
  onState: (state: M1Snapshot) => void;
  onJourney: (state: JourneySnapshot) => void;
};

export function createAtelier({
  host,
  interaction,
  annotations,
  onReady,
  onDetail,
  onFailure,
  onState,
  onJourney,
}: Options): M1Controller {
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
  const strategies = {
    high: { dpr: 1.5, shadow: 2048, fps: 60 },
    balanced: { dpr: 1.15, shadow: 1024, fps: 45 },
    reduced: { dpr: 0.85, shadow: 0, fps: 30 },
  };
  let automaticQuality = true;
  let quality: Quality =
    coarse.matches || (navigator.hardwareConcurrency || 8) <= 4 ? "balanced" : "high";

  scene.add(new THREE.HemisphereLight("#f4efdc", "#667668", 0.38));
  const key = new THREE.DirectionalLight("#fff5df", 2.1);
  key.position.set(-6, 12, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(strategies[quality].shadow, strategies[quality].shadow);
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
  const edge = new THREE.DirectionalLight("#f3f7ec", 0.92);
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
  // Only permanent terrain is present in the ground bake. This inexpensive
  // receiver lets articulated roof and index silhouettes cast changing shadows.
  const movingShadowMaterial = new THREE.ShadowMaterial({
    opacity: 0.16,
    color: "#243a30",
    depthWrite: false,
  });
  const movingShadow = new THREE.Mesh(groundGeometry, movingShadowMaterial);
  movingShadow.rotation.x = -Math.PI / 2;
  movingShadow.position.y = -0.075;
  movingShadow.receiveShadow = true;
  scene.add(movingShadow);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const kinetics = new AtelierKinetics();
  const boundaryArchitecture = makeBoundaryArchitecture();
  scene.add(boundaryArchitecture.root);
  const roots: THREE.Object3D[] = [];
  let disposed = false,
    visible = true,
    ready = false,
    raf = 0,
    settle = 0;
  type Pose = { id: string; position: readonly number[]; target: readonly number[]; fov?: number };
  let pose: Pose = views[0];
  let clock = 0,
    previousFrame = 0,
    ambientTime = 0,
    kineticTime = 0,
    kineticPaused = false,
    permission = 0;
  let permissionTween: { from: number; to: number; start: number } | null = null;
  let lastShadow = 0,
    cameraKey = "",
    profileStart = 0;
  const intervals: number[] = [];
  const model = new M1Model(reduced.matches, stateChanged);
  let journeyArt: ReturnType<typeof makeJourneyArt> | null = null;
  const journey = new JourneyModel(reduced.matches, (state) => {
    onJourney(state);
    request();
  });
  const boundaryPoses: Record<string, Pose> = {
    excluded: { id: "review", position: [-7.8, -6.6, 6.7], target: [-3.32, -0.8, 1.35], fov: 34 },
    held: { id: "review", position: [-4.7, -6.3, 5.7], target: [-1.75, -1.0, 1.22], fov: 35 },
    consent: { ...views[3], fov: 36 },
    relationships: { id: "hero", position: [-10, -17, 12.7], target: [-0.1, 0, 1.2], fov: 25.5 },
  };
  const annotationNodes = Array.from(annotations.querySelectorAll<HTMLElement>("[data-anchor]"));
  const projected = new THREE.Vector3();
  let tween: {
    start: number;
    from: THREE.Vector3;
    target: THREE.Vector3;
    to: THREE.Vector3;
    look: THREE.Vector3;
    fromFov: number;
    toFov: number;
    duration?: number;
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
    const toFov =
      pose.fov ?? (pose.id === "hero" ? 23.5 : ["archive", "review"].includes(pose.id) ? 36 : 33);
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
        start: clock,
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
    if (previousFrame && now - previousFrame < 1000 / strategies[quality].fps - 0.8) {
      request();
      return;
    }
    const frameInterval = previousFrame ? now - previousFrame : 0;
    const delta = Math.min(frameInterval / 1000, 0.25);
    previousFrame = now;
    clock += delta * 1000;
    model.advance(delta);
    const state = model.state;
    const inJourney = state.mode === "estimate";
    if (inJourney && ready) journey.advance(delta);
    const ambientActive =
      ready && !state.reduced && state.ambient && (state.mode === "explore" || state.playing);
    if (ambientActive) ambientTime += delta;
    if (!kineticPaused) kineticTime += delta;
    if (inJourney) {
      permissionTween = null;
      permission = journeyPermission(journey.time, journey.approved);
    } else if (permissionTween) {
      const t = Math.min(1, (clock - permissionTween.start) / 1450);
      const e = t * t * (3 - 2 * t);
      permission = THREE.MathUtils.lerp(permissionTween.from, permissionTween.to, e);
      if (t === 1) permissionTween = null;
    }
    const localActive = !kineticPaused && kinetics.needsFrame(kineticTime);
    // The terrain bake remains static. Articulated contact shadows are refreshed
    // at a bounded rate, with no extra shadow pass on every rendered frame.
    if (
      renderer.shadowMap.enabled &&
      (ambientActive || localActive || permissionTween || (inJourney && journey.playing)) &&
      clock - lastShadow > (quality === "high" ? 120 : 180)
    ) {
      renderer.shadowMap.needsUpdate = true;
      lastShadow = clock;
    }
    kinetics.sample(
      inJourney ? (state.reduced ? 0 : journey.time * 0.45) : ambientTime,
      kineticTime,
      permission,
    );
    if (inJourney) {
      kinetics.sampleJourney(journey.time);
      journeyArt?.sample(journey.time, permission);
    }
    boundaryArchitecture.sample(state, permission);
    if (inJourney) boundaryArchitecture.root.visible = false;
    if (inJourney) {
      tween = null;
      sampleJourneyCamera(journey.time, camera, controls.target);
    } else if (tween) {
      const t = Math.min(1, (clock - tween.start) / (tween.duration ?? 1150)),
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
    if (!inJourney) controls.update();
    renderer.render(scene, camera);
    projectAnnotations();
    host.dataset.drawCalls = String(renderer.info.render.calls);
    host.dataset.triangles = String(renderer.info.render.triangles);
    host.dataset.permission = permission.toFixed(3);
    host.dataset.ambientTime = ambientTime.toFixed(3);
    host.dataset.kineticTime = kineticTime.toFixed(3);
    host.dataset.boundaryTime = model.time.toFixed(2);
    host.dataset.journeyTime = journey.time.toFixed(3);
    host.dataset.journeyApproved = String(journey.approved);
    host.dataset.journeyWaiting = String(journey.state.waiting);
    if (ambientActive || state.playing || (inJourney && journey.playing))
      measure(now, frameInterval);
    else {
      profileStart = 0;
      intervals.length = 0;
    }
    if (
      ambientActive ||
      state.playing ||
      (inJourney && journey.playing) ||
      tween ||
      permissionTween ||
      localActive ||
      now < settle
    )
      request();
  }
  function request() {
    if (!disposed && visible && !document.hidden && !raf) raf = requestAnimationFrame(render);
  }
  const change = () => request();
  const start = () => {
    kineticPaused = true;
    model.pause();
    tween = null;
    previousFrame = 0;
    settle = performance.now() + 1000;
  };
  const end = () => {
    kineticPaused = false;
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
    // Ignore transient collapsed containers while the browser changes presentation.
    // A tiny intermediate projection must not send a paused camera into the distance.
    if (width < 200 || height < 150 || frame.height < 150) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, width < 700 ? 1 : strategies[quality].dpr));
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
      previousFrame = 0;
    } else {
      previousFrame = 0;
      request();
    }
  });
  intersection.observe(host);
  const visibility = () => {
    if (document.hidden && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      previousFrame = 0;
    } else {
      previousFrame = 0;
      request();
    }
  };
  const preference = () => {
    controls.enableRotate = !coarse.matches && model.state.mode !== "estimate";
    model.preference(reduced.matches);
    journey.preference(reduced.matches);
    if (reduced.matches) {
      permissionTween = null;
      permission = model.state.approved ? 1 : 0;
      setPose(true);
    }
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
    if (!details) {
      kinetics.bind(gltf.scene);
      journeyArt = makeJourneyArt(gltf.scene);
      kinetics.select(model.state, kineticTime, true);
    }
    kinetics.sample(ambientTime, kineticTime, permission);
    renderer.shadowMap.needsUpdate = true;
    request();
  }
  resize();
  // The architectural ground bake stays static; local object shadows remain live.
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
      previousFrame = 0;
      onState({ ...model.state });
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
    disposeRoot(boundaryArchitecture.root);
    groundGeometry.dispose();
    groundMaterial.map?.dispose();
    groundMaterial.dispose();
    movingShadowMaterial.dispose();
    key.shadow.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }
  return {
    view(id: ViewId) {
      if (model.state.mode === "estimate") leaveJourney();
      kineticPaused = false;
      cameraKey = "";
      model.inspect(id);
    },
    zoom(direction, immediate = false) {
      if (model.state.mode === "estimate") return;
      model.pause();
      tween = null;
      previousFrame = 0;
      const offset = camera.position.clone().sub(controls.target);
      const intended = targetPosition().distanceTo(convert(pose.target));
      offset.setLength(
        THREE.MathUtils.clamp(
          offset.length() * (direction < 0 ? 0.9 : 1.1),
          intended * 0.78,
          intended * 1.28,
        ),
      );
      const to = controls.target.clone().add(offset);
      if (immediate || reduced.matches) {
        camera.position.copy(to);
        controls.update();
      } else
        tween = {
          start: clock,
          from: camera.position.clone(),
          target: controls.target.clone(),
          to,
          look: controls.target.clone(),
          fromFov: camera.fov,
          toFov: camera.fov,
          duration: 250,
        };
      request();
    },
    mode(mode) {
      if (model.state.mode === "estimate") leaveJourney();
      kineticPaused = false;
      previousFrame = 0;
      cameraKey = "";
      if (mode === "explore") model.explore();
      else if (mode === "boundaries") model.boundaries();
      else {
        model.estimate();
        journeyArt?.setActive(true);
        journey.reset(true);
        permission = 0;
        permissionTween = null;
        controls.enabled = false;
        freeRange();
      }
    },
    boundary(id) {
      kineticPaused = false;
      model.select(id);
    },
    play() {
      kineticPaused = false;
      previousFrame = 0;
      cameraKey = "";
      model.play();
      request();
    },
    pause() {
      kineticPaused = true;
      model.pause();
      tween = null;
      clampRange();
      request();
    },
    replay() {
      kineticPaused = false;
      kineticTime = 0;
      ambientTime = 0;
      cameraKey = "";
      previousFrame = 0;
      model.boundaries();
      kinetics.reset(model.state);
      request();
    },
    approval(approved) {
      kineticPaused = false;
      model.approval(approved);
    },
    ambient() {
      previousFrame = 0;
      model.toggleAmbient();
      request();
    },
    quality(tier) {
      automaticQuality = tier === "auto";
      applyQuality(tier === "auto" ? (coarse.matches ? "balanced" : "high") : tier);
    },
    reset() {
      if (model.state.mode === "estimate") {
        journey.reset();
        permission = 0;
        permissionTween = null;
        renderer.shadowMap.needsUpdate = true;
        request();
        return;
      }
      ambientTime = 0;
      kineticTime = 0;
      kineticPaused = false;
      permissionTween = null;
      permission = 0;
      renderer.shadowMap.needsUpdate = true;
      cameraKey = "";
      model.reset();
      kinetics.reset(model.state);
    },
    journeyPlay() {
      if (model.state.mode === "estimate") {
        previousFrame = 0;
        journey.play();
        request();
      }
    },
    journeyPause() {
      journey.pause();
      request();
    },
    journeyReplay() {
      if (model.state.mode === "estimate") {
        journey.reset(true);
        renderer.shadowMap.needsUpdate = true;
        previousFrame = 0;
        request();
      }
    },
    journeySeek(time) {
      if (model.state.mode === "estimate") {
        journey.seek(time);
        renderer.shadowMap.needsUpdate = true;
        request();
      }
    },
    journeyNext() {
      if (model.state.mode === "estimate") {
        journey.next();
        renderer.shadowMap.needsUpdate = true;
        request();
      }
    },
    journeyApprove() {
      if (model.state.mode === "estimate") {
        journey.approve();
        renderer.shadowMap.needsUpdate = true;
        previousFrame = 0;
        request();
      }
    },
    dispose,
  };

  function leaveJourney() {
    journey.reset();
    journeyArt?.setActive(false);
    permission = 0;
    permissionTween = null;
    controls.enabled = true;
    controls.enableRotate = !coarse.matches;
    model.explore();
    kinetics.reset(model.state);
    kinetics.sample(ambientTime, kineticTime, 0);
    renderer.shadowMap.needsUpdate = true;
  }

  function stateChanged(state: M1Snapshot) {
    kinetics.select(state, kineticTime);
    onState(state);
    if (state.mode === "estimate") {
      request();
      return;
    }
    const nextCameraKey = `${state.view}:${state.boundary}`;
    if (nextCameraKey !== cameraKey) {
      cameraKey = nextCameraKey;
      pose =
        (state.mode === "boundaries" && state.boundary && boundaryPoses[state.boundary]) ||
        views.find((v) => v.id === state.view) ||
        views[0];
      setPose(false);
    }
    const desired = state.approved ? 1 : 0;
    if ((permissionTween?.to ?? permission) !== desired) {
      if (state.reduced) {
        permission = desired;
        permissionTween = null;
        renderer.shadowMap.needsUpdate = true;
      } else permissionTween = { from: permission, to: desired, start: clock };
    }
    host.dataset.condition = state.condition;
    request();
  }

  function applyQuality(tier: Quality) {
    quality = tier;
    const shadowsEnabled = strategies[tier].shadow > 0;
    const shadowModeChanged = renderer.shadowMap.enabled !== shadowsEnabled;
    renderer.shadowMap.enabled = shadowsEnabled;
    movingShadow.visible = shadowsEnabled;
    if (shadowModeChanged) {
      // Shadow defines are compiled into material programs. Refresh both ways
      // so Reduced never samples a disposed shadow map or retains stale shaders.
      const materials = new Set<THREE.Material>();
      scene.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        for (const material of Array.isArray(node.material) ? node.material : [node.material])
          materials.add(material);
      });
      materials.forEach((material) => {
        material.needsUpdate = true;
      });
    }
    if (strategies[tier].shadow)
      key.shadow.mapSize.set(strategies[tier].shadow, strategies[tier].shadow);
    key.shadow.map?.dispose();
    key.shadow.map = null;
    renderer.shadowMap.needsUpdate = true;
    host.dataset.quality = tier;
    resize();
  }

  function measure(now: number, interval: number) {
    if (!profileStart) {
      profileStart = now;
      return;
    }
    if (interval > 0 && interval < 500) intervals.push(interval);
    if (now - profileStart < 4000 || intervals.length < 30) return;
    const sorted = intervals.slice().sort((a, b) => a - b);
    const average = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const fps = 1000 / average;
    const p95 = sorted[Math.floor(sorted.length * 0.95)];
    host.dataset.fps = fps.toFixed(1);
    host.dataset.frameP95 = p95.toFixed(1);
    host.dataset.measuredFrames = String(intervals.length);
    host.dataset.quality = quality;
    intervals.length = 0;
    profileStart = now;
    if (automaticQuality && fps < 29 && quality !== "reduced")
      applyQuality(quality === "high" ? "balanced" : "reduced");
  }

  function projectAnnotations() {
    const state = model.state;
    const bounds = host.getBoundingClientRect();
    const frame = interaction.getBoundingClientRect();
    const summary = state.boundary === "overview" || state.boundary === "relationships";
    for (const node of annotationNodes) {
      const kind = node.dataset.kind;
      const show =
        state.mode === "boundaries" &&
        (kind === state.boundary ||
          (summary && ["excluded", "held", "consent"].includes(kind ?? "")) ||
          (kind === "return" && (state.boundary === "relationships" || state.view === "return")) ||
          (kind === "context" && ["context", "dock"].includes(state.view)));
      const anchor = roots[0]?.getObjectByName(node.dataset.anchor!);
      if (!show || !anchor) {
        node.hidden = true;
        continue;
      }
      anchor.getWorldPosition(projected);
      projected.project(camera);
      const x = (projected.x * 0.5 + 0.5) * bounds.width;
      const y = (-projected.y * 0.5 + 0.5) * bounds.height + bounds.top - frame.top;
      node.hidden =
        projected.z < -1 ||
        projected.z > 1 ||
        x < 90 ||
        x > bounds.width - 90 ||
        y < 35 ||
        y > frame.height - 35;
      node.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    }
  }
}
