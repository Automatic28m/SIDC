// Villager reports and answers. Demo only: everything stays in this browser.
const REPORT_KEY='dumpwatch-reports';
const TYPES={
  water:['น้ำเปลี่ยนสี มีคราบ หรือน้ำดำ',['อย่าใช้น้ำนั้นดื่ม ปรุงอาหาร หรืออาบ จนกว่าจะตรวจแล้ว','เก็บตัวอย่างใส่ขวดสะอาดปิดฝา เขียนวันที่และจุดที่เก็บ โดยไม่ลงไปในน้ำ','ถ้าเป็นไปได้ อย่าสูบน้ำนั้นเข้าสวน นา หรือบ่อเลี้ยงสัตว์น้ำ']],
  smell:['กลิ่นเหม็นรุนแรง',['อยู่ห่างจากต้นกลิ่น ปิดประตูหน้าต่าง','จดเวลา ระยะเวลา และทิศลม','ถ้าเวียนหัว หายใจลำบาก ให้โทร 1669']],
  smoke:['ควันหรือไฟไหม้',['โทร 199 ทันทีถ้ายังไม่มีคนแจ้ง','ออกจากแนวควัน ปิดหน้าต่าง ใส่หน้ากาก','อย่าเข้าไปดับเองในกองขยะ']],
  crop:['พืชผลผิดปกติหรือตาย',['ถ่ายรูปใบ ลำต้น และภาพรวมทั้งแปลง พร้อมวันที่','แยกผลผลิตจากแปลงที่สงสัยไว้ก่อน','แจ้งสำนักงานเกษตรอำเภอ']],
  animal:['ปลา กุ้ง หรือสัตว์เลี้ยงตาย',['ถ่ายรูปและนับจำนวน อย่านำสัตว์ที่ตายมากินหรือขาย','หยุดรับน้ำใหม่จากแหล่งที่สงสัย','แจ้งสำนักงานประมงหรือปศุสัตว์อำเภอ']],
  health:['ผื่น คัน หรือเจ็บป่วย',['ไปพบแพทย์หรือ รพ.สต. และบอกว่าสัมผัสน้ำหรือควันอะไร','ล้างผิวหนังด้วยน้ำสะอาด','อาการรุนแรง โทร 1669']],
  dumping:['พบการทิ้งของเสีย',['อย่าเข้าใกล้หรือเผชิญหน้ากับผู้ทิ้ง','ถ่ายรูปจากที่ปลอดภัย จดเวลาและลักษณะรถ','อย่าโพสต์กล่าวหาใครก่อนมีการตรวจสอบ']]
};
const LOSS_KINDS={orchard:'ไม้ผล / ไม้ยืนต้น',rice:'นาข้าว',field:'พืชไร่ / พืชผัก',aqua:'บ่อปลา กุ้ง',livestock:'ปศุสัตว์',other:'อื่น ๆ'};
const STATUS={sent:'บันทึกแล้ว',received:'รับเรื่องแล้ว',checking:'กำลังตรวจสอบ / เก็บตัวอย่าง',answered:'ตอบแล้ว'};
const AID_URL='https://www.doae.go.th/answers/%E0%B9%80%E0%B8%81%E0%B8%93%E0%B8%91%E0%B9%8C%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%83%E0%B8%AB%E0%B9%89%E0%B9%80%E0%B8%87%E0%B8%B4%E0%B8%99%E0%B8%8A%E0%B9%88%E0%B8%A7%E0%B8%A2%E0%B9%80%E0%B8%AB%E0%B8%A5/';

function loadReports(){
  try{const v=JSON.parse(localStorage.getItem(REPORT_KEY));return Array.isArray(v)?v:[]}catch(e){return []}
}
function saveReports(list){
  try{localStorage.setItem(REPORT_KEY,JSON.stringify(list));return true}catch(e){return false}
}
// other reports within 1 km and 14 days of this one
function relatedReports(r,all){
  return all.filter(o=>{
    if(o.id===r.id) return false;
    const [x,y]=toXY(o.lat,o.lon,[r.lat,r.lon]);
    return Math.hypot(x,y)<=1000&&Math.abs(Date.parse(o.seen)-Date.parse(r.seen))<=14*864e5;
  });
}
const isUrgent=(r,all)=>r.type==='health'||r.type==='smoke'||relatedReports(r,all).length>=2;

