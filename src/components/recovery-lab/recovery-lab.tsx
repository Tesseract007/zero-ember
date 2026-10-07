"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import {
  chapterAt,
  chapterPoses,
  chapters,
  contextLayers,
  duration,
  zones,
  type Mode,
  type SceneController,
  type SceneState,
  type Zone,
} from "./story";
import styles from "./recovery-lab.module.css";

const initial: SceneState = {
  mode: "explore",
  time: 0,
  playing: false,
  reduced: false,
  focus: null,
};
const modes: { id: Mode; title: string; caption: string }[] = [
  { id: "explore", title: "Explore", caption: "Read the landscape" },
  { id: "boundaries", title: "Boundaries", caption: "See what can proceed" },
  { id: "estimate", title: "One Estimate", caption: "Follow the complete journey" },
];

export default function RecoveryLab() {
  const host = useRef<HTMLDivElement>(null);
  const anchorRefs = useRef<Partial<Record<Zone, HTMLButtonElement>>>({});
  const controller = useRef<SceneController | null>(null);
  const [state, setState] = useState<SceneState>(initial);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const chapter = chapterAt(state.time);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          const { createRecoveryScene } = await import("./scene");
          if (cancelled) return;
          controller.current = createRecoveryScene({
            host: element,
            anchors: anchorRefs.current,
            onState: (value) => {
              if (!cancelled) setState(value);
            },
            onFailure: () => {
              if (!cancelled) {
                controller.current = null;
                setFailed(true);
                setReady(false);
              }
            },
          });
          setReady(true);
        } catch {
          if (!cancelled) {
            setFailed(true);
            setReady(false);
          }
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  const mode = (value: Mode) => {
    if (controller.current) controller.current.mode(value);
    else setState((s) => ({ ...s, mode: value, time: 0, playing: false, focus: null }));
  };
  const focus = (zone: Zone) => {
    if (controller.current) controller.current.focus(zone);
    else setState((s) => ({ ...s, focus: zone }));
  };
  const step = (direction: -1 | 1) => {
    if (controller.current) controller.current.step(direction);
    else
      setState((s) => ({
        ...s,
        time: chapterPoses[
          Math.max(0, Math.min(chapters.length - 1, chapterAt(s.time) + direction))
        ],
      }));
  };
  const reset = () => {
    if (controller.current) controller.current.reset();
    else setState((s) => ({ ...s, focus: null, time: 0 }));
  };
  const title = state.focus
    ? zones[state.focus].title
    : state.mode === "estimate"
      ? chapters[chapter].title
      : state.mode === "boundaries"
        ? "The boundary is part of the work."
        : "A considered route. A complete return.";
  const detail = state.focus
    ? zones[state.focus].detail
    : state.mode === "estimate"
      ? chapters[chapter].detail
      : state.mode === "boundaries"
        ? "Approval opens one path. Exclusions and opt-outs stop. Uncertainty stays held for human review."
        : "Most estimates remain quiet. One is considered, subject to client approval, and returned with its context if interest emerges.";
  const stepped = state.reduced || failed;

  return (
    <main className={styles.lab}>
      <header className={styles.masthead}>
        <span className={styles.wordmark}>ZERO EMBER</span>
        <span>Recovery system / Spatial study 01</span>
        <span className={styles.private}>Private prototype</span>
      </header>
      <div className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>Selection. Judgment. Continuation.</p>
          <h1>
            One estimate.
            <br />
            Its context, intact.
          </h1>
        </div>
        <p className={styles.introCopy}>
          A controlled journey from an older estimate to your sales team. Some paths continue. Some
          deliberately stop.
        </p>
      </div>
      <section className={styles.experience} aria-label="Interactive recovery system">
        <div className={styles.toolbar}>
          <div className={styles.modes} role="group" aria-label="Experience mode">
            {modes.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={state.mode === item.id}
                onClick={() => mode(item.id)}
                disabled={!ready && !failed}
              >
                <span className={styles.modeNumber}>0{index + 1}</span>
                <span>
                  {item.title}
                  <small>{item.caption}</small>
                </span>
              </button>
            ))}
          </div>
          <button
            className={styles.reset}
            type="button"
            onClick={reset}
            disabled={!ready && !failed}
          >
            <RotateCcw size={14} strokeWidth={1.5} /> Reset view
          </button>
        </div>

        <div
          className={styles.stage}
          data-mode={state.mode}
          data-chapter={chapter}
          data-ready={ready}
          data-playing={state.playing}
        >
          <div className={styles.canvasHost} ref={host}>
            {(Object.keys(zones) as Zone[]).map((zone) => (
              <button
                type="button"
                key={zone}
                hidden
                ref={(el) => {
                  if (el) anchorRefs.current[zone] = el;
                }}
                className={styles.anchor}
                onClick={() => focus(zone)}
                aria-label={`Inspect ${zones[zone].label}`}
              >
                {zones[zone].label}
              </button>
            ))}
          </div>
          {!ready && (
            <div className={styles.fallback}>
              <svg
                viewBox="0 0 1000 440"
                role="img"
                aria-label="Static recovery landscape: selected estimate, approval boundary, held paths and a bound context handoff."
              >
                <path d="M90 251 320 112 853 172 925 274 658 395 224 345Z" fill="#193b2c" />
                <path d="M111 248 322 137 497 174 369 275Z" fill="#cdd5c5" />
                <path d="m388 260 62-179 74 65-41 124Z" fill="#365448" />
                <path d="m450 81 104 85-30-20Z" fill="#10241d" />
                <path
                  d="M167 243C305 236 360 255 422 253S666 192 803 256C877 308 534 385 313 311"
                  fill="none"
                  stroke="#d58a66"
                  strokeWidth="2.5"
                />
                <path
                  d="m437 256 59-92m-48 80 116-39"
                  fill="none"
                  stroke="#829581"
                  strokeWidth="2"
                />
                <path d="m499 149-4 28m62 17 17 15" stroke="#10241d" strokeWidth="7" />
                <g
                  transform={`translate(${state.mode === "estimate" && chapter >= 5 ? "321 305" : "195 241"})`}
                >
                  <path d="m-23-5 28-12 32 14-29 16Z" fill="#d58a66" />
                  <path d="m-23-11 28-12 32 14-29 16Z" fill="#eef0e4" />
                  <path d="m-23-17 28-12 32 14-29 16Z" fill="#d8ddcd" />
                  <path d="m0-27 7-3 31 15-7 3Z" fill="#b76c47" />
                </g>
              </svg>
              <p>
                {failed
                  ? "A quiet overview. Follow each step using the controls below."
                  : "Preparing the spatial study..."}
              </p>
            </div>
          )}
          <div className={styles.stageCaption}>
            <span>
              Illustrative operating model.
              <br />
              Not customer data or results.
            </span>
            <span>
              {stepped ? "Manual journey available below" : "Drag gently to change perspective"}
              <small>Scrolling stays with the page</small>
            </span>
          </div>
        </div>

        <div className={styles.readout}>
          <div className={styles.narrative} aria-live="polite" aria-atomic="true">
            <p className={styles.eyebrow}>
              {state.mode === "estimate"
                ? `One illustrative approved path / ${String(chapter + 1).padStart(2, "0")}`
                : state.mode === "boundaries"
                  ? "Client control, made visible"
                  : "Managed recovery, not indiscriminate outreach"}
            </p>
            <h2>{title}</h2>
            <p>{detail}</p>
          </div>
          <div className={styles.controls}>
            {state.mode === "estimate" ? (
              <>
                <div className={styles.playback}>
                  {!stepped && (
                    <button
                      type="button"
                      className={styles.primary}
                      disabled={!ready}
                      onClick={() =>
                        state.playing
                          ? controller.current?.pause()
                          : state.time >= duration
                            ? controller.current?.replay()
                            : controller.current?.play()
                      }
                    >
                      {state.playing ? (
                        <Pause size={16} />
                      ) : state.time >= duration ? (
                        <RotateCcw size={16} />
                      ) : (
                        <Play size={16} />
                      )}
                      {state.playing
                        ? "Pause"
                        : state.time >= duration
                          ? "Replay"
                          : state.time > 0
                            ? "Resume journey"
                            : "Start journey"}
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.step}
                    onClick={() => step(-1)}
                    disabled={chapter === 0}
                    aria-label="Previous journey step"
                  >
                    <ArrowLeft size={17} />
                  </button>
                  <button
                    type="button"
                    className={styles.step}
                    onClick={() => step(1)}
                    disabled={chapter === chapters.length - 1}
                    aria-label="Next journey step"
                  >
                    <ArrowRight size={17} />
                  </button>
                  {stepped && chapter === chapters.length - 1 && (
                    <button type="button" className={styles.step} onClick={reset}>
                      Replay
                    </button>
                  )}
                </div>
                <p className={styles.hint}>
                  {stepped
                    ? "Step through without camera animation."
                    : "19 seconds. Dragging pauses the journey."}
                </p>
                {chapter >= 5 && (
                  <ol className={styles.packetLegend} aria-label="Context preserved in the packet">
                    {contextLayers.map((label, i) => (
                      <li key={label}>
                        <span>0{i + 1}</span>
                        {label}
                      </li>
                    ))}
                  </ol>
                )}
              </>
            ) : (
              <div
                className={styles.zoneControls}
                role="group"
                aria-label="Inspect conceptual zones"
              >
                {(state.mode === "boundaries"
                  ? (["decision", "excluded", "review"] as Zone[])
                  : (["backlog", "decision", "followup", "handoff"] as Zone[])
                ).map((zone) => (
                  <button
                    type="button"
                    key={zone}
                    aria-pressed={state.focus === zone}
                    onClick={() => focus(zone)}
                    disabled={!ready && !failed}
                  >
                    {zones[zone].label}
                    <ArrowRight size={14} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
      <footer className={styles.footer}>
        <span>Nothing proceeds merely because it can.</span>
        <span>Prototype only / No customer records / No live outreach</span>
      </footer>
    </main>
  );
}
