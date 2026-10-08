export type Mode = "explore" | "boundaries" | "estimate";
export type Zone = "backlog" | "decision" | "excluded" | "review" | "followup" | "handoff";

export const chapters = [
  {
    time: 0,
    title: "Older estimate",
    detail: "One opportunity is selected from an agreed backlog. The rest remain quiet.",
  },
  {
    time: 2.5,
    title: "Under review",
    detail: "The original context is considered before anyone is contacted.",
  },
  {
    time: 5,
    title: "Awaiting client approval",
    detail:
      "A deliberate stop. Records, exclusions, channels and messaging remain under client control.",
  },
  {
    time: 8.5,
    title: "Approved follow-up",
    detail:
      "For this illustrative path, the client approves continuation. The same estimate moves forward.",
  },
  {
    time: 12.3,
    title: "Interested reply",
    detail:
      "The conversation changes direction. Interest returns to the business, not into another outbound sequence.",
  },
  {
    time: 14.7,
    title: "Context comes together",
    detail:
      "The original inquiry, relevant history, response context and agreed next step are kept together.",
  },
  {
    time: 19,
    title: "Returned with context",
    detail: "One bound handoff reaches your sales team. Your team takes the next conversation.",
  },
  {
    time: 22.4,
    title: "Back with your team",
    detail:
      "The recovery journey ends here. This illustrates the process, not a promised response or customer result.",
  },
] as const;

export const zones: Record<Zone, { label: string; title: string; detail: string }> = {
  backlog: {
    label: "Agreed backlog",
    title: "Selection, not volume.",
    detail:
      "Older estimates begin in a quiet field. Inclusion in a backlog is not permission to contact someone.",
  },
  decision: {
    label: "Client decision",
    title: "Continuation is a decision.",
    detail:
      "Client-approved records, exclusions, channels, messaging and handoff rules define what can proceed.",
  },
  excluded: {
    label: "Exclusions / opt-outs",
    title: "Some routes end here.",
    detail:
      "Excluded records and opt-outs do not enter follow-up. The stop is part of the system, not a failure.",
  },
  review: {
    label: "Human review",
    title: "Uncertainty stays held.",
    detail:
      "Missing or unclear context is held for human review. It does not silently become approval.",
  },
  followup: {
    label: "Approved follow-up",
    title: "Only the agreed route.",
    detail:
      "The selected estimate continues within the client-approved scope. A reply is possible, never guaranteed.",
  },
  handoff: {
    label: "Your sales team",
    title: "Context travels with it.",
    detail:
      "Relevant inquiry and reply context stay bound to the agreed next step. Your CRM and sales team remain yours.",
  },
};

export const contextLayers = [
  "Original inquiry",
  "Relevant reply history",
  "Relevant response context",
  "Agreed next step",
];
export const duration = 23.6;
// Resolved poses keep manually stepped and reduced-motion chapters meaningful.
export const chapterPoses = [0, 4.9, 8.4, 12.25, 14.65, 18.8, 22.3, duration];
export const chapterAt = (time: number) =>
  Math.max(
    0,
    chapters.findLastIndex((chapter) => time >= chapter.time),
  );

export type SceneState = {
  mode: Mode;
  time: number;
  playing: boolean;
  reduced: boolean;
  focus: Zone | null;
};
export type SceneController = {
  mode: (mode: Mode) => void;
  play: () => void;
  pause: () => void;
  replay: () => void;
  step: (direction: -1 | 1) => void;
  focus: (zone: Zone) => void;
  reset: () => void;
  dispose: () => void;
};
