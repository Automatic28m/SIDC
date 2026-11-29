'use client';

import { useCallback, useEffect, useState } from 'react';
import { nearestSites, nearestWater, distanceM, dist, num } from '@/lib/geo';
import { LEVELS, UNCONFIRMED, pointRisk, riskLevel, siteStrength, effectiveLength } from '@/lib/risk';
import { floodStatus, getFeeds, resetFeeds, RIVER_LEVEL, HEAD, floodAdvice } from '@/lib/flood';
import { FACTORY_TYPES, FACTORY_NOTE } from '@/lib/factories';
import { MapsLink } from './ui';

const TONE = { warn: 'level-bad', watch: 'level-mid', none: 'level-none', unknown: 'level-none' };

function LiveWater({ home, sites }) {
  const [feed, setFeed] = useState(null);
  const load = useCallback(() => { setFeed(null); getFeeds().then(setFeed); }, []);
  useEffect(() => {
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, 10 * 60e3);
    return () => clearInterval(timer);
  }, [home, load]);
  if (!feed) return <div className="card">กำลังดึงข้อมูลฝนและระดับน้ำ…</div>;
  const s = floodStatus(home, feed.rain, feed.river, Date.now());
  const first = nearestSites(sites, home)[0];
  return (
    <div className="card">
      <h2>สถานการณ์น้ำตอนนี้</h2>
      <div className={`level ${TONE[s.level]}`}>{HEAD[s.level]}</div>
      {(s.level === 'warn' || s.level === 'watch') && <p className="msg whitespace-pre-line">{floodAdvice(first)}</p>}
      <p>{s.rain
        ? <>ฝนสะสม 24 ชม. <b>{s.rain.value} มม.</b><br /><small>สถานี {s.rain.name} ห่าง {s.rain.km.toFixed(1)} กม. · {s.rain.time}</small></>
        : `ฝน: ${feed.rain ? 'ไม่มีข้อมูลใหม่จากสถานีใกล้บ้าน' : 'ดึงข้อมูลไม่ได้'}`}</p>
      <p>{s.river
        ? <>ระดับน้ำ <b>{RIVER_LEVEL[s.river.value] || 'ไม่ทราบ'}</b> {s.river.river}<br /><small>สถานี {s.river.name} ห่าง {s.river.km.toFixed(1)} กม. · {s.river.time}</small></>
        : `ระดับน้ำ: ${feed.river ? 'ไม่มีข้อมูลใหม่จากสถานีใกล้บ้าน' : 'ดึงข้อมูลไม่ได้'}`}</p>
      <button className="btn btn-blue" onClick={() => { resetFeeds(); load(); }}>ดึงข้อมูลใหม่</button>
    </div>
  );
}

