export const FEEDBACK_EMAIL = "support@living-memory.app";

export const landing = {
  en: {
    title: ["Your Private", "Time Capsule Library"],
    description: "A Capsule brings stories, photos and notes together. Online Capsules can also be shared by link.",
    write: "Write a memory",
    chat: "Try with ChatGPT",
    samples: "Sample entries",
    notes: [
      ["Lunch", "We split a bowl of noodles and ordered two desserts."],
      ["Family recipe", "Grandma turned off the heat as soon as she smelled toasted nuts."],
      ["The orchard", "The soil under the leaves was still damp, so I skipped watering."],
    ],
  },
  th: {
    title: ["ห้องสมุดแคปซูลเวลา", "ส่วนตัวของคุณ"],
    description: "แคปซูลรวมเรื่องเล่า รูปภาพ และบันทึกไว้ด้วยกัน แคปซูลออนไลน์แชร์ผ่านลิงก์ได้",
    write: "เขียนบันทึก",
    chat: "ลองใช้กับ ChatGPT",
    samples: "ตัวอย่างบันทึก",
    notes: [
      ["มื้อกลางวัน", "เราแบ่งก๋วยเตี๋ยวกันชามเดียว แต่สั่งขนมมาสองอย่าง"],
      ["สูตรของยาย", "พอได้กลิ่นถั่วคั่วหอม ๆ ยายก็ปิดไฟทันที"],
      ["ในสวน", "ดินใต้ใบไม้ยังชื้นอยู่ วันนี้เลยไม่ได้รดน้ำ"],
    ],
  },
} as const;

export type Language = keyof typeof landing;
