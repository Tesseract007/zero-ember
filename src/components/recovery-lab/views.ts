export const views = [
  {
    id: "hero",
    title: "The complete atelier",
    short: "Overview",
    position: [-10, -19, 10],
    target: [-0.1, 0, 1.2],
    detail: "One route out. A separate return. Permission is built into the architecture.",
  },
  {
    id: "archive",
    title: "Archive Field",
    short: "Archive",
    position: [-9, -5, 6.5],
    target: [-4.1, 1.7, 1.3],
    detail:
      "Stepped record racks keep the backlog quiet. One identifiable cartridge can be extracted for review.",
  },
  {
    id: "review",
    title: "Review Works",
    short: "Review",
    position: [-7, -6.7, 4.9],
    target: [-2.3, 0, 1.6],
    detail:
      "A reading terrace, a held record and a closed exclusion recess. Human judgment determines what can continue.",
  },
  {
    id: "consent",
    title: "Consent Lock",
    short: "Consent",
    position: [-7.9, -3.7, 4.8],
    target: [0.05, 0.88, 2.45],
    detail:
      "Pins hold interlocking leaves closed. The bridge is stowed. Client approval must create passage.",
  },
  {
    id: "relay",
    title: "Managed Follow-up Relay",
    short: "Follow-up",
    position: [9, -5.2, 5.8],
    target: [3.45, 1.6, 2.5],
    detail:
      "Three recessed correspondence bays share one elevated terrace. Managed follow-up begins only beyond client approval.",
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
    position: [4.4, -8.4, 5.7],
    target: [0, -2.1, 1.25],
    detail:
      "Original inquiry, relevant reply history, response context and agreed next step. Four layers, one bound handoff.",
  },
  {
    id: "dock",
    title: "Your sales team",
    short: "Sales dock",
    position: [-8.4, -8.6, 4.7],
    target: [-3.6, -2.9, 1],
    detail:
      "An open receiving court for one complete context package. The journey ends with your sales team, with no onward processing route.",
  },
] as const;
export type ViewId = (typeof views)[number]["id"];
export type AtelierController = { view(id: ViewId): void; reset(): void; dispose(): void };
