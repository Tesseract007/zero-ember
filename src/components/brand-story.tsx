"use client";

import { useEffect, useRef } from "react";

export function BrandStory() {
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = content.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!element || motion.matches || !("IntersectionObserver" in window)) return;

    let animation: Animation | undefined;
    const stopMotion = () => {
      if (motion.matches) animation?.cancel();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        if (!motion.matches && typeof element.animate === "function") {
          animation = element.animate(
            [
              { opacity: 0.25, transform: "translateY(12px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 700, easing: "cubic-bezier(0.2, 0.65, 0.3, 1)", iterations: 1 },
          );
        }
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(element);
    motion.addEventListener("change", stopMotion);
    return () => {
      observer.disconnect();
      animation?.cancel();
      motion.removeEventListener("change", stopMotion);
    };
  }, []);

  return (
    <section className="brand-story shell" aria-labelledby="brand-story-title">
      <div className="brand-story-inner" ref={content}>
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
    </section>
  );
}
