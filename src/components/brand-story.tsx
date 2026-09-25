"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { createRenderer } from "./black-hole/renderer";

export function BrandStory() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const region = section.current;
    const element = canvas.current;
    if (!region || !element || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)");
    let renderer: ReturnType<typeof createRenderer> | undefined;
    let disposed = false;
    let approaching = false;
    let visible = false;
    let loading = false;
    let failed = false;
    let generation = 0;
    const eligible = () => !motion.matches && pointer.matches && "gpu" in navigator;
    const reconcile = () => {
      if (disposed) return;
      if (!eligible()) {
        generation++;
        renderer?.dispose();
        renderer = undefined;
        loading = false;
        setReady(false);
        return;
      }
      renderer?.setActive(visible);
      if (!approaching || document.hidden || renderer || loading || failed) return;
      loading = true;
      const request = ++generation;
      void import("./black-hole/renderer")
        .then(({ createRenderer }) => {
          if (disposed || request !== generation || !eligible()) return;
          renderer = createRenderer({
            canvas: element,
            region,
            onReady: () => {
              if (!disposed && request === generation) setReady(true);
            },
            onFailure: () => {
              if (!disposed && request === generation) {
                failed = true;
                setReady(false);
              }
            },
          });
          renderer.setActive(visible);
          return renderer.ready;
        })
        .catch(() => {
          if (!disposed && request === generation) {
            failed = true;
            setReady(false);
          }
        })
        .finally(() => {
          if (request === generation) loading = false;
        });
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        approaching = entry.isIntersecting;
        reconcile();
      },
      { rootMargin: "300px 0px" },
    );
    const onscreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      reconcile();
    });
    near.observe(region);
    onscreen.observe(region);
    motion.addEventListener("change", reconcile);
    pointer.addEventListener("change", reconcile);
    document.addEventListener("visibilitychange", reconcile);
    return () => {
      disposed = true;
      generation++;
      near.disconnect();
      onscreen.disconnect();
      motion.removeEventListener("change", reconcile);
      pointer.removeEventListener("change", reconcile);
      document.removeEventListener("visibilitychange", reconcile);
      renderer?.dispose();
    };
  }, []);

  return (
    <section ref={section} className="brand-story" aria-labelledby="brand-story-title">
      <div className="brand-story-layout shell">
        <div className="brand-story-inner">
          <h2 id="brand-story-title" className="eyebrow">
            Why Zero Ember
          </h2>
          <p className="brand-story-meaning">
            <span>
              <strong>Zero</strong> means nothing left.
            </span>
            <span>
              <strong>Ember</strong> means something is still alive.
            </span>
          </p>
          <p className="brand-story-line">
            When everything appears finished, <em>something remains.</em>
          </p>
          <p className="brand-story-close">
            That is the opportunity Zero Ember is built to find and work.
          </p>
        </div>
        <div className="brand-story-scene" aria-hidden="true">
          <Image
            src="/black-hole.webp"
            alt=""
            fill
            sizes="(max-width: 767px) 100vw, 60vw"
            className="brand-story-fallback"
          />
          <canvas
            ref={canvas}
            className={ready ? "brand-story-canvas is-ready" : "brand-story-canvas"}
          />
        </div>
      </div>
    </section>
  );
}
