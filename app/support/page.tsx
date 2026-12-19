import { KEEP_PATH } from "../../lib/install-copy";
import type { Metadata } from "next";
import { FeedbackBox } from "../../components/FeedbackBox";
import { PolicyPage } from "../../components/PolicyPage";

export const metadata: Metadata = {
  title: "Support | Living Memory Engine",
  description: "Get help with Living Memory Engine.",
};

export default function SupportPage() {
  return (
    <PolicyPage
      eyebrow="HUMAN SUPPORT"
      title="Support"
      updated="December 19, 2026"
    >
      <p>
        Email <a href="mailto:support@living-memory.app">support@living-memory.app</a> for hosted access,
        privacy, deletion, or reliability questions. This is the shared support mailbox for products
        published by Natthawut Phurahong (Living Memory Engine and Squish). Include the approximate
        time of the problem and the client you used. Never email an API key, password, one-time code,
        or full memory token.
      </p>
      <h2>Finding your stories</h2>
      <p>For a local journal, return to the browser profile where you wrote it. For online Capsules, sign in with the same Living Memory account. If you used GitHub, try your account email. Contact support if you cannot find your library.</p>
      <p><a href="https://living-memory.app/reading#known-issues">Known issues</a> · <a href="https://viibe.to/.well-known/security.txt">Security contact</a></p>
      <h2>Capsule storage</h2>
      <p>Keep a local copy for free. Online storage starts free. You can pay once for a chosen period at ฿1 per day per Capsule. Check your dates in <a href="https://living-memory.app/#my-capsules">My Capsules</a>.</p>
      <h2 id="billing">World billing, cancellation, and refunds</h2>
      <ul>
        <li>
          The separate World subscription is US$9/month, billed through RevenueCat Web Billing with Stripe. Sign in
          and use <strong>Manage or cancel subscription</strong> under Billing on your <a href={KEEP_PATH}>World account page</a> —
          receipts, card changes, and cancellation are all there. The link in your RevenueCat receipt
          email opens the same page.
        </li>
        <li>
          Locked out of the account page? Email us from the address you subscribed with and we will
          cancel for you — effective at the end of the current paid period.
        </li>
        <li>Refund requests are reviewed case by case; include the approximate purchase time.</li>
        <li>We aim to answer billing email within 2 business days.</li>
      </ul>
      <h2 id="feedback">Report a problem in one tap</h2>
      <FeedbackBox />
    </PolicyPage>
  );
}
