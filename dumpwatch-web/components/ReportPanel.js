'use client';

import { useState } from 'react';
import { TYPES, LOSS_KINDS } from '@/lib/reports';
import { callAI } from '@/lib/ai/client';
import { MockNote, shrink } from './ui';

const EMPTY = { type: '', seen: '', text: '', loss: false, kind: 'orchard', area: '', note: '' };

export default function ReportPanel({ home, point, setPoint, addReport }) {
  const [form, setForm] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState('');
  const [hint, setHint] = useState(null);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const suggest = async () => {
    try {
      const reply = await callAI('intake', { text: form.text });
      setHint(reply);
      if (reply.type && !form.type) setForm((f) => ({ ...f, type: reply.type }));
    } catch { setMessage('เรียกตัวช่วยไม่สำเร็จ'); }
  };
  const pickPhoto = async (e) => {
    setPhoto(null);
    setMessage('');
    const file = e.target.files[0];
    if (!file) return;
    try { setPhoto(await shrink(file)); } catch { e.target.value = ''; setMessage('อ่านรูปนี้ไม่ได้ กรุณาเลือกรูปอื่น'); }
  };
  const send = (e) => {
    e.preventDefault();
    if (!form.type) return setMessage('กรุณาเลือกสิ่งที่พบ');
    if (!point) return setMessage('กรุณาเลือกจุดที่พบ โดยแตะบนแผนที่');
    if (!form.seen) return setMessage('กรุณาเลือกวันและเวลาที่พบ');
    if (Date.parse(form.seen) > Date.now() + 5 * 60e3) return setMessage('กรุณาเลือกวันเวลาที่ไม่ใช่อนาคต');
    const saved = addReport({
      type: form.type, seen: form.seen, lat: point[0], lon: point[1], text: form.text.trim().slice(0, 1000), photo,
      loss: form.loss ? { kind: form.kind, area: form.area, note: form.note.trim().slice(0, 500) } : null,
    });
    if (!saved) setMessage('บันทึกไม่สำเร็จ พื้นที่ในเครื่องอาจเต็ม ลองส่งโดยไม่แนบรูป');
  };

  return (
    <>
      <div className="note">ตัวสาธิต: เรื่องที่บันทึกจะอยู่ในเครื่องนี้ ยังไม่ถึงเจ้าหน้าที่ · เหตุฉุกเฉิน โทร 199 หรือ 1669</div>
      <form className="card" onSubmit={send}>
        <label>เล่าสิ่งที่เห็น (ไม่ต้องใส่ชื่อหรือเบอร์โทร)<textarea className="field" rows="3" maxLength="1000" value={form.text} onChange={set('text')} /></label>
        <button type="button" className="btn btn-plain" disabled={!form.text.trim()} onClick={suggest}>ให้ AI ช่วยจัดประเภท (จำลอง)</button>
        {hint && <MockNote>{hint.followUp}</MockNote>}
        <label>สิ่งที่พบ<select className="field" value={form.type} onChange={set('type')}>
          <option value="">-- เลือก --</option>
          {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}
        </select></label>
        <p><b>จุดที่พบ</b> แตะบนแผนที่ หรือ</p>
        <button type="button" className="btn btn-plain" onClick={() => (home ? setPoint(home) : setMessage('ยังไม่ได้ปักหมุดบ้าน กรุณาเลือกจุดบนแผนที่'))}>ใช้ตำแหน่งบ้านที่ปักไว้</button>
        <small>{point ? `จุดที่พบ: ${point[0].toFixed(4)}, ${point[1].toFixed(4)}` : 'ยังไม่ได้เลือกจุด'}</small>
        <label>วันและเวลาที่พบ<input className="field" type="datetime-local" value={form.seen} onChange={set('seen')} /></label>
        <label>รูปถ่าย (ถ้ามี)<input className="field" type="file" accept="image/*" onChange={pickPhoto} /></label>
        <label className="row"><input type="checkbox" checked={form.loss} onChange={set('loss')} /> ฉันเสียรายได้หรือผลผลิตเสียหาย</label>
        {form.loss && (
          <>
            <label>ประเภทที่เสียหาย<select className="field" value={form.kind} onChange={set('kind')}>
              {Object.entries(LOSS_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select></label>
            <label>พื้นที่เสียหาย (ไร่)<input className="field" type="number" min="0" step="0.25" value={form.area} onChange={set('area')} /></label>
            <label>รายละเอียดความเสียหาย<textarea className="field" rows="2" maxLength="500" value={form.note} onChange={set('note')} /></label>
          </>
        )}
        <button className="btn">บันทึกเรื่องแจ้ง</button>
        <div className="error" role="alert">{message}</div>
      </form>
    </>
  );
}
