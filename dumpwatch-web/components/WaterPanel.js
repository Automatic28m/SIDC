'use client';

import { cellAt, floodCells, groundSusceptibility, NO_DATA } from '@/lib/sim';
import { distanceM, dist, num } from '@/lib/geo';

export default function WaterPanel({ data, riseM, setRise, point }) {
  const flooded = riseM > 0 ? floodCells(data.hand, riseM) : [];
  const cellKm2 = data.meta.dx * 111.32 * Math.cos((14 * Math.PI) / 180) * data.meta.dy * 110.57;
  const people = flooded.reduce((sum, i) => sum + data.pop[i], 0) / 10;
  const dumps = data.sites.filter((s) => {
    const h = data.hand[cellAt(data.meta, s.lat, s.lon)];
    return h !== NO_DATA && h <= riseM * 10;
  });
  const handHere = point ? data.hand[cellAt(data.meta, point[0], point[1])] ?? NO_DATA : NO_DATA;
  const wells = point ? data.wells.map((w) => ({ w, d: distanceM(point, [w.lat, w.lon]) })).filter((x) => x.d <= 2000).sort((a, b) => a.d - b.d) : [];
  return (
    <>
      <div className="card">
        <h2>น้ำท่วม: พื้นที่ต่ำใกล้ทางน้ำ</h2>
        <label>สมมติว่าน้ำในทางน้ำสูงขึ้น {riseM.toFixed(1)} ม.
          <input className="field" type="range" min="0" max="5" step="0.5" value={riseM} onChange={(e) => setRise(Number(e.target.value))} /></label>
        {riseM > 0 && (
          <>
            <p>พื้นที่ต่ำกว่าระดับนี้ (สีน้ำเงิน) ประมาณ <b>{num(flooded.length * cellKm2)}</b> ตร.กม. มีคนอาศัยราว <b>{num(people)}</b> คน</p>
            <p>บ่อขยะที่อยู่ในพื้นที่ต่ำ: <b>{dumps.length ? dumps.map((s) => `#${s.n}`).join(', ') : 'ไม่มี'}</b></p>
          </>
        )}
        <div className="note">วิธี HAND: เทียบความสูงพื้นดินกับทางน้ำที่ใกล้ตามการไหล <b>ไม่ใช่การพยากรณ์</b> ไม่บอกเวลาหรือความลึกจริง ใช้แบบจำลองความสูง 30 ม. ซึ่งรวมความสูงต้นไม้และอาคาร และยังไม่ได้เทียบกับภาพน้ำท่วมจริง</div>
      </div>
      <div className="card">
        <h2>น้ำใต้ดิน</h2>
        <small>แตะบนแผนที่เพื่อดูจุดใดก็ได้ จุดเขียวคือบ่อน้ำบาดาล</small>
        {point ? (
          <>
            <p>สูงกว่าทางน้ำ {handHere === NO_DATA ? 'ไม่มีข้อมูล' : `ประมาณ ${(handHere / 10).toFixed(1)} ม.`} · โอกาสที่น้ำใต้ดินตื้น: <b>{groundSusceptibility(handHere).label}</b></p>
            <p>บ่อน้ำบาดาลในรัศมี 2 กม.: <b>{wells.length}</b> บ่อ</p>
            <ul>{wells.slice(0, 5).map((x) => <li key={`${x.w.lat}${x.w.lon}${x.d}`}>{dist(x.d)}{x.w.depth ? ` ลึก ${x.w.depth} ม.` : ''}</li>)}</ul>
          </>
        ) : <p><small>ยังไม่ได้เลือกจุด</small></p>}
        <div className="note">เป็นตัวชี้วัดแทน ไม่ใช่การวัดระดับน้ำใต้ดิน และไม่ได้จำลองการแพร่ของสาร</div>
      </div>
    </>
  );
}
