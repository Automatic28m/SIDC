'use client';

import { useEffect, useState } from 'react';
import { leachate, cellAt, tracePath, alongPath, peopleWithin, plumeRing, groundSusceptibility, bearingTo, NO_DATA } from '@/lib/sim';
import { distanceM, dist, num, inPolygon } from '@/lib/geo';
import { callAI } from '@/lib/ai/client';
import { MockNote } from './ui';
import { START, COVERS, SOURCES, withCover } from '@/lib/assumptions';

const DIRS = ['เหนือ', 'ตะวันออกเฉียงเหนือ', 'ตะวันออก', 'ตะวันออกเฉียงใต้', 'ใต้', 'ตะวันตกเฉียงใต้', 'ตะวันตก', 'ตะวันตกเฉียงเหนือ'];

export function simulate(data, point, form) {
  const [tonnes, rainMm, depthM, density, windFrom, windSpeed] = ['tonnes', 'rainMm', 'depthM', 'density', 'windFrom', 'windSpeed'].map((k) => Number(form[k]));
  const waste = leachate({ tonnes, rainMm, depthM, density, infiltration: COVERS[form.cover].infiltration });
  const trace = tracePath(data.meta, data.flow, point, 25);
  const handHere = data.hand[cellAt(data.meta, point[0], point[1])] ?? NO_DATA;
  const wind = { fromDeg: windFrom, speedMs: windSpeed };
  const plume = [0.02, 0.2].map((level) => ({ level, ring: plumeRing(point, wind, level) })).filter((p) => p.ring.length);
  const near = (items, radius) => items.map((item) => ({ item, d: distanceM(point, [item.lat, item.lon]) })).filter((x) => x.d <= radius).sort((a, b) => a.d - b.d);
  const downwind = plume.length
    ? data.villages.filter((v) => inPolygon({ type: 'Polygon', coordinates: [plume[0].ring.map(([lat, lon]) => [lon, lat])] }, v.lat, v.lon))
    : [];
  return {
    point, plume, path: trace.path, pathKm: trace.km, ...waste, handHere, downwind,
    people: [500, 1000, 2000].map((r) => peopleWithin(data.meta, data.pop, point, r)),
    villagesNear: near(data.villages, 2000),
    downstream: alongPath(trace.path, data.villages, 500),
    wells: near(data.wells, 1000),
    factories: near(data.factoriesInside, 2000),
  };
}

