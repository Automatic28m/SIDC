'use client';

import { TYPES, LOSS_KINDS, AID_URL } from '@/lib/reports';
import { nearestSites, dist } from '@/lib/geo';

export const MapsLink = ({ lat, lon }) => (
  <><br /><a href={`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`} target="_blank" rel="noopener">เปิดใน Google Maps</a></>
);

export const MockNote = ({ children }) => (
  <div className="note"><b>AI จำลอง</b> ยังไม่ได้เรียกโมเดล AI จริง {children}</div>
);

export function Advice({ type }) {
  return (
    <>
      <h3>ควรทำตอนนี้</h3>
      <ul>{TYPES[type][1].map((a) => <li key={a}>{a}</li>)}</ul>
      <small>คำแนะนำเบื้องต้น ยังไม่ผ่านการตรวจจากผู้เชี่ยวชาญ</small>
    </>
  );
}

export function Aid({ loss }) {
  if (!loss) return null;
  const crop = ['orchard', 'rice', 'field'].includes(loss.kind);
  const office = loss.kind === 'aqua' ? 'สำนักงานประมงอำเภอ' : loss.kind === 'livestock' ? 'สำนักงานปศุสัตว์อำเภอ' : 'ที่ว่าการอำเภอ หรือ อบต.';
  return (
    <div className="mt-2.5 border-t-2 border-stone-300">
      <h3>ถ้าเสียรายได้</h3>
      {crop ? (
        <>
          <p>ช่วยเหลือเกษตรกรจากภัยพิบัติธรรมชาติ (ภัยตั้งแต่ 21 ส.ค. 2569):</p>
          <ul><li>ข้าว 2,240 บาท/ไร่</li><li>พืชไร่และพืชผัก 3,180 บาท/ไร่</li><li>ไม้ผล ไม้ยืนต้น 6,800 บาท/ไร่ (เสียหายแต่ฟื้นฟูได้ 3,400)</li></ul>
          <p>ไม่เกิน 30 ไร่ต่อครัวเรือน ต้องขึ้นทะเบียนหรือปรับปรุงทะเบียนเกษตรกรก่อนเกิดภัย และอยู่ในเขตประกาศให้ความช่วยเหลือ ติดต่อ<b>สำนักงานเกษตรอำเภอ</b> · <a href={AID_URL} target="_blank" rel="noopener">กรมส่งเสริมการเกษตร</a></p>
        </>
      ) : <p>สอบถามสิทธิ์ช่วยเหลือจากภัยพิบัติที่ <b>{office}</b></p>}
      <p><b>ถ้าสงสัยว่าเสียหายจากสารปนเปื้อน:</b> หลักเกณฑ์ภัยพิบัติข้างต้นไม่พบว่าครอบคลุมการปนเปื้อน ให้ทำดังนี้</p>
      <ul>
        <li>เก็บรูป วันที่ พิกัด ตัวอย่างน้ำหรือดิน และใบเสร็จค่าใช้จ่าย</li><li>จดผลผลิตที่เสียหายและรายได้ที่หายไป</li><li>ขอให้หน่วยงานเก็บตัวอย่างตรวจ และขอสำเนาผลตรวจ</li>
        <li>ร้องเรียน ศูนย์ดำรงธรรม 1567 · กรมควบคุมมลพิษ 1650 · กรมโรงงานอุตสาหกรรม 1564</li>
      </ul>
    </div>
  );
}

const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

export function ReportHead({ report, sites }) {
  const first = nearestSites(sites, [report.lat, report.lon])[0];
  return (
    <>
      <b>{(TYPES[report.type] || ['?'])[0]}</b><br />
      <small>พบเมื่อ {String(report.seen).replace('T', ' ')} · {report.lat.toFixed(4)}, {report.lon.toFixed(4)} · บ่อขยะในรายการที่ใกล้สุด #{first.s.n} ห่าง {dist(first.d)}</small>
      {report.text && <p>{report.text}</p>}
      {PHOTO.test(report.photo || '') && <img className="my-1.5 block max-w-full rounded-lg" src={report.photo} alt="รูปที่แนบ" />}
    </>
  );
}

// shrink the photo; redrawing it also drops the camera's hidden location data
export function shrink(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}
