// Popup text and marker placement shared by both map components.
import { dist, num } from './geo.js';
import { UNCONFIRMED } from './risk.js';
import { FACTORY_TYPES, FACTORY_NOTE } from './factories.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const gmap = (lat, lon) => `<br><a href="https://www.google.com/maps/search/?api=1&query=${lat},${lon}" target="_blank" rel="noopener">เปิดใน Google Maps</a>`;
export const dumpPopup = (s) => `<b>บ่อ #${s.n} ${esc(s.name)}</b><br>${esc(s.addr)}<br>${s.tons} ตัน/วัน · เทกอง<br>คนในระยะ 1 กม. ราว ${num(s.pop[1])} คน<br>ห่างทางน้ำที่ใกล้สุด ${dist(s.water)}${gmap(s.lat, s.lon)}`
  + (UNCONFIRMED.has(s.n) ? '<br><b>ตำแหน่งยังไม่ยืนยัน: ภาพดาวเทียมไม่เห็นกองขยะที่จุดนี้</b>' : '');
export const factoryPopup = (f) => `<b>โรงงานประเภท ${esc(f.code)}</b><br>${esc(FACTORY_TYPES[f.code].name)}<br><b>${esc(f.name)}</b><br>เลขทะเบียน ${esc(f.no)}<br>ตำบล${esc(f.tambon)} อำเภอ${esc(f.amphoe)}`
  + (f.business ? `<br><small>กิจการ: ${esc(f.business)}</small>` : '')
  + `<br><small>พิกัดและสถานะจากข้อมูลเดือนเมษายน 2566 (${esc(f.status || 'ไม่ระบุสถานะ')}) · ${FACTORY_NOTE}</small>${gmap(f.lat, f.lon)}`;


// Markers that share a position are fanned out so each one can be tapped.
export function spread(items) {
  const seen = new Map();
  return items.map((item) => {
    const key = `${item.lat.toFixed(4)},${item.lon.toFixed(4)}`;
    const k = seen.get(key) || 0;
    seen.set(key, k + 1);
    const angle = k * 2.4;
    return { item, shift: k ? [Math.round(Math.cos(angle) * 28), Math.round(Math.sin(angle) * 28)] : [0, 0] };
  });
}
