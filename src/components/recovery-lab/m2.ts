export const journeyDuration = 42;
export const approvalGate = 16.5;

export const journeyStages = [
  {
    id: "archive",
    at: 0,
    inspect: 2.8,
    label: "Archive",
    title: "One possibility, brought forward.",
    detail:
      "One illustrative estimate is selected from stored history. The rest of the archive stays in place.",
  },
  {
    id: "review",
    at: 3.5,
    inspect: 6.8,
    label: "Review",
    title: "Considered before it continues.",
    detail:
      "This example is eligible after review. Excluded records stop; uncertainty remains held for human judgment.",
  },
  {
    id: "approach",
    at: 8.5,
    inspect: 11.8,
    label: "Threshold",
    title: "Eligibility reaches a limit.",
    detail:
      "The same estimate reaches a closed threshold. There is no connected route into correspondence.",
  },
  {
    id: "consent",
    at: 12,
    inspect: 16.5,
    label: "Consent",
    title: "Eligible is not permission.",
    detail:
      "The estimate waits. Only your explicit simulation can demonstrate how client approval creates passage. No real outreach is authorized.",
  },
  {
    id: "permission",
    at: 16.5,
    inspect: 19.3,
    label: "Passage",
    title: "Permission changes what is possible.",
    detail:
      "Illustrative approval withdraws the pins, separates the leaves and deploys the missing span. Only then can this estimate cross.",
  },
  {
    id: "followup",
    at: 20.5,
    inspect: 23.4,
    label: "Follow-up",
    title: "One conversation, carefully managed.",
    detail:
      "The approved estimate passes through coordinated correspondence spaces. This is a local illustration, not a sending operation.",
  },
  {
    id: "reply",
    at: 26,
    inspect: 29.3,
    label: "Reply",
    title: "If interest returns.",
    detail:
      "In this hypothetical positive-response scenario, a distinct reply returns below the outbound work. A response is never guaranteed.",
  },
  {
    id: "context",
    at: 30.5,
    inspect: 34.2,
    label: "Context",
    title: "A reply becomes a complete handoff.",
    detail:
      "Original inquiry. Relevant reply history. Relevant response context. Agreed next step. Four distinct layers register and bind together.",
  },
  {
    id: "handoff",
    at: 36.5,
    inspect: 39.3,
    label: "Handoff",
    title: "Returned to your sales team.",
    detail:
      "One bound package settles into the terminal receiving court. The context stays together; the next conversation belongs to people.",
  },
  {
    id: "complete",
    at: 41.5,
    inspect: 42,
    label: "Resolved",
    title: "Context intact. Ready for people.",
    detail:
      "An illustrative qualified handoff, not a promised sale. The package remains here until you replay, reset or leave the journey.",
  },
] as const;
export type JourneyStage = (typeof journeyStages)[number]["id"];
export type JourneySnapshot = {
  time: number;
  stage: JourneyStage;
  playing: boolean;
  approved: boolean;
  waiting: boolean;
  completed: boolean;
  reduced: boolean;
};

// This is the only narrative clock. Permission is an input, never a time event.
// Seeking can inspect an authorized story, but cannot manufacture authorization.
export class JourneyModel {
  time = 0;
  approved = false;
  playing = false;
  reduced: boolean;
  private lastEmission = "";
  constructor(
    reduced: boolean,
    private changed: (state: JourneySnapshot) => void,
  ) {
    this.reduced = reduced;
  }
  get state(): JourneySnapshot {
    const waiting = !this.approved && this.time >= approvalGate;
    return {
      time: this.time,
      stage: waiting
        ? "consent"
        : (journeyStages.findLast((s) => this.time >= s.at)?.id ?? "archive"),
      playing: this.playing,
      approved: this.approved,
      waiting,
      completed: this.time >= journeyDuration,
      reduced: this.reduced,
    };
  }
  private emit(force = false) {
    const s = this.state;
    const key = `${Math.floor(this.time * 5)}:${s.stage}:${s.playing}:${s.approved}:${s.reduced}`;
    if (force || key !== this.lastEmission) {
      this.lastEmission = key;
      this.changed(s);
    }
  }
  reset(play = false) {
    this.time = 0;
    this.approved = false;
    this.playing = play && !this.reduced;
    this.emit(true);
  }
  advance(delta: number) {
    if (!this.playing || this.reduced || !Number.isFinite(delta)) return;
    this.time = Math.min(
      this.approved ? journeyDuration : approvalGate,
      this.time + Math.max(0, delta),
    );
    if (this.state.waiting || this.time === journeyDuration) this.playing = false;
    this.emit();
  }
  pause() {
    this.playing = false;
    this.emit(true);
  }
  play() {
    if (this.reduced || this.state.waiting) return;
    if (this.time >= journeyDuration) {
      this.reset(true);
      return;
    }
    this.playing = true;
    this.emit(true);
  }
  approve() {
    if (!this.state.waiting) return;
    this.approved = true;
    this.playing = !this.reduced;
    // Static viewing shows the completed permission transformation, not a half-open gate.
    if (this.reduced) this.time = 19.3;
    this.emit(true);
  }
  seek(time: number) {
    if (!Number.isFinite(time)) return;
    if (time < approvalGate) this.approved = false;
    this.time = Math.max(0, Math.min(time, this.approved ? journeyDuration : approvalGate));
    this.playing = false;
    this.emit(true);
  }
  next() {
    if (this.state.waiting || this.state.completed) return;
    const next = journeyStages.find((s) => s.inspect > this.time + 0.01);
    this.seek(next?.inspect ?? journeyDuration);
  }
  preference(reduced: boolean) {
    this.reduced = reduced;
    if (reduced) this.playing = false;
    this.emit(true);
  }
}

export const ease = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const beat = (time: number, start: number, end: number) =>
  ease((time - start) / (end - start));
export const windowBeat = (time: number, a: number, b: number, c: number, d: number) =>
  beat(time, a, b) * (1 - beat(time, c, d));
export const journeyPermission = (time: number, approved: boolean) =>
  approved ? beat(time, 16.5, 19.1) : 0;
