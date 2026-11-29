// One-click sample data for presentations. Every record is labelled as a sample and
// can be removed without touching what the user entered.
const DEMO_KEY='dumpwatch-demo';
const DEMO_HOME=[14.1187,101.7967];
const demoState=()=>{try{return JSON.parse(localStorage.getItem(DEMO_KEY))}catch(e){return null}};
const dayAgo=(n,time)=>{
  const d=new Date(Date.now()-n*864e5);
  return new Date(d-d.getTimezoneOffset()*60e3).toISOString().slice(0,10)+'T'+time;
};
function demoRecords(){
  const base={demo:true,photo:null,loss:null,answer:'',status:'sent'};
  return [
    {...base,id:'demo-1',type:'water',lat:14.1190,lon:101.7962,seen:dayAgo(2,'08:30'),text:'[ตัวอย่าง] น้ำในบ่อสวนเปลี่ยนเป็นสีดำหลังน้ำท่วม',
      loss:{kind:'orchard',area:'18',note:'[ตัวอย่าง] ไม้ผลใบเหลือง'},status:'answered',answer:'[ตัวอย่าง] รับเรื่องแล้ว จะเก็บตัวอย่างน้ำและดิน ระหว่างนี้งดสูบน้ำเข้าสวน'},
    {...base,id:'demo-2',type:'smell',lat:14.1182,lon:101.7975,seen:dayAgo(1,'18:00'),text:'[ตัวอย่าง] กลิ่นเหม็นช่วงเย็น',channel:'line'},
    {...base,id:'demo-3',type:'animal',lat:14.1200,lon:101.7955,seen:dayAgo(1,'07:00'),text:'[ตัวอย่าง] พบปลาตายในลำน้ำ'}
  ];
}
function showDemoState(){
  const on=!!demoState();
  $('demo-banner').hidden=!on;
  $('demo-clear').hidden=!on;
}
function loadDemo(){
  const previous=demoState()||{home};
  const reports=[...demoRecords(),...loadReports().filter(r=>!r.demo)];
  const labs=[{id:'demo-lab',demo:true,medium:'surface',substance:'Pb',value:0.08,lat:14.12,lon:101.796,date:dayAgo(0,'00:00').slice(0,10),published:true},
    ...loadLabs().filter(r=>!r.demo)];
  if(!saveReports(reports)||!saveLabs(labs)) return alert('โหลดข้อมูลตัวอย่างไม่สำเร็จ');
  try{localStorage.setItem(DEMO_KEY,JSON.stringify(previous))}catch(e){}
  showDemoState(); showTab('home');
  document.querySelector('#tab-home details').open=true;
  $('risk-on').checked=true;
  setHome(...DEMO_HOME);
  map.setView(DEMO_HOME,14);
  drawReports(); drawLabs();
}
function clearDemo(){
  const previous=demoState();
  saveReports(loadReports().filter(r=>!r.demo));
  saveLabs(loadLabs().filter(r=>!r.demo));
  try{localStorage.removeItem(DEMO_KEY)}catch(e){}
  showDemoState(); showTab('home');
  $('risk-on').checked=false;
  if(previous&&previous.home) setHome(...previous.home);
  else{
    home=null;
    try{localStorage.removeItem(KEY)}catch(e){}
    homeLayer.clearLayers(); focus.clearLayers(); $('result').innerHTML=''; $('live').innerHTML='';
    map.fitBounds(border.getBounds());
  }
  drawRisk(); drawReports(); drawLabs();
}
$('demo-load').onclick=loadDemo;
$('demo-clear').onclick=clearDemo;
$('demo-bar').addEventListener('click',e=>{if(e.target.dataset.go) showTab(e.target.dataset.go)});
showDemoState();
