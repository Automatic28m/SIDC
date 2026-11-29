'use client';

import { useState } from 'react';
import { STATUS, LOSS_KINDS, relatedReports, isUrgent } from '@/lib/reports';
import { callAI } from '@/lib/ai/client';
import { ReportHead } from './ui';

function Case({ report, reports, sites, updateReport }) {
  const [status, setStatus] = useState(report.status);
  const [answer, setAnswer] = useState(report.answer);
  const [message, setMessage] = useState('');
  const [triage, setTriage] = useState(null);
  const run = async () => {
    setMessage('');
    try {
      const { photo, ...rest } = report;
      setTriage(await callAI('triage', { report: rest, reports: reports.map(({ photo: p, ...r }) => r), sites }));
    } catch { setMessage('เรียกตัวช่วยไม่สำเร็จ'); }
  };
  const save = () => {
    if (status === 'answered' && !answer.trim()) return setMessage('กรุณาพิมพ์คำตอบก่อนเลือก "ตอบแล้ว"');
    setMessage(updateReport(report.id, { status, answer: answer.trim() }) ? 'บันทึกแล้ว' : 'บันทึกไม่สำเร็จ');
  };
  return (
    <div className="card">
      {report.channel === 'line' && <small className="block">แจ้งผ่าน LINE (จำลอง)</small>}
      {isUrgent(report, reports) && <span className="tag mr-1 !bg-red-900">เร่งด่วน</span>}
      <ReportHead report={report} sites={sites} />
      <p>เรื่องอื่นในรัศมี 1 กม. ช่วง 14 วัน: <b>{relatedReports(report, reports).length}</b>
        {report.loss && <><br />เสียรายได้: {LOSS_KINDS[report.loss.kind] || ''} {report.loss.area ? `${report.loss.area} ไร่` : ''} {report.loss.note}</>}</p>
      <button className="btn btn-plain" onClick={run}>ให้ผู้ช่วย AI ตรวจและร่างคำตอบ (จำลอง)</button>
      {triage && (
        <div className="note">
          <b>AI จำลอง</b> เสนอความเร่งด่วน: <b>{triage.priority}</b>
          <ol className="list-decimal pl-5">{triage.steps.map((s) => <li key={s.tool}>{s.tool}: {s.result}</li>)}</ol>
          <p>ร่างคำตอบ: {triage.draft}</p>
          <button className="chip" onClick={() => setAnswer(triage.draft)}>นำร่างไปแก้ไข</button>
          <small className="block">เจ้าหน้าที่ต้องตรวจและกดบันทึกเอง ผู้ช่วยส่งคำตอบเองไม่ได้</small>
        </div>
      )}
      <label>สถานะ<select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
        {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select></label>
      <label>คำตอบถึงผู้แจ้ง (ผลตรวจ สิ่งที่ต้องทำ ความช่วยเหลือ)<textarea className="field" rows="3" value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>
      <button className="btn" onClick={save}>บันทึกคำตอบ</button>
      <div aria-live="polite">{message}</div>
    </div>
  );
}

export default function OfficerPanel({ reports, sites, updateReport }) {
  const order = [...reports].sort((a, b) => (a.status === 'answered') - (b.status === 'answered') || isUrgent(b, reports) - isUrgent(a, reports) || b.seen.localeCompare(a.seen));
  return (
    <>
      <div className="note">หน้าจำลองของเจ้าหน้าที่ ไม่มีระบบเข้าสู่ระบบ เห็นเฉพาะเรื่องที่บันทึกในเครื่องนี้ จัดลำดับด้วยกฎง่าย ๆ ผู้ช่วย AI เป็นตัวจำลอง</div>
      {!order.length && <div className="card">ยังไม่มีเรื่องที่แจ้ง</div>}
      {order.map((r) => <Case key={r.id} report={r} reports={reports} sites={sites} updateReport={updateReport} />)}
    </>
  );
}