export default function SimPanel({ data, point, setPoint, result, setResult }) {
  const [form, setForm] = useState(START);
  const [windNote, setWindNote] = useState('ค่าตั้งต้น ปรับเองได้');
  const [story, setStory] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  // a new input makes the old result misleading
  useEffect(() => { setResult(null); setStory(''); }, [point, form, setResult]);

  const fetchWind = async () => {
    if (!point) return setWindNote('เลือกจุดบนแผนที่ก่อน');
    setWindNote('กำลังดึงข้อมูลลม…');
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${point[0].toFixed(3)}&longitude=${point[1].toFixed(3)}&current=wind_speed_10m,wind_direction_10m&wind_speed_unit=ms`;
      const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
      const { current } = await response.json();
      setForm((f) => ({ ...f, windFrom: String(Math.round(current.wind_direction_10m)), windSpeed: String(current.wind_speed_10m) }));
      setWindNote(`ลมจากแบบจำลองอากาศ Open-Meteo เวลา ${current.time.replace('T', ' ')} UTC`);
    } catch { setWindNote('ดึงข้อมูลลมไม่ได้ ใช้ค่าที่กรอกไว้'); }
  };
  const valid = ['tonnes', 'rainMm', 'depthM', 'density'].every((k) => Number(form[k]) > 0) && Number(form.windSpeed) >= 0;
  const explain = async () => {
    const summary = { people1km: result.people[1], downstream: result.downstream.map((d) => ({ name: d.item.name })), floodProne: result.handHere <= 20 };
    try { setStory((await callAI('explain', { summary })).answer); } catch { setStory('เรียกตัวช่วยไม่สำเร็จ'); }
  };
  const number = (key, label, source) => (
    <label>{label}<input className="field" type="number" min="0" step="any" value={form[key]} onChange={set(key)} />
      {source && <small className="block font-normal">{source}</small>}
    </label>
  );
  const names = (list, text) => (list.length ? <ul>{list.slice(0, 8).map(text)}</ul> : <p><small>ไม่พบ</small></p>);
  const ground = result && groundSusceptibility(result.handHere);

  return (
    <>
      <div className="note">เครื่องมือเจ้าหน้าที่สำหรับ <b>เปรียบเทียบจุดตั้งบ่อ</b> เป็นการคัดกรองเบื้องต้น <b>ยังไม่สอบเทียบ ไม่ได้ให้ค่าความเข้มข้นของสาร</b></div>
      <div className="card">
        <b>1. แตะบนแผนที่เพื่อเลือกจุด</b><br />
        <small>{point ? `${point[0].toFixed(4)}, ${point[1].toFixed(4)}` : 'ยังไม่ได้เลือกจุด'}</small>
        <label>หรือเริ่มจากบ่อที่มีอยู่<select className="field" value="" onChange={(e) => {
          const s = data.sites.find((x) => x.n === Number(e.target.value));
          if (s) setPoint([s.lat, s.lon]);
        }}>
          <option value="">-- เลือกบ่อ --</option>
          {data.sites.map((s) => <option key={s.n} value={s.n}>#{s.n} {s.name} ({s.tons} ตัน/วัน)</option>)}
        </select></label>
      </div>
      <div className="card">
        <b>2. ข้อมูลบ่อ</b>
        <label>ประเภท<select className="field" value={form.kind} onChange={set('kind')}>
          <option value="municipal">ขยะชุมชน</option><option value="industrial">กากอุตสาหกรรม</option>
        </select></label>
        {number('tonnes', 'ปริมาณของเสียสะสม (ตัน)')}
        <label>การจัดการ<select className="field" value={form.cover} onChange={(e) => setForm(withCover(form, e.target.value))}>
          {Object.entries(COVERS).map(([k, c]) => <option key={k} value={k}>{c.label} (น้ำฝนซึมผ่าน {Math.round(c.infiltration * 100)}%)</option>)}
        </select></label>
        <small className="block">{SOURCES.infiltration}</small>
        {number('depthM', 'ความหนากองเฉลี่ย (ม.) · ค่าสมมติ', SOURCES.depthM)}
        <details><summary>ค่าอื่นที่ใช้คำนวณและแหล่งอ้างอิง</summary>
          {number('rainMm', 'ฝนรายปี (มม.)', SOURCES.rainMm)}
          {number('density', 'ความหนาแน่นของเสีย (ตัน/ลบ.ม.)', SOURCES.density)}
        </details>
        <b className="mt-2 block">3. ลม</b>
        {number('windFrom', 'ลมพัดมาจากทิศ (องศา, 0 = เหนือ)')}
        {number('windSpeed', 'ความเร็วลม (ม./วินาที)')}
        <button className="btn btn-plain" onClick={fetchWind}>ดึงลมปัจจุบันที่จุดนี้</button>
        <small className="block">{windNote}</small>
      </div>
      <button className="btn btn-blue" disabled={!point || !valid} onClick={() => setResult(simulate(data, point, form))}>จำลองผลกระทบ</button>
      {result && (
        <div aria-live="polite">
          {form.kind === 'industrial' && <div className="note"><b>กากอุตสาหกรรม:</b> ยังไม่มีข้อมูลองค์ประกอบสารเคมี ผลนี้บอกได้เฉพาะปริมาณน้ำชะและเส้นทาง ไม่บอกความเป็นพิษ</div>}
          <div className="card">
            <h2>น้ำชะขยะ (สมดุลน้ำ)</h2>
            <p>พื้นที่กองประมาณ <b>{num(result.areaM2)}</b> ตร.ม. · น้ำชะประมาณ <b>{num(result.m3PerYear)}</b> ลบ.ม./ปี</p>
            <p className="note">พื้นที่และปริมาณน้ำชะคำนวณจากความหนากอง {form.depthM} ม. ซึ่งเป็น<b>ค่าสมมติ</b></p>
            <small>น้ำชะ = พื้นที่ × ฝนรายปี × สัดส่วนที่ซึมผ่าน · ยังไม่หักการระเหยแยกต่างหาก ใช้เทียบระหว่างจุดเท่านั้น</small>
          </div>
          <div className="card">
            <h2>คนและชุมชนใกล้เคียง</h2>
            <p>ประชากรโดยประมาณ: 500 ม. <b>{num(result.people[0])}</b> · 1 กม. <b>{num(result.people[1])}</b> · 2 กม. <b>{num(result.people[2])}</b></p>
            <b>หมู่บ้านในรัศมี 2 กม.</b>
            {names(result.villagesNear, (x) => <li key={`${x.item.name}${x.d}`}>{x.item.name} {dist(x.d)} ทิศ{DIRS[Math.round(bearingTo(result.point, [x.item.lat, x.item.lon]) / 45) % 8]}</li>)}
            <p>โรงงานจัดการของเสียในรัศมี 2 กม.: {result.factories.length} แห่ง</p>
          </div>
          <div className="card">
            <h2>ทางน้ำ (เส้นสีส้ม)</h2>
            <p>เส้นทางที่น้ำน่าจะไหลจากจุดนี้ ยาว {result.pathKm.toFixed(1)} กม. (แสดงไม่เกิน 25 กม.)</p>
            <b>หมู่บ้านที่อยู่ภายใน 500 ม. จากเส้นทาง</b>
            {names(result.downstream, (x) => <li key={`${x.item.name}${x.km}`}>{x.item.name} (ปลายน้ำประมาณ {x.km.toFixed(1)} กม.)</li>)}
            <small>คำนวณทิศจากความสูงพื้นดินละเอียด 90 ม. พื้นที่ราบอาจผิดได้มาก และไม่คิดคันดิน ท่อ หรือประตูน้ำ</small>
          </div>
          <div className="card">
            <h2>น้ำท่วมและน้ำใต้ดิน</h2>
            <p>จุดนี้สูงกว่าทางน้ำใกล้เคียง {result.handHere === NO_DATA ? 'ไม่มีข้อมูล' : `ประมาณ ${(result.handHere / 10).toFixed(1)} ม.`} · โอกาสที่น้ำใต้ดินตื้น: <b>{ground.label}</b></p>
            <p>บ่อน้ำบาดาลในรัศมี 1 กม.: <b>{result.wells.length}</b> บ่อ{result.wells.length > 0 && ` (ใกล้สุด ${dist(result.wells[0].d)})`}</p>
            <small>ไม่มีข้อมูลระดับน้ำใต้ดินของจังหวัด จึงไม่จำลองการเคลื่อนที่ในดิน</small>
          </div>
          <div className="card">
            <h2>กลิ่นและควันตามลม (สีม่วง)</h2>
            <b>หมู่บ้านในแนวลม</b>
            {names(result.downwind, (v) => <li key={`${v.name}${v.lat}`}>{v.name}</li>)}
            <small>แบบจำลองกลุ่มควันแบบเกาส์ อากาศเป็นกลาง ไม่รู้อัตราการปล่อย จึงบอกได้เพียงรูปร่างสัมพัทธ์ ไม่ใช่ระดับอันตราย</small>
          </div>
          <button className="btn btn-plain" onClick={explain}>ให้ AI สรุปผล (จำลอง)</button>
          {story && <MockNote>{story}</MockNote>}
        </div>
      )}
    </>
  );
}
