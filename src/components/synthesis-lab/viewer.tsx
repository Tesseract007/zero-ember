"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, Pause, Play } from "lucide-react";
import type { Controller, Quality } from "./scene";
import { views } from "./views";
import styles from "./viewer.module.css";

export default function SynthesisViewer() {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  const [view, setView] = useState("overview"),
    [approved, setApproved] = useState(false),
    [paused, setPaused] = useState(false);
  const [quality, setQuality] = useState<Quality>("balanced");
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let alive = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void import("./scene")
          .then(({ mountAtelier }) => {
            if (!alive) return;
            controller.current = mountAtelier(
              element,
              () => {
                if (alive) setReady(true);
              },
              () => {
                if (alive) setFailed(true);
              },
            );
          })
          .catch((error) => {
            console.error("Recovery synthesis unavailable", error);
            if (alive) setFailed(true);
          });
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => {
      alive = false;
      observer.disconnect();
      controller.current?.destroy();
      controller.current = null;
    };
  }, []);
  const inspect = (id: string) => {
    setView(id);
    controller.current?.view(id);
  };
  return (
    <main className={styles.lab}>
      <header className={styles.header}>
        <Link href="/recovery-direction-lab" className={styles.brand}>
          ZERO EMBER<span>Recovery Atelier</span>
        </Link>
        <div className={styles.title}>
          <h1>The Register Court</h1>
          <p>An architectural synthesis.</p>
        </div>
        <Link className={styles.reference} href="/recovery-direction-lab">
          View A / B / C
        </Link>
      </header>
      <section className={styles.experience} aria-label="Architectural synthesis study">
        <div className={styles.stage}>
          <div ref={host} className={styles.canvas} data-synthesis="register-court" />
          {!ready && !failed && (
            <p className={styles.loading} role="status">
              Preparing the atelier...
            </p>
          )}
          {failed && (
            <div className={styles.fallback} role="status">
              <h2>The 3D view is unavailable.</h2>
              <p>
                Review can hold or exclude an opportunity. Only explicit client approval permits
                outbound follow-up. Interested replies return separately with preserved context to
                the sales team.
              </p>
              <button onClick={() => location.reload()}>Reload the study</button>
            </div>
          )}
          <div className={styles.sceneNote}>
            <span>Higher passage. Lower return.</span>
            <span>Context carried inward.</span>
          </div>
          <div className={styles.cameraTools} role="group" aria-label="Camera controls">
            <button
              disabled={!ready || failed}
              aria-label="Move closer"
              onClick={() => controller.current?.zoom(0.85)}
            >
              <Plus size={16} />
            </button>
            <button
              disabled={!ready || failed}
              aria-label="Move farther"
              onClick={() => controller.current?.zoom(1.18)}
            >
              <Minus size={16} />
            </button>
            <button
              disabled={!ready || failed}
              aria-label="Reset view and close Consent"
              onClick={() => {
                setView("overview");
                setApproved(false);
                controller.current?.reset();
              }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <span className={styles.drag}>Drag to orbit. Scroll stays on the page.</span>
        </div>
        <nav className={styles.inspection} aria-label="Inspect the architecture">
          {views.map((v) => (
            <button
              key={v.id}
              disabled={!ready || failed}
              aria-pressed={view === v.id}
              onClick={() => inspect(v.id)}
            >
              {v.label}
            </button>
          ))}
        </nav>
        <div className={styles.controls}>
          <p aria-live="polite">
            {view === "consent" && approved
              ? "Illustrative approval withdraws the pins, opens the leaves and connects the upper passage. This changes only the model. Close Consent to restore the stop."
              : views.find((v) => v.id === view)?.note}
          </p>
          <div className={styles.actions}>
            <button
              className={styles.approval}
              disabled={!ready || failed}
              aria-pressed={approved}
              onClick={() => {
                setApproved(!approved);
                controller.current?.approve(!approved);
              }}
            >
              {approved ? "Close Consent" : "Illustrative approval"}
            </button>
            <button
              disabled={!ready || failed}
              aria-pressed={paused}
              onClick={() => {
                setPaused(!paused);
                controller.current?.pause(!paused);
              }}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
              <span>{paused ? "Resume" : "Pause"}</span>
            </button>
            <label className={styles.quality}>
              Quality
              <select
                aria-label="Rendering quality"
                value={quality}
                disabled={!ready || failed}
                onChange={(e) => {
                  const q = e.target.value as Quality;
                  setQuality(q);
                  controller.current?.quality(q);
                }}
              >
                <option value="high">High</option>
                <option value="balanced">Balanced</option>
                <option value="reduced">Reduced</option>
              </select>
            </label>
          </div>
        </div>
      </section>
      <section className={styles.description} aria-label="About this synthesis">
        <h2>
          A place for judgment.
          <br />A destination for context.
        </h2>
        <div>
          <p>
            Mineral ground gives way to open, articulated spaces. The upper terrace pauses at a
            physical permission gap. A separate lower route brings the conversation inward, toward
            four preserved information layers and a definitive human handoff.
          </p>
          <p className={styles.disclaimer}>
            Illustrative architecture only. No customer data, results or live operations. Approval
            changes this model only. The complete One Estimate journey is outside this study.
          </p>
        </div>
      </section>
      <footer className={styles.footer}>
        <span>Architectural synthesis. Awaiting artistic review.</span>
        <Link href="/recovery-system-lab">Functional M2 checkpoint</Link>
      </footer>
    </main>
  );
}
