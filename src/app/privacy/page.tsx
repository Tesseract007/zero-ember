import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Notice — Zero Ember",
  description:
    "How Zero Ember handles information submitted through the recovery-audit form, including Formspree, Vercel hosting and email correspondence.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    url: "/privacy",
    title: "Privacy Notice — Zero Ember",
    description:
      "How Zero Ember handles information submitted through the recovery-audit form, including Formspree, Vercel hosting and email correspondence.",
  },
  twitter: {
    title: "Privacy Notice — Zero Ember",
    description:
      "How Zero Ember handles information submitted through the recovery-audit form, including Formspree, Vercel hosting and email correspondence.",
  },
};

export default function PrivacyPage() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <article className="site-container privacy-page">
          <h1 className="section-title">Privacy Notice</h1>
          <p className="privacy-effective">Effective date: September 1, 2026</p>
          <div className="privacy-copy">
            <p className="body-copy">
              This notice describes how Zero Ember handles information collected through this
              website.
            </p>
            <section aria-labelledby="privacy-collect">
              <h2 id="privacy-collect">Information we collect</h2>
              <p className="body-copy">
                Zero Ember collects the information a visitor voluntarily submits in the
                recovery-audit form: name, company, work email, optional website, approximate
                unsold-estimate or dormant-lead volume and optional message.
              </p>
              <p className="body-copy">
                The form does not request CRM credentials or customer records. Do not provide
                homeowner details, customer records, sensitive personal information or CRM exports
                through the form.
              </p>
            </section>
            <section aria-labelledby="privacy-use">
              <h2 id="privacy-use">How we use enquiry information</h2>
              <p className="body-copy">
                Zero Ember uses enquiry information to evaluate fit, respond, discuss a possible
                audit, maintain relevant business correspondence, prevent abuse and comply with
                legal obligations.
              </p>
              <p className="body-copy">
                Submitting an enquiry does not subscribe the visitor to a marketing list. Zero Ember
                will not use the enquiry details for unrelated email marketing without separate
                permission.
              </p>
              <p className="body-copy">Zero Ember does not sell or rent enquiry information.</p>
            </section>
            <section aria-labelledby="privacy-providers">
              <h2 id="privacy-providers">Service providers</h2>
              <p className="body-copy">
                Formspree processes and stores accepted form submissions and sends the notification
                used to respond. Read{" "}
                <a className="underline" href="https://formspree.io/legal/privacy-policy/">
                  Formspree&apos;s privacy policy
                </a>
                {"."}
              </p>
              <p className="body-copy">
                Vercel hosts the website and may process ordinary request, device and security-log
                information needed to deliver and protect it. Read{" "}
                <a className="underline" href="https://vercel.com/legal/privacy-notice">
                  Vercel&apos;s privacy notice
                </a>
                {"."}
              </p>
              <p className="body-copy">
                Email correspondence is handled through GoDaddy Professional Email powered by Titan.
              </p>
              <p className="body-copy">
                These providers may process information in the United States or other countries
                where they operate.
              </p>
            </section>
            <section aria-labelledby="privacy-retention">
              <h2 id="privacy-retention">Retention</h2>
              <p className="body-copy">
                Zero Ember retains information only as long as reasonably necessary to respond,
                maintain appropriate business records, resolve disputes and meet legal obligations.
              </p>
            </section>
            <section aria-labelledby="privacy-requests">
              <h2 id="privacy-requests">Requests</h2>
              <p className="body-copy">
                Depending on applicable law, a person may request access, correction or deletion of
                their information, or object to certain processing, by emailing{" "}
                <a className="underline" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
                {". Identity may need to be verified."}
              </p>
            </section>
            <section aria-labelledby="privacy-security">
              <h2 id="privacy-security">Security</h2>
              <p className="body-copy">
                Zero Ember uses reasonable safeguards, but no internet transmission or storage
                system can be guaranteed completely secure.
              </p>
            </section>
            <section aria-labelledby="privacy-children">
              <h2 id="privacy-children">Children</h2>
              <p className="body-copy">
                This site is intended for business enquiries and is not directed to children.
              </p>
            </section>
            <section aria-labelledby="privacy-updates">
              <h2 id="privacy-updates">Updates</h2>
              <p className="body-copy">
                This notice may be updated. When it is, the effective date will be changed when
                appropriate.
              </p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
