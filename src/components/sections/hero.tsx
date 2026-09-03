import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PipelineIllustration } from "@/components/pipeline-illustration";
import { site } from "@/lib/site";

export function Hero() {
  return (
    <section className="hero site-container" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div>
          <p className="eyebrow">
            <span className="status-dot" />
            Home-service recovery, kept with your sales team
          </p>
          <h1 id="hero-title" className="hero-title">
            Recover the opportunities you&apos;ve already paid for.
          </h1>
          <p className="hero-description">{site.description}</p>
          <div className="hero-actions">
            <Button
              asChild
              size="lg"
              className="button-primary h-auto min-h-13 max-w-full min-w-0 shrink whitespace-normal"
            >
              <a href="#audit">
                {site.primaryCta} <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
            <a href="#audit-example" className="text-link">
              See what the audit reviews <ArrowDown size={14} aria-hidden="true" />
            </a>
          </div>
          <p className="pilot-note">
            We&apos;ll review your company and respond within one business day. Requesting the free
            audit does not require CRM credentials or customer records.
          </p>
        </div>
        <PipelineIllustration />
      </div>
      <div className="hero-footnote">
        <span>An initial assessment before any customer data changes hands.</span>
        <span>Your sales team stays in place.</span>
      </div>
    </section>
  );
}