function HomeResult({ data, home }) {
  const list = nearestSites(data.sites, home);
  const first = list[0];
  const water = nearestWater(data.water, home);
  const level = first.d <= 1000 ? ['level-bad', 'ใกล้มาก: มีบ่อขยะในระยะ 1 กม.']
    : first.d <= 2000 ? ['level-mid', 'ใกล้: มีบ่อขยะในระยะ 1–2 กม.']
      : ['level-none', 'ไม่พบบ่อขยะในรายการภายใน 2 กม. (ไม่ได้แปลว่าปลอดภัย)'];
  const advice = first.d <= 2000 ? [
    'ถ้าใช้น้ำบ่อตื้นหรือน้ำคลอง ขอให้ อบต. หรือสาธารณสุขตรวจคุณภาพน้ำก่อนดื่มหรือปรุงอาหาร',
    'ถ้าน้ำท่วม เลี่ยงการลุยน้ำ ถ้าจำเป็นให้ใส่รองเท้าบูตแล้วล้างตัว',
    'ถ้ามีควันจากบ่อขยะ ปิดหน้าต่าง ใส่หน้ากาก และแจ้งเหตุ',
  ] : ['ถ้าพบกลิ่น ควัน หรือน้ำผิดปกติ ถ่ายรูปและแจ้ง อบต. หรือเทศบาล'];
  const factories = data.factoriesInside.map((f) => ({ f, d: distanceM(home, [f.lat, f.lon]) })).sort((a, b) => a.d - b.d);
  return (
    <>
      <div className="card">
        <div className={`level ${level[0]}`}>{level[1]}</div>
        <h2>บ่อขยะที่ใกล้บ้านคุณ</h2>
        <ul>{list.slice(0, 3).map((x) => <li key={x.s.n}>บ่อ #{x.s.n} {x.s.name}: <b>{dist(x.d)}</b> ทิศ{x.dir}</li>)}</ul>
        <p>ทางน้ำที่ใกล้บ้าน: <b>{dist(water.d)}</b> {water.name || '(ไม่มีชื่อในแผนที่)'}<br />
          <small>แผนที่ทางน้ำยังไม่ครบ น้ำอาจอยู่ใกล้กว่านี้</small></p>
        <h2>ควรทำอะไร</h2>
        <ul>{advice.map((a) => <li key={a}>{a}</li>)}</ul>
        <small>ดับเพลิง 199 · เจ็บป่วยฉุกเฉิน 1669 · สาธารณภัย 1784 · กรมควบคุมมลพิษ 1650</small>
      </div>
      <div className="card">
        <h2>โรงงานจัดการของเสียที่ใกล้บ้าน</h2>
        <p>ภายในระยะ 2 กิโลเมตรมีโรงงานที่ทราบพิกัด {factories.filter((x) => x.d <= 2000).length} แห่ง</p>
        <ul>{factories.slice(0, 3).map(({ f, d }) => <li key={f.no}>ประเภท {f.code} เลขทะเบียน {f.no} ระยะ <b>{dist(d)}</b><MapsLink lat={f.lat} lon={f.lon} /></li>)}</ul>
        <small>{FACTORY_NOTE} และยังมีโรงงานอีก {data.factoriesMissing} แห่งที่ไม่มีพิกัด</small>
      </div>
    </>
  );
}

function RiskCard({ data, home, risk, setRisk }) {
  const length = effectiveLength(risk.length, risk.flood);
  const r = home && pointRisk(data.sites, home, length);
  return (
    <details className="card">
      <summary>แผนที่ความเสี่ยง (จำลอง)</summary>
      <div className="note">ดัชนีจัดลำดับการตรวจ <b>ไม่ใช่ความเข้มข้นของสาร และไม่ได้แปลว่าปนเปื้อน</b> ยังไม่คิดทิศน้ำไหลและยังไม่สอบเทียบ</div>
      <label className="row"><input type="checkbox" checked={risk.on} onChange={(e) => setRisk({ ...risk, on: e.target.checked })} /> แสดงบนแผนที่</label>
      <label className="row"><input type="checkbox" checked={risk.flood} onChange={(e) => setRisk({ ...risk, flood: e.target.checked })} /> สมมติว่าน้ำท่วม</label>
      <label>ระยะลดทอน L: {num(risk.length)} ม.{risk.flood && ` (น้ำท่วม คิดเป็น ${num(length)} ม.)`}
        <input className="field" type="range" min="200" max="1500" step="100" value={risk.length} onChange={(e) => setRisk({ ...risk, length: Number(e.target.value) })} /></label>
      {LEVELS.map((l) => <span key={l.key} className="mr-2.5 text-sm"><i className="swatch" style={{ background: l.color }} />{l.label} ≥ {l.min}</span>)}
      {risk.on && (r ? (
        <p>ที่บ้านคุณ: ดัชนี <b>{r.value.toFixed(2)}</b> ระดับ <b>{riskLevel(r.value).label}</b><br />
          <small>จากบ่อ #{r.site.n} ห่าง {dist(r.d)} · S={siteStrength(r.site.tons).toFixed(2)}, L={num(length)} ม.
            {UNCONFIRMED.has(r.site.n) && <><br /><b>ตำแหน่งบ่อนี้ยังไม่ยืนยัน</b></>}</small></p>
      ) : <p><small>ปักหมุดบ้านเพื่อดูค่าที่บ้านคุณ</small></p>)}
      <p><small>R = S × exp(−ระยะ/L) · S ตามปริมาณขยะต่อวัน (0.5–1) · วงเส้นประคือบ่อที่ตำแหน่งยังไม่ยืนยัน</small></p>
    </details>
  );
}

function FloodSample({ data, home }) {
  const [on, setOn] = useState(false);
  const first = home && nearestSites(data.sites, home)[0];
  return (
    <>
      <button className="btn btn-blue" onClick={() => setOn(true)}>ลองดูตัวอย่างแจ้งเตือนน้ำท่วม (จำลอง)</button>
      {on && (!home ? <div className="card">ปักหมุดบ้านบนแผนที่ก่อน</div> : (
        <div className="card">
          <span className="tag">ตัวอย่างจำลอง ไม่ใช่เหตุการณ์จริง</span>
          <p className="msg">{first.d <= 2000
            ? <>⚠️ สมมติว่ามีน้ำท่วมในพื้นที่ของคุณ<br />บ้านคุณห่างจากบ่อขยะ #{first.s.n} {dist(first.d)}<br />อย่าใช้น้ำท่วมขังหรือน้ำบ่อที่ถูกท่วม และเลี่ยงการลุยน้ำ</>
            : <>สมมติว่ามีน้ำท่วมในพื้นที่ของคุณ<br />บ่อขยะที่ใกล้สุดอยู่ห่าง {dist(first.d)} จึงไม่ส่งเตือนเรื่องบ่อขยะ (เกณฑ์ 2 กม.) แต่ยังควรระวังน้ำท่วม</>}</p>
        </div>
      ))}
    </>
  );
}

export default function HomePanel({ data, home, outside, message, chooseHome, risk, setRisk, focusSite }) {
  const ranked = [...data.sites].sort((a, b) => b.pop[1] - a.pop[1] || b.pop[2] - a.pop[2]);
  const gps = () => {
    const fail = () => chooseHome(null, 'อ่านตำแหน่งไม่ได้ กรุณาแตะบนแผนที่แทน');
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition((p) => chooseHome([p.coords.latitude, p.coords.longitude]), fail, { timeout: 10000 });
  };
  return (
    <>
      <div className="card"><b>แตะบนแผนที่ตรงบ้านหรือไร่นาของคุณ</b><br /><small>ตำแหน่งเก็บไว้ในเครื่องนี้เท่านั้น ไม่ส่งให้ใคร</small></div>
      <button className="btn" onClick={gps}>ใช้ตำแหน่งปัจจุบันของฉัน</button>
      <div aria-live="polite">
        {outside && <div className="card">จุดนี้อยู่นอกจังหวัดปราจีนบุรี เว็บนี้มีข้อมูลเฉพาะปราจีนบุรี</div>}
        {message && <div className="card">{message}</div>}
        {home && <><HomeResult data={data} home={home} /><LiveWater home={home} sites={data.sites} /></>}
      </div>
      <div className="card">
        <h2>โรงงานจัดการของเสีย (ประเภท 101, 105, 106)</h2>
        <p>แผนที่แสดง {data.factoriesInside.length} จาก {data.factories.registered} โรงงาน อีก {data.factoriesMissing} โรงงานยังไม่มีพิกัดในข้อมูลที่ทีมใช้
          {data.factories.items.length > data.factoriesInside.length && ` และ ${data.factories.items.length - data.factoriesInside.length} โรงงานมีพิกัดอยู่นอกจังหวัด จึงไม่แสดง`}</p>
        {Object.entries(FACTORY_TYPES).map(([code, t]) => <div key={code} className="text-sm"><i className="swatch" style={{ background: t.color }} /><b>{code}</b> {t.name}</div>)}
        <small>โรงงานที่ได้รับใบอนุญาตไม่ใช่จุดลักลอบทิ้ง · เปิดหรือปิดได้ที่ปุ่ม “ชั้นข้อมูล” บนแผนที่</small>
      </div>
      <RiskCard data={data} home={home} risk={risk} setRisk={setRisk} />
      <FloodSample data={data} home={home} />
      <details className="card">
        <summary>บ่อไหนมีคนอยู่ใกล้มากที่สุด</summary>
        <small>ประชากรเป็นค่าประมาณจากแบบจำลอง ไม่ใช่ทะเบียนราษฎร์ แตะแถวเพื่อดูบนแผนที่</small>
        <table className="w-full border-collapse text-right text-[13px] [&_td]:border-b [&_td]:border-stone-200 [&_td]:p-1 [&_th]:p-1">
          <thead><tr><th>#</th><th className="text-left">บ่อขยะ</th><th>คนใน 1 กม.</th><th>คนใน 2 กม.</th><th>ห่างน้ำ* (ม.)</th><th>ตัน/วัน</th></tr></thead>
          <tbody>{ranked.map((s) => (
            <tr key={s.n} className="cursor-pointer hover:bg-stone-100" onClick={() => focusSite({ ...s })}>
              <td>{s.n}</td><td className="text-left">{s.name}</td><td>{num(s.pop[1])}</td><td>{num(s.pop[2])}</td><td>{num(s.water)}</td><td>{s.tons}</td>
            </tr>
          ))}</tbody>
        </table>
        <small>* วัดจากทางน้ำที่มีในข้อมูลเท่านั้น น้ำจริงอาจอยู่ใกล้กว่านี้</small>
      </details>
      <details className="card">
        <summary>ข้อมูลมาจากไหน และบอกอะไรไม่ได้</summary>
        <ul>
          <li>ทะเบียนโรงงาน: <a href="https://diw-dataset.diw.go.th/dataset/factype101-105-106" target="_blank" rel="noopener">กรมโรงงานอุตสาหกรรม</a> (ปรับปรุง 11 พฤศจิกายน 2569)</li>
          <li>พิกัดโรงงาน: <a href="https://data.go.th/api/3/action/package_show?id=ops_13_04" target="_blank" rel="noopener">สำนักงานปลัดกระทรวงอุตสาหกรรม</a> (ข้อมูลเดือนเมษายน 2566)</li>
          <li>บ่อขยะ: <a href="https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/40c04fc0-fb76-4a0c-a652-f4d4f59b600b/download/disposal_site_2568.csv" target="_blank" rel="noopener">กรมควบคุมมลพิษ ปี 2568</a></li>
          <li>แม่น้ำ คลอง ลำธาร และหมู่บ้าน: © ผู้ร่วมจัดทำ OpenStreetMap (ODbL)</li>
          <li>ฝนและระดับน้ำ: <a href="https://www.thaiwater.net" target="_blank" rel="noopener">คลังข้อมูลน้ำแห่งชาติ (ThaiWater)</a></li>
          <li>ประชากร: WorldPop ปี 2569 ความละเอียดประมาณ 100 ม.</li>
          <li>ความสูงพื้นดิน: Copernicus DEM GLO-30 © DLR e.V. และ Airbus ภายใต้โครงการ Copernicus</li>
          <li>บ่อน้ำบาดาล: กรมทรัพยากรน้ำบาดาล</li>
          <li>ลม: <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a></li>
          <li>เขตจังหวัด: กรมแผนที่ทหาร ผ่าน HDX (CC BY-IGO)</li>
        </ul>
        <ul>
          <li>หน้านี้บอกได้แค่ <b>ระยะทางเส้นตรง</b> ไม่ได้พิสูจน์ว่ามีการปนเปื้อน</li>
          <li>ทิศน้ำไหลและลมในแท็บ “จำลอง” เป็นการประมาณ ยังไม่สอบเทียบ</li>
          <li><b>ข้อมูลทางน้ำยังไม่ครบ</b> ลำธาร คลอง และคูน้ำบางสายไม่มีในชั้นข้อมูล ระยะถึงน้ำอาจไกลเกินจริง</li>
          <li>มีบ่อขยะชุมชนและโรงงานจัดการของเสียที่ได้รับใบอนุญาต แต่ไม่มีข้อมูลจุดลักลอบทิ้ง</li>
          <li>ระยะ 1 กม. และ 2 กม. เป็นเกณฑ์ที่เว็บนี้กำหนดเอง ไม่ใช่มาตรฐานราชการ</li>
          <li>สัญญาณน้ำท่วม: เฝ้าระวังเมื่อฝนสะสม 24 ชม. เกิน 35 มม. หรือน้ำในลำน้ำอยู่ระดับมาก · เตือนเมื่อฝนเกิน 90 มม. หรือน้ำล้นตลิ่ง เป็นเกณฑ์อย่างง่ายของเว็บนี้ ไม่ใช่การพยากรณ์หรือประกาศเตือนภัยของราชการ</li>
          <li>สถานีวัดอาจอยู่ไกลบ้านหรืออยู่คนละลำน้ำ และเว็บแจ้งเตือนได้เฉพาะตอนเปิดหน้าอยู่</li>
        </ul>
      </details>
    </>
  );
}
