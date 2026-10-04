import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Notice | Zero Ember",
  description:
    "How Zero Ember handles information submitted through the recovery-audit form, including Formspree, Vercel hosting and email correspondence.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    url: "/privacy",
    title: "Privacy Notice | Zero Ember",
    description:
      "How Zero Ember handles information submitted through the recovery-audit form, including Formspree, Vercel hosting and email correspondence.",
  },
  twitter: {
    title: "Privacy Notice | Zero Ember",
    description:
      "How Zero Ember handles information submitted through the recovery-audit form, including Formspree, Vercel hosting and email correspondence.",
  },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <article className="shell privacy-page">
          <div className="privacy-copy">
            <h1 className="section-title">Privacy Notice</h1>
            <p className="privacy-effective">Effective date: September 22, 2026</p>
            <div>
              <p className="body-copy">
                Zero Ember is operated by Aman Motani trading as Zero Ember, based in Bengaluru,
                India. This notice describes how we handle information collected through this
                website.
              </p>
              <section aria-labelledby="privacy-collect">
                <h2 id="privacy-collect">Information we collect</h2>
                <p className="body-copy">
                  Zero Ember collects the information a visitor voluntarily submits in the
                  recovery-audit form: name, company, work email, optional website, optional
                  approximate unsold-estimate or dormant-lead volume and optional message.
                </p>
                <p className="body-copy">
                  The form does not request CRM credentials or customer records. Do not provide
                  homeowner details, customer records, sensitive personal information or CRM exports
                  through the form.
                </p>
              </section>
              <section aria-labelledby="privacy-use">
                <h2 id="privacy-use">How we use inquiry information</h2>
                <p className="body-copy">
                  Zero Ember uses inquiry information to evaluate fit, respond, discuss a possible
                  audit, maintain relevant business correspondence, prevent abuse and comply with
                  legal obligations.
                </p>
                <p className="body-copy">
                  Submitting an inquiry does not subscribe the visitor to a marketing list. Zero
                  Ember will not use the inquiry details for unrelated email marketing without
                  separate permission.
                </p>
                <p className="body-copy">Zero Ember does not sell or rent inquiry information.</p>
              </section>
              <section aria-labelledby="privacy-providers">
                <h2 id="privacy-providers">Service providers</h2>
                <p className="body-copy">
                  Formspree processes and stores accepted form submissions and sends the
                  notification used to respond. Read{" "}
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
                  Email correspondence is handled through Google Workspace. Read{" "}
                  <a href="https://policies.google.com/privacy">Google&apos;s privacy policy</a>.
                </p>
                <p className="body-copy">
                  These providers may process information in the United States or other countries
                  where they operate.
                </p>
              </section>
              <section aria-labelledby="privacy-customer-data">
                <h2 id="privacy-customer-data">Customer data for a paid pilot</h2>
                <p className="body-copy">
                  The public form is for business inquiries only. If we agree to a paid pilot, the
                  scope, transfer method, access, retention and deletion arrangements for customer
                  records are agreed separately before the records are shared.
                </p>
              </section>
              <section aria-labelledby="privacy-retention">
                <h2 id="privacy-retention">Retention</h2>
                <p className="body-copy">
                  Zero Ember retains information only as long as reasonably necessary to respond,
                  maintain appropriate business records, resolve disputes and meet legal
                  obligations.
                </p>
              </section>
              <section aria-labelledby="privacy-requests">
                <h2 id="privacy-requests">Requests</h2>
                <p className="body-copy">
                  Depending on applicable law, a person may request access, correction or deletion
                  of their information, or object to certain processing, by emailing{" "}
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
                  This site is intended for business inquiries and is not directed to children.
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
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
