import { ArrowUpRight } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-container site-header" id="top">
      <a href="#top" className="wordmark" aria-label="Zero Ember home">
        ZERO EMBER
      </a>
      <nav aria-label="Main navigation" className="desktop-nav">
        <a href="#how-it-works" className="text-link">
          How it works
        </a>
        <a href="#opportunities" className="text-link">
          What we recover
        </a>
        <a href="#pilot" className="text-link">
          The pilot
        </a>
      </nav>
      <a href="#audit" className="text-link header-cta">
        Request an audit <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </header>
  );
}
