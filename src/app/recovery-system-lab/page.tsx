import type { Metadata } from "next";
import RecoveryLab from "@/components/recovery-lab/recovery-lab";

export const metadata: Metadata = {
  title: "Recovery System Lab | Zero Ember",
  description:
    "An illustrative spatial study of one estimate, client control and context-preserving handoff.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: "/recovery-system-lab" },
  openGraph: { title: "Recovery System Lab | Zero Ember", url: "/recovery-system-lab" },
};

export default function RecoverySystemLabPage() {
  return <RecoveryLab />;
}
