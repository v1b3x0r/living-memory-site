"use client";

import { useEffect, useRef } from "react";
import { launcherUrl } from "../lib/launcher";
import { LmeMark } from "./LmeMark";

function Links() {
  return (
    <>
      <a href={launcherUrl("viibe-nav", "/pricing")}>Pricing</a>
      <a href={launcherUrl("viibe-nav", "/about")}>About</a>
      <details className="using">
        <summary>Using</summary>
        <div className="using-links">
          <a href={launcherUrl("viibe-nav", "/chatgpt")}>ChatGPT</a>
          <a href={launcherUrl("viibe-nav", "/desktop")}>Desktop App</a>
        </div>
      </details>
      <a className="button button--primary" href={launcherUrl("viibe-nav")}>Launch Web App</a>
    </>
  );
}

export function SiteHeader() {
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = header.current!;
    const dismiss = (event: Event) => {
      for (const menu of root.querySelectorAll<HTMLDetailsElement>("details[open]")) {
        if (!menu.contains(event.target as Node)) menu.open = false;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const menu = (event.target as Element).closest<HTMLDetailsElement>("details[open]");
      if (menu) {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    };
    root.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      root.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  return (
    <header className="site-header" ref={header}>
      <LmeMark href="#main-content" />
      <nav className="site-nav" aria-label="Site"><Links /></nav>
      <details className="nav-menu">
        <summary aria-label="Menu"><span className="nav-menu__bars" aria-hidden="true" /></summary>
        <nav className="nav-menu__panel" aria-label="Site"><Links /></nav>
      </details>
    </header>
  );
}
