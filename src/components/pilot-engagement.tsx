import { ArrowUpRight } from "lucide-react";
import { PilotPath } from "./pilot-path";

export function PilotEngagement() {
  return (
    <section className="pilot" id="pilot" data-scene="pilot" aria-labelledby="pilot-title">
      <div className="wrap">
        <div className="pilot-heading">
          <div>
            <p className="eyebrow">Paid Recovery Pilot</p>
            <h2 id="pilot-title">
              A defined engagement.
              <br />
              Work carried through.
            </h2>
          </div>
          <p className="duration">
            <strong>30</strong>
            <span>
              days
              <br />
              of managed work
            </span>
          </p>
        </div>
        <div className="engagement-scene">
          <PilotPath />
          <div className="engagement-note engagement-entry">
            <span className="engagement-kicker">Before the work</span>
            <h3>Agree the start.</h3>
            <p>
              Scope, eligible records, exclusions and messaging. Approved before a customer export.
            </p>
          </div>
          <div className="engagement-note engagement-work">
            <span className="engagement-kicker">Inside the agreed scope</span>
            <h3>Start small. Stay involved.</h3>
            <p>
              A supervised first batch. Managed email follow-up. Unclear replies stay in human
              review.
            </p>
          </div>
          <div className="engagement-note engagement-exit">
            <span className="engagement-kicker">A defined close</span>
            <h3>Close with context.</h3>
            <p>
              Interested conversations return to your team. A closing report completes the
              engagement.
            </p>
          </div>
          <p className="engagement-exclusion">Opt-outs and exclusions remain outside.</p>
        </div>
        <div className="pilot-bottom">
          <p>
            The free audit comes first. Scope and pricing are agreed privately. Any continuation is
            a separate decision.
          </p>
          <a href="#audit">
            Begin with the Free Recovery Audit <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
