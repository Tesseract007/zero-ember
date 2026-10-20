import type { Point } from "./geometry";

export type View = { id: string; label: string; position: Point; target: Point; note: string };
export const views: View[] = [
  {
    id: "overview",
    label: "Whole atelier",
    position: [21, 16, 27],
    target: [0, 2.6, 0],
    note: "A higher passage for approved correspondence. A lower return into preserved context. One terminal court for people.",
  },
  {
    id: "archive",
    label: "Archive + review",
    position: [-13, 8.3, 13],
    target: [-5.3, 2.6, -1.1],
    note: "Stored history stays in place. The reading surface has a held position and a separate, terminal exclusion recess.",
  },
  {
    id: "consent",
    label: "Consent",
    position: [-10, 9.4, -12],
    target: [-0.65, 3.35, -3.1],
    note: "The upper passage is physically missing. Pins, interlocking leaves and a stowed span remain closed until illustrative approval.",
  },
  {
    id: "followup",
    label: "Correspondence",
    position: [15, 9, 8],
    target: [5.6, 3.8, -3.2],
    note: "Three sheltered correspondence spaces share one elevated terrace. Local readiness is illustrative, never live sending.",
  },
  {
    id: "return",
    label: "Return + context",
    position: [13, 10.2, 17],
    target: [3, 1.6, 1.65],
    note: "A distinct lower route arrives from correspondence and turns inward to Context. It cannot reconnect to the Archive.",
  },
  {
    id: "context",
    label: "Context chamber",
    position: [8.7, 6.9, 11.5],
    target: [1.8, 2.7, 2.15],
    note: "Four differentiated information leaves share a supported spine. Local registration prepares the chamber; the complete assembly journey is deferred.",
  },
  {
    id: "sales",
    label: "Your sales team",
    position: [0.5, 8.8, 1.0],
    target: [-4.4, 1.25, 3.6],
    note: "A calm receiving court ends the route. The next conversation belongs to your sales team. There is no onward mechanism or promised sale.",
  },
  {
    id: "opposite",
    label: "Opposite",
    position: [-24, 17, 26],
    target: [0, 2.6, 0],
    note: "The opposite approach reveals the human receiving court, the Review recesses and the open interval beneath correspondence.",
  },
  {
    id: "reverse",
    label: "Reverse",
    position: [-20, 12.7, -24],
    target: [0, 2.4, 0],
    note: "Rear buttresses, shell returns and recessed joints are part of the same load-bearing architecture.",
  },
  {
    id: "rear",
    label: "Rear",
    position: [2, 15, -32],
    target: [0, 2.4, 0],
    note: "The closed permission leaves face an actual interruption between the two grounded terraces.",
  },
  {
    id: "overhead",
    label: "Elevated",
    position: [9, 29, 9],
    target: [0, 1.8, 0],
    note: "The open central void separates the interrupted outbound terrace from the lower inbound route and terminal court.",
  },
];
