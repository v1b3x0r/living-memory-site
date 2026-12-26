"use client";

import { useEffect, useRef } from "react";
import { launcherUrl } from "../lib/launcher";
import { BASE_PATH } from "../lib/base-path";
import { LmeMark } from "./LmeMark";
import { CHATGPT_PLUGIN, type Language } from "../content/landing-copy";

function Links({ lang }: { lang: Language }) {
  const th = lang === "th";
  const url = (path: string) => launcherUrl("viibe-nav", (th ? "/th" : "") + path);
  return (
    <>
      <a href={BASE_PATH + "/pricing/" + (th ? "#thai-guide" : "")}>{th ? "ราคา" : "Pricing"}</a>
      <a href={url("/about")}>{th ? "เกี่ยวกับเรา" : "About"}</a>
      <details className="using">
        <summary>{th ? "วิธีใช้" : "Using"}</summary>
        <div className="using-links">
          <a href={CHATGPT_PLUGIN}>ChatGPT</a>
          <a href={url("/desktop")}>Desktop App</a>
        </div>
      </details>
      <a className="button remote-library" href={url("#my-capsules")}>
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <path fillRule="evenodd" d="M5 1h6v2h2v4h2v8H1V7h2V3h2zm0 6h6V3H5zm2 2v4h2V9z" />
        </svg>
        {th ? "แคปซูลออนไลน์ของฉัน" : "Remote Library"}
      </a>
      <a className="button button--primary" href={url("")}>{th ? "เปิดเว็บแอป" : "Launch Web App"}</a>
    </>
  );
}

export function SiteHeader({ lang }: { lang: Language }) {
  const th = lang === "th";
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = header.current!;
    const dismiss = (event: Event) => {
      for (const menu of root.querySelectorAll<HTMLDetailsElement>("details[open]")) {
        if (!menu.contains(event.target as Node)) menu.open = false;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !root.contains(event.target as Node)) return;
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
      <LmeMark href={BASE_PATH + "/" + (th ? "#thai-guide" : "")} />
      <a className="lang-switch" lang={th ? "en" : "th"} href={th ? "#main-content" : "#thai-guide"}>
        {th ? "English" : "ภาษาไทย"}
      </a>
      <nav className="site-nav" aria-label={th ? "เมนูเว็บไซต์" : "Site"}><Links lang={lang} /></nav>
      <details className="nav-menu">
        <summary aria-label={th ? "เมนู" : "Menu"}><span className="nav-menu__bars" aria-hidden="true" /></summary>
        <nav className="nav-menu__panel" aria-label={th ? "เมนูเว็บไซต์" : "Site"}><Links lang={lang} /></nav>
      </details>
    </header>
  );
}