function aidHtml(loss){
  if(!loss) return '';
  const crop=['orchard','rice','field'].includes(loss.kind);
  const flood=crop?`<p>ช่วยเหลือเกษตรกรจากภัยพิบัติธรรมชาติ (ภัยตั้งแต่ 21 ส.ค. 2569):</p>
    <ul><li>ข้าว 2,240 บาท/ไร่</li><li>พืชไร่และพืชผัก 3,180 บาท/ไร่</li><li>ไม้ผล ไม้ยืนต้น 6,800 บาท/ไร่ (เสียหายแต่ฟื้นฟูได้ 3,400)</li></ul>
    <p>ไม่เกิน 30 ไร่ต่อครัวเรือน ต้องขึ้นทะเบียนหรือปรับปรุงทะเบียนเกษตรกรก่อนเกิดภัย และอยู่ในเขตประกาศให้ความช่วยเหลือ ติดต่อ<b>สำนักงานเกษตรอำเภอ</b> · <a href="${AID_URL}" target="_blank" rel="noopener">กรมส่งเสริมการเกษตร</a></p>`
    :`<p>สอบถามสิทธิ์ช่วยเหลือจากภัยพิบัติที่ <b>${loss.kind==='aqua'?'สำนักงานประมงอำเภอ':loss.kind==='livestock'?'สำนักงานปศุสัตว์อำเภอ':'ที่ว่าการอำเภอ หรือ อบต.'}</b></p>`;
  return `<div class="aid"><h3>ถ้าเสียรายได้</h3>${flood}
    <p><b>ถ้าสงสัยว่าเสียหายจากสารปนเปื้อน:</b> หลักเกณฑ์ภัยพิบัติข้างต้นไม่พบว่าครอบคลุมการปนเปื้อน ให้ทำดังนี้</p>
    <ul><li>เก็บรูป วันที่ พิกัด ตัวอย่างน้ำหรือดิน และใบเสร็จค่าใช้จ่าย</li><li>จดผลผลิตที่เสียหายและรายได้ที่หายไป</li><li>ขอให้หน่วยงานเก็บตัวอย่างตรวจ และขอสำเนาผลตรวจ</li>
    <li>ร้องเรียน ศูนย์ดำรงธรรม 1567 · กรมควบคุมมลพิษ 1650 · กรมโรงงานอุตสาหกรรม 1564</li></ul></div>`;
}
const adviceHtml=type=>`<h3>ควรทำตอนนี้</h3><ul>${TYPES[type][1].map(a=>`<li>${a}</li>`).join('')}</ul><small>คำแนะนำเบื้องต้น ยังไม่ผ่านการตรวจจากผู้เชี่ยวชาญ</small>`;
const whereText=r=>{
  const first=nearestSites([r.lat,r.lon])[0];
  return `${r.lat.toFixed(4)}, ${r.lon.toFixed(4)} · บ่อขยะในรายการที่ใกล้สุด #${first.s.n} ห่าง ${dist(first.d)}`;
};
const photoHtml=r=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.photo||'')?`<img class="photo" src="${r.photo}" alt="รูปที่แนบ">`:'';
const headHtml=r=>`<b>${esc((TYPES[r.type]||['?'])[0])}</b><br><small>พบเมื่อ ${esc(String(r.seen).replace('T',' '))} · ${whereText(r)}</small>
  ${r.text?`<p>${esc(r.text)}</p>`:''}${photoHtml(r)}`;

