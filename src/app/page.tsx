import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Hero } from "@/components/sections/hero";
import { Problem } from "@/components/sections/problem";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Opportunities } from "@/components/sections/opportunities";
import { FoundingPilot } from "@/components/sections/founding-pilot";
import { Audit } from "@/components/sections/audit";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Problem />
        <HowItWorks />
        <Opportunities />
        <FoundingPilot />
        <Audit />
      </main>
      <SiteFooter />
    </>
  );
}
