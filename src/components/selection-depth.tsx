"use client";
import { useEffect, useRef, type ReactNode } from "react";
export function SelectionDepth({ children }: { children: ReactNode }) {
  const object = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = object.current;
    const hero = element?.closest("section");
    if (!element || !hero || !("IntersectionObserver" in window)) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const distance = element.querySelector<SVGGElement>(".field-distance");
    const foreground = element.querySelector<SVGGElement>(".field-near");
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      frame = 0,
      visible = false,
      previous = 0;
    function settle(now: number) {
      frame = 0;
      if (!visible || document.hidden || reduced.matches || !fine.matches) return;
      const dt = previous ? Math.min(now - previous, 40) : 16;
      previous = now;
      const ease = 1 - Math.exp(-dt / 150);
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      element!.style.transform = `perspective(1200px) rotateY(${x}deg) rotateX(${y}deg)`;
      distance?.style.setProperty("transform", `translate(${-x * 1.8}px, ${y * 2}px)`);
      foreground?.style.setProperty("transform", `translate(${x * 2.3}px, ${-y * 2.5}px)`);
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.01) frame = requestAnimationFrame(settle);
    }
    function start() {
      if (!frame && visible && !document.hidden && !reduced.matches && fine.matches)
        frame = requestAnimationFrame(settle);
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || reduced.matches || !fine.matches) return;
      const r = hero!.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((event.clientX - r.left) / r.width) * 2 - 1)) * 3.2;
      ty = -Math.max(-1, Math.min(1, ((event.clientY - r.top) / r.height) * 2 - 1)) * 1.6;
      start();
    }
    function leave() {
      tx = ty = 0;
      start();
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      tx = ty = x = y = 0;
      previous = 0;
      element!.style.transform = "";
      element!
        .querySelectorAll<SVGGElement>(".field-distance, .field-near")
        .forEach((layer) => layer.style.removeProperty("transform"));
    }
    function visibility() {
      if (document.hidden) reset();
      else start();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) reset();
      else start();
    });
    observer.observe(hero);
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", reset);
    fine.addEventListener("change", reset);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      reset();
      observer.disconnect();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", reset);
      fine.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return (
    <div ref={object} className="hero-object" aria-hidden="true">
      {children}
    </div>
  );
}
