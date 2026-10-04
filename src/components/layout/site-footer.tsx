import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { site } from "@/lib/site";
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div>
          <Link className="wordmark" href="/">
            ZERO EMBER
          </Link>
          <p>
            © {new Date().getFullYear()} Aman Motani trading as Zero Ember.
            <br />
            Bengaluru, India. Serving U.S. home improvement businesses.
          </p>
        </div>
        <nav aria-label="Footer navigation">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <Link href="/privacy">Privacy Notice</Link>
          <a href="#main">
            Back to top <ArrowUp aria-hidden="true" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
