export const views = [
  {
    id: "hero",
    title: "The complete atelier",
    short: "Overview",
    position: [-8.8, -18.5, 12.5],
    target: [-0.1, 0.15, 1.5],
    detail: "One route out. A separate return. Permission is built into the architecture.",
  },
  {
    id: "archive",
    title: "Archive Field",
    short: "Archive",
    position: [-9, -5, 6.5],
    target: [-4.1, 1.7, 1.45],
    detail:
      "Quiet folios rest on stepped stone terraces. One estimate is set apart for considered review.",
  },
  {
    id: "review",
    title: "Review Works",
    short: "Review",
    position: [-7, -6.7, 4.9],
    target: [-2.3, 0.15, 1.85],
    detail:
      "A reading terrace, a held record and a closed exclusion recess. Human judgment determines what can continue.",
  },
  {
    id: "consent",
    title: "Consent Lock",
    short: "Consent",
    position: [-3.9, -8.5, 6.7],
    target: [0.4, 0.9, 2.18],
    detail:
      "Pins hold interlocking leaves closed. The bridge is stowed. Client approval must create passage.",
  },
  {
    id: "relay",
    title: "Managed Follow-up Relay",
    short: "Follow-up",
    position: [9.5, -6.1, 7.1],
    target: [3.45, 1.6, 2.9],
    detail:
      "Three sheltered correspondence spaces share one carved terrace. Managed follow-up begins only beyond client approval.",
  },
  {
    id: "return",
    title: "The return layer",
    short: "Return",
    position: [8, -8, 4.3],
    target: [2.5, -0.75, 1.2],
    detail:
      "Below the outbound work, an interested reply has a physically distinct way back toward context assembly.",
  },
  {
    id: "context",
    title: "Context Loom",
    short: "Context",
    position: [2.5, -9.6, 5.7],
    target: [-1.45, -2.3, 0.9],
    detail:
      "Original inquiry, relevant reply history, response context and agreed next step. Four layers, one bound handoff.",
  },
  {
    id: "dock",
    title: "Your sales team",
    short: "Sales dock",
    position: [-8.4, -8.6, 4.7],
    target: [-3.7, -2.6, 0.95],
    detail:
      "An open receiving court for one complete context package. The journey ends with your sales team, with no onward processing route.",
  },
] as const;
export type ViewId = (typeof views)[number]["id"];
export type AtelierController = { view(id: ViewId): void; reset(): void; dispose(): void };
