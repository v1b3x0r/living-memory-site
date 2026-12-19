import { BASE_PATH } from "../lib/base-path";
import { launcherUrl } from "../lib/launcher";

export function LibraryFAQ() {
  return (
    <section id="faq" className="library-faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently asked questions</h2>
      <details className="story-more">
        <summary>What does online storage cost? Can I keep my journal for free?</summary>
        <p>You can keep your journal on your own device for free. If you want us to store a Capsule online, pay ฿1 per day per Capsule in one payment for the period you choose. Free online Capsules may expire after about 21 days of inactivity. Open <a href={launcherUrl("faq-library", "/#my-capsules")}>My Capsules</a> to check your storage dates and options. An existing World subscription is managed under World billing.</p>
      </details>
      <details className="story-more">
        <summary>How do I keep a copy or change computers?</summary>
        <p>Open a saved browser memory to download its text. To move a whole local Capsule and its children, export a JSON backup and import it in a new workspace. Keep each root backup private. A browser backup does not include online Capsules.</p>
      </details>
      <details className="story-more">
        <summary>Who can read my stories? How do I use Pakkana?</summary>
        <p>Anyone using the same browser profile can read local entries, even after sign-out. Saving online creates no visitor link. Existing members may see new entries. If someone sends you a visitor link, open it to read and ask Pakkana questions without ChatGPT. Anyone with that link can view the entire Capsule, including later additions and original photos. Visitors cannot edit. <a href={BASE_PATH + "/privacy/"}>Read the hosted service privacy policy</a>.</p>
      </details>
      <details className="story-more" lang="th">
        <summary>เริ่มใช้งานและคำถามที่พบบ่อยภาษาไทย</summary>
        <p id="thai-help">Living Memory คือระบบส่งต่อความทรงจำระหว่างรุ่น ช่วยให้คุณเก็บความรู้ ประสบการณ์ และวิธีที่คุณมองโลกไว้ให้ตัวเองและคนรุ่นต่อไป</p>
        <p><a href={launcherUrl("faq-write", "/th")}>เขียนในเบราว์เซอร์</a> ได้โดยไม่ต้องสมัคร เปิดเรื่องที่เขียนเพื่อดาวน์โหลดไฟล์ข้อความ หรือส่งออกแคปซูลหลักเป็นไฟล์ JSON เพื่อนำเข้าใน <a href={launcherUrl("faq-desktop", "/th/desktop")}>Desktop</a> ข้อมูลในเครื่องยังอ่านได้จากโปรไฟล์เบราว์เซอร์เดิมแม้ออกจากระบบ</p>
        <p>ถ้าอยากเล่าทีละคำถาม ให้เปิด <a href={launcherUrl("faq-talk", "/th/chatgpt")}>คู่มือ ChatGPT</a> แล้วใช้บัญชี Living Memory เดิมเพื่อเปิด <a href={launcherUrl("faq-online", "/th#my-capsules")}>คลังออนไลน์</a> แยกจากสมุดในเครื่อง ไม่มีการซิงก์อัตโนมัติ</p>
        <p>เก็บบันทึกในเครื่องได้ฟรี หากต้องการ<a href={launcherUrl("faq-price", "/th/pricing")}>ฝากเราดูแลแคปซูลออนไลน์</a> ค่าบริการวันละ 1 บาทต่อใบ จ่ายครั้งเดียวตามช่วงเวลาที่เลือก แคปซูลออนไลน์แบบฟรีอาจหมดอายุเมื่อไม่ได้ใช้งานประมาณ 21 วัน ไฟล์สำรองจากเบราว์เซอร์ไม่รวมแคปซูลออนไลน์</p>
        <p>การบันทึกออนไลน์ไม่ได้สร้างลิงก์แชร์ สมาชิกเดิมอาจเห็นเรื่องที่เพิ่มใหม่ ใครก็ตามที่มีลิงก์เยี่ยมชมเปิดอ่านทั้งแคปซูล ดูรูปต้นฉบับและข้อมูลที่เพิ่มภายหลัง รวมถึงถามผักคะน้า (Pakkana) ได้โดยไม่ต้องมีบัญชี ChatGPT แต่แก้ไขไม่ได้ <a href={BASE_PATH + "/privacy/"}>นโยบายความเป็นส่วนตัว (อังกฤษ)</a></p>
      </details>
    </section>
  );
}
