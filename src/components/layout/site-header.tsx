"use client";
import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
export function SiteHeader() {
  const menu = useRef<HTMLDetailsElement>(null);
  function close() {
    if (menu.current) menu.current.open = false;
  }
  const links = (
    <>
      <Link href="/#how-it-works" onClick={close}>
        The work
      </Link>
      <Link href="/#pilot" onClick={close}>
        The pilot
      </Link>
      <Link href="/#why-zero-ember" onClick={close}>
        Why Zero Ember
      </Link>
      <Link href="/#questions" onClick={close}>
        Questions
      </Link>
    </>
  );
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href="/" className="wordmark" aria-label="Zero Ember home">
            ZERO EMBER
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links}
          </nav>
          <Link
            className="header-cta"
            href="/#audit"
            onClick={close}
            aria-label="Request a Free Recovery Audit"
          >
            Free audit <ArrowUpRight aria-hidden="true" />
          </Link>
          <details
            className="mobile-navigation"
            ref={menu}
            onKeyDown={(event) => {
              if (event.key === "Escape" && menu.current?.open) {
                close();
                menu.current.querySelector("summary")?.focus();
              }
            }}
          >
            <summary aria-label="Navigation menu">
              <Menu className="menu-icon" aria-hidden="true" />
              <X className="close-icon" aria-hidden="true" />
            </summary>
            <nav aria-label="Mobile navigation">
              {links}
              <Link href="/#audit" onClick={close}>
                Request a Free Recovery Audit
              </Link>
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}
