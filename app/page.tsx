import { SiteFooter } from "../components/SiteFooter";
import { LibraryGuide } from "../components/LibraryGuide";
import { Rooftop } from "../components/rooftop/Rooftop";
import { Hero } from "../components/Hero";
import { Telemetry } from "../components/Telemetry";
import { SiteHeader } from "../components/SiteHeader";
import "./shop.css";

export default function Home() {
  return (
    <>
      <Telemetry event="landing_view" />
      <Rooftop />
      <main id="main-content" className="shop">
        <span id="thai-guide" tabIndex={-1} />
        {(["en", "th"] as const).map(lang => (
          <div lang={lang} className="shop-language" key={lang}>
            <SiteHeader lang={lang} />
            <Hero lang={lang} />
            <LibraryGuide lang={lang} />
          </div>
        ))}
      </main>
      <SiteFooter home />
    </>
  );
}
