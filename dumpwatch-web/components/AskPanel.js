'use client';

import Chat from './Chat';
import { MockNote } from './ui';

export default function AskPanel({ labs }) {
  return (
    <>
      <MockNote>คำตอบมาจากการจับคำสำคัญในฐานความรู้ ภายหลังจะเปลี่ยนเป็นระบบค้นคืนร่วมกับโมเดลภาษา (RAG)</MockNote>
      <Chat role="villager" labs={labs} label="ถามเรื่องน้ำ ควัน เงินช่วยเหลือ หรือผลตรวจ" />
    </>
  );
}
