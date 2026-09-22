import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-top">
          <Link className="brand" href="/">
            <span className="brand-spark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>zero ember.</span>
          </Link>
          <p>
            Good opportunities deserve
            <br />
            thoughtful follow-through.
          </p>
          <a className="text-link" href={`mailto:${site.email}`}>
            {site.email}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Aman Motani trading as Zero Ember.
            <br />
            Bengaluru, India. Serving U.S. home improvement businesses.
          </p>
          <div>
            <Link href="/privacy">Privacy Notice</Link>
            <a href="#main">Back to top ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
