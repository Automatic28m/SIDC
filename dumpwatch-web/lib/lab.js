export const SUBSTANCES={Pb:['ตะกั่ว','Pb'],Cd:['แคดเมียม','Cd'],As:['สารหนู','As'],Hg:['ปรอท','Hg'],Ni:['นิกเกิล','นิคเกิล','Ni'],Mn:['แมงกานีส','Mn'],Cu:['ทองแดง','Cu'],Zn:['สังกะสี','Zn']};
export const MEDIA={surface:'น้ำผิวดิน (คลอง แม่น้ำ)',ground:'น้ำใต้ดิน / บ่อ',tap:'น้ำประปา',sediment:'ตะกอนดินใต้น้ำ',soil:'ดิน',animal:'สัตว์น้ำ / สัตว์'};
export const SOLID=new Set(['sediment','soil','animal']);
export const LIMITS={
  surface:{Pb:0.05,As:0.01,Hg:0.002,Ni:0.1,Mn:1.0,Cu:0.1,Zn:1.0,Cd:[0.005,0.05]},
  sediment:{As:10,Cd:0.16,Cu:21.5,Pb:36,Hg:0.2,Ni:27.5,Zn:80}
};
export const unitFor=medium=>SOLID.has(medium)?'มก./กก.':'มก./ล.';

export function parseLab(text){
  const t=String(text);
  const medium=/ตะกอน/.test(t)?'sediment':/บาดาล|น้ำใต้ดิน|น้ำบ่อ/.test(t)?'ground':/ประปา/.test(t)?'tap'
    :/ผิวดิน|น้ำคลอง|น้ำแม่น้ำ|แหล่งน้ำ/.test(t)?'surface':/ปลา|กุ้ง|หอย|สัตว์/.test(t)?'animal':/ดิน/.test(t)?'soil':null;
  const substance=Object.keys(SUBSTANCES).find(k=>SUBSTANCES[k].some(name=>
    /^[A-Za-z]+$/.test(name)?new RegExp('(^|[^A-Za-z])'+name+'($|[^A-Za-z])').test(t):t.includes(name)))||null;
  const m=t.match(/(\d+(?:\.\d+)?)\s*(มก\.\/ล\.?|มก\.\/กก\.?|มิลลิกรัม(?:ต่อ|\/)ลิตร|มิลลิกรัม(?:ต่อ|\/)กิโลกรัม|ไมโครกรัม(?:ต่อ|\/)ลิตร|ไมโครกรัม(?:ต่อ|\/)กิโลกรัม|mg\/L|mg\/kg|[uµμ]g\/L|[uµμ]g\/kg)/i);
  let value=null, solidUnit=null;
  if(m){
    const unit=m[2].toLowerCase();
    solidUnit=/กก|กิโลกรัม|kg/.test(unit);
    value=Number(m[1])/(/ไมโคร|[uµμ]g/.test(unit)?1000:1);
  }
  const place=t.match(/(\d{1,2}\.\d+)\s*,\s*(\d{2,3}\.\d+)/), date=t.match(/\d{4}-\d{2}-\d{2}/);
  const missing=[];
  if(!medium) missing.push('medium');
  if(!substance) missing.push('substance');
  if(value===null) missing.push('value');
  else if(medium&&solidUnit!==SOLID.has(medium)) missing.push('unit');
  if(!place) missing.push('place');
  if(!date) missing.push('date');
  return {medium,substance,value,lat:place?Number(place[1]):null,lon:place?Number(place[2]):null,date:date?date[0]:null,missing};
}
export function compareStandard(medium,substance,value){
  const limit=(LIMITS[medium]||{})[substance];
  if(limit===undefined) return null;
  if(Array.isArray(limit)) return {limit:limit.join(' หรือ '),status:value>limit[1]?'over':value<=limit[0]?'within':'depends'};
  return {limit,status:value>limit?'over':'within'};
}
export function labSentence(r){
  const c=compareStandard(r.medium,r.substance,r.value);
  const verdict=!c?'ยังไม่มีเกณฑ์ในระบบสำหรับตัวอย่างชนิดนี้':c.status==='over'?`เกินเกณฑ์ (${c.limit})`:c.status==='within'?`ไม่เกินเกณฑ์ (${c.limit})`:`ต้องดูความกระด้างของน้ำ (เกณฑ์ ${c.limit})`;
  return `${SUBSTANCES[r.substance][0]} ใน${MEDIA[r.medium]} ${r.value} ${unitFor(r.medium)} · ${verdict} · จุด ${r.lat}, ${r.lon} · เก็บ ${r.date}${r.demo?' · (ข้อมูลตัวอย่าง ไม่ใช่ผลจริง)':''}`;
}
