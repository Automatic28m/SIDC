'use client';

import { STATUS } from '@/lib/reports';
import { Advice, Aid, ReportHead } from './ui';

export default function MinePanel({ reports, sites, removeReport }) {
  return (
    <>
      <div className="note">เว็บนี้เป็นตัวสาธิต เรื่องที่บันทึกอยู่ในเครื่องนี้เท่านั้น <b>ยังไม่ได้ส่งถึงเจ้าหน้าที่</b> ถ้าต้องการให้ตรวจสอบ โทร 1567 หรือแจ้ง อบต.</div>
      {!reports.length && <div className="card">ยังไม่มีเรื่องที่แจ้ง</div>}
      {reports.map((r) => (
        <div key={r.id} className="card">
          <ReportHead report={r} sites={sites} />
          <p>สถานะ: <b>{STATUS[r.status] || ''}</b></p>
          {r.answer && <div className="msg"><b>คำตอบจากเจ้าหน้าที่ (สาธิต)</b><br />{r.answer}</div>}
          <Advice type={r.type} />
          <Aid loss={r.loss} />
          <button className="btn btn-plain mt-2" onClick={() => confirm('ลบเรื่องนี้ออกจากเครื่อง?') && removeReport(r.id)}>ลบเรื่องนี้</button>
        </div>
      ))}
    </>
  );
}
