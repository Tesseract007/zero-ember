"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Controller, Quality, Report } from "./scene";
import { views } from "./views";
import styles from "./viewer.module.css";

export default function BlenderHeroViewer() {
  const host = useRef<HTMLDivElement>(null),
    control = useRef<Controller | null>(null);
  const [state, setState] = useState<Report | null>(null),
    [error, setError] = useState(false);
  const [view, setView] = useState("overview"),
    [paused, setPaused] = useState(false),
    [quality, setQuality] = useState<Quality>("balanced");
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void import("./scene")
          .then(({ mountHero }) =>
            mountHero(
              el,
              (s) => {
                if (alive) setState(s);
              },
              () => {
                if (alive) setError(true);
              },
            ),
          )
          .then((c) => {
            if (alive) control.current = c;
            else c.destroy();
          })
          .catch((e) => {
            console.error("Concordance asset unavailable", e);
            if (alive) setError(true);
          });
      },
      { rootMargin: "150px" },
    );
    observer.observe(el);
    return () => {
      alive = false;
      observer.disconnect();
      control.current?.destroy();
      control.current = null;
    };
  }, []);
  const ready = !!state && !error;
  const reset = () => {
    control.current?.reset();
    setView("overview");
    setPaused(false);
  };
  return (
    <main className={styles.lab}>
      <header className={styles.header}>
        <Link href="/recovery-synthesis-lab" className={styles.brand}>
          ZERO EMBER<span>Recovery Atelier / Asset study 01</span>
        </Link>
        <div>
          <p className={styles.eyebrow}>A place for the whole conversation</p>
          <h1>The Concordance</h1>
        </div>
        <p className={styles.scope}>
          Consent. Return. Context.
          <br />
          An illustrative architectural instrument.
        </p>
      </header>
      <section aria-label="The Concordance interactive asset" className={styles.experience}>
        <div className={styles.stage}>
          <div ref={host} className={styles.canvas} data-hero-asset="concordance" />
          {!state && !error && (
            <p role="status" className={styles.loading}>
              Loading the Blender-built instrument...
            </p>
          )}
          {error && (
            <div role="status" className={styles.fallback}>
              <h2>The 3D view is unavailable.</h2>
              <p>
                Consent stays closed until explicit illustrative approval. A separate lower route
                receives a reply. Four information layers register and bind into one contextual
                handoff.
              </p>
              <button onClick={() => location.reload()}>Reload the asset</button>
            </div>
          )}
          <div className={styles.sceneLabel}>
            <span>01 / The Concordance</span>
            <p>
              Distinct contributions.
              <br />
              One coherent context.
            </p>
          </div>
          <div className={styles.status} aria-live="polite">
            <span>{state?.phase ?? "Preparing the scene"}</span>
            <small>
              {state?.approved
                ? state.consentSeconds < 4.9
                  ? "Consent: opening after illustrative approval"
                  : "Consent: illustrative approval"
                : (state?.consentSeconds ?? 0) > 0.01
                  ? "Consent: returning to closed"
                  : "Consent: closed"}
            </small>
          </div>
          <div className={styles.camera} role="group" aria-label="Camera controls">
            <button
              disabled={!ready}
              onClick={() => control.current?.zoom(0.85)}
              aria-label="Move closer"
            >
              +
            </button>
            <button
              disabled={!ready}
              onClick={() => control.current?.zoom(1.18)}
              aria-label="Move farther"
            >
              −
            </button>
            <button disabled={!ready} onClick={reset}>
              Reset
            </button>
          </div>
          <span className={styles.drag}>Drag to inspect. Scroll stays on the page.</span>
        </div>
        <nav className={styles.views} aria-label="Inspection views">
          {views.map((v) => (
            <button
              disabled={!ready}
              key={v.id}
              aria-pressed={view === v.id}
              onClick={() => {
                setView(v.id);
                control.current?.view(v.id);
              }}
            >
              {v.label}
            </button>
          ))}
        </nav>
        <div className={styles.actionRow}>
          <p>{views.find((v) => v.id === view)?.note}</p>
          <div className={styles.actions}>
            <button
              disabled={!ready}
              aria-pressed={state?.approved ?? false}
              onClick={() => control.current?.approve(!state?.approved)}
            >
              {state?.approved ? "Close Consent" : "Illustrative approval"}
            </button>
            <button
              className={styles.primary}
              disabled={!ready || state?.reducedMotion}
              onClick={() => {
                control.current?.demonstrate();
                setPaused(false);
              }}
            >
              Receive + bind context
            </button>
            <button
              disabled={!ready}
              aria-pressed={paused}
              onClick={() => {
                setPaused(!paused);
                control.current?.pause(!paused);
              }}
            >
              {paused ? "Resume" : "Pause"}
            </button>
          </div>
        </div>
        <div className={styles.detailRow}>
          <div
            className={styles.poses}
            role="group"
            aria-label="Inspect a still demonstration state"
          >
            <span>Still states</span>
            {(
              [
                ["arrival", "Open leaves"],
                ["register", "Registered"],
                ["bound", "Bound context"],
              ] as const
            ).map(([id, label]) => (
              <button
                disabled={!ready}
                key={id}
                onClick={() => {
                  control.current?.pose(id);
                  setPaused(false);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <label>
            Quality{" "}
            <select
              aria-label="Rendering quality"
              value={quality}
              disabled={!ready}
              onChange={(e) => {
                const q = e.target.value as Quality;
                setQuality(q);
                control.current?.quality(q);
              }}
            >
              <option value="high">High</option>
              <option value="balanced">Balanced</option>
              <option value="reduced">Reduced</option>
            </select>
          </label>
        </div>
        {state?.reducedMotion && (
          <p className={styles.notice}>
            Reduced motion is enabled. Use the still states to inspect arrival, registration and
            binding without a continuous sequence.
          </p>
        )}
      </section>
      <section className={styles.explanation} aria-label="Meaning of the instrument">
        <h2>
          Context is what
          <br />
          makes a reply useful.
        </h2>
        <div>
          <p>
            Original inquiry. Relevant reply history. Relevant response context. Agreed next step.
          </p>
          <p>
            Four distinct contributions align around a supported spine, then become one bound whole.
            Permission and the lower inbound route remain separate from this transformation.
          </p>
          <p className={styles.disclaimer}>
            Illustrative architecture. No customer data, results or live operations. Approval
            affects this model only. This study is not the complete One Estimate journey.
          </p>
        </div>
      </section>
      <details className={styles.metrics}>
        <summary>Asset and rendering details</summary>
        <pre id="asset-report">{JSON.stringify(state, null, 2)}</pre>
        <p>
          Source: Blender 5.2.2. Geometry, materials and animation loaded from the exported GLB.
          Frame timings describe this browser session.
        </p>
      </details>
    </main>
  );
}
