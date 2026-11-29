'use client';

import { useState } from 'react';
import { TYPES } from '@/lib/reports';
import { callAI } from '@/lib/ai/client';
import { Advice, shrink } from './ui';

// A mock of reporting through a LINE chat. Nothing is sent to LINE.
export default function LinePanel({ home, draft, setDraft, addReport }) {
  const [text, setText] = useState('');
  const { step, log, report } = draft;
  const say = (items, patch = {}, nextStep = step) =>
    setDraft((d) => ({ step: nextStep, report: { ...d.report, ...patch }, log: [...d.log, ...items] }));
  const me = (t) => ({ me: true, text: t });
  const bot = (t) => ({ me: false, text: t });

  const choose = (type) => say([me(TYPES[type][0]), bot('ส่งตำแหน่งที่พบ โดยแตะบนแผนที่ หรือใช้ตำแหน่งบ้าน')], { type }, 'place');
  const free = async (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setText('');
    const reply = await callAI('intake', { text: t }).catch(() => ({ type: null }));
    if (reply.type) say([me(t), bot(`(AI จำลอง) เข้าใจว่าเป็น "${TYPES[reply.type][0]}" ส่งตำแหน่งที่พบ โดยแตะบนแผนที่`)], { type: reply.type, text: t }, 'place');
    else say([me(t), bot('(AI จำลอง) ยังจัดประเภทไม่ได้ กรุณาเลือกจากปุ่มด้านบน')]);
  };
  const photo = async (e) => {
    if (!e.target.files[0]) return;
    try {
      const data = await shrink(e.target.files[0]);
      afterPhoto([me('📷 ส่งรูปแล้ว')], { photo: data });
    } catch { say([bot('อ่านรูปนี้ไม่ได้ ลองรูปอื่นหรือกดข้าม')]); }
  };
  const afterPhoto = (items, patch = {}) => (report.text
    ? say([...items, bot('ยืนยันส่งไหมคะ')], patch, 'confirm')
    : say([...items, bot('เล่าสั้น ๆ ว่าเห็นอะไร (ไม่ต้องใส่ชื่อหรือเบอร์)')], patch, 'text'));
  const sendText = () => {
    const t = text.trim();
    setText('');
    say([me(t || '-'), bot('ยืนยันส่งไหมคะ')], { text: t }, 'confirm');
  };
  const save = () => {
    const now = new Date();
    const seen = new Date(now - now.getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
    const ok = addReport({ type: report.type, lat: report.lat, lon: report.lon, seen, text: report.text || '', photo: report.photo || null, loss: null, channel: 'line' });
    say([bot(ok ? 'บันทึกแล้ว (จำลอง ยังไม่ถึงเจ้าหน้าที่จริง)' : 'บันทึกไม่สำเร็จ ลองใหม่โดยไม่แนบรูป')], {}, ok ? 'done' : 'confirm');
  };
  const restart = () => setDraft({ step: 'type', report: {}, log: [] });

  return (
    <>
      <div className="note">จำลองการแจ้งเหตุผ่าน LINE <b>ไม่ได้เชื่อมกับ LINE จริง</b> และใช้ AI จำลอง</div>
      <div className="bubble">สวัสดีค่ะ พบอะไรผิดปกติ เลือกได้เลย หรือพิมพ์เล่าได้
        {step === 'type' && <div>{Object.entries(TYPES).map(([k, v]) => <button key={k} className="chip" onClick={() => choose(k)}>{v[0]}</button>)}</div>}
      </div>
      {log.map((m, i) => <div key={i} className={`bubble ${m.me ? 'bubble-me' : ''}`}>{m.text}</div>)}
      {step === 'type' && (
        <form onSubmit={free}><label>พิมพ์เล่า<input className="field" type="text" value={text} onChange={(e) => setText(e.target.value)} /></label><button className="btn">ส่ง</button></form>
      )}
      {step === 'place' && <button className="btn btn-plain" onClick={() => (home ? draft.place(home) : say([bot('ยังไม่ได้ปักหมุดบ้าน กรุณาแตะบนแผนที่')]))}>ใช้ตำแหน่งบ้านที่ปักไว้</button>}
      {step === 'photo' && <><input className="field mb-2" type="file" accept="image/*" aria-label="รูปถ่าย" onChange={photo} /><button className="btn btn-plain" onClick={() => afterPhoto([])}>ข้ามรูป</button></>}
      {step === 'text' && <><textarea className="field mb-2" rows="2" maxLength="1000" aria-label="เล่าสิ่งที่เห็น" value={text} onChange={(e) => setText(e.target.value)} /><button className="btn" onClick={sendText}>ส่ง</button></>}
      {step === 'confirm' && (
        <>
          <div className="bubble">สรุป: <b>{TYPES[report.type][0]}</b>{'\n'}{report.text || '-'}{'\n'}{report.photo ? 'แนบรูปแล้ว' : 'ไม่มีรูป'}</div>
          <button className="btn" onClick={save}>ยืนยัน</button><button className="btn btn-plain" onClick={restart}>เริ่มใหม่</button>
        </>
      )}
      {step === 'done' && <><div className="card"><Advice type={report.type} /></div><button className="btn btn-plain" onClick={restart}>แจ้งเรื่องใหม่</button></>}
    </>
  );
}
