'use client';

import { useState } from 'react';
import { SUBSTANCES, MEDIA, unitFor, labSentence } from '@/lib/lab';
import { callAI } from '@/lib/ai/client';
import { MockNote } from './ui';
import Chat from './Chat';

const NAMES = { medium: 'ชนิดตัวอย่าง', substance: 'สาร', value: 'ค่าและหน่วย', unit: 'หน่วยไม่ตรงกับชนิดตัวอย่าง', place: 'พิกัด', date: 'วันที่เก็บตัวอย่าง' };

function Draft({ initial, onSave, onCancel }) {
  const [d, setD] = useState({
    medium: initial.medium || '', substance: initial.substance || '', value: initial.missing.includes('unit') ? '' : initial.value ?? '',
    lat: initial.lat ?? '', lon: initial.lon ?? '', date: initial.date ?? '',
  });
  const [message, setMessage] = useState('');
  const set = (key) => (e) => setD({ ...d, [key]: e.target.value });
  const confirmDraft = () => {
    const [value, lat, lon] = [d.value, d.lat, d.lon].map(Number);
    if (!d.medium || !d.substance || !d.date || [d.value, d.lat, d.lon].some((v) => v === '') || value < 0 || Math.abs(lat) > 90 || Math.abs(lon) > 180) return setMessage('กรุณากรอกให้ครบและถูกต้องก่อนยืนยัน');
    if (!onSave({ ...d, value, lat, lon })) setMessage('บันทึกไม่สำเร็จ');
  };
  const select = (key, options) => (
    <label>{NAMES[key]}<select className="field" value={d[key]} onChange={set(key)}>
      <option value="">-- เลือก --</option>
      {Object.entries(options).map(([k, v]) => <option key={k} value={k}>{Array.isArray(v) ? v[0] : v}</option>)}
    </select></label>
  );
  return (
    <div className="card">
      <b>ร่างจากข้อความ: ตรวจทุกช่องก่อนยืนยัน</b>
      {initial.missing.length > 0 && <p className="level level-bad">ยังขาดหรือไม่ชัด: {initial.missing.map((k) => NAMES[k]).join(', ')}</p>}
      {select('medium', MEDIA)}
      {select('substance', SUBSTANCES)}
      <label>ค่า ({d.medium ? unitFor(d.medium) : 'เลือกชนิดตัวอย่าง'})<input className="field" type="number" step="any" min="0" value={d.value} onChange={set('value')} /></label>
      <label>ละติจูด<input className="field" type="number" step="any" value={d.lat} onChange={set('lat')} /></label>
      <label>ลองจิจูด<input className="field" type="number" step="any" value={d.lon} onChange={set('lon')} /></label>
      <label>วันที่เก็บ<input className="field" type="date" value={d.date} onChange={set('date')} /></label>
      <button className="btn" onClick={confirmDraft}>ยืนยันและบันทึก</button>
      <button className="btn btn-plain" onClick={onCancel}>ยกเลิก</button>
      <div className="error" role="alert">{message}</div>
    </div>
  );
}

export default function LabsPanel({ labs, saveLabs }) {
  const [text, setText] = useState('');
  const [draft, setDraft] = useState(null);
  const [message, setMessage] = useState('');
  const extract = async () => {
    if (!text.trim()) return;
    setMessage('');
    try {
      const { draft: d } = await callAI('extract', { text });
      if (d.substance && (d.value !== null || d.medium)) { setDraft({ ...d, key: Date.now() }); setText(''); }
      else setMessage('ไม่พบผลตรวจในข้อความ ถ้าต้องการถามวิธีหรือเกณฑ์ ใช้ช่องถามด้านล่าง');
    } catch { setMessage('เรียกตัวช่วยไม่สำเร็จ'); }
  };
  const add = (r) => {
    const ok = saveLabs([{ ...r, id: String(Date.now()), published: false, confirmedAt: new Date().toISOString() }, ...labs]);
    if (ok) setDraft(null);
    return ok;
  };
  return (
    <>
      <MockNote>ฝั่งเจ้าหน้าที่ (ไม่มีระบบเข้าสู่ระบบ) ระบบร่างผลจากข้อความด้วยรูปแบบตายตัว <b>คนตรวจและยืนยันก่อนบันทึกทุกครั้ง</b></MockNote>
      <label>พิมพ์ผลแลบ<textarea className="field" rows="3" value={text} onChange={(e) => setText(e.target.value)} placeholder="น้ำผิวดิน ตะกั่ว 0.08 มก./ล. จุด 14.12,101.80 วันที่ 2026-12-03" /></label>
      <button className="btn" onClick={extract}>ร่างผลตรวจ</button>
      <div role="status">{message}</div>
      {draft && <Draft key={draft.key} initial={draft} onSave={add} onCancel={() => setDraft(null)} />}
      <h2>ผลตรวจที่ยืนยันแล้ว</h2>
      {!labs.length && <div className="card">ยังไม่มีผลตรวจ</div>}
      {labs.map((r) => (
        <div key={r.id} className="card">{labSentence(r)}
          <label className="row"><input type="checkbox" checked={r.published} onChange={(e) => saveLabs(labs.map((x) => (x.id === r.id ? { ...x, published: e.target.checked } : x)))} /> เผยแพร่ให้ชาวบ้านเห็น</label>
          <button className="btn btn-plain" onClick={() => confirm('ลบผลตรวจนี้?') && saveLabs(labs.filter((x) => x.id !== r.id))}>ลบ</button>
        </div>
      ))}
      <h2>ถามวิธีและเกณฑ์</h2>
      <Chat role="officer" labs={labs} label="คำถามของเจ้าหน้าที่" />
    </>
  );
}
