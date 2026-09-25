import type { Gpu, Surface } from "vgpu";
import {
  createEffects,
  createTargets,
  destroyTargets,
  prewarm,
  renderChain,
  setBakeUniforms,
  setBindings,
  setPostUniforms,
  setShadeUniforms,
  type Effects,
  type Targets,
} from "./pipeline";
import { defaultHeroSettings } from "./settings";

type Options = {
  canvas: HTMLCanvasElement;
  region: HTMLElement;
  onReady: () => void;
  onFailure: () => void;
};
export function createRenderer({ canvas, region, onReady, onFailure }: Options) {
  const settings = defaultHeroSettings();
  let disposed = false;
  let gpu: Gpu | undefined;
  let surface: Surface | undefined;
  let effects: Effects | undefined;
  let targets: Targets | undefined;
  let api: typeof import("vgpu") | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let frameId = 0;
  let active = false;
  let initialized = false;
  let resizePending = true;
  let time = 2.5;
  let lastTime = 0;
  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (min-width: 768px)",
  );
  let pointer = 0;
  let pointerY = 0;
  let pitch = 0;
  let bakedPitch = 0;
  let pendingFrames = 0;
  let bakedYaw = 0;
  let revealAt = 0;
  let yaw = 0;
  let unsubscribe: (() => void) | undefined;

  const size = (): [number, number] => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(
      window.devicePixelRatio || 1,
      finePointer.matches ? 1.5 : 1,
      (finePointer.matches ? 1100 : 640) / Math.max(rect.width, 1),
      (finePointer.matches ? 900 : 640) / Math.max(rect.height, 1),
    );
    return [
      Math.max(1, Math.round(rect.width * scale)),
      Math.max(1, Math.round(rect.height * scale)),
    ];
  };
  const resetPointer = () => {
    pointer = 0;
    pointerY = 0;
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !finePointer.matches) return;
    const rect = canvas.getBoundingClientRect();
    pointer = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    pointerY = Math.max(-1, Math.min(1, 1 - ((event.clientY - rect.top) / rect.height) * 2));
  };
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId);
    resizeObserver?.disconnect();
    region.removeEventListener("pointermove", move);
    region.removeEventListener("pointerleave", resetPointer);
    window.removeEventListener("blur", resetPointer);
    document.removeEventListener("visibilitychange", reconcile);
    finePointer.removeEventListener("change", onPointerModeChange);
    unsubscribe?.();
    try {
      gpu?.dispose();
    } catch {
      /* Keep the static composition available. */
    }
  };
  const fail = () => {
    if (!disposed) {
      dispose();
      onFailure();
    }
  };
  const draw = (dt: number) => {
    if (!gpu || !surface || !effects || !targets || !api || disposed) return;
    let bake = resizePending;
    if (resizePending) {
      const nextSize = size();
      if (nextSize[0] !== surface.size[0] || nextSize[1] !== surface.size[1]) {
        const nextTargets = createTargets(api, gpu, nextSize);
        setBindings(effects, nextTargets);
        setPostUniforms(effects, nextTargets, settings);
        surface.resize(nextSize);
        destroyTargets(targets);
        targets = nextTargets;
      }
      resizePending = false;
    }
    time += dt * 1.2;
    yaw += (pointer * settings.mouseYaw - yaw) * (1 - Math.exp(-dt / 0.14));
    pitch += (pointerY * settings.mousePitch - pitch) * (1 - Math.exp(-dt / 0.14));
    // Both axes change the observer, with a fixed look-at point at the origin.
    if (Math.abs(pitch - bakedPitch) > 0.000001 || Math.abs(yaw - bakedYaw) > 0.000001) bake = true;
    if (bake) {
      setBakeUniforms(effects, targets, settings, pitch, yaw);
      bakedPitch = pitch;
      bakedYaw = yaw;
    }
    setShadeUniforms(effects, targets, settings, time, yaw, pitch);
    api.frame(gpu, (frame) => renderChain(frame, effects!, targets!, surface!, bake));
    // Allow triple buffering; only bound an overloaded GPU queue, not orbit updates.
    pendingFrames++;
    void gpu.gpu.queue
      .onSubmittedWorkDone()
      .then(() => {
        pendingFrames--;
      })
      .catch(fail);
  };
  const tick = (now: number) => {
    frameId = 0;
    if (disposed || !active || document.hidden) return;
    if (now < revealAt) {
      frameId = requestAnimationFrame(tick);
      return;
    }
    if (
      pendingFrames < 3 &&
      (!lastTime || finePointer.matches || now - lastTime >= 1000 / 30 - 1)
    ) {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0;
      lastTime = now;
      try {
        draw(dt);
      } catch {
        fail();
        return;
      }
    }
    frameId = requestAnimationFrame(tick);
  };
  function onPointerModeChange() {
    resetPointer();
    resizePending = true;
  }
  finePointer.addEventListener("change", onPointerModeChange);
  function reconcile() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    lastTime = 0;
    if (document.hidden) resetPointer();
    if (!disposed && initialized && active && !document.hidden)
      frameId = requestAnimationFrame(tick);
  }
  const ready = (async () => {
    api = await import("vgpu");
    if (disposed) return;
    const nextGpu = await api.init({ powerPreference: "high-performance" });
    if (disposed) {
      nextGpu.dispose();
      return;
    }
    gpu = nextGpu;
    unsubscribe = gpu.onError(fail);
    void gpu.gpu.lost.then(() => {
      if (!disposed) fail();
    });
    surface = api.surface(gpu, canvas, { size: size(), autoResize: false, dpr: 1 });
    effects = createEffects(api, gpu);
    targets = createTargets(api, gpu, surface.size);
    setBindings(effects, targets);
    setPostUniforms(effects, targets, settings);
    setBakeUniforms(effects, targets, settings);
    setShadeUniforms(effects, targets, settings, time, yaw);
    await prewarm(effects, targets, surface);
    if (disposed) return;
    draw(0);
    await gpu.gpu.queue.onSubmittedWorkDone();
    await gpu.settled();
    if (disposed) return;
    // Hold the exact captured idle state throughout the opacity reveal.
    revealAt = performance.now() + 700;
    onReady();
    resizeObserver = new ResizeObserver(() => {
      resizePending = true;
    });
    resizeObserver.observe(canvas);
    region.addEventListener("pointermove", move, { passive: true });
    region.addEventListener("pointerleave", resetPointer);
    window.addEventListener("blur", resetPointer);
    document.addEventListener("visibilitychange", reconcile);
    initialized = true;
    reconcile();
  })().catch(fail);
  return {
    ready,
    dispose,
    setActive(value: boolean) {
      active = value;
      reconcile();
    },
  };
}
