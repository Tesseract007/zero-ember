import type { Metadata } from "next";
import SynthesisViewer from "@/components/synthesis-lab/viewer";

export const metadata: Metadata = {
  title: "The Register Court | Zero Ember Architectural Synthesis",
  description: "An isolated architectural synthesis for the Recovery Atelier.",
  robots: { index: false, follow: false },
};

export default function RecoverySynthesisLab() {
  return <SynthesisViewer />;
}
