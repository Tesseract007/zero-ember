import type { ViewId } from "./views";

export type AtelierMode = "explore" | "boundaries" | "estimate";
export type BoundaryId = "overview" | "excluded" | "held" | "consent" | "relationships";
export type Quality = "high" | "balanced" | "reduced";
export type Condition =
  | "idle"
  | "inspecting"
  | "excluded"
  | "held-for-review"
  | "eligible-not-approved"
  | "illustrative-approval";

export const boundarySteps = [
  {
    id: "overview",
    start: 0,
    view: "hero",
    short: "The whole system",
    title: "Permission has a place.",
    detail:
      "Review, a closed threshold and a separate return are different parts of the same world.",
    condition: "inspecting",
  },
  {
    id: "excluded",
    start: 3,
    view: "review",
    short: "Exclusions",
    title: "A deliberate end.",
    detail: "Excluded records and opt-outs reach a blind recess. There is no route into follow-up.",
    condition: "excluded",
  },
  {
    id: "held",
    start: 7,
    view: "review",
    short: "Human hold",
    title: "Uncertainty stays here.",
    detail:
      "A separate alcove holds the record for human judgment. Waiting never becomes permission.",
    condition: "held-for-review",
  },
  {
    id: "consent",
    start: 11,
    view: "consent",
    short: "Client approval",
    title: "Eligible is not approved.",
    detail:
      "The leaves are locked and the bridge is stowed. Only explicit client approval creates passage.",
    condition: "eligible-not-approved",
  },
  {
    id: "relationships",
    start: 16,
    view: "hero",
    short: "Distinct directions",
    title: "One way out. A separate way back.",
    detail:
      "Approved correspondence sits above the return. Context reaches a receiving court with no onward route.",
    condition: "inspecting",
  },
] as const;

export const boundaryDuration = 20;
export const stepAt = (time: number) =>
  boundarySteps.findLast((step) => time >= step.start) ?? boundarySteps[0];

export type M1Snapshot = {
  mode: AtelierMode;
  view: ViewId;
  boundary: BoundaryId | null;
  condition: Condition;
  playing: boolean;
  completed: boolean;
  approved: boolean;
  reduced: boolean;
  ambient: boolean;
};

// Business conditions are discrete. Presentation samples their stable state.
// No clock transition can grant approval or release a held/excluded record.
export class M1Model {
  time = 0;
  state: M1Snapshot;
  private readonly changed: (state: M1Snapshot) => void;

  constructor(reduced: boolean, changed: (state: M1Snapshot) => void) {
    this.changed = changed;
    this.state = {
      mode: "explore",
      view: "hero",
      boundary: null,
      condition: "idle",
      playing: false,
      completed: false,
      approved: false,
      reduced,
      ambient: !reduced,
    };
  }

  private update(patch: Partial<M1Snapshot>) {
    this.state = { ...this.state, ...patch };
    this.changed({ ...this.state });
  }

  explore() {
    this.time = 0;
    this.update({
      mode: "explore",
      view: "hero",
      boundary: null,
      condition: "idle",
      playing: false,
      completed: false,
      approved: false,
    });
  }

  boundaries() {
    this.time = 0;
    this.update({
      mode: "boundaries",
      view: "hero",
      boundary: "overview",
      condition: "inspecting",
      playing: !this.state.reduced,
      completed: false,
      approved: false,
    });
  }

  estimate() {
    this.time = 0;
    this.update({
      mode: "estimate",
      view: "archive",
      boundary: null,
      condition: "inspecting",
      playing: false,
      completed: false,
      approved: false,
    });
  }

  inspect(view: ViewId) {
    this.update({
      view,
      boundary: null,
      condition: view === "consent" ? "eligible-not-approved" : "inspecting",
      playing: false,
      approved: false,
    });
  }

  select(id: BoundaryId) {
    const step = boundarySteps.find((s) => s.id === id)!;
    this.time = step.start;
    this.update({
      mode: "boundaries",
      view: step.view,
      boundary: id,
      condition: step.condition,
      playing: false,
      completed: false,
      approved: false,
    });
  }

  advance(delta: number) {
    if (!this.state.playing || this.state.reduced || this.state.mode !== "boundaries") return;
    this.time = Math.min(boundaryDuration, this.time + Math.max(0, delta));
    const step = stepAt(this.time);
    if (this.state.boundary !== step.id)
      this.update({
        boundary: step.id,
        view: step.view,
        condition: step.condition,
        approved: false,
      });
    if (this.time === boundaryDuration) this.update({ playing: false, completed: true });
  }

  pause() {
    if (this.state.playing) this.update({ playing: false });
  }

  play() {
    if (this.state.reduced || this.state.mode !== "boundaries") return;
    if (this.state.completed) {
      this.boundaries();
      return;
    }
    const step = stepAt(this.time);
    this.update({
      boundary: step.id,
      view: step.view,
      condition: step.condition,
      approved: false,
      playing: true,
    });
  }

  approval(approved: boolean) {
    this.time = 11;
    this.update({
      mode: "boundaries",
      view: "consent",
      boundary: "consent",
      playing: false,
      completed: false,
      approved,
      condition: approved ? "illustrative-approval" : "eligible-not-approved",
    });
  }

  toggleAmbient() {
    if (!this.state.reduced) this.update({ ambient: !this.state.ambient });
  }

  preference(reduced: boolean) {
    this.update({ reduced, ambient: !reduced, playing: reduced ? false : this.state.playing });
  }

  reset() {
    this.time = 0;
    if (this.state.mode === "boundaries") {
      this.update({
        view: "hero",
        boundary: "overview",
        condition: "inspecting",
        playing: false,
        completed: false,
        approved: false,
        ambient: !this.state.reduced,
      });
    } else
      this.update({
        boundary: null,
        condition: this.state.view === "hero" ? "idle" : "inspecting",
        playing: false,
        completed: false,
        approved: false,
        ambient: !this.state.reduced,
      });
  }
}

export type M1Controller = {
  view(id: ViewId): void;
  zoom(direction: -1 | 1, immediate?: boolean): void;
  mode(mode: AtelierMode): void;
  boundary(id: BoundaryId): void;
  play(): void;
  pause(): void;
  replay(): void;
  approval(approved: boolean): void;
  ambient(): void;
  quality(quality: Quality | "auto"): void;
  reset(): void;
  journeyPlay(): void;
  journeyPause(): void;
  journeyReplay(): void;
  journeySeek(time: number): void;
  journeyNext(): void;
  journeyApprove(): void;
  dispose(): void;
};
