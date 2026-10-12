"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, RotateCcw, Move } from "lucide-react";
import { views, type ViewId, type AtelierController } from "./views";
import styles from "./recovery-lab.module.css";

export default function RecoveryLab() {
  const host = useRef<HTMLDivElement>(null),
    interaction = useRef<HTMLDivElement>(null),
    controller = useRef<AtelierController | null>(null);
  const [view, setView] = useState<ViewId>("hero");
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [detail, setDetail] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const selected = views.find((v) => v.id === view) ?? views[0];
  useEffect(() => {
    const el = host.current;
    const surface = interaction.current;
    if (!el || !surface) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          const { createAtelier } = await import("./scene");
          if (cancelled) return;
          controller.current = createAtelier({
            host: el,
            interaction: surface,
            onReady: () => {
              if (!cancelled) setStatus("ready");
            },
            onDetail: (success) => {
              if (!cancelled) setDetail(success ? "ready" : "failed");
            },
            onFailure: () => {
              if (!cancelled) setStatus("failed");
            },
          });
        } catch {
          if (!cancelled) setStatus("failed");
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      controller.current?.dispose();
      controller.current = null;
    };
  }, [attempt]);
  function inspect(id: ViewId) {
    setView(id);
    controller.current?.view(id);
  }
  function retry() {
    controller.current?.dispose();
    setView("hero");
    setStatus("loading");
    setDetail("loading");
    setAttempt((v) => v + 1);
  }
  return (
    <main
      className={styles.lab}
      id="main"
      data-milestone="v3-m0.2"
      data-ready={status === "ready"}
      data-view={view}
    >
      <header className={styles.masthead}>
        <a href="/" className={styles.wordmark}>
          ZERO EMBER <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <span>Recovery System Lab</span>
        <span className={styles.private}>
          V3 / M0.2 <span>Private visual study</span>
        </span>
      </header>
      <div className={styles.experience}>
        <div className={styles.intro}>
          <div className={styles.heading}>
            <h1>The Recovery Atelier.</h1>
            <p>
              A world built around permission.
              <br />A return with context intact.
            </p>
          </div>
          <div className={styles.modebar} role="group" aria-label="Experience modes">
            <button type="button" aria-pressed="true" onClick={() => inspect("hero")}>
              Explore
            </button>
            <button type="button" disabled title="Available after M0 visual approval">
              Boundaries <small>M1</small>
            </button>
            <button type="button" disabled title="Available after M1 approval">
              One Estimate <small>M2</small>
            </button>
            <span>Architecture, material and light. Motion comes after visual signoff.</span>
          </div>
        </div>
        <section className={styles.stage} aria-label="Interactive architectural study">
          {/* Poster rendered from the canonical Blender scene. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.poster}
            src="/recovery-v3/hero-poster.webp"
            alt="The Recovery Atelier: stepped archive at left, tall interlocking consent structure, elevated follow-up and lower context return."
            width="1440"
            height="900"
            hidden={status === "ready"}
          />
          <div ref={host} className={styles.canvas} aria-busy={status === "loading"} />
          <div ref={interaction} className={styles.interaction} aria-hidden="true" />
          {status !== "ready" && (
            <div className={styles.loading} role="status">
              <p>
                {status === "failed"
                  ? "Interactive view unavailable. The full process is described below."
                  : "Opening the atelier..."}
              </p>
              {status === "failed" && <button onClick={retry}>Retry interactive view</button>}
            </div>
          )}
          {status === "ready" && (
            <div className={styles.sceneControls}>
              <span>
                <Move size={14} aria-hidden="true" /> Drag gently to inspect
              </span>
              <button type="button" onClick={() => controller.current?.reset()}>
                <RotateCcw size={14} aria-hidden="true" /> Reset view
              </button>
            </div>
          )}
          {detail === "failed" && (
            <p className={styles.detailWarning}>
              Core view loaded. Some precision details could not load.{" "}
              <button onClick={retry}>Retry</button>
            </p>
          )}
        </section>
        <div className={styles.viewNote} aria-live="polite">
          <h2>{selected.title}</h2>
          <p>{selected.detail}</p>
        </div>
        <nav className={styles.views} aria-label="Eight M0 inspection views">
          {views.map((v, index) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => inspect(v.id)}
              disabled={status !== "ready"}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {v.short}
            </button>
          ))}
        </nav>
      </div>
      <footer className={styles.footer}>
        <p>Illustrative operating architecture. Not customer data or results.</p>
        <details>
          <summary>Read the intended journey</summary>
          <p>
            An older estimate is selected from an agreed backlog and reviewed. Excluded or opted-out
            records stop. Uncertainty is held for human review. The remaining estimate waits at a
            closed consent lock. Only client approval creates passage into managed follow-up. An
            interested reply returns on a separate lower level. The original inquiry, relevant reply
            history, response context and agreed next step assemble into one packet for your sales
            team. M0 presents the modeled world only. The guided sequences are not implemented yet.
          </p>
        </details>
      </footer>
    </main>
  );
}
