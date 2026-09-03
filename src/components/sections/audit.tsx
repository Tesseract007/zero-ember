import { ArrowUpRight } from "lucide-react";
import { AuditForm } from "@/components/audit-form";
import { site } from "@/lib/site";

export function Audit() {
  return (
    <section id="audit" className="section" aria-labelledby="audit-title">
      <div className="site-container section-grid audit-grid">
        <div className="section-intro">
          <p className="eyebrow">05 / Free Recovery Audit</p>
          <h2 id="audit-title" className="section-title">
            Request your free Recovery Audit.
          </h2>
          <p className="body-copy mt-7">
            We&apos;ll review your company and respond within one business day. Requesting the free
            audit does not require CRM credentials or customer records.
          </p>
          <div className="audit-aside">
            <p className="eyebrow">Prefer a direct conversation?</p>
            <a href={`mailto:${site.email}`} className="text-link">
              {site.email} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
        <AuditForm />
      </div>
    </section>
  );
}
