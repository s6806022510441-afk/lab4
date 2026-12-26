// ทุกฟังก์ชันที่คุยกับ API อยู่ไฟล์นี้ที่เดียว component ไม่เรียก fetch เอง
// อย่าลืม export หน้าฟังก์ชัน
//
// CP1
//   - getItems(): Promise<Equipment[]>   GET /api/items
//     ตรวจ res.ok ถ้าไม่ใช่ให้ throw new Error(`โหลดไม่สำเร็จ (${res.status})`)
//
// CP3 (ถ้า res.ok เป็น false ให้ throw ข้อความจาก server คือ body.message)
//   - addRequest(name)              POST   /api/items             ส่ง { name }
//   - borrowRequest(id, userId)     POST   /api/items/:id/borrow  ส่ง { userId }
//   - returnRequest(id)             POST   /api/items/:id/return
//   - removeRequest(id)             DELETE /api/items/:id
//   ทำสำเร็จแล้ว server ตอบ 204 ไม่มีเนื้อหา (ยกเว้นเพิ่ม) จึงไม่ต้อง res.json()

import type { Equipment } from "./types";

const BASE = "/api/items";

async function checkOk(res: Response, fallback: string): Promise<void> {
  if (res.ok) return;
  let message = `${fallback} (${res.status})`;
  try {
    const body: unknown = await res.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "message" in body &&
      typeof body.message === "string"
    ) {
      message = body.message;
    }
  } catch {
    // กรณี server ไม่ได้ส่ง JSON กลับมา เช่น 502
  }
  throw new Error(message);
}

export async function getItems(): Promise<Equipment[]> {
  const res = await fetch(BASE);
  await checkOk(res, "โหลดไม่สำเร็จ");
  return res.json();
}

export async function addRequest(name: string): Promise<Equipment> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  await checkOk(res, "เพิ่มอุปกรณ์ไม่สำเร็จ");
  return res.json();
}

export async function borrowRequest(id: number, userId: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}/borrow`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  await checkOk(res, "ยืมไม่สำเร็จ");
}

export async function returnRequest(id: number): Promise<void> {
  const res = await fetch(`${BASE}/${id}/return`, {
    method: "POST",
  });
  await checkOk(res, "คืนไม่สำเร็จ");
}

export async function removeRequest(id: number): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "DELETE",
  });
  await checkOk(res, "ลบไม่สำเร็จ");
}
