import {
  ArrowUpRight,
  ArrowDown,
  Check,
  ShieldCheck,
  SlidersHorizontal,
  FileCheck2,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AuditForm } from "@/components/audit-form";
import { RecoveryIllustration } from "@/components/recovery-illustration";
import { BrandStory } from "@/components/brand-story";
import { site } from "@/lib/site";

const steps = [
  {
    number: "01",
    title: "Make the backlog usable.",
    body: "We clean and prioritise an agreed export of older estimates and dormant leads. Contact restrictions, exclusions and record history help determine what is worth a closer look.",
    output: "A reviewable shortlist, with reasons.",
  },
  {
    number: "02",
    title: "Reopen the right conversations.",
    body: "You approve who we contact and what we say. We begin with a small, supervised email batch, manage the agreed follow-up and review the replies.",
    output: "Managed follow-up, not another task list.",
  },
  {
    number: "03",
    title: "Bring your sales team back in.",
    body: "When a homeowner expresses interest, we hand over the original opportunity, reply context and an agreed next step. Your team handles appointments, estimates and closing.",
    output: "A clear handoff, not a mystery lead.",
  },
];

const questions = [
  {
    q: "What do I get from the free Recovery Audit?",
    a: "An initial assessment of whether recovery work fits your business, what kind of backlog would be worth reviewing, and a recommended next step. We use your company information and the context you share. We respond within one business day; that is a response commitment, not a promise to complete a full data audit in that time. No customer records, CRM login or payment is needed.",
  },
  {
    q: "We already have a CRM. Why would we need this?",
    a: "Your CRM remains the system of record. Zero Ember supplies the operating work around a defined backlog: reviewing the records, preparing a shortlist, running approved email follow-up, handling replies and handing interested homeowners back to your team. If your team already does this consistently, a pilot may not add enough value.",
  },
  {
    q: "Which businesses are a good fit?",
    a: "U.S. home improvement businesses with older unsold estimates or qualified homeowner enquiries, a usable record history, permission to contact the selected people, and a sales team able to follow up. Remodeling, kitchens, bathrooms, windows, doors and exterior replacement are the primary focus. This is not a service for buying lists or contacting strangers.",
  },
  {
    q: "Do you need access to our CRM?",
    a: "Not for the free audit. If we agree to a paid pilot, we work from an agreed CSV export, usually around 500 to 2,000 historical records. We do not ask for a CRM administrator password. The fields, secure transfer method, access and retention arrangements are agreed before customer data changes hands.",
  },
  {
    q: "Who decides which homeowners can be contacted?",
    a: "You confirm contact eligibility and provide the relevant permissions, exclusions, opt-outs and suppression lists. We flag records that need review and keep them out of the approved batch until resolved. You approve the audience, email copy and handoff rules before outreach. A record appearing in a CRM is not, by itself, permission to contact it.",
  },
  {
    q: "Does the pilot include calls or text messages?",
    a: "The current pilot is focused on client-approved email recovery. It does not include automated calls, SMS or a new CRM installation. We agree the sending setup, follow-up sequence and reply handling before starting, rather than adding channels without your approval.",
  },
  {
    q: "What happens after the free audit?",
    a: "The Recovery Audit is free. If the audit shows a fit, Zero Ember will propose a fixed-scope paid 30-day pilot before requesting any customer export. We agree the price, scope and responsibilities before you commit. The pilot includes backlog preparation, approved email follow-up, reply handling, homeowner handoffs and an end-of-pilot report. Any continuation is agreed separately.",
  },
  {
    q: "Do you guarantee appointments or revenue?",
    a: "No. Results depend on the quality and age of your records, contact eligibility, homeowner interest and your team's follow-through. The pilot is a bounded way to test whether a recovery process is useful for your business. We report what happened without treating every reply as a qualified opportunity.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" /> Managed recovery for home improvement
            </p>
            <h1 id="hero-title">
              Good estimates.
              <br />
              Unfinished stories.
              <br />
              <em>Let&apos;s follow up.</em>
            </h1>
            <p className="hero-description">
              We manage the follow-up on older unsold estimates and dormant qualified opportunities.
              From client-approved email outreach to reply handling, we do the recovery work and
              hand interested homeowners back to your sales team.
            </p>
            <div className="hero-actions">
              <a className="button-primary" href="#audit">
                {site.primaryCta}
                <ArrowUpRight aria-hidden="true" />
              </a>
              <a className="text-link" href="#audit-example">
                See the workplan <ArrowDown aria-hidden="true" />
              </a>
            </div>
            <p className="hero-assurance">
              Start with a free fit assessment. No CRM login. No customer records.
            </p>
          </div>
          <RecoveryIllustration />
          <div className="hero-bottom">
            <span>More follow-through on the opportunities you already earned.</span>
            <span>Your CRM. Your customer relationships.</span>
          </div>
        </section>

        <section className="industry-strip" aria-label="Businesses we serve">
          <div className="shell industry-inner">
            <p>
              Built for high-ticket
              <br />
              <strong>home improvement.</strong>
            </p>
            <ul>
              <li>Remodeling</li>
              <li>Kitchens &amp; baths</li>
              <li>Windows &amp; doors</li>
              <li>Exterior replacement</li>
            </ul>
          </div>
        </section>

        <section className="section shell opportunity" aria-labelledby="opportunity-title">
          <div>
            <p className="eyebrow">A second look, with a real operator</p>
            <h2 id="opportunity-title">
              The estimate went quiet.
              <br />
              <em>The project may not have.</em>
            </h2>
          </div>
          <div className="section-copy">
            <p>
              Budgets shift. Timing changes. A homeowner stops replying, and your team moves on to
              the next enquiry.
            </p>
            <p>
              Not every old estimate is recoverable. The work is knowing what to leave alone, what
              deserves a careful follow-up, and who is ready to talk again.
            </p>
            <p className="strong-copy">
              We do that work with you. This is a managed service, not software your team has to
              operate.
            </p>
          </div>
        </section>

        <section
          id="how-it-works"
          className="process-section section"
          aria-labelledby="process-title"
        >
          <div className="shell">
            <div className="section-heading">
              <div>
                <p className="eyebrow">The operating process</p>
                <h2 id="process-title">
                  From a quiet backlog
                  <br />
                  to a clear next step.
                </h2>
              </div>
              <p>
                We handle the recovery work.
                <br />
                Your team keeps the relationship.
              </p>
            </div>
            <div className="process-grid">
              {steps.map((step) => (
                <article className="process-card" key={step.number}>
                  <span className="step-number">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                  <div className="step-output">
                    <ArrowUpRight aria-hidden="true" />
                    <span>{step.output}</span>
                  </div>
                </article>
              ))}
            </div>
            <div className="process-boundary">
              <ShieldCheck aria-hidden="true" />
              <p>
                No outreach before your approval. No promise that an old lead will turn into a sale.
              </p>
            </div>
          </div>
        </section>

        <section
          id="audit-example"
          className="section shell sample-section"
          aria-labelledby="sample-title"
        >
          <div className="sample-copy">
            <p className="eyebrow">Make the work visible</p>
            <h2 id="sample-title">
              You should know
              <br />
              <em>what happens next.</em>
            </h2>
            <p className="body-copy">
              Before a pilot starts, we agree what gets reviewed, what stays out and what an
              interested reply looks like. During the pilot, you can see the decisions and the
              handoffs.
            </p>
            <a className="text-link" href="#pilot">
              Explore the 30-day pilot <ArrowUpRight aria-hidden="true" />
            </a>
            <p className="sample-disclaimer">
              Illustrative operating example. Not customer results.
            </p>
          </div>
          <div className="workplan">
            <div className="workplan-top">
              <span className="mini-brand">ZE / FIELD NOTES</span>
              <span className="sample-badge">Illustrative</span>
            </div>
            <h3>
              A recovery effort,
              <br />
              with boundaries.
            </h3>
            <div className="workplan-row">
              <span>01 / REVIEW</span>
              <p>Unsold estimates with enough history to understand the original enquiry.</p>
            </div>
            <div className="workplan-row">
              <span>02 / HOLD BACK</span>
              <p>Opt-outs, closed jobs, ineligible contacts and records needing clarification.</p>
            </div>
            <div className="workplan-row">
              <span>03 / APPROVE</span>
              <p>A small first batch, email copy, follow-up timing and reply-handling rules.</p>
            </div>
            <div className="workplan-row">
              <span>04 / HAND BACK</span>
              <p>Homeowner interest, the conversation context and the next action for your team.</p>
            </div>
            <div className="workplan-footer">
              <FileCheck2 aria-hidden="true" />
              <span>Decisions first. Outreach second.</span>
            </div>
          </div>
        </section>

        <section id="pilot" className="pilot-section section" aria-labelledby="pilot-title">
          <div className="shell pilot-grid">
            <div>
              <p className="eyebrow">Start small. Learn something useful.</p>
              <h2 id="pilot-title">
                One backlog.
                <br />
                One focused pilot.
                <br />
                <em>Thirty days.</em>
              </h2>
              <p className="body-copy">
                For a business with the right records and capacity to follow up, a paid pilot puts
                the recovery process to work before you consider anything longer term.
              </p>
              <div className="pilot-scope">
                <span>Typical review scope</span>
                <strong>500 to 2,000 historical records</strong>
                <p>Agreed CSV export. Not a purchased list. Final scope confirmed together.</p>
              </div>
            </div>
            <div className="price-card">
              <div className="price-header">
                <span>PAID 30-DAY RECOVERY PILOT</span>
                <h3 className="pilot-offer-title">
                  A clear scope.
                  <br />A controlled start.
                </h3>
                <p>Scope and price proposed after your free audit, before any customer export.</p>
              </div>
              <ul className="check-list">
                {[
                  "Cleaned and prioritised recovery shortlist",
                  "Exclusions and review decisions made visible",
                  "Client-approved email follow-up",
                  "Reply handling throughout the agreed campaign",
                  "Interested-homeowner handoffs to your team",
                  "End-of-pilot activity and outcome report",
                ].map((item) => (
                  <li key={item}>
                    <Check aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <a className="button-primary" href="#audit">
                {site.primaryCta} <ArrowUpRight aria-hidden="true" />
              </a>
              <p className="price-note">
                The audit is free. You decide whether to proceed with a paid pilot.
              </p>
            </div>
          </div>
        </section>

        <section className="section shell controls-section" aria-labelledby="controls-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Careful by design</p>
              <h2 id="controls-title">
                Your customers.
                <br />
                <em>Your call.</em>
              </h2>
            </div>
            <p>
              Recovery should not come at the expense of customer trust. The boundaries are part of
              the service.
            </p>
          </div>
          <div className="controls-grid">
            <article>
              <FileCheck2 aria-hidden="true" />
              <h3>An agreed data boundary.</h3>
              <p>
                We work from an agreed export. Your original CRM stays in place. Data transfer,
                access and retention are settled before records are shared.
              </p>
            </article>
            <article>
              <SlidersHorizontal aria-hidden="true" />
              <h3>Your approval before sending.</h3>
              <p>
                You approve the records, exclusions, email channel, messaging and handoff rules.
                Opt-outs and suppression lists stay outside the campaign.
              </p>
            </article>
            <article>
              <ShieldCheck aria-hidden="true" />
              <h3>Human review, not blind automation.</h3>
              <p>
                Automation supports record preparation. Ambiguous records and replies need human
                judgement. We start with a small, supervised batch.
              </p>
            </article>
          </div>
        </section>

        <BrandStory />

        <section id="founder" className="founder-section">
          <div className="shell founder-inner">
            <div className="founder-monogram" aria-hidden="true">
              am<span>ZERO EMBER</span>
            </div>
            <div>
              <p className="eyebrow">Founder-led, directly accountable</p>
              <h2>Aman Motani</h2>
              <p className="founder-role">Founder, Zero Ember</p>
              <p>
                I founded Zero Ember to help home improvement businesses follow through on qualified
                opportunities already in their pipeline. My focus is practical automation, careful
                re-engagement and clear commercial reporting, without replacing your sales team or
                CRM.
              </p>
              <div className="founder-meta">
                <span>Bengaluru, India. Serving clients in the United States.</span>
                <a className="text-link" href={`mailto:${site.email}`}>
                  Talk to Aman <ArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="questions" className="section shell faq-section" aria-labelledby="faq-title">
          <div>
            <p className="eyebrow">Before we work together</p>
            <h2 id="faq-title">
              Fair questions.
              <br />
              <em>Straight answers.</em>
            </h2>
            <p className="body-copy">
              Something else on your mind?
              <br />
              <a className="inline-link" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
          </div>
          <div className="faq-list">
            {questions.map(({ q, a }) => (
              <details key={q}>
                <summary>
                  {q}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="audit" className="audit-section section" aria-labelledby="audit-title">
          <div className="shell audit-grid">
            <div className="audit-intro">
              <p className="eyebrow">A useful first conversation</p>
              <h2 id="audit-title">
                Find out what&apos;s
                <br />
                <em>worth reopening.</em>
              </h2>
              <p className="body-copy">
                Request your free Recovery Audit. Tell us a little about your business and
                we&apos;ll respond within one business day.
              </p>
              <ol className="audit-promises">
                <li>
                  <span>01</span>We review your business and the backlog you describe.
                </li>
                <li>
                  <span>02</span>We assess whether there is enough potential to justify a paid
                  pilot.
                </li>
                <li>
                  <span>03</span>You get an initial assessment and, if there is a fit, a scoped
                  pilot proposal.
                </li>
              </ol>
              <p className="audit-boundary">No payment. No CRM credentials. No customer records.</p>
              <a className="text-link" href={`mailto:${site.email}`}>
                Prefer email? Talk to Aman <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
            <div className="audit-card">
              <h3>Request a Free Recovery Audit</h3>
              <AuditForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
