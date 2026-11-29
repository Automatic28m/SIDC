// Screening-level risk index: source - pathway - receptor with exponential distance decay.
// R = S * exp(-d / L). It ranks places to check first. It is NOT a concentration.
const LEVELS=[
  {min:0.5,key:'high',label:'สูง',color:'#a50f15'},
  {min:0.25,key:'mid',label:'ปานกลาง',color:'#ef6548'},
  {min:0.1,key:'low',label:'ต่ำ',color:'#fdbb84'}
];
const VERY_LOW={key:'verylow',label:'ต่ำมาก',color:'#999'};
const FLOOD_FACTOR=2;                       // assumption, not calibrated
const UNCONFIRMED=new Set([1,3,6,13,20]);   // no dump visible at the point on satellite view
const siteStrength=tons=>0.5+0.5*Math.min(Math.max(tons,0),90)/90;
const effectiveLength=(L,flood)=>flood?L*FLOOD_FACTOR:L;
const riskAt=(d,s,L)=>s*Math.exp(-d/L);
const riskRadius=(s,t,L)=>s>t?L*Math.log(s/t):0;
const riskLevel=v=>LEVELS.find(l=>v>=l.min)||VERY_LOW;
// strongest single site, not a sum: overlapping sites are not added together
function pointRisk(point,L){
  let best={value:0,site:null,d:Infinity};
  for(const s of D.sites){
    const [x,y]=toXY(s.lat,s.lon,point), d=Math.hypot(x,y), value=riskAt(d,siteStrength(s.tons),L);
    if(value>best.value) best={value,site:s,d};
  }
  return best;
}

map.createPane('risk');
Object.assign(map.getPane('risk').style,{zIndex:350,opacity:0.5,pointerEvents:'none'});
const riskRenderer=L.svg({pane:'risk'}), riskLayer=L.layerGroup().addTo(map);

function drawRisk(){
  riskLayer.clearLayers();
  // the plain 1 km rings would be mistaken for risk levels
  if($('risk-on').checked) map.removeLayer(rings); else rings.addTo(map);
  const on=$('risk-on').checked, base=Number($('risk-len').value), flood=$('risk-flood').checked;
  const len=effectiveLength(base,flood);
  $('risk-len-text').textContent=`${num(base)} ม.${flood?` (น้ำท่วม คิดเป็น ${num(len)} ม.)`:''}`;
  if(!on){$('risk-home').innerHTML='';return}
  // weakest level first, so the stronger colour wins wherever circles overlap
  [...LEVELS].reverse().forEach(level=>D.sites.forEach(s=>{
    const radius=riskRadius(siteStrength(s.tons),level.min,len);
    if(radius>0) L.circle([s.lat,s.lon],{renderer:riskRenderer,radius,stroke:UNCONFIRMED.has(s.n),color:'#222',weight:1,dashArray:'4 4',
      fillColor:level.color,fillOpacity:1,interactive:false}).addTo(riskLayer);
  }));
  if(!home){$('risk-home').innerHTML='<small>ปักหมุดบ้านเพื่อดูค่าที่บ้านคุณ</small>';return}
  const r=pointRisk(home,len), level=riskLevel(r.value);
  $('risk-home').innerHTML=`<p>ที่บ้านคุณ: ดัชนี <b>${r.value.toFixed(2)}</b> ระดับ <b>${level.label}</b><br>
    <small>จากบ่อ #${r.site.n} ห่าง ${dist(r.d)} · S=${siteStrength(r.site.tons).toFixed(2)}, L=${num(len)} ม.
    ${UNCONFIRMED.has(r.site.n)?'<br><b>ตำแหน่งบ่อนี้ยังไม่ยืนยัน</b>':''}</small></p>`;
}
$('risk-legend').innerHTML=LEVELS.map(l=>`<span class="key"><i style="background:${l.color}"></i>${l.label} ≥ ${l.min}</span>`).join('');
['risk-on','risk-flood','risk-len'].forEach(id=>$(id).addEventListener('input',drawRisk));
D.sites.filter(s=>UNCONFIRMED.has(s.n)).forEach(s=>s.marker.setPopupContent(
  s.marker.getPopup().getContent()+'<br><b>ตำแหน่งยังไม่ยืนยัน: ภาพดาวเทียมไม่เห็นกองขยะที่จุดนี้</b>'));