// ---- tabs and map ----
let activeTab='home', reportPoint=null, photoData=null;
const reportLayer=L.layerGroup().addTo(map), pickLayer=L.layerGroup().addTo(map);
function showTab(name){
  activeTab=name;
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===name));
  document.querySelectorAll('.tab').forEach(s=>s.hidden=s.id!=='tab-'+name);
  if(name!=='report') pickLayer.clearLayers();
  if(name==='mine') renderMine();
  if(name==='officer') renderOfficer();
  if(name==='labs') renderLabs(); else drawLabs();
}
function drawReports(){
  reportLayer.clearLayers();
  loadReports().forEach(r=>L.circleMarker([r.lat,r.lon],{radius:7,color:'#fff',weight:2,fillColor:'#e67e00',fillOpacity:1})
    .bindPopup(`${esc((TYPES[r.type]||['?'])[0])}<br><small>${esc(STATUS[r.status]||'')}</small>${gmap(r.lat,r.lon)}`).addTo(reportLayer));
}
function setReportPoint(lat,lon){
  reportPoint=[lat,lon];
  pickLayer.clearLayers();
  L.circleMarker(reportPoint,{radius:9,color:'#e67e00',weight:4,fill:false}).addTo(pickLayer);
  $('r-where').textContent=`จุดที่พบ: ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
}
const mapClick=(lat,lon)=>{
  if(activeTab==='report') setReportPoint(lat,lon);
  else if(activeTab==='line') linePlace(lat,lon);
  else if(activeTab==='home') setHome(lat,lon);
};

// ---- report form ----
// shrink the photo; redrawing it also drops the camera's hidden location data
function shrink(file){
  return new Promise((resolve,reject)=>{
    const img=new Image(), url=URL.createObjectURL(file);
    img.onload=()=>{
      const k=Math.min(1,900/Math.max(img.width,img.height)), c=document.createElement('canvas');
      c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg',0.7));
    };
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('image'))};
    img.src=url;
  });
}
function sendReport(){
  const say=t=>{$('r-msg').textContent=t};
  const type=$('r-type').value, seen=$('r-seen').value;
  if(!type) return say('กรุณาเลือกสิ่งที่พบ');
  if(!reportPoint) return say('กรุณาเลือกจุดที่พบ โดยแตะบนแผนที่');
  if(!seen) return say('กรุณาเลือกวันและเวลาที่พบ');
  if(Date.parse(seen)>Date.now()+5*60e3) return say('กรุณาเลือกวันเวลาที่ไม่ใช่อนาคต');
  const list=loadReports();
  list.unshift({id:String(Date.now())+Math.random().toString(36).slice(2,6),type,seen,lat:reportPoint[0],lon:reportPoint[1],
    text:$('r-text').value.trim().slice(0,1000),photo:photoData,
    loss:$('r-loss').checked?{kind:$('r-loss-kind').value,area:$('r-loss-area').value,note:$('r-loss-note').value.trim().slice(0,500)}:null,
    created:new Date().toISOString(),status:'sent',answer:''});
  if(!saveReports(list)) return say('บันทึกไม่สำเร็จ พื้นที่ในเครื่องอาจเต็ม ลองส่งโดยไม่แนบรูป');
  $('r-form').reset(); photoData=null; reportPoint=null; say('');
  $('r-where').textContent='ยังไม่ได้เลือกจุด';
  drawReports(); showTab('mine');
  document.querySelector('aside').scrollTop=0;
}

// ---- villager: my reports and answers ----
function renderMine(){
  const list=loadReports();
  $('tab-mine').innerHTML='<div class="demo">เว็บนี้เป็นตัวสาธิต เรื่องที่บันทึกอยู่ในเครื่องนี้เท่านั้น <b>ยังไม่ได้ส่งถึงเจ้าหน้าที่</b> ถ้าต้องการให้ตรวจสอบ โทร 1567 หรือแจ้ง อบต.</div>'
    +(list.length?list.map(r=>`<div class="card" data-id="${esc(r.id)}">${headHtml(r)}
      <p>สถานะ: <b>${STATUS[r.status]||''}</b></p>
      ${r.answer?`<div class="msg"><b>คำตอบจากเจ้าหน้าที่ (สาธิต)</b><br>${esc(r.answer)}</div>`:''}
      ${adviceHtml(r.type)}${aidHtml(r.loss)}
      <button class="m-delete plain">ลบเรื่องนี้</button></div>`).join(''):'<div class="card">ยังไม่มีเรื่องที่แจ้ง</div>');
}

// ---- officer (demo, no login) ----
function renderOfficer(){
  const list=loadReports();
  const order=[...list].sort((a,b)=>(a.status==='answered')-(b.status==='answered')||isUrgent(b,list)-isUrgent(a,list)||b.seen.localeCompare(a.seen));
  $('tab-officer').innerHTML='<div class="demo">หน้าจำลองของเจ้าหน้าที่ ไม่มีระบบเข้าสู่ระบบ เห็นเฉพาะเรื่องที่บันทึกในเครื่องนี้ จัดลำดับด้วยกฎง่าย ๆ ยังไม่ใช้ AI</div>'
    +(order.length?order.map(r=>{
      const near=relatedReports(r,list).length;
      return `<div class="card" data-id="${esc(r.id)}">${r.channel==='line'?'<small>แจ้งผ่าน LINE (จำลอง)</small><br>':''}${isUrgent(r,list)?'<span class="urgent">เร่งด่วน</span> ':''}${headHtml(r)}
        <p>เรื่องอื่นในรัศมี 1 กม. ช่วง 14 วัน: <b>${near}</b>${r.loss?`<br>เสียรายได้: ${esc(LOSS_KINDS[r.loss.kind]||'')} ${r.loss.area?esc(r.loss.area)+' ไร่':''} ${esc(r.loss.note)}`:''}</p>
        <label>สถานะ<select class="o-status">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}"${k===r.status?' selected':''}>${v}</option>`).join('')}</select></label>
        <label>คำตอบถึงผู้แจ้ง (ผลตรวจ สิ่งที่ต้องทำ ความช่วยเหลือ)<textarea class="o-answer" rows="3">${esc(r.answer)}</textarea></label>
        <button class="o-save">บันทึกคำตอบ</button><div class="o-msg" aria-live="polite"></div></div>`;
    }).join(''):'<div class="card">ยังไม่มีเรื่องที่แจ้ง</div>');
}

document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
$('r-type').innerHTML='<option value="">-- เลือก --</option>'+Object.entries(TYPES).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
$('r-loss-kind').innerHTML=Object.entries(LOSS_KINDS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('r-loss').onchange=e=>{$('r-loss-more').hidden=!e.target.checked};
$('r-form').onreset=()=>{$('r-loss-more').hidden=true};
$('r-home').onclick=()=>home?setReportPoint(home[0],home[1]):($('r-msg').textContent='ยังไม่ได้ปักหมุดบ้าน กรุณาเลือกจุดบนแผนที่');
$('r-photo').onchange=async e=>{
  photoData=null; $('r-msg').textContent='';
  const f=e.target.files[0];
  if(!f) return;
  try{photoData=await shrink(f)}catch(err){e.target.value='';$('r-msg').textContent='อ่านรูปนี้ไม่ได้ กรุณาเลือกรูปอื่น'}
};
$('r-send').onclick=sendReport;
$('tab-mine').onclick=e=>{
  if(!e.target.classList.contains('m-delete')||!confirm('ลบเรื่องนี้ออกจากเครื่อง?')) return;
  const id=e.target.closest('[data-id]').dataset.id;
  saveReports(loadReports().filter(r=>r.id!==id)); drawReports(); renderMine();
};
$('tab-officer').onclick=e=>{
  if(!e.target.classList.contains('o-save')) return;
  const card=e.target.closest('[data-id]'), list=loadReports(), r=list.find(x=>x.id===card.dataset.id);
  const status=card.querySelector('.o-status').value, answer=card.querySelector('.o-answer').value.trim();
  const say=t=>{card.querySelector('.o-msg').textContent=t};
  if(!r) return say('ไม่พบเรื่องนี้แล้ว');
  if(status==='answered'&&!answer) return say('กรุณาพิมพ์คำตอบก่อนเลือก "ตอบแล้ว"');
  r.status=status; r.answer=answer;
  if(!saveReports(list)) return say('บันทึกไม่สำเร็จ');
  drawReports(); say('บันทึกแล้ว');
};
drawReports();
