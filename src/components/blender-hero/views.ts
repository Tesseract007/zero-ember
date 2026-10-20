export type View = {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  note: string;
};
export const views: View[] = [
  {
    id: "overview",
    label: "Whole instrument",
    position: [8.4, 8.9, 13.2],
    target: [0.1, 2.15, 0],
    note: "Permission above. A separate arrival below. Four contributions held together.",
  },
  {
    id: "opposite",
    label: "Opposite",
    position: [-12, 10, 14],
    target: [0.1, 2.15, 0],
    note: "The split mineral shells frame an open, supported registration instrument.",
  },
  {
    id: "rear",
    label: "Rear",
    position: [9, 9, -16],
    target: [0.1, 2.15, 0],
    note: "Curved shells, structural returns and recessed bearing connections continue around the back.",
  },
  {
    id: "overhead",
    label: "Elevated",
    position: [4, 21, 5],
    target: [0.1, 1.6, 0],
    note: "The higher permission gap and lower inbound channel remain physically separate.",
  },
  {
    id: "surface",
    label: "Shell + finish",
    position: [5.2, 6.6, 5.6],
    target: [0.9, 3.8, -1.05],
    note: "Honed mineral, a recessed enamel lining and a narrow structural joint.",
  },
  {
    id: "bearings",
    label: "Bearings",
    position: [-3.7, 3.5, 5.4],
    target: [0.15, 1.85, 0.13],
    note: "Four independent collars remain on one fixed spine. Each leaf has its own carrier and registration guide.",
  },
  {
    id: "consent",
    label: "Consent",
    position: [-8.5, 6.2, 7.5],
    target: [-3.45, 2.35, -1.28],
    note: "A real gap, locked leaves and a stowed span. Only the explicit illustration opens the passage.",
  },
  {
    id: "return",
    label: "Lower return",
    position: [8.8, 5.8, 8.3],
    target: [3.45, 1.1, 0.4],
    note: "A reply arrives on its own lower channel and ends at the Context receiver.",
  },
  {
    id: "context",
    label: "Context",
    position: [5.8, 5.0, 7.8],
    target: [1.4, 1.75, 0.2],
    note: "Distinct information leaves register, settle and receive two supported copper bindings.",
  },
];
