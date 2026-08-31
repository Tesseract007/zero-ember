import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PipelineIllustration } from "@/components/pipeline-illustration";

export function Hero() {
  return (
    <section className="hero site-container" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div>
          <p className="eyebrow">
            <span className="status-dot" />
            Opportunity recovery for home services
          </p>
          <h1 id="hero-title" className="hero-title">
            Recover the opportunities you&apos;ve already paid for.
          </h1>
          <p className="hero-description">
            Zero Ember helps home-service companies identify and re-engage qualified opportunities
            already sitting in their pipeline—then returns interested homeowners to their sales
            team.
          </p>
          <div className="hero-actions">
            <Button asChild size="lg" className="button-primary">
              <a href="#audit">
                Request a Recovery Audit <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
            <a href="#how-it-works" className="text-link">
              See how it works <ArrowDown size={14} aria-hidden="true" />
            </a>
          </div>
          <p className="pilot-note">Founding pilots now open for select home-service companies.</p>
        </div>
        <PipelineIllustration />
      </div>
      <div className="hero-footnote">
        <span>More value from the pipeline you already have.</span>
        <span>Your CRM. Your sales team. A second chance.</span>
      </div>
    </section>
  );
}
