import { ArrowUpRight } from "lucide-react";
import { AuditForm } from "@/components/audit-form";
import { site } from "@/lib/site";

export function Audit() {
  return (
    <section id="audit" className="section" aria-labelledby="audit-title">
      <div className="site-container section-grid audit-grid">
        <div className="section-intro">
          <p className="eyebrow">05 / Take a second look</p>
          <h2 id="audit-title" className="section-title">
            What&apos;s still in
            <br />
            your pipeline?
          </h2>
          <p className="body-copy mt-7">
            Tell us about your company and the opportunities you&apos;d like to revisit. We&apos;ll
            first establish whether there&apos;s a fit, then agree which historical opportunities to
            review before any outreach.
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
