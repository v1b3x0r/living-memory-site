import type { Language } from "../content/landing-copy";
import { launcherUrl } from "../lib/launcher";

export function LibraryGuide({ lang }: { lang: Language }) {
  const th = lang === "th";
  return (
    <section className="library-guide" id={th ? "thai-help" : "faq"}>
      <h2>{th ? "คู่มือการใช้งาน" : "Library guide"}</h2>
      <details>
        <summary>{th ? "สมุดในเครื่องและไฟล์สำรอง" : "Local journals and backups"}</summary>
        <p>{th
          ? "สมุดในเบราว์เซอร์กับแอป Desktop เก็บแยกกัน การเข้าสู่ระบบไม่ได้อัปโหลดบันทึกในเครื่อง คนที่ใช้โปรไฟล์เบราว์เซอร์เดียวกันอ่านสมุดในเบราว์เซอร์ได้แม้ออกจากระบบแล้ว"
          : "Browser and Desktop journals stay separate. Signing in does not upload them. Anyone using the same browser profile can read its local journal, even after sign-out."}</p>
        <p>{th
          ? "ย้ายสมุดไปเครื่องอื่นได้โดยส่งออกไฟล์สำรอง JSON แล้วนำเข้าอีกเครื่อง ไฟล์นี้ไม่รวมแคปซูลออนไลน์"
          : "To move a local Capsule, export a JSON backup and import it on the other device. This backup excludes online Capsules."}</p>
        <a href={launcherUrl("viibe-desktop", th ? "/th/desktop" : "/desktop")}>{th ? "คู่มือ Desktop" : "Desktop guide"}</a>
      </details>
      <details>
        <summary>{th ? "แคปซูลออนไลน์และการแชร์" : "Online Capsules and sharing"}</summary>
        <p>{th
          ? "เปิดแคปซูลออนไลน์ด้วยบัญชีเดิม การบันทึกไม่ได้สร้างลิงก์แชร์ สมาชิกเดิมอาจเห็นเรื่องใหม่ ใครก็ตามที่มีลิงก์เยี่ยมชมอ่านได้ทั้งแคปซูล รวมถึงรูปต้นฉบับและเรื่องที่เพิ่มภายหลัง ผู้เยี่ยมชมถามผักคะน้าได้ แต่แก้ไขไม่ได้"
          : "Open online Capsules with the same account. Saving creates no visitor link. Existing members may see new entries. Anyone with a visitor link can read the entire Capsule, including later additions and original photos. Visitors can ask Pakkana questions but cannot edit."}</p>
        <a href={launcherUrl("viibe-library", th ? "/th#my-capsules" : "/#my-capsules")}>{th ? "แคปซูลของฉัน" : "My Capsules"}</a>
      </details>
    </section>
  );
}
