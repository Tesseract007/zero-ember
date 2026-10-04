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
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      frame = 0,
      visible = false;
    function settle() {
      frame = 0;
      if (!visible || document.hidden || reduced.matches || !fine.matches) return;
      x += (tx - x) * 0.13;
      y += (ty - y) * 0.13;
      element!.style.transform = `perspective(1100px) rotateY(${x}deg) rotateX(${y}deg)`;
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.01) frame = requestAnimationFrame(settle);
    }
    function start() {
      if (!frame && visible && !document.hidden && !reduced.matches && fine.matches)
        frame = requestAnimationFrame(settle);
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || reduced.matches || !fine.matches) return;
      const r = hero!.getBoundingClientRect();
      tx = ((event.clientX - r.left) / r.width - 0.5) * 3;
      ty = -((event.clientY - r.top) / r.height - 0.5) * 1.5;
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
      element!.style.transform = "";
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
