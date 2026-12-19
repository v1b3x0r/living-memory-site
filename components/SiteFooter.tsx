import { KEEP_PATH } from "../lib/install-copy";
import { launcherUrl } from "../lib/launcher";
import { PRIVACY_PATH, SUPPORT_PATH, TERMS_PATH } from "../lib/site-links";

export function SiteFooter({ compact = false, home = false }: { compact?: boolean; home?: boolean }) {
  return (
    <footer className="site-footer">
      <nav aria-label="Footer">
        {home && <a href="https://viibe.to/">← Viibe</a>}
        {!compact && <a href={launcherUrl("viibe-footer", "/whats-new")}>What’s New</a>}
        <a href={SUPPORT_PATH}>Help</a>
        {!compact && <a href={KEEP_PATH}>World billing</a>}
        <a href={PRIVACY_PATH}>Privacy</a>
        <a href={TERMS_PATH}>Terms</a>
      </nav>
    </footer>
  );
}
