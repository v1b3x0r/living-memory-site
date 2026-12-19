import { LibraryFAQ } from "../components/LibraryFAQ";
import { FeedbackBox } from "../components/FeedbackBox";
import { Hero } from "../components/Hero";
import { Installer } from "../components/Installer";
import { Telemetry } from "../components/Telemetry";
import { WebMcpTools } from "../components/WebMcpTools";
import { WhatHappened } from "../components/WhatHappened";
import { BASE_PATH } from "../lib/base-path";
import { launcherUrl } from "../lib/launcher";

const stories = [
  ["Before you retire", "If someone took over your orchard tomorrow, how would they know when to water the trees? What do you notice that they might miss?"],
  ["When you sell your business", "Which orders do you turn down, even on a quiet day? Tell the next owner about the order that taught you why."],
  ["In the family kitchen", "The recipe says “stir until ready.” What sound, smell or change in colour tells you to turn off the heat?"],
] as const;

export default function Home() {
  return (
    <>
      <Telemetry event="landing_view" />
      <WebMcpTools />
      <Hero />
      <main id="main-content">
        <section className="story-start" aria-labelledby="start-title">
          <section id="thai-guide" lang="th" tabIndex={-1} aria-labelledby="thai-title">
            <h2 id="thai-title">ก่อนเกษียณ อยากฝากเรื่องไหนไว้ให้คนที่มารับช่วงต่อ?</h2>
            <p>Living Memory คือสมุดบันทึกที่ให้คุณรวบรวมเรื่องเล่าและเคล็ดลับไว้เป็นแคปซูล แล้วเลือกให้คนอื่นเปิดอ่านได้</p>
            <ul>
              <li>ถ้าพรุ่งนี้ลูกมาดูแลสวนแทน คุณดูตรงไหนถึงรู้ว่าวันนี้ควรรดน้ำ?</li>
              <li>ถ้าขายกิจการ มีงานแบบไหนที่อยากเตือนเจ้าของใหม่ว่าอย่ารับ เพราะอะไร?</li>
              <li>ถ้าในสูตรเขียนแค่ “กวนจนได้ที่” ลูกหลานจะรู้ได้อย่างไรว่าถึงเวลาปิดไฟ?</li>
            </ul>
            <p><strong>ใช้ฟรี</strong> เขียนในเบราว์เซอร์ได้โดยไม่ต้องสมัคร เรื่องจะอยู่ในเครื่องนี้ แคปซูลออนไลน์ก็เริ่มฟรี แต่อาจหมดอายุเมื่อไม่ได้ใช้งานประมาณ 21 วัน</p>
            <p><strong>จ่ายเมื่อต้องการเพิ่มเวลาออนไลน์</strong> วันละ 1 บาทต่อใบ จ่ายครั้งเดียว เช่น 30 วัน 30 บาท ควรเก็บสำเนาเรื่องสำคัญไว้ด้วย</p>
            <a className="button button--primary" href={launcherUrl("viibe-th", "/th")}>เริ่มเขียนฟรี</a>
            <p><a className="text-link" href="#thai-help">วิธีเก็บสำเนา เปิดข้ามเครื่อง และแชร์</a></p>
          </section>
          <h2 id="start-title">What would you like to pass on?</h2>
          <p>A Capsule collects stories and practical advice in one place. Share a Capsule with the person taking over when you’re ready.</p>
          <div className="story-paths">
            {stories.map(([title, prompt]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{prompt}</p>
              </article>
            ))}
          </div>
          <section className="story-note" aria-labelledby="pricing">
            <h2 id="pricing">What’s free? When do I pay?</h2>
            <p><strong>Free on this device.</strong> Browser and Desktop journals stay on your device. You can write in the browser without an account. Signing in does not upload them. Export a backup to move your work to another device.</p>
            <p><strong>Free to start online.</strong> Open your <a className="text-link" href={launcherUrl("viibe-library", "/#my-capsules")}>online Capsules</a> on another device with the same account. Free Capsules can expire after about 21 days of inactivity. Keep your own copy of important stories.</p>
            <p><strong>Extra time online.</strong> Pay once to add time at ฿1 per day per Capsule. For example, 30 days for one Capsule costs ฿30. <a className="text-link" href={launcherUrl("viibe-pricing", "/pricing")}>See extension options</a></p>
          </section>
          <h2>Start with one answer</h2>
          <p><a className="text-link" href={launcherUrl("viibe-start")}>Write in your browser</a>, <a className="text-link" href={launcherUrl("viibe-start", "/chatgpt")}>let ChatGPT ask one question at a time</a> or <a className="text-link" href={launcherUrl("viibe-start", "/desktop")}>download Desktop</a>.</p>
          <p>Preview a visitor link before sharing it. Anyone with the link can read the whole Capsule, including later additions, and ask Pakkana about it.</p>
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
