"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Direction, StudyController } from "./scene";
import type { StudyView } from "./types";
import styles from "./viewer.module.css";

const candidates = {
  cut: {
    letter: "A",
    name: "The Stereotomic Cut",
    premise: "Carved mass. Consequential absence.",
    description:
      "A dense mineral world shaped by what has been removed. A high permission cleft interrupts the upper route; the reply returns through a lower ravine to a fan of preserved context and a quiet receiving court.",
    materials: "Honed limestone / dark mineral / satin bronze",
    kinetics:
      "Indexed archival leaves, recessed correspondence shutters and local folio registration. Consent opens only on your explicit demonstration.",
    tradeoff:
      "Strong spatial gravity and a clear permission landmark. Its heavier masses need careful camera direction to keep every local action visible.",
  },
  instrument: {
    letter: "B",
    name: "The Correspondence Instrument",
    premise: "Precision with a physical memory.",
    description:
      "One compact, articulated body contains the process. Curved enamel shells expose graphite ribs and inset working surfaces. A substantial binding crescent gives the returning context greater visual importance than the outbound work.",
    materials: "Botanical enamel / brushed graphite / mineral / copper",
    kinetics:
      "Archive registration, a pivoted reading surface, unequal correspondence shutters and Context alignment. Movement is supported by visible joints and guides.",
    tradeoff:
      "The richest close-up mechanism vocabulary. Its compactness gives it presence, but outbound and inbound relationships require deliberate visual hierarchy.",
  },
  suspended: {
    letter: "C",
    name: "The Suspended Archive",
    premise: "Weight above. A reply beneath.",
    description:
      "A porcelain vault is held in tension over an open lower world. The outbound gallery is interrupted at Consent. A diagonal return arrives below it, where four pleated information layers resolve toward a terminal cradle.",
    materials: "Porcelain / muted teal membrane / graphite / copper",
    kinetics:
      "Protected folio registration, unequal correspondence shutters and a restrained Context fan. A separate stowed span only deploys with illustrative approval.",
    tradeoff:
      "The clearest separation of outbound and return, with unusually open sightlines. Transparent screens and thin members need disciplined simplification at smaller sizes.",
  },
} as const;

export default function DirectionViewer() {
  const [direction, setDirection] = useState<Direction>("instrument");
  const [views, setViews] = useState<StudyView[]>([]);
  const [active, setActive] = useState("overview");
  const [approved, setApproved] = useState(false);
  const [paused, setPaused] = useState(false);
  const [balanced, setBalanced] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<StudyController | null>(null);
  const candidate = candidates[direction];
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let alive = true,
      observer: IntersectionObserver | null = null;
    const load = async () => {
      try {
        const { createScene } = await import("./scene");
        if (!alive) return;
        controller.current = createScene(element, direction, (v) => {
          if (alive) {
            setViews(v);
            setReady(true);
          }
        });
      } catch (cause) {
        console.error("Direction study unavailable", cause);
        if (alive) setError(true);
      }
    };
    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer?.disconnect();
          void load();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => {
      alive = false;
      observer?.disconnect();
      controller.current?.destroy();
      controller.current = null;
    };
  }, [direction]);
  function choose(value: Direction) {
    if (direction === value) return;
    setReady(false);
    setError(false);
    setActive("overview");
    setApproved(false);
    setPaused(false);
    setBalanced(false);
    setDirection(value);
  }
  function inspect(id: string) {
    setActive(id);
    controller.current?.view(id);
  }
  return (
    <main className={styles.lab}>
      <header className={styles.header}>
        <Link
          href="/recovery-system-lab"
          className={styles.brand}
          aria-label="Return to the unchanged M2 Recovery Atelier"
        >
          ZERO EMBER<span>Recovery Atelier</span>
        </Link>
        <span className={styles.proof}>
          VISUAL DIRECTION STUDY<span>Three worlds. One permission-led process.</span>
        </span>
      </header>
      <section aria-label="Visual direction comparison" className={styles.workspace}>
        <div className={styles.tabs} role="group" aria-label="Choose a visual direction">
          {(Object.keys(candidates) as Direction[]).map((key) => (
            <button key={key} aria-pressed={key === direction} onClick={() => choose(key)}>
              <span>{candidates[key].letter}</span>
              {candidates[key].name}
            </button>
          ))}
        </div>
        <div className={`${styles.viewport} ${direction === "instrument" ? styles.dark : ""}`}>
          <div className={styles.sceneTitle}>
            <span>DIRECTION {candidate.letter}</span>
            <h1>{candidate.name}</h1>
            <p>{candidate.premise}</p>
          </div>
          <div ref={host} className={styles.canvas} data-study={direction} />
          {!ready && !error && (
            <p className={styles.loading}>Preparing the architectural study...</p>
          )}
          {error && (
            <div className={styles.fallback}>
              <h2>The 3D study could not be displayed.</h2>
              <p>{candidate.description}</p>
              <p>
                The process remains: review, hold or exclude, explicit approval, controlled
                follow-up, separate return, context and human handoff.
              </p>
            </div>
          )}
          <div className={styles.sceneFooter}>
            <div className={styles.viewControls} role="group" aria-label="Inspect architecture">
              {views.map((view) => (
                <button
                  key={view.id}
                  disabled={!ready}
                  onClick={() => inspect(view.id)}
                  aria-pressed={active === view.id}
                >
                  {view.label}
                </button>
              ))}
            </div>
            <span className={styles.dragHint}>Drag to inspect. Scroll stays on the page.</span>
          </div>
        </div>
        <div className={styles.controlBar}>
          <p aria-live="polite">{views.find((v) => v.id === active)?.note || candidate.premise}</p>
          <div className={styles.actions}>
            <button
              disabled={!ready}
              aria-pressed={approved}
              onClick={() => {
                setApproved(!approved);
                controller.current?.approve(!approved);
              }}
            >
              {approved ? "Close Consent" : "Illustrative approval"}
            </button>
            <button
              disabled={!ready}
              aria-pressed={paused}
              onClick={() => {
                setPaused(!paused);
                controller.current?.pause(!paused);
              }}
            >
              {paused ? "Resume motion" : "Pause motion"}
            </button>
            <button
              disabled={!ready}
              aria-pressed={balanced}
              onClick={() => {
                setBalanced(!balanced);
                controller.current?.quality(!balanced);
              }}
            >
              {balanced ? "Quality: Balanced" : "Quality: High"}
            </button>
            <button
              disabled={!ready}
              onClick={() => {
                setApproved(false);
                controller.current?.approve(false);
                inspect("overview");
              }}
            >
              Reset view
            </button>
          </div>
        </div>
      </section>
      <section className={styles.notes} aria-label="Direction rationale">
        <div>
          <span className={styles.label}>THE SPATIAL IDEA</span>
          <h2>{candidate.premise}</h2>
          <p>{candidate.description}</p>
        </div>
        <div>
          <span className={styles.label}>MATERIAL + MOVEMENT</span>
          <h3>{candidate.materials}</h3>
          <p>{candidate.kinetics}</p>
        </div>
        <div>
          <span className={styles.label}>THE TRADEOFF</span>
          <p>{candidate.tradeoff}</p>
          <p className={styles.disclaimer}>
            Illustrative geometry only. No customer data, results or live operations. Approval here
            changes the model only. The full One Estimate journey is not part of this study.
          </p>
        </div>
      </section>
      <footer className={styles.footer}>
        <span>Art direction review. No direction is approved yet.</span>
        <Link href="/recovery-system-lab">
          Open the unchanged M2 baseline <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </main>
  );
}
