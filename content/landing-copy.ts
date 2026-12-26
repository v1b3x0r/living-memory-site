export const FEEDBACK_EMAIL = "support@living-memory.app";
export const CHATGPT_PLUGIN = "https://chatgpt.com/plugins/plugin_asdk_app_6ac348e8c89c8191a081cab81baadeba";

export const landing = {
  en: {
    title: "We help you remember",
    endings: ["where the pipes run.", "which switch does what.", "how high the water rose.", "why you moved the fence."],
    description: "Keep a record of what you know, what happened, and why things are the way they are. For yourself and for those who come after you.",
    chat: "Open in ChatGPT",
    how: "See how it works",
    example: "Where does the water pipe run?",
    steps: [
      ["Take a photo", "Once the grass grows back, the trench disappears. Photograph the route while you can still see it. Include a landmark like the garden tap."],
      ["Talk it through", "Open Living Memory in ChatGPT and connect if asked. Paste the prompt below. Attach your photo and describe the route in your own words."],
      ["Save and check", "Review the details, then ask Living Memory to save the Capsule. In a new chat, ask Living Memory to open “Garden pipes” and show you what you recorded."],
    ],
    start: "Start with this prompt",
    prompt: "Help me make a Living Memory Capsule called “Garden pipes”. Ask me one question at a time about the pipe route, when it was installed and why we chose that route. Keep uncertain details separate. Show me the note for approval before saving it with my photo. Don’t share it.",
    copy: "Copy prompt",
    copied: "Copied!",
    manual: "Select the prompt above and copy it manually.",
    caution: "These notes are a record of what you remember. Have underground lines located before digging.",
    lifecycle: "Keep it active, extend its life, or revive it later.",
    preview: "Try the pricing preview",
  },
  th: {
    title: "Living Memory ช่วยจำ",
    endings: ["ท่อน้ำฝังไว้ตรงไหน", "สวิตช์ไหนเปิดไฟดวงไหน", "ตอนนั้นน้ำท่วมถึงไหน", "ทำไมถึงย้ายแนวรั้ว"],
    description: "จดไว้ว่าเคยทำอะไรไปบ้าง ตอนนั้นเกิดอะไรขึ้น ทำไมถึงตัดสินใจแบบนั้น เก็บไว้อ่านเองหรือส่งต่อให้คนที่มาดูแลต่อก็ได้",
    chat: "เปิดใน ChatGPT",
    how: "ดูวิธีใช้",
    example: "ท่อน้ำใต้สนามหญ้าเดินไว้ตรงไหนบ้าง",
    steps: [
      ["ถ่ายรูปแนวท่อ", "พอหญ้าขึ้นเต็มสนามก็ไม่เห็นแล้วว่าขุดไว้ตรงไหน ถ่ายรูปตอนที่ยังเห็นแนวท่อให้ติดจุดสังเกตอย่างก๊อกน้ำในสวนไว้ด้วย"],
      ["เดินไปเล่าไป", "เปิด Living Memory ใน ChatGPT ถ้าระบบขอให้เชื่อมต่อบัญชี ให้เชื่อมต่อก่อน วางข้อความด้านล่าง แนบรูป แล้วเล่าว่าท่อเดินจากไหนไปไหน"],
      ["บันทึกแล้วลองถาม", "อ่านทวนแล้วบอกให้บันทึกเป็นแคปซูล ลองเปิดแชตใหม่แล้วขอให้ Living Memory เปิดแคปซูล “ท่อน้ำในสวน” ให้ดูอีกครั้ง"],
    ],
    start: "เริ่มคุยด้วยข้อความนี้",
    prompt: "ช่วยทำแคปซูล Living Memory ชื่อ “ท่อน้ำในสวน” ถามฉันทีละข้อว่าเดินท่อไว้ตรงไหน ทำเมื่อไหร่ แล้วทำไมถึงเลือกแนวนี้ แยกเรื่องที่ยังไม่แน่ใจไว้ให้ด้วย สรุปให้ฉันตรวจและรอยืนยันก่อนบันทึกพร้อมรูป ยังไม่ต้องแชร์",
    copy: "คัดลอกข้อความ",
    copied: "คัดลอกแล้ว",
    manual: "เลือกข้อความด้านบนแล้วคัดลอกเองได้เลย",
    caution: "บันทึกนี้มาจากความทรงจำ ก่อนขุดให้ช่างตรวจตำแหน่งท่อและสายใต้ดินจริงก่อนเสมอ",
    lifecycle: "ใช้ต่อเนื่อง เติมวันไว้ล่วงหน้า หรือกลับมาชุบชีวิตแคปซูลทีหลัง",
    preview: "ลองคำนวณราคาในแบบจำลอง",
  },
} as const;

export type Language = keyof typeof landing;
