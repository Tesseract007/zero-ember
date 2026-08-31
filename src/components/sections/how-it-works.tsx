import { ArrowUpRight } from "lucide-react";

const steps = [
  {
    title: "Identify",
    body: "We review eligible unsold estimates and dormant opportunities already in your pipeline.",
    note: "Start with what you already have.",
  },
  {
    title: "Re-engage",
    body: "Appropriate prospects are re-engaged through approved, context-aware follow-up.",
    note: "Every conversation needs context.",
  },
  {
    title: "Recover",
    body: "Interested homeowners are returned to your sales team for a live sales conversation.",
    note: "Your team takes it from here.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section process-section" aria-labelledby="process-title">
      <div className="site-container">
        <div className="section-heading-row">
          <div className="section-intro">
            <p className="eyebrow">02 / A focused process</p>
            <h2 id="process-title" className="section-title">
              From overlooked
              <br />
              to back in conversation.
            </h2>
          </div>
          <p className="body-copy">
            A second look at your pipeline.
            <br />A clear path back to your team.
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
      </div>
    </section>
  );
}
