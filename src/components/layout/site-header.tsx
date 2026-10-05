"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
export function SiteHeader() {
  const menu = useRef<HTMLDetailsElement>(null);
  const [chapter, setChapter] = useState("");
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const hero = document.querySelector(".hero");
    const chapters = Array.from(
      document.querySelectorAll("#how-it-works, #pilot, #why-zero-ember, #questions, #audit"),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setChapter(entry.target.id);
      },
      { rootMargin: "-15% 0px -55% 0px" },
    );
    const heroObserver = new IntersectionObserver(([entry]) => {
      setPastHero(!entry.isIntersecting);
      if (entry.isIntersecting) setChapter("");
    });
    chapters.forEach((section) => observer.observe(section));
    if (hero) heroObserver.observe(hero);
    return () => {
      observer.disconnect();
      heroObserver.disconnect();
    };
  }, []);
  function close() {
    if (menu.current) menu.current.open = false;
  }
  const links = (
    <>
      <Link
        href="/#how-it-works"
        onClick={close}
        aria-current={chapter === "how-it-works" ? "location" : undefined}
      >
        The work
      </Link>
      <Link
        href="/#pilot"
        onClick={close}
        aria-current={chapter === "pilot" ? "location" : undefined}
      >
        The pilot
      </Link>
      <Link
        href="/#why-zero-ember"
        onClick={close}
        aria-current={chapter === "why-zero-ember" ? "location" : undefined}
      >
        Why Zero Ember
      </Link>
      <Link
        href="/#questions"
        onClick={close}
        aria-current={chapter === "questions" ? "location" : undefined}
      >
        Questions
      </Link>
    </>
  );
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="site-header" data-past-hero={pastHero}>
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
