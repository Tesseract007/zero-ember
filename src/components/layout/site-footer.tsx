import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-container site-footer">
      <div className="footer-top">
        <div>
          <a href="#top" className="wordmark">
            ZERO EMBER
          </a>
          <p>Opportunity recovery for home-service businesses.</p>
        </div>
        <a className="text-link" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Zero Ember</p>
        <div className="footer-links">
          <Link href="/privacy" className="text-link">
            Privacy
          </Link>
          <a href="#top" className="text-link">
            Back to top <ArrowUp size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
