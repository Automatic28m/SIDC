import { TYPES } from './reports.js';
import { SUBSTANCES, labSentence } from './lab.js';

export const KB=[
  {id:'water',roles:['villager','officer'],keys:['น้ำดำ','คราบ','เปลี่ยนสี','น้ำเสีย','ดื่ม','ใช้น้ำ','บ่อน้ำ'],title:TYPES.water[0],text:TYPES.water[1].join(' · '),source:'คำแนะนำเบื้องต้นของเว็บนี้ ยังไม่ผ่านผู้เชี่ยวชาญ'},
  {id:'health',roles:['villager','officer'],keys:['ผื่น','คัน','ป่วย','เวียนหัว','หายใจ','แพทย์'],title:TYPES.health[0],text:TYPES.health[1].join(' · '),source:'คำแนะนำเบื้องต้นของเว็บนี้ ยังไม่ผ่านผู้เชี่ยวชาญ'},
  {id:'smoke',roles:['villager','officer'],keys:['ควัน','ไฟไหม้','กลิ่น','เหม็น'],title:'ควัน ไฟ หรือกลิ่น',text:[...TYPES.smoke[1],...TYPES.smell[1]].join(' · '),source:'คำแนะนำเบื้องต้นของเว็บนี้ ยังไม่ผ่านผู้เชี่ยวชาญ'},
  {id:'aid',roles:['villager','officer'],keys:['เงินช่วยเหลือ','ช่วยเหลือ','เยียวยา','ชดเชย','เสียหาย','รายได้'],title:'ช่วยเหลือเกษตรกรจากภัยพิบัติธรรมชาติ',
    text:'ภัยตั้งแต่ 21 ส.ค. 2569: ข้าว 2,240 · พืชไร่และผัก 3,180 · ไม้ผลไม้ยืนต้น 6,800 บาท/ไร่ ไม่เกิน 30 ไร่ต่อครัวเรือน ต้องขึ้นทะเบียนเกษตรกรก่อนเกิดภัย ติดต่อสำนักงานเกษตรอำเภอ หลักเกณฑ์นี้ไม่พบว่าครอบคลุมการปนเปื้อน',source:'กรมส่งเสริมการเกษตร'},
  {id:'contact',roles:['villager','officer'],keys:['ติดต่อ','เบอร์','โทร','ร้องเรียน','แจ้งใคร'],title:'ช่องทางติดต่อ',text:'ดับเพลิง 199 · ฉุกเฉิน 1669 · สาธารณภัย 1784 · ศูนย์ดำรงธรรม 1567 · กรมควบคุมมลพิษ 1650 · กรมโรงงานอุตสาหกรรม 1564',source:'ข้อมูลสาธารณะ ควรโทรยืนยันก่อนเผยแพร่'},
  {id:'limits',roles:['villager','officer'],keys:['ปนเปื้อนไหม','ปลอดภัย','อันตราย','ความเสี่ยง','เสี่ยง'],title:'เว็บนี้บอกอะไรได้',text:'บอกระยะทางและดัชนีเพื่อจัดลำดับการตรวจ บอกไม่ได้ว่าน้ำหรือดินปนเปื้อน ต้องตรวจในห้องปฏิบัติการ',source:'ข้อจำกัดของระบบ'},
  {id:'method',roles:['officer'],keys:['คำนวณ','สูตร','ทฤษฎี','ดัชนี','วิธี'],title:'วิธีคำนวณดัชนีความเสี่ยง',text:'R = S × exp(−d/L) โดย S = 0.5 + 0.5 × min(ตัน/วัน, 90)/90, d = ระยะเส้นตรง, L = ระยะลดทอนที่สมมติ (น้ำท่วมคูณ 2) ใช้ค่าสูงสุดจากบ่อเดียว ยังไม่ได้สอบเทียบกับผลตรวจจริง',source:'โครงการ (สมมติฐาน)'},
  {id:'standard',roles:['officer'],keys:['มาตรฐาน','เกณฑ์','ค่าไม่เกิน'],title:'เกณฑ์ที่ใช้เทียบ',text:'น้ำผิวดิน (ประเภท 2-4) มก./ล.: Pb 0.05, As 0.01, Hg 0.002, Ni 0.1, Mn 1.0, Cu 0.1, Zn 1.0, Cd 0.005 หรือ 0.05 ตามความกระด้าง · ตะกอนดินคุ้มครองสัตว์หน้าดิน มก./กก.: As 10, Cd 0.16, Cu 21.5, Pb 36, Hg 0.2, Ni 27.5, Zn 80',source:'ประกาศคณะกรรมการสิ่งแวดล้อมแห่งชาติ ฉบับที่ 8 (2537) และประกาศมาตรฐานคุณภาพตะกอนดิน ควรตรวจว่ามีฉบับใหม่'}
];
export function retrieve(question,role,allLabs){
  const q=String(question).toLowerCase();
  const hits=KB.filter(c=>c.roles.includes(role))
    .map(c=>({...c,score:c.keys.filter(k=>q.includes(k.toLowerCase())).length}))
    .filter(c=>c.score>0).sort((a,b)=>b.score-a.score).slice(0,2);
  const asked=Object.keys(SUBSTANCES).filter(k=>q.includes(SUBSTANCES[k][0]));
  if(asked.length||/ผลแลบ|ผลแล็บ|ผลตรวจ/.test(q)){
    const labs=allLabs.filter(r=>(role==='officer'||r.published)&&(!asked.length||asked.includes(r.substance)));
    hits.unshift({id:'labs',title:'ผลตรวจที่เจ้าหน้าที่ยืนยันแล้ว',text:labs.length?labs.map(labSentence).join(' || '):'ยังไม่มีผลตรวจที่เผยแพร่ในเรื่องนี้ ไม่ได้แปลว่าปลอดภัย',source:'บันทึกในระบบ (สาธิต)'});
  }
  return hits;
}
