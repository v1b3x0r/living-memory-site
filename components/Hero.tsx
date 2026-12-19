import { landing } from "../content/landing-copy";
import { launcherUrl } from "../lib/launcher";
import { SiteHeader } from "./SiteHeader";
import { WorldEnv } from "./WorldEnv";

/**
 * The entrance scene (reskin round 1b, 2026-08-23 — founder-approved
 * STRUCTURAL change). The hero is a full-bleed shell that sits OUTSIDE the
 * constrained page column: the world scene is the environment of the whole
 * band, the header overlays it, and the copy sits in an inner grid that
 * still aligns with the `--page` column everything below uses. On a phone
 * the scene stays behind the copy — the copy lands on the paper fade the
 * asset was drawn with, never as a second stacked block.
 */
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      {/* The scene belongs to this band. It is not a fixed page environment:
          tint and artwork stop at the Hero instead of leaking through the
          notice above it and the paper sections below it. */}
      <WorldEnv />
      <div className="hero__inner">
        <SiteHeader />
        <div className="hero__copy">
          <a className="viibe-home" href="https://viibe.to/">← Viibe</a>
          <h1 id="hero-title">{landing.hero.headline}</h1>
          <p className="hero__support">
            {landing.hero.support.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          <div className="hero__cta">
            <a className="button button--secondary" href={launcherUrl("viibe-write")}>Write a memory</a>
            <a href={launcherUrl("viibe-talk", "/chatgpt")}>Start in ChatGPT →</a>
            <a href="#thai-guide" lang="th">อ่านภาษาไทย →</a>
          </div>
          <p className="trust-row">{landing.hero.trust.join(" · ")}</p>
        </div>
      </div>
    </section>
  );
}
