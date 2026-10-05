"use client";
import { useState } from "react";
import { ArrowRight, CornerDownLeft, Pause, Undo2, Ban } from "lucide-react";
import { OperatingArt } from "./operating-art";
const conditions = [
  ["quiet", "Quiet estimate"],
  ["held", "Restriction or uncertainty"],
  ["reply", "Interested reply"],
] as const;
type Condition = (typeof conditions)[number][0];
const states = {
  quiet: {
    label: "Zero Ember reviews. Your team decides.",
    heading: ["Review first.", "Approval before outreach."],
    copy: "An older estimate is not permission to send. We review history and exclusions, then ask your team to confirm eligibility, messaging and handoff rules.",
    status: "Held at client review. No outreach.",
    description: "The selected path stops at client review. No follow-up proceeds before approval.",
  },
  held: {
    label: "Excluded or held. No outreach.",
    heading: ["A stopping point", "that stays in place."],
    copy: "Opt-outs remain excluded. Unclear history or permission stays in human review. Nothing uncertain continues into outreach.",
    status: "Stop: opt-out. Hold: uncertainty.",
    description:
      "Two paths leave the selected route. An opt-out ends at a solid stop. An uncertain record is held for human review. Neither reaches follow-up.",
  },
  reply: {
    label: "After approved follow-up",
    heading: ["The conversation returns.", "The context comes with it."],
    copy: "Zero Ember reviews the interested reply and hands it to your sales team with the relevant inquiry history and agreed next step. Your team continues the sales conversation.",
    status: "Interested reply handed to your team.",
    description:
      "The approved follow-up path reaches an interested reply. A paired context path continues with it to the client sales team.",
  },
  approved: {
    label: "Your team approves. Zero Ember executes.",
    heading: ["Begin with the", "approved scope."],
    copy: "After your team confirms records, exclusions, email, messaging and handoff rules, Zero Ember begins a small supervised batch and manages the follow-through.",
    status: "Approved follow-up. Replies still need review.",
    description:
      "Client approval removes the stop. The approved path continues into managed follow-up. The context path accompanies it. No interested reply is assumed.",
  },
};
export function OperatingModel() {
  const [condition, setCondition] = useState<Condition>("quiet");
  const [approved, setApproved] = useState(false);
  const [instant, setInstant] = useState(false);
  const key = condition === "quiet" && approved ? "approved" : condition;
  const content = states[key];
  const Symbol =
    key === "held"
      ? Ban
      : key === "reply"
        ? CornerDownLeft
        : key === "approved"
          ? ArrowRight
          : Pause;
  return (
    <section
      id="how-it-works"
      className="operation"
      data-scene="operation"
      data-state={condition}
      data-approved={approved}
      data-instant={instant}
      aria-labelledby="operation-title"
    >
      <div className="wrap">
        <span id="operation" className="anchor-alias" />
        <span id="audit-example" className="anchor-alias" />
        <div className="selection-arrival" aria-hidden="true">
          <svg viewBox="0 0 140 48" fill="none">
            <path d="M 112 -8 C 112 18 72 10 12 40" />
            <path d="M 120 -8 C 120 24 80 16 20 46" />
          </svg>
        </div>
        <div className="section-heading">
          <h2 id="operation-title">
            Not every record
            <br />
            should move forward.
          </h2>
          <p>
            Older estimates can fall out of structured follow-up.
            <br />
            Explore three conditions in the work.
            <br />
            Illustrative operating example. Not customer results.
          </p>
        </div>
        <div className="choices" role="group" aria-label="Choose an operating condition">
          {conditions.map(([value, label]) => (
            <button
              type="button"
              key={value}
              aria-pressed={condition === value}
              aria-controls="op-explanation"
              onClick={(event) => {
                setInstant(event.detail === 0);
                setCondition(value);
                setApproved(false);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="operating-layout">
          <div className="operation-visual">
            <OperatingArt description={content.description} />
          </div>
          <div className="explanation" id="op-explanation">
            <p className="state-label">{content.label}</p>
            <h3>
              {content.heading[0]}
              <br />
              {content.heading[1]}
            </h3>
            <p className="state-copy">{content.copy}</p>
            {condition === "quiet" && (
              <button
                type="button"
                className="approval-button"
                aria-pressed={approved}
                onClick={(event) => {
                  setInstant(event.detail === 0);
                  setApproved(!approved);
                }}
              >
                {approved ? (
                  <>
                    Return to client review <Undo2 aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Show client approval <ArrowRight aria-hidden="true" />
                  </>
                )}
              </button>
            )}
            {condition === "reply" && (
              <div className="context-detail">
                <p>Context accompanies the handoff:</p>
                <ul>
                  <li>Original inquiry</li>
                  <li>Relevant reply history</li>
                  <li>Agreed next step</li>
                </ul>
              </div>
            )}
            <p className="status-line" role="status" aria-live="polite" aria-atomic="true">
              <Symbol aria-hidden="true" />
              <span>{content.status}</span>
            </p>
          </div>
        </div>
        <noscript>
          <p className="operating-noscript">
            Opt-outs stay excluded. Unclear records stay in human review. After client approval,
            Zero Ember manages email follow-up and returns interested replies with the original
            inquiry, reply history and agreed next step.
          </p>
        </noscript>
        <div className="operation-foot">
          <p>A paired path represents the original context, never a count of records.</p>
          <p>
            Zero Ember works the approved scope.
            <br />
            Your team owns the sales conversation.
          </p>
        </div>
      </div>
    </section>
  );
}
