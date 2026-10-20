import type { Metadata } from "next";
import BlenderHeroViewer from "@/components/blender-hero/viewer";
export const metadata: Metadata = {
  title: "The Concordance | Zero Ember Blender Hero Study",
  description: "An isolated Blender-authored study of Consent, Return and Context.",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <BlenderHeroViewer />;
}
