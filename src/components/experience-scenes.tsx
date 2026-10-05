"use client";

import { useEffect } from "react";

/** Enhancement only: content and final geometry remain readable without this observer. */
export function ExperienceScenes() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    const visible = new Set<HTMLElement>();
    const reconcile = () => {
      for (const scene of scenes) {
        scene.dataset.running = String(visible.has(scene) && !document.hidden);
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const scene = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            visible.add(scene);
            scene.dataset.entered = "true";
          } else visible.delete(scene);
        }
        reconcile();
      },
      { threshold: 0.12 },
    );
    scenes.forEach((scene) => observer.observe(scene));
    document.addEventListener("visibilitychange", reconcile);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", reconcile);
      scenes.forEach((scene) => {
        delete scene.dataset.running;
        delete scene.dataset.entered;
      });
    };
  }, []);
  return null;
}
