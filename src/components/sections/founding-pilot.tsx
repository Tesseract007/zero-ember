import { ArrowUpRight, Check } from "lucide-react";

export function FoundingPilot() {
  return (
    <section id="pilot" className="section pilot-section" aria-labelledby="pilot-title">
      <div className="site-container section-grid">
        <div className="section-intro">
          <p className="eyebrow">
            <span className="status-dot" />
            04 / Founding pilot
          </p>
          <h2 id="pilot-title" className="section-title">
            Start small.
            <br />
            Find what&apos;s worth recovering.
          </h2>
          <a href="#audit" className="text-link mt-7 text-primary">
            Explore a founding pilot <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div>
          <p className="body-copy">
            We&apos;re inviting select home-service companies to help shape the Zero Ember recovery
            process through a focused founding pilot.
          </p>
          <p className="body-copy mt-5">
            The pilot begins with a review of an agreed set of historical opportunities. We identify
            whether a viable recovery campaign exists before anything is launched.
          </p>
          <ul className="pilot-checks">
            <li>
              <Check size={16} aria-hidden="true" />
              An agreed scope before we start
            </li>
            <li>
              <Check size={16} aria-hidden="true" />
              Approved follow-up before any outreach
            </li>
            <li>
              <Check size={16} aria-hidden="true" />
              Interested homeowners returned to your team
            </li>
          </ul>
          <p className="pilot-boundary">
            No viable recovery campaign identified? We don&apos;t proceed.
          </p>
        </div>
      </div>
    </section>
  );
}
