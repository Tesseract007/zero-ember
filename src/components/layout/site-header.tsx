import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-container site-header" id="top">
      <Link href="/" className="wordmark" aria-label="Zero Ember home">
        ZERO EMBER
      </Link>
      <nav aria-label="Main navigation" className="desktop-nav">
        <Link href="/#how-it-works" className="text-link">
          How it works
        </Link>
        <Link href="/#opportunities" className="text-link">
          What we recover
        </Link>
        <Link href="/#pilot" className="text-link">
          The pilot
        </Link>
      </nav>
      <Link href="/#audit" className="text-link header-cta">
        Request an audit <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </header>
  );
}
