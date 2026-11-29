// Q&A over a small knowledge base, plus lab results entered by an official with human confirmation.
// No AI model here: retrieval is keyword matching and lab text is read with fixed patterns.
// Role separation below is for the demo only; real access control needs a server.
const KB=[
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
const SUBSTANCES={Pb:['ตะกั่ว','Pb'],Cd:['แคดเมียม','Cd'],As:['สารหนู','As'],Hg:['ปรอท','Hg'],Ni:['นิกเกิล','นิคเกิล','Ni'],Mn:['แมงกานีส','Mn'],Cu:['ทองแดง','Cu'],Zn:['สังกะสี','Zn']};
const MEDIA={surface:'น้ำผิวดิน (คลอง แม่น้ำ)',ground:'น้ำใต้ดิน / บ่อ',tap:'น้ำประปา',sediment:'ตะกอนดินใต้น้ำ',soil:'ดิน',animal:'สัตว์น้ำ / สัตว์'};
const SOLID=new Set(['sediment','soil','animal']);
const LIMITS={
  surface:{Pb:0.05,As:0.01,Hg:0.002,Ni:0.1,Mn:1.0,Cu:0.1,Zn:1.0,Cd:[0.005,0.05]},
  sediment:{As:10,Cd:0.16,Cu:21.5,Pb:36,Hg:0.2,Ni:27.5,Zn:80}
};
const LAB_KEY='dumpwatch-labs';
const loadLabs=()=>{try{const v=JSON.parse(localStorage.getItem(LAB_KEY));return Array.isArray(v)?v:[]}catch(e){return []}};
const saveLabs=list=>{try{localStorage.setItem(LAB_KEY,JSON.stringify(list));return true}catch(e){return false}};
const unitFor=medium=>SOLID.has(medium)?'มก./กก.':'มก./ล.';

function parseLab(text){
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
function compareStandard(medium,substance,value){
  const limit=(LIMITS[medium]||{})[substance];
  if(limit===undefined) return null;
  if(Array.isArray(limit)) return {limit:limit.join(' หรือ '),status:value>limit[1]?'over':value<=limit[0]?'within':'depends'};
  return {limit,status:value>limit?'over':'within'};
}
function labSentence(r){
  const c=compareStandard(r.medium,r.substance,r.value);
  const verdict=!c?'ยังไม่มีเกณฑ์ในระบบสำหรับตัวอย่างชนิดนี้':c.status==='over'?`เกินเกณฑ์ (${c.limit})`:c.status==='within'?`ไม่เกินเกณฑ์ (${c.limit})`:`ต้องดูความกระด้างของน้ำ (เกณฑ์ ${c.limit})`;
  return `${SUBSTANCES[r.substance][0]} ใน${MEDIA[r.medium]} ${r.value} ${unitFor(r.medium)} · ${verdict} · จุด ${r.lat}, ${r.lon} · เก็บ ${r.date}${r.demo?' · (ข้อมูลตัวอย่าง ไม่ใช่ผลจริง)':''}`;
}
function retrieve(question,role){
  const q=String(question).toLowerCase();
  const hits=KB.filter(c=>c.roles.includes(role))
    .map(c=>({...c,score:c.keys.filter(k=>q.includes(k.toLowerCase())).length}))
    .filter(c=>c.score>0).sort((a,b)=>b.score-a.score).slice(0,2);
  const asked=Object.keys(SUBSTANCES).filter(k=>q.includes(SUBSTANCES[k][0]));
  if(asked.length||/ผลแลบ|ผลแล็บ|ผลตรวจ/.test(q)){
    const labs=loadLabs().filter(r=>(role==='officer'||r.published)&&(!asked.length||asked.includes(r.substance)));
    hits.unshift({id:'labs',title:'ผลตรวจที่เจ้าหน้าที่ยืนยันแล้ว',text:labs.length?labs.map(labSentence).join(' || '):'ยังไม่มีผลตรวจที่เผยแพร่ในเรื่องนี้ ไม่ได้แปลว่าปลอดภัย',source:'บันทึกในระบบ (สาธิต)'});
  }
  return hits;
}
function answerHtml(question,role){
  const hits=retrieve(question,role);
  return `<div class="bubble me">${esc(question)}</div><div class="bubble">${hits.length
    ?hits.map(c=>`<b>${esc(c.title)}</b><br>${esc(c.text)}<br><small>ที่มา: ${esc(c.source)}</small>`).join('<hr>')
    :'ไม่พบคำตอบในฐานข้อมูล กรุณาสอบถาม อบต. หรือศูนย์ดำรงธรรม 1567'}</div>`;
}
function ask(inputId,logId,role){
  const q=$(inputId).value.trim();
  if(!q) return;
  const turn=document.createElement('div');
  turn.innerHTML=answerHtml(q,role);
  $(logId).appendChild(turn);
  $(inputId).value='';
  turn.scrollIntoView({block:'nearest'});
}

// ---- official: draft from chat, then a person checks and confirms ----
const labLayer=L.layerGroup().addTo(map);
function drawLabs(){
  labLayer.clearLayers();
  loadLabs().filter(r=>activeTab==='labs'||r.published).forEach(r=>
    L.circleMarker([r.lat,r.lon],{radius:8,color:'#fff',weight:2,fillColor:'#6a1b9a',fillOpacity:1}).bindPopup('<b>ผลตรวจ</b><br>'+esc(labSentence(r))+gmap(r.lat,r.lon)).addTo(labLayer));
}
const options=(map_,selected)=>'<option value="">-- เลือก --</option>'+Object.entries(map_).map(([k,v])=>`<option value="${k}"${k===selected?' selected':''}>${esc(Array.isArray(v)?v[0]:v)}</option>`).join('');
function showDraft(d){
  const names={medium:'ชนิดตัวอย่าง',substance:'สาร',value:'ค่าและหน่วย',unit:'หน่วยไม่ตรงกับชนิดตัวอย่าง',place:'พิกัด',date:'วันที่เก็บตัวอย่าง'};
  $('lab-draft').innerHTML=`<div class="card"><b>ร่างจากข้อความ: ตรวจทุกช่องก่อนยืนยัน</b>
    ${d.missing.length?`<p class="warn level">ยังขาดหรือไม่ชัด: ${d.missing.map(k=>names[k]).join(', ')}</p>`:''}
    <label>ชนิดตัวอย่าง<select id="d-medium">${options(MEDIA,d.medium)}</select></label>
    <label>สาร<select id="d-substance">${options(SUBSTANCES,d.substance)}</select></label>
    <label>ค่า (<span id="d-unit">${d.medium?unitFor(d.medium):'เลือกชนิดตัวอย่าง'}</span>)<input type="number" step="any" min="0" id="d-value" value="${d.missing.includes('unit')?'':d.value??''}"></label>
    <label>ละติจูด<input type="number" step="any" id="d-lat" value="${d.lat??''}"></label>
    <label>ลองจิจูด<input type="number" step="any" id="d-lon" value="${d.lon??''}"></label>
    <label>วันที่เก็บ<input type="date" id="d-date" value="${esc(d.date??'')}"></label>
    <button id="lab-confirm">ยืนยันและบันทึก</button><button id="lab-cancel" class="plain">ยกเลิก</button><div id="d-msg" class="err" role="alert"></div></div>`;
  $('d-medium').onchange=e=>{$('d-unit').textContent=e.target.value?unitFor(e.target.value):'เลือกชนิดตัวอย่าง'};
  $('lab-cancel').onclick=()=>{$('lab-draft').innerHTML=''};
  $('lab-confirm').onclick=confirmDraft;
}
function confirmDraft(){
  const r={id:String(Date.now()),medium:$('d-medium').value,substance:$('d-substance').value,date:$('d-date').value,published:false,confirmedAt:new Date().toISOString()};
  const raw=[$('d-value').value,$('d-lat').value,$('d-lon').value];
  [r.value,r.lat,r.lon]=raw.map(Number);
  if(!r.medium||!r.substance||!r.date||raw.some(v=>v==='')||r.value<0||Math.abs(r.lat)>90||Math.abs(r.lon)>180){$('d-msg').textContent='กรุณากรอกให้ครบและถูกต้องก่อนยืนยัน';return}
  if(!saveLabs([r,...loadLabs()])){$('d-msg').textContent='บันทึกไม่สำเร็จ';return}
  $('lab-draft').innerHTML=''; renderLabs();
}
function renderLabs(){
  const list=loadLabs();
  $('lab-list').innerHTML=list.length?list.map(r=>`<div class="card" data-id="${esc(r.id)}">${esc(labSentence(r))}
    <label class="row"><input type="checkbox" class="publish"${r.published?' checked':''}> เผยแพร่ให้ชาวบ้านเห็น</label>
    <button class="plain lab-delete">ลบ</button></div>`).join(''):'<div class="card">ยังไม่มีผลตรวจ</div>';
  drawLabs();
}
$('lab-send').onclick=()=>{
  const text=$('lab-in').value.trim();
  if(!text) return;
  const d=parseLab(text);
  if(d.substance&&(d.value!==null||d.medium)){showDraft(d);$('lab-in').value=''}
  else ask('lab-in','lab-log','officer');
};
$('lab-list').onclick=e=>{
  const card=e.target.closest('[data-id]');
  if(!card) return;
  let list=loadLabs();
  if(e.target.classList.contains('publish')) list.find(r=>r.id===card.dataset.id).published=e.target.checked;
  else if(e.target.classList.contains('lab-delete')&&confirm('ลบผลตรวจนี้?')) list=list.filter(r=>r.id!==card.dataset.id);
  else return;
  saveLabs(list); renderLabs();
};
$('ask-send').onclick=()=>ask('ask-in','ask-log','villager');
$('ask-in').onkeydown=e=>{if(e.key==='Enter') ask('ask-in','ask-log','villager')};
drawLabs();
