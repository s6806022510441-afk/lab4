// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowRequest, removeRequest, returnRequest } from "../api";
import type { Equipment } from "../types";
import { USER_ID } from "../user";
import "./EquipmentRow.css";

interface RowProps {
  item: Equipment;
}

export function EquipmentRow({ item }: RowProps) {
  const queryClient = useQueryClient();
  const free = item.status === "available";

  const onSuccess = () => {
    return queryClient.invalidateQueries({ queryKey: ["items"] });
  };

  const borrow = useMutation({
    mutationFn: () => borrowRequest(item.id, USER_ID),
    onSuccess,
  });

  const giveBack = useMutation({
    mutationFn: () => returnRequest(item.id),
    onSuccess,
  });

  const remove = useMutation({
    mutationFn: () => removeRequest(item.id),
    onSuccess,
  });

  const isPending = borrow.isPending || giveBack.isPending || remove.isPending;
  const errorMessage =
    borrow.error?.message ?? giveBack.error?.message ?? remove.error?.message;

  return (
    <li className={free ? "row free" : "row busy"}>
      {item.name} · {free ? "ว่าง" : `${item.borrowedBy}ยืม`}
      {free ? (
        <button
          type="button"
          disabled={isPending}
          onClick={() => borrow.mutate()}
        >
          ยืม
        </button>
      ) : (
        <button
          type="button"
          disabled={isPending}
          onClick={() => giveBack.mutate()}
        >
          คืน
        </button>
      )}
      <button
        type="button"
        disabled={isPending}
        onClick={() => remove.mutate()}
      >
        ลบ
      </button>
      {errorMessage && <span role="alert">{errorMessage}</span>}
    </li>
  );
}