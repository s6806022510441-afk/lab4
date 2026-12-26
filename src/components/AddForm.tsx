// ฟอร์มเพิ่มอุปกรณ์ (หน้าตาจาก Lab 3 ให้ไว้)
//
// CP3
//   - useMutation ที่ mutationFn เป็น addRequest จาก ../api
//   - handleSubmit เรียก add.mutate(name)
//   - สำเร็จ: ล้างช่อง แล้ว return queryClient.invalidateQueries(...)
//     ไม่สำเร็จ: ไม่ล้าง ให้ผู้ใช้แก้ข้อความเดิมต่อได้
//   - ปุ่ม disabled ระหว่างรอ และแสดง <p role="alert"> เมื่อผิดพลาด
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addRequest } from "../api";

export function AddForm() {
  const [name, setName] = useState("");
  const queryClient = useQueryClient();

  const addMutation = useMutation({
    mutationFn: (newName: string) => addRequest(newName),
    onSuccess: () => {
      setName("");
      return queryClient.invalidateQueries({ queryKey: ["items"] });
    },
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    addMutation.mutate(name);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="ชื่ออุปกรณ์"
        disabled={addMutation.isPending}
      />
      <button type="submit" disabled={addMutation.isPending}>
        เพิ่ม
      </button>
      {addMutation.isError && (
        <p role="alert">{addMutation.error.message}</p>
      )}
    </form>
  );
}
