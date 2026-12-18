import { LibraryFAQ } from "../components/LibraryFAQ";
import { FeedbackBox } from "../components/FeedbackBox";
import { Hero } from "../components/Hero";
import { Installer } from "../components/Installer";
import { Telemetry } from "../components/Telemetry";
import { WebMcpTools } from "../components/WebMcpTools";
import { WhatHappened } from "../components/WhatHappened";
import { BASE_PATH } from "../lib/base-path";
import { launcherUrl } from "../lib/launcher";

const paths = [
  ["Write in your browser", "Start with one sentence. Save it on this device without an account. Download a memory as text, or export a Capsule backup before clearing site data.", "Open my journal", "/"],
  ["Talk it through", "Ask ChatGPT to interview you one question at a time. Review the draft, then choose what Living Memory saves in an online Capsule.", "Try the interview", "/chatgpt"],
  ["Keep a local library", "Organize family stories, recipes and decisions on your computer. Use a backup file to move your work between the browser and Desktop.", "Get the latest Desktop release", "/desktop"],
] as const;

export default function Home() {
  return (
    <>
      <Telemetry event="landing_view" />
      <WebMcpTools />
      <Hero />
      <main id="main-content">
        <section className="story-start" aria-labelledby="start-title">
          <h2 id="start-title">How would you like to begin?</h2>
          <p>A Capsule might hold the history of your home, a family recipe or the know-how behind a business. If someone took over your orchard tomorrow, how would they know when to water the trees? What do you notice that they might miss?</p>
          <div className="story-paths">
            {paths.map(([title, body, action, path]) => (
              <article key={path}>
                <h3>{title}</h3><p>{body}</p>
                <a className="text-link" href={launcherUrl("viibe-start", path)}>{action} →</a>
              </article>
            ))}
          </div>
          <aside className="story-note">
            <h3>Where is my story?</h3>
            <p>Browser and Desktop journals stay on the device where you wrote them. Signing in does not upload them. For stories saved through ChatGPT, use the same Living Memory account to <a className="text-link" href={launcherUrl("viibe-library", "/#my-capsules")}>find your online Capsules</a>.</p>
            <p>Free online Capsules can expire after about 21 days of inactivity. Keep your own copy of anything irreplaceable. Check <a className="text-link" id="pricing" href={launcherUrl("viibe-pricing", "/pricing")}>current prices and lifetime options</a> before you pay.</p>
            <p>A visitor link lets anyone who holds it read the Capsule and ask Pakkana about its contents, including later additions. Preview it before sharing.</p>
          </aside>
          <p><a className="text-link" href="#faq">FAQ</a> · <a className="text-link" lang="th" href="#thai-guide">คู่มือภาษาไทย</a></p>
          <p>Need help? <a className="text-link" href={BASE_PATH + "/known-issues/"}>Known issues</a> · <a className="text-link" href="mailto:support@living-memory.app">support@living-memory.app</a></p>
        </section>
        <LibraryFAQ />
        <details className="story-more">
          <summary>Developer setup · Connect an MCP client</summary>
          <Installer />
        </details>
        <details className="story-more">
          <summary>From the archive · August 2026 multi-agent demo</summary>
          <WhatHappened />
        </details>
        <FeedbackBox variant="link" />
      </main>
    </>
  );
}
