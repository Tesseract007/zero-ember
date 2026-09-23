import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteHeader() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <div className="shell header-inner">
          <Link href="/" className="brand" aria-label="Zero Ember home">
            <span className="brand-spark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>
              zero ember<span className="brand-period">.</span>
            </span>
          </Link>
          <nav aria-label="Main navigation">
            <Link href="/#how-it-works">How it works</Link>
            <Link href="/#pilot">The recovery pilot</Link>
            <Link href="/#questions">Questions</Link>
          </nav>
          <Link className="header-cta" href="/#audit">
            Free Recovery Audit <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </header>
    </>
  );
}
