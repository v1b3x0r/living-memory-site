import { SiteFooter } from "../components/SiteFooter";
import { LibraryFAQ } from "../components/LibraryFAQ";
import { Rooftop } from "../components/rooftop/Rooftop";
import { Hero } from "../components/Hero";
import { Telemetry } from "../components/Telemetry";
import { launcherUrl } from "../lib/launcher";

const stories = [
  ["Today’s meal", "What did you order? Who was there, and what made you laugh?"],
  ["Before you retire", "If someone took over your orchard tomorrow, how would they know when to water the trees? What do you notice that they might miss?"],
  ["When you sell your business", "Which orders do you turn down, even on a quiet day? Tell the next owner about the order that taught you why."],
] as const;

export default function Home() {
  return (
    <>
      <Telemetry event="landing_view" />
      <Rooftop />
      <Hero />
      <main id="main-content">
        <section className="story-start" aria-labelledby="start-title">
          <section id="thai-guide" lang="th" tabIndex={-1} aria-labelledby="thai-title">
            <h2 id="thai-title">มีเรื่องไหนที่อยากจำไว้ หรืออยากให้ใครสักคนรู้?</h2>
            <p>อาหารมื้อหนึ่งที่ชอบ สูตรอาหารของคนในบ้าน หรือบทเรียนที่กว่าจะรู้ก็ผ่านอะไรมาเยอะ เก็บไว้ให้ตัวเองกลับมาอ่าน หรือส่งต่อให้คนที่คุณรัก</p>
            <a className="button button--primary" href={launcherUrl("viibe-th", "/th")}>เริ่มเขียนฟรี</a>
            <p>เขียนในเบราว์เซอร์ได้โดยไม่ต้องสมัคร คนที่ใช้โปรไฟล์เบราว์เซอร์เดียวกันอ่านบันทึกในเครื่องได้แม้คุณออกจากระบบแล้ว</p>
            <h3>ลองเริ่มจากสิ่งที่คุณสังเกตเห็น</h3>
            <ul>
              <li>ก่อนเกษียณ ถ้าพรุ่งนี้ลูกมาดูแลสวนแทน คุณดูตรงไหนถึงรู้ว่าวันนี้ควรรดน้ำ?</li>
              <li>ถ้าขายกิจการ มีงานแบบไหนที่อยากเตือนเจ้าของใหม่ว่าอย่ารับ เพราะอะไร?</li>
              <li>ถ้าในสูตรเขียนแค่ “กวนจนได้ที่” ลูกหลานจะรู้ได้อย่างไรว่าถึงเวลาปิดไฟ?</li>
            </ul>
            <p><strong>เก็บไว้เองได้ฟรี</strong> การเข้าสู่ระบบไม่ได้อัปโหลดบันทึกในเครื่อง หากเปลี่ยนเครื่อง ให้ส่งออกไฟล์สำรองแล้วนำเข้าอีกเครื่อง ไฟล์นี้ไม่รวมแคปซูลออนไลน์</p>
            <p><strong>ฝากเราดูแลแคปซูลออนไลน์ วันละ 1 บาทต่อใบ</strong> จะฝากไว้ช่วงสั้น ๆ ระหว่างส่งต่องาน หรือฝากไว้ให้ครอบครัวกลับมาอ่านกันได้นาน ๆ ก็เลือกได้ จ่ายครั้งเดียวตามระยะเวลาที่เลือก เช่น ฝาก 1 ใบ 30 วัน จ่าย 30 บาท</p>
            <p>เริ่มใช้แคปซูลออนไลน์ได้ฟรี แคปซูลแบบฟรีอาจหมดอายุเมื่อไม่ได้ใช้งานประมาณ 21 วัน ควรเก็บสำเนาเรื่องสำคัญไว้ด้วย</p>
            <p><a className="text-link" href={launcherUrl("viibe-th", "/th/pricing")}>ดูราคาฝากออนไลน์</a> · <a className="text-link" href="#thai-help">วิธีเก็บสำเนา เปิดข้ามเครื่อง และแชร์</a></p>
          </section>
          <h2 id="start-title">What would you like to remember?</h2>
          <p>A Capsule keeps related stories together. Start with one moment and the detail you’d like to remember about it.</p>
          <div className="story-paths">
            {stories.map(([title, prompt]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{prompt}</p>
              </article>
            ))}
          </div>
          <h2>In the family kitchen</h2>
          <p>Living Memory is an Intergenerational Memory System. When a recipe says “stir until ready,” you can leave the next cook a clue in your own words.</p>
          <blockquote>“I turn off the heat as soon as I smell toasted nuts. The pan stays hot enough to finish the job.”</blockquote>
          <p>Before sharing a visitor link, check the whole Capsule. Anyone with the link can read every entry, see original photos and return to see future additions.</p>
          <section className="story-note" aria-labelledby="pricing">
            <h2 id="pricing">What’s free? When do I pay?</h2>
            <p><strong>Free on this device.</strong> Write in your browser without an account. Your browser and Desktop journals stay on your device. Signing in does not upload them. You can export a local backup and import it on another device.</p>
            <p><strong>Free to start online.</strong> Open your <a className="text-link" href={launcherUrl("viibe-library", "/#my-capsules")}>online Capsules</a> on another device with the same account. Free Capsules can expire after about 21 days of inactivity. Keep your own copy of important stories.</p>
            <p><strong>Online storage costs ฿1 per day per Capsule.</strong> We can look after a Capsule for a short handover or keep it online for your family to revisit over the years. Pay once for the period you choose. For example, storing one Capsule for 30 days costs ฿30. <a className="text-link" href={launcherUrl("viibe-pricing", "/pricing")}>See storage prices</a></p>
          </section>
        </section>
        <LibraryFAQ />
      </main>
      <SiteFooter home />
    </>
  );
}
