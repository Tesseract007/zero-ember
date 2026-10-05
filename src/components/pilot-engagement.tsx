"use client";

import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { PilotPath } from "./pilot-path";

const stages = [
  {
    name: "Agree the start.",
    summary: "Backlog, exclusions, messaging and handoff rules.",
    detail:
      "Before any customer export: agree the scope, transfer method and responsibilities. Your team approves the eligible audience and message copy.",
  },
  {
    name: "Start small. Stay involved.",
    summary: "A supervised first batch, managed follow-up and reply review.",
    detail:
      "Zero Ember manages the approved email follow-up. Opt-outs stay excluded, and unclear replies remain in human review.",
  },
  {
    name: "Close with context.",
    summary: "Interested-homeowner handoffs and a closing report.",
    detail:
      "Your sales team receives the inquiry history, relevant replies and agreed next step. The engagement closes with a report; continuation is agreed separately.",
  },
] as const;

export function PilotEngagement() {
  const [stage, setStage] = useState(0);
  const [instant, setInstant] = useState(false);
  return (
    <section
      className="pilot"
      id="pilot"
      data-scene="pilot"
      data-stage={stage}
      data-instant={instant}
      aria-labelledby="pilot-title"
    >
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
        <p className="pilot-instruction">Explore the responsibilities within the engagement.</p>
        <div className="pilot-composition">
          <PilotPath />
          {stages.map((item, index) => (
            <div className={`pilot-point ${["start", "middle", "end"][index]}`} key={item.name}>
              <h3>
                <button
                  type="button"
                  aria-pressed={stage === index}
                  aria-controls="pilot-detail"
                  onClick={(event) => {
                    setInstant(event.detail === 0);
                    setStage(index);
                  }}
                >
                  {item.name}
                  <Check className="pilot-active-mark" aria-hidden="true" />
                </button>
              </h3>
              <p>{item.summary}</p>
            </div>
          ))}
        </div>
        <p
          className="pilot-detail"
          id="pilot-detail"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {stages[stage].detail}
        </p>
        <div className="pilot-bottom">
          <p>
            The free audit comes first. If there is a fit, we agree scope and pricing privately
            before requesting a customer export.
          </p>
          <a href="#audit">
            Begin with the Free Recovery Audit <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
