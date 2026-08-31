"use client";

import { LazyMotion, domAnimation, m, MotionConfig, useReducedMotion } from "motion/react";

const steps = [
  { title: "Estimate sent", description: "A homeowner has shown interest." },
  { title: "Conversation paused", description: "Timing changed. Follow-up stopped." },
  {
    title: "Opportunity revisited",
    description: "Approved follow-up can open a new conversation.",
  },
];

export function PipelineIllustration() {
  const reducedMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <figure className="pipeline">
          <p className="eyebrow">The opportunity is already there</p>
          <h2 className="pipeline-heading">A conversation worth reopening.</h2>
          <ol className="pipeline-steps">
            {steps.map((step, index) => (
              <li key={step.title} className="pipeline-step">
                <m.span
                  className="pipeline-marker"
                  initial={false}
                  whileInView={reducedMotion ? undefined : { scale: [1, 1.15, 1] }}
                  viewport={{ once: true, amount: 1 }}
                  transition={{ duration: 0.55, delay: index * 0.25, ease: "easeOut" }}
                  aria-hidden="true"
                >
                  0{index + 1}
                </m.span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <figcaption className="pipeline-caption">
            <span>Existing pipeline. Renewed possibility.</span>
            <span>Illustrative workflow</span>
          </figcaption>
        </figure>
      </LazyMotion>
    </MotionConfig>
  );
}
