// Licensed waste-handling factories (types 101, 105, 106). A licence is not evidence of illegal dumping.
const F=@FACTORIES@;
const FACTORY_TYPES={
  '101':{color:'#4527a0',name:'โรงงานปรับคุณภาพของเสียรวม'},
  '105':{color:'#8d5a00',name:'โรงงานคัดแยกหรือฝังกลบของเสียหรือวัสดุที่ไม่ใช้แล้ว'},
  '106':{color:'#00695c',name:'โรงงานรีไซเคิล ซึ่งนำของเสียหรือวัสดุที่ไม่ใช้แล้วมาผลิตเป็นวัตถุดิบหรือผลิตภัณฑ์'}
};
const FACTORY_NOTE='โรงงานที่ได้รับใบอนุญาตไม่ใช่จุดลักลอบทิ้ง และข้อมูลนี้ไม่ได้แสดงว่าโรงงานกระทำผิด';
const badPoint=f=>!inProvince(f.lat,f.lon);
const factoryPopup=f=>(badPoint(f)?'<b>คำเตือน: พิกัดนี้อยู่นอกจังหวัดปราจีนบุรี ข้อมูลต้นทางอาจผิด</b><br>':'')+`<b>โรงงานประเภท ${esc(f.code)}</b><br>${esc(FACTORY_TYPES[f.code].name)}<br><b>${esc(f.name)}</b><br>เลขทะเบียน ${esc(f.no)}<br>ตำบล${esc(f.tambon)} อำเภอ${esc(f.amphoe)}`
  +(f.business?`<br><small>กิจการ: ${esc(f.business)}</small>`:'')
  +`<br><small>พิกัดและสถานะจากข้อมูลเดือนเมษายน 2566 (${esc(f.status||'ไม่ระบุสถานะ')}) · ${FACTORY_NOTE}</small>`+gmap(f.lat,f.lon);

const factoryLayer=L.layerGroup(F.items.map(f=>L.marker([f.lat,f.lon],{zIndexOffset:-1000,title:`โรงงานประเภท ${f.code}`,
  icon:L.divIcon({className:'',html:`<div class="fac" style="background:${FACTORY_TYPES[f.code].color}">${f.code}</div>`,iconSize:[30,20]})})
  .bindPopup(factoryPopup(f),{maxWidth:260}))).addTo(map);

const factoryMissing=Object.values(F.missing).reduce((a,b)=>a+b,0);
$('fac-summary').innerHTML=`แผนที่แสดง ${F.items.length} จาก ${F.registered} โรงงาน อีก ${factoryMissing} โรงงานยังไม่มีพิกัดในข้อมูลที่ทีมใช้`;
$('fac-legend').innerHTML=Object.entries(FACTORY_TYPES).map(([code,t])=>`<div class="key"><i style="background:${t.color}"></i><b>${code}</b> ${t.name}</div>`).join('');
$('fac-toggle').onclick=()=>{
  const shown=map.hasLayer(factoryLayer);
  if(shown) map.removeLayer(factoryLayer); else factoryLayer.addTo(map);
  $('fac-toggle').textContent=shown?'แสดงจุดโรงงานบนแผนที่':'ซ่อนจุดโรงงานบนแผนที่';
};

function factoryNearHtml(point){
  const list=F.items.filter(f=>!badPoint(f)).map(f=>{const [x,y]=toXY(f.lat,f.lon,point);return {f,d:Math.hypot(x,y)}}).sort((a,b)=>a.d-b.d);
  const within=list.filter(x=>x.d<=2000).length;
  return `<div class="card"><h2>โรงงานจัดการของเสียที่ใกล้บ้าน</h2>
    <p>ภายในระยะ 2 กิโลเมตรมีโรงงานที่ทราบพิกัด ${within} แห่ง</p>
    <ul>${list.slice(0,3).map(x=>`<li>ประเภท ${x.f.code} เลขทะเบียน ${esc(x.f.no)} ระยะ <b>${dist(x.d)}</b>${gmap(x.f.lat,x.f.lon)}</li>`).join('')}</ul>
    <small>${FACTORY_NOTE} และยังมีโรงงานอีก ${factoryMissing} แห่งที่ไม่มีพิกัด</small></div>`;
}
