import { landing } from "../content/landing-copy";
import { launcherUrl } from "../lib/launcher";
import { SiteHeader } from "./SiteHeader";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__inner">
        <SiteHeader />
        <div className="hero__copy">
          <h1 id="hero-title">{landing.hero.headline}</h1>
          <p className="hero__support">
            {landing.hero.support.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </p>
          <div className="hero__cta">
            <a className="button button--secondary" href={launcherUrl("viibe-write")}>Write a memory</a>
            <a href="#thai-guide" lang="th">อ่านภาษาไทย →</a>
          </div>
          <p className="trust-row">{landing.hero.trust.join(" · ")}</p>
          <p className="hero__privacy">Anyone using this browser profile can read your local journal, even after sign-out.</p>
        </div>
      </div>
    </section>
  );
}
