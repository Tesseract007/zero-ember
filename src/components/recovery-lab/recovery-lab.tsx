"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, RotateCcw, Move, Pause, Play, Plus, Minus } from "lucide-react";
import { views, type ViewId } from "./views";
import { boundarySteps, type M1Controller, type M1Snapshot, type Quality } from "./m1";
import styles from "./recovery-lab.module.css";
import { contextDetail, journeyDuration, journeyStages, type JourneySnapshot } from "./m2";
import { JourneyPlayer } from "./journey-player";

export default function RecoveryLab() {
  const host = useRef<HTMLDivElement>(null),
    interaction = useRef<HTMLDivElement>(null),
    annotations = useRef<HTMLDivElement>(null),
    controller = useRef<M1Controller | null>(null);
  const [state, setState] = useState<M1Snapshot>({
    mode: "explore",
    view: "hero",
    boundary: null,
    condition: "idle",
    playing: false,
    completed: false,
    approved: false,
    reduced: false,
    ambient: true,
  });
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [journey, setJourney] = useState<JourneySnapshot>({
    time: 0,
    stage: "archive",
    playing: false,
    approved: false,
    waiting: false,
    completed: false,
    reduced: false,
  });
  const inJourney = state.mode === "estimate";
  const journeyChapter = journeyStages.find((s) => s.id === journey.stage)!;
  const [detail, setDetail] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const selected = views.find((v) => v.id === state.view) ?? views[0];
  const chapter = state.mode === "boundaries" && boundarySteps.find((s) => s.id === state.boundary);
  useEffect(() => {
    const el = host.current;
    const surface = interaction.current;
    const labels = annotations.current;
    if (!el || !surface || !labels) return;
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
            annotations: labels,
            onState: (next) => {
              if (!cancelled) setState(next);
            },
            onJourney: (next) => {
              if (!cancelled) setJourney(next);
            },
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
    controller.current?.view(id);
  }
  function retry() {
    controller.current?.dispose();
    setStatus("loading");
    setDetail("loading");
    setAttempt((v) => v + 1);
  }
  return (
    <main
      className={styles.lab}
      id="main"
      data-milestone="v3-m2"
      data-ready={status === "ready"}
      data-view={state.view}
      data-mode={state.mode}
      data-condition={state.condition}
      data-playing={state.playing}
      data-reduced={state.reduced}
    >
      <header className={styles.masthead}>
        <Link href="/" className={styles.wordmark}>
          ZERO EMBER <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <span>Recovery System Lab</span>
        <span className={styles.private}>
          V3 / M2 <span>Private narrative study</span>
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
            <button
              type="button"
              aria-pressed={state.mode === "explore"}
              onClick={() => controller.current?.mode("explore")}
              disabled={status !== "ready"}
            >
              Explore
            </button>
            <button
              type="button"
              aria-pressed={state.mode === "boundaries"}
              onClick={() => controller.current?.mode("boundaries")}
              disabled={status !== "ready"}
            >
              Boundaries
            </button>
            <button
              type="button"
              disabled={status !== "ready"}
              aria-pressed={inJourney}
              onClick={() => controller.current?.mode("estimate")}
            >
              One Estimate <small>M2</small>
            </button>
            <span>
              {state.reduced
                ? "Reduced motion. Inspect each condition at your own pace."
                : inJourney
                  ? `${journeyDuration} seconds of authored motion. Client approval is never automatic.`
                  : state.mode === "explore"
                    ? "Local readiness. The permission threshold stays closed."
                    : "A 20-second discovery. Pause or inspect any condition."}
            </span>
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
          <div ref={annotations} className={styles.annotations} aria-hidden="true">
            <span hidden data-anchor="ZE_ANCHOR_REVIEW_EXCLUDED" data-kind="excluded">
              No onward path
            </span>
            <span hidden data-anchor="ZE_ANCHOR_REVIEW_HUMAN" data-kind="held">
              Held for judgment
            </span>
            <span hidden data-anchor="ZE_ANCHOR_CONSENT_STOP" data-kind="consent">
              {state.approved ? "Illustrative approval only" : "Eligible. Not approved."}
            </span>
            <span hidden data-anchor="ZE_ANCHOR_RETURN_REPLY" data-kind="return">
              Separate return
            </span>
            <span hidden data-anchor="ZE_ANCHOR_CONTEXT_ASSEMBLY" data-kind="context">
              One bound handoff
            </span>
          </div>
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
                <Move size={14} aria-hidden="true" />{" "}
                {inJourney
                  ? "Authored camera. Return to Explore to orbit."
                  : "Drag gently to inspect"}
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                title="Zoom in"
                disabled={inJourney}
                onClick={(event) => controller.current?.zoom(-1, event.detail === 0)}
              >
                <Plus size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                title="Zoom out"
                disabled={inJourney}
                onClick={(event) => controller.current?.zoom(1, event.detail === 0)}
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              {state.mode === "explore" && !state.reduced && (
                <button type="button" onClick={() => controller.current?.ambient()}>
                  {state.ambient ? (
                    <Pause size={13} aria-hidden="true" />
                  ) : (
                    <Play size={13} aria-hidden="true" />
                  )}
                  {state.ambient ? "Pause world" : "Resume world"}
                </button>
              )}
              <button type="button" onClick={() => controller.current?.reset()}>
                <RotateCcw size={14} aria-hidden="true" />{" "}
                {inJourney ? "Reset journey" : "Reset view"}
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
          <h2>
            {inJourney
              ? journeyChapter.title
              : state.approved
                ? "Passage, by permission."
                : chapter
                  ? chapter.title
                  : selected.title}
          </h2>
          <p>
            {inJourney
              ? journey.stage === "context" && !journey.reduced
                ? contextDetail(journey.time)
                : journeyChapter.detail
              : state.approved
                ? "Illustrative client approval opens the leaves and connects the gap. No record moves and no real outreach is authorized."
                : chapter
                  ? chapter.detail
                  : selected.detail}
          </p>
        </div>
        {inJourney && <JourneyPlayer state={journey} controller={controller} />}
        {state.mode === "boundaries" && (
          <div className={styles.boundaryTools}>
            <div className={styles.conditions} role="group" aria-label="Boundary conditions">
              {boundarySteps.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={state.boundary === s.id}
                  onClick={() => controller.current?.boundary(s.id)}
                >
                  {s.short}
                </button>
              ))}
            </div>
            <div className={styles.playback} role="group" aria-label="Boundary playback">
              {!state.reduced && (
                <button
                  type="button"
                  onClick={() =>
                    state.playing ? controller.current?.pause() : controller.current?.play()
                  }
                >
                  {state.playing ? (
                    <Pause size={13} aria-hidden="true" />
                  ) : (
                    <Play size={13} aria-hidden="true" />
                  )}
                  {state.playing ? "Pause" : state.completed ? "Play again" : "Play"}
                </button>
              )}
              <button type="button" onClick={() => controller.current?.replay()}>
                <RotateCcw size={13} aria-hidden="true" />
                Replay
              </button>
              <button
                type="button"
                aria-pressed={state.approved}
                className={styles.permission}
                onClick={() => controller.current?.approval(!state.approved)}
              >
                {state.approved ? "Restore closed threshold" : "Show illustrative approval"}
              </button>
            </div>
          </div>
        )}
        {!inJourney && (
          <nav className={styles.views} aria-label="Eight inspection views">
            {views.map((v, index) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={state.view === v.id}
                onClick={() => inspect(v.id)}
                disabled={status !== "ready"}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                {v.short}
              </button>
            ))}
          </nav>
        )}
      </div>
      <footer className={styles.footer}>
        <p>Illustrative operating architecture. Not customer data or results.</p>
        <label className={styles.quality}>
          Rendering
          <select
            defaultValue="auto"
            onChange={(event) =>
              controller.current?.quality(event.target.value as Quality | "auto")
            }
            disabled={status !== "ready"}
            aria-label="Rendering quality"
          >
            <option value="auto">Auto</option>
            <option value="high">High</option>
            <option value="balanced">Balanced</option>
            <option value="reduced">Reduced</option>
          </select>
        </label>
        <details>
          <summary>Read the intended journey</summary>
          <p>
            An older estimate is selected from an agreed backlog and reviewed. Excluded or opted-out
            records stop. Uncertainty is held for human review. The remaining estimate waits at a
            closed consent lock. Only client approval creates passage into managed follow-up. An
            interested reply returns on a separate lower level. The original inquiry, relevant reply
            history, response context and agreed next step assemble into one packet for your sales
            team. One Estimate follows a hypothetical eligible case, with an explicit simulated
            approval stop and a conditional interested reply. Replay, Reset and leaving the mode
            restore the closed threshold. No real permission is granted and no customer operation
            occurs.
          </p>
        </details>
      </footer>
    </main>
  );
}
