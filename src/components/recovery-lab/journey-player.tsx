import type { RefObject } from "react";
import { Pause, Play, RotateCcw, ArrowRight } from "lucide-react";
import { journeyStages, journeyDuration, approvalGate, type JourneySnapshot } from "./m2";
import type { M1Controller } from "./m1";
import styles from "./recovery-lab.module.css";

export function JourneyPlayer({
  state,
  controller,
}: {
  state: JourneySnapshot;
  controller: RefObject<M1Controller | null>;
}) {
  return (
    <div className={styles.journeyPlayer}>
      <div className={styles.journeyProgress}>
        <progress
          aria-label="One Estimate authored sequence progress"
          max={journeyDuration}
          value={state.time}
        />
        <span>
          {String(Math.floor(state.time)).padStart(2, "0")} / {journeyDuration}s
          {state.waiting ? " · Waiting for your decision" : state.completed ? " · Complete" : ""}
        </span>
      </div>
      <div className={styles.journeyActions} role="group" aria-label="One Estimate playback">
        {!state.reduced && (
          <button
            type="button"
            disabled={state.waiting}
            onClick={() =>
              state.playing ? controller.current?.journeyPause() : controller.current?.journeyPlay()
            }
          >
            {state.playing ? (
              <Pause size={14} aria-hidden="true" />
            ) : (
              <Play size={14} aria-hidden="true" />
            )}
            {state.playing ? "Pause journey" : state.completed ? "Play again" : "Play journey"}
          </button>
        )}
        <button type="button" onClick={() => controller.current?.journeyReplay()}>
          <RotateCcw size={13} aria-hidden="true" />
          Replay
        </button>
        <label>
          Inspect stage
          <select
            aria-label="Inspect journey stage"
            value={state.stage}
            onChange={(event) => {
              const stage = journeyStages.find((s) => s.id === event.target.value);
              if (stage) controller.current?.journeySeek(stage.inspect);
            }}
          >
            {journeyStages.map((s) => (
              <option key={s.id} value={s.id} disabled={!state.approved && s.at >= approvalGate}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        {state.reduced && (
          <button
            type="button"
            disabled={state.waiting || state.completed}
            onClick={() => controller.current?.journeyNext()}
          >
            Next stage <ArrowRight size={14} aria-hidden="true" />
          </button>
        )}
        {state.waiting && (
          <button
            className={styles.simulate}
            type="button"
            onClick={() => controller.current?.journeyApprove()}
          >
            Simulate client approval <ArrowRight size={14} aria-hidden="true" />
          </button>
        )}
      </div>
      <p className={styles.journeyDisclaimer}>
        {state.waiting
          ? "Fictional demonstration only. This button authorizes no real contact."
          : "One illustrative scenario. No customer data, sending operation or promised outcome."}
      </p>
    </div>
  );
}
