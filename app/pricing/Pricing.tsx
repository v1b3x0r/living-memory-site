"use client";

import { useState } from "react";
import { SiteHeader } from "../../components/SiteHeader";
import { CHATGPT_PLUGIN } from "../../content/landing-copy";
import { inspect, retention, simulate, start } from "../../lib/lifecycle-preview";

const symbols = {
  active: "M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z",
  sleep: "M6 1h3v1H7v2H6v4h1v2h2v1h4V9h2v3h-2v2h-2v1H5v-1H3v-2H2v-2H1V6h1V4h2V2h2zM12 2h1v2h2v1h-2v2h-1V5h-2V4h2z",
  deleted: "M6 1h4v2h4v2H2V3h4zM3 6h10v9H3zM5 7v6h1V7zm3 0v6h1V7zm3 0v6h1V7z",
};

export function Pricing() {
  const [clock, setClock] = useState(start);
  const [days, setDays] = useState(30);
  const [minimum, setMinimum] = useState(30);
  const [used, setUsed] = useState(false);
  const { day, until, spent } = clock;
  const { stage, fee, asleep, total, extra } = inspect(clock, minimum);
  const active = stage === "active";
  const deleted = stage === "deleted";
  const remaining = until - day;
  function change(action: Parameters<typeof simulate>[1], amount = 0) {
    setClock(simulate(clock, action, amount, minimum));
    setUsed(action === "use");
  }
  function reset() {
    setClock(start);
    setMinimum(30);
    setDays(30);
    setUsed(false);
  }
  return <main id="main-content" className="shop pricing">
    <span id="thai-guide" tabIndex={-1} />
    {(["en", "th"] as const).map(lang => {
      const th = lang === "th";
      const t = (en: string, thai: string) => th ? thai : en;
      const duration = (n: number) => n.toLocaleString("en-US") + t(n === 1 ? " day" : " days", " วัน");
      const when = (n: number) => t("Day ", "วันที่ ") + n;
      const stages = [
        ["active", t("Active", "ใช้งาน"), t("Start with 21 days", "เริ่มต้น 21 วัน")],
        ["sleep", t("Hibernating", "จำศีล"), t("Up to 365 days", "นานสุด 365 วัน")],
        ["deleted", t("Deleted", "ลบแล้ว"), t("Permanent", "ถาวร")],
      ] as const;
      return <div key={lang} lang={lang} className="shop-language">
        <SiteHeader lang={lang} />
        <aside className="today">
          <strong>{t("Available today", "ใช้ได้วันนี้")}</strong>
          <span>{t("Extend one online Capsule for ฿1/day. Hibernation and revival aren’t live yet.", "เติมอายุแคปซูลออนไลน์วันละ ฿1 ต่อแคปซูล ตอนนี้ยังจำศีลหรือชุบชีวิตไม่ได้")}</span>
          <a href={CHATGPT_PLUGIN}>{t("Open in ChatGPT", "เปิดใน ChatGPT")} ↗</a>
        </aside>
        <section className="storefront">
          {["top-left","banana-tree","bottom-left","bottom-right"].map(name =>
            <div key={name} className={"scenery " + name} aria-hidden="true" />)}
          <div className="board">
            <div className="sim-label">{t("Interactive preview · No real charges", "ลองเล่นได้ · ไม่มีการเรียกเก็บเงินจริง")}</div>
            <h1>{t("The life of a Capsule", "วงจรชีวิตแคปซูล")}</h1>
            <ol className="cycle">
              {stages.map(([id, name, caption]) => <li key={id} aria-current={id === stage ? "step" : undefined}>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path fillRule="evenodd" d={symbols[id]} /></svg>
                <strong>{name}</strong><small>{caption}</small>
              </li>)}
              </ol>
            <div className="revive-loop"><span>{t("Revive · ฿3/day", "ชุบชีวิต · ฿3/วัน")}</span></div>
            <div className="sim-readout" aria-live="polite" aria-atomic="true">
              <strong>{when(day)} · {active ? duration(remaining) + t(" left", "ที่เหลือ") :
                deleted ? t("Permanently deleted", "ลบถาวรแล้ว") : t("Hibernating for ", "จำศีลมาแล้ว ") + duration(asleep)}</strong>
              <div>{active ? t("Hibernation starts on ", "เริ่มจำศีลใน") + when(until) :
                deleted ? t("This Capsule can no longer be revived.", "ชุบชีวิตแคปซูลนี้ไม่ได้แล้ว") :
                t("Deletion on ", "ลบถาวรใน") + when(until + retention)} · {t("Total spent", "ยอดสะสม")} ฿{spent.toLocaleString("en-US")}</div>
            </div>
            {!deleted && <div className="sim-row travel">
              <span>{t("Skip ahead", "ข้ามเวลา")}</span>
              {[1, 7, 30].map(n => <button key={n} onClick={() => change("wait", n)}>+{duration(n)}</button>)}
              <button onClick={() => change("wait", active ? remaining : retention - asleep)}>
                {active ? t("To expiry", "ถึงวันหมดอายุ") : t("To deletion", "ถึงวันลบ")}</button>
            </div>}
            {active ? <>
              <div className="sim-row">
                <button className="purple" onClick={() => change("use")}>{t("Use Capsule", "ใช้แคปซูล")}</button>
                <select aria-label={t("Extension length","จำนวนวันที่เติม")} value={days} onChange={e => setDays(Number(e.target.value))}>
                  {[30,365,1000].map(n => <option key={n} value={n}>{duration(n)}</option>)}
                </select>
                <button className="gold" onClick={() => change("extend", days)}>{t("Extend", "เติมอายุ")} · ฿{days.toLocaleString("en-US")}</button>
              </div>
              <p>{used ? (remaining > 21 ? t("Your longer extension is protected.", "อายุที่เติมไว้ยังอยู่ครบ") : t("You have 21 days from today.", "นับจากวันนี้มีเวลาอีก 21 วัน")) :
                t("Try skipping 7 days, then use your Capsule.", "ลองข้ามไป 7 วัน แล้วกดใช้แคปซูล")}</p>
            </> : !deleted && <>
              <div className="sim-row">
                <label><input type="checkbox" checked={minimum === 30} onChange={e => setMinimum(e.target.checked ? 30 : 0)} /> {t("฿30 checkout minimum", "ขั้นต่ำช่องทางจ่าย ฿30")}</label>
                <button className="gold" onClick={() => change("revive")}>{t("Revive", "ชุบชีวิต")} · ฿{total}</button>
              </div>
              <p>{t("Fee", "ค่าชุบ")} ฿{fee} + ฿{extra} {t("in extra time", "สำหรับเติมอายุ")} → 21 + {extra} = {duration(21 + extra)}</p>
            </>}
            <button className="restart" onClick={reset}>↺ {t("Start over", "เริ่มใหม่")}</button>
          </div>
        </section>
        <section className="counter">
          <h2>{t("How the preview works", "กติกาในแบบจำลอง")}</h2>
          <article><h3>{t("Use · 21 days", "ใช้งาน · 21 วัน")}</h3><p>{t("Add a memory or ask a question to refresh the next 21 days. A guest’s question counts too. Simply opening a page doesn’t.", "บันทึกเพิ่มหรือถาม AI ได้เวลา 21 วันนับจากวันนั้น แขกถามก็นับ แค่เปิดหน้าไว้ไม่นับ")}</p></article>
          <article><h3>{t("Extend · ฿1/day", "เติมอายุ · ฿1/วัน")}</h3><p>{t("Add days to the date you already have. Start with 21, add 30 and you have 51 days. Using the Capsule never shortens that time.", "เติมต่อจากวันหมดอายุเดิม เริ่มที่ 21 วัน เติมอีก 30 วัน รวมเป็น 51 วัน ใช้งานแล้วเวลาที่มีอยู่ไม่ลดลง")}</p></article>
          <article><h3>{t("Revive · ฿3/day", "ชุบชีวิต · ฿3/วัน")}</h3><p>{t("Pay for each day asleep to restart with 21 days. Any checkout minimum above the fee buys extra days. After 365 days asleep, deletion is permanent.", "คิดตามวันที่จำศีล ชุบแล้วเริ่มที่ 21 วัน ส่วนต่างจากยอดขั้นต่ำใช้เติมวันเพิ่ม ครบ 365 วันโดยไม่ชุบจะลบถาวร")}</p></article>
        </section>
        <section className="library-guide">
          <h2>{t("Before you try it", "ก่อนใช้งานจริง")}</h2>
          <p>{t("Today, online Capsules can expire after about 21 days of inactivity unless extended. Keep your own copy. The preview above uses whole days and never changes your account.", "ตอนนี้แคปซูลออนไลน์ที่ไม่ได้เติมอายุอาจหมดอายุหลังไม่ได้ใช้งานประมาณ 21 วัน ควรเก็บสำเนาไว้ด้วย แบบจำลองนับเป็นวันเต็มและไม่มีผลกับบัญชีจริง")}</p>
          <details><summary>{t("What would pause during hibernation?", "ระหว่างจำศีลจะใช้อะไรได้บ้าง")}</summary>
            <p>{t("Under this proposal, AI questions, new entries and QR access pause. People who still have permission can see the status and help pay to revive the Capsule. Owners could export or delete it without paying. ZIP export from ChatGPT isn’t available yet.", "ตามแผนจะพักการถาม AI การบันทึกเพิ่ม และการอ่านผ่าน QR ผู้ที่ยังมีสิทธิ์ดูสถานะและช่วยจ่ายค่าชุบได้ เจ้าของจะส่งออกหรือลบได้โดยไม่ต้องจ่าย ตอนนี้ ChatGPT ยังส่งออก ZIP ไม่ได้")}</p>
          </details>
        </section>
      </div>;
    })}
  </main>;
}
