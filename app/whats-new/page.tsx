import type { Metadata } from "next";
import { PolicyPage } from "../../components/PolicyPage";
import { launcherUrl } from "../../lib/launcher";
import { WHATS_NEW } from "../../content/whats-new";
import { pageMeta } from "../../lib/page-meta";
import { whatsNewEntryPath } from "../../lib/site-links";

export const metadata: Metadata = pageMeta({
  path: "whats-new",
  title: "What's new — Living Memory",
  description:
    "Archived Living Memory updates from August 2026. Each entry carries the day it was merged and the day somebody last opened the running product and watched it work.",
});

// The feed. Deliberately a list and not a blog: most changes do not deserve a
// write-up, and a changelog that only shows the changes big enough to write
// about is a changelog that looks stalled.
export default function WhatsNewIndexPage() {
  const [latest] = WHATS_NEW;

  return (
    <PolicyPage
      eyebrow="WHAT'S NEW"
      title="August 2026 archive"
      updated={latest.merged}
      dateLabel="Latest merge"
    >
      <p>These notes describe the original release. <a href={launcherUrl("viibe-archive", "/whats-new")}>Read current announcements and release notes</a>.</p>
      <ol className="feed">
        {WHATS_NEW.map((entry) => (
          <li className="feed__entry" key={`${entry.merged}-${entry.title}`}>
            <time className="feed__date" dateTime={entry.merged}>
              Merged {entry.merged}
            </time>
            <h2 className="feed__title">
              {entry.href ? (
                <a href={whatsNewEntryPath(entry.href)}>{entry.title}</a>
              ) : (
                entry.title
              )}
            </h2>
            <p className="feed__blurb">{entry.blurb}</p>
            <p className="feed__verified">
              Verified running {entry.verified} — {entry.verifiedBy}
            </p>
          </li>
        ))}
      </ol>

    </PolicyPage>
  );
}
