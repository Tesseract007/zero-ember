import { ArrowUpRight } from "lucide-react";
import { AuditArtifact } from "@/components/audit-artifact";

const steps = [
  {
    title: "Review",
    body: "We review the company's sales process, lead sources, and existing follow-up approach using the information available at this stage.",
    note: "No CRM access or customer records are required to request this.",
  },
  {
    title: "Assess",
    body: "We assess whether a focused recovery campaign appears worth testing and what type of historical records may be relevant.",
    note: "No outreach starts at this stage.",
  },
  {
    title: "Respond",
    body: "We respond within one business day to confirm our initial assessment and recommend the next step. If there is no clear fit, we say so.",
    note: "That response is an initial assessment, not a complete audit report.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section process-section" aria-labelledby="process-title">
      <div className="site-container">
        <div className="section-heading-row">
          <div className="section-intro">
            <p className="eyebrow">02 / Free Recovery Audit</p>
            <h2 id="process-title" className="section-title">
              Start with a clear recovery assessment.
            </h2>
          </div>
          <p className="body-copy">
            The free Recovery Audit is an initial review of how your business handles unsold
            estimates and dormant qualified leads. You do not need to provide CRM access or customer
            records to request it.
          </p>
        </div>
        <ol className="process-grid">
          {steps.map((step, index) => (
            <li key={step.title} className="process-step">
              <div className="process-number">
                <span>0{index + 1}</span>
                <ArrowUpRight size={20} aria-hidden="true" />
              </div>
              <h3>{step.title}</h3>
              <p className="body-copy">{step.body}</p>
              <p className="process-note">{step.note}</p>
            </li>
          ))}
        </ol>
        <AuditArtifact />
      </div>
    </section>
  );
}
