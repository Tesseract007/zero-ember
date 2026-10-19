import type { Metadata } from "next";
import DirectionViewer from "@/components/direction-lab/viewer";

export const metadata: Metadata = {
  title: "Visual Direction Studies | Zero Ember",
  description: "Three isolated architectural studies for the Recovery Atelier.",
  robots: { index: false, follow: false },
};

export default function RecoveryDirectionLab() {
  return <DirectionViewer />;
}
