import { ArrowUpRight, ArrowDown } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AuditForm } from "@/components/audit-form";
import { BrandStory } from "@/components/brand-story";
import { SelectionField } from "@/components/selection-field";
import { SelectionDepth } from "@/components/selection-depth";
import { OperatingModel } from "@/components/operating-model";
import { PilotEngagement } from "@/components/pilot-engagement";
import { ExperienceScenes } from "@/components/experience-scenes";
import { site } from "@/lib/site";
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
    a: "U.S. home improvement businesses with older unsold estimates or qualified homeowner inquiries, a usable record history, permission to contact the selected people, and a sales team able to follow up. Remodeling, kitchens, bathrooms, windows, doors and exterior replacement are the primary focus. This is not a service for buying lists or contacting strangers.",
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
      <ExperienceScenes />
      <main id="main" tabIndex={-1}>
        <section data-scene="hero" className="hero" aria-labelledby="hero-title">
          <div className="hero-copy wrap">
            <p className="eyebrow">Managed recovery for U.S. home improvement businesses</p>
            <h1 id="hero-title">
              Older estimates.
              <br />
              Considered
              <br />
              <em>follow-through.</em>
            </h1>
            <p className="hero-intuition">
              The estimate took work. Some conversations deserve a second look.
            </p>
            <p className="hero-description">
              Zero Ember reviews older unsold estimates and dormant qualified opportunities, manages
              client-approved email follow-up, and returns interested conversations to your sales
              team with context intact.
            </p>
            <a className="cta" href="#audit">
              Request a Free Recovery Audit <ArrowUpRight aria-hidden="true" />
            </a>
            <p className="reassurance">No CRM credentials. No customer records.</p>
          </div>
          <SelectionDepth>
            <SelectionField />
          </SelectionDepth>
          <div className="field-caption">
            <small>Conceptual study of selection. Not customer data or results.</small>
          </div>
          <div className="hero-foot wrap">
            <p>
              {
                "Remodeling \u00B7 Kitchens & bathrooms \u00B7 Windows & doors \u00B7 Exterior replacement"
              }
            </p>
            <a href="#how-it-works">
              See what moves forward <ArrowDown aria-hidden="true" />
            </a>
          </div>
          <svg
            className="hero-boundary"
            viewBox="0 0 1440 66"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 0 0 H 1440 V 44 C 1370 44 1320 66 1200 66 C 1040 66 1010 0 790 0 H 0 Z"
              fill="var(--surface-deep)"
            />
          </svg>
        </section>
        <OperatingModel />
        <PilotEngagement />
        <section className="bridge" data-scene="bridge">
          <div className="bridge-residue" aria-hidden="true">
            <svg viewBox="0 0 1440 600" preserveAspectRatio="none">
              <path d="M -100 30 C 410 50 750 100 1140 230" />
              <path d="M -100 72 C 360 65 680 125 1080 258" />
              <path d="M -100 120 C 340 90 540 170 870 235" />
              <path d="M -100 160 C 220 130 480 240 690 260" />
            </svg>
          </div>
          <div className="wrap">
            <p>
              A quiet estimate is not always
              <br />a finished conversation.
            </p>
            <span>
              Why Zero Ember <ArrowDown aria-hidden="true" />
            </span>
          </div>
        </section>
        <div id="why-zero-ember">
          <BrandStory />
        </div>
        <section id="founder" className="accountability">
          <div>
            <p className="eyebrow">Human accountability</p>
            <h2>Aman Motani</h2>
            <p>Founder, Zero Ember</p>
          </div>
          <p>
            Based in Bengaluru, India.
            <br />
            Serving clients in the United States.
            <br />
            <a href="mailto:aman@zeroember.com">aman@zeroember.com</a>
          </p>
        </section>{" "}
        <section id="questions" className="section shell faq-section" aria-labelledby="faq-title">
          <div>
            <p className="eyebrow">Before we work together</p>
            <h2 id="faq-title">
              Fair questions.
              <br />
              Straight answers.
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
        </section>{" "}
        <section id="audit" className="audit-section section" aria-labelledby="audit-title">
          <div className="shell audit-grid">
            <div className="audit-intro">
              <p className="eyebrow">A useful first conversation</p>
              <h2 id="audit-title">
                Start with a free
                <br />
                Recovery Audit.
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
