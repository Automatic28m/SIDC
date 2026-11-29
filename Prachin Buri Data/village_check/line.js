// A mock of reporting through a LINE chat. Nothing is sent to LINE.
let lineDraft={}, lineStep='type';
function lineSay(html,mine){
  const bubble=document.createElement('div');
  bubble.className='bubble'+(mine?' me':'');
  bubble.innerHTML=html;
  $('line-log').appendChild(bubble);
  bubble.scrollIntoView({block:'nearest'});
}
function lineControls(html){$('line-controls').innerHTML=html}
function lineStart(){
  lineDraft={}; lineStep='type'; $('line-log').innerHTML=''; lineControls('');
  lineSay('สวัสดีค่ะ พบอะไรผิดปกติ เลือกได้เลย<br>'+Object.entries(TYPES).map(([k,v])=>`<button class="chip" data-type="${k}">${v[0]}</button>`).join(''));
}
function linePlace(lat,lon){
  if(lineStep!=='place') return;
  lineDraft.lat=lat; lineDraft.lon=lon; lineStep='photo';
  lineSay(`📍 ${lat.toFixed(4)}, ${lon.toFixed(4)}`,true);
  lineSay('ส่งรูปถ่ายได้ค่ะ หรือกดข้าม');
  lineControls('<input type="file" id="line-photo" accept="image/*"><button id="line-skip-photo" class="plain">ข้ามรูป</button>');
}
function lineAskText(){
  lineStep='text';
  lineSay('เล่าสั้น ๆ ว่าเห็นอะไร (ไม่ต้องใส่ชื่อหรือเบอร์)');
  lineControls('<textarea id="line-text" rows="2" maxlength="1000"></textarea><button id="line-send-text">ส่ง</button>');
}
function lineConfirmStep(){
  lineStep='confirm';
  lineSay(`สรุป: <b>${TYPES[lineDraft.type][0]}</b><br>${esc(lineDraft.text||'-')}<br>${lineDraft.photo?'แนบรูปแล้ว':'ไม่มีรูป'}<br>ยืนยันส่งไหมคะ`);
  lineControls('<button id="line-confirm">ยืนยัน</button><button id="line-restart" class="plain">เริ่มใหม่</button>');
}
function lineSave(){
  const now=new Date(), local=new Date(now-now.getTimezoneOffset()*60e3).toISOString().slice(0,16);
  const report={id:String(Date.now())+'L',type:lineDraft.type,lat:lineDraft.lat,lon:lineDraft.lon,seen:local,text:lineDraft.text,photo:lineDraft.photo||null,
    loss:null,channel:'line',created:now.toISOString(),status:'sent',answer:''};
  if(!saveReports([report,...loadReports()])) return lineSay('บันทึกไม่สำเร็จ ลองใหม่โดยไม่แนบรูป');
  lineStep='done'; drawReports();
  lineSay(`บันทึกแล้ว (จำลอง ยังไม่ถึงเจ้าหน้าที่จริง)<br>${adviceHtml(report.type)}`);
  lineControls('<button id="line-restart" class="plain">แจ้งเรื่องใหม่</button>');
}
$('tab-line').onclick=e=>{
  const id=e.target.id;
  if(e.target.dataset.type&&lineStep==='type'){
    lineDraft.type=e.target.dataset.type; lineStep='place';
    lineSay(TYPES[lineDraft.type][0],true);
    lineSay('ส่งตำแหน่งที่พบ โดยแตะบนแผนที่ หรือใช้ตำแหน่งบ้าน');
    lineControls('<button id="line-home" class="plain">ใช้ตำแหน่งบ้านที่ปักไว้</button>');
  }
  else if(id==='line-home') home?linePlace(home[0],home[1]):lineSay('ยังไม่ได้ปักหมุดบ้าน กรุณาแตะบนแผนที่');
  else if(id==='line-skip-photo') lineAskText();
  else if(id==='line-send-text'){lineDraft.text=$('line-text').value.trim();lineSay(esc(lineDraft.text||'-'),true);lineConfirmStep()}
  else if(id==='line-confirm') lineSave();
  else if(id==='line-restart') lineStart();
};
$('tab-line').onchange=async e=>{
  if(e.target.id!=='line-photo'||!e.target.files[0]) return;
  try{lineDraft.photo=await shrink(e.target.files[0]);lineSay('📷 ส่งรูปแล้ว',true);lineAskText()}
  catch(err){lineSay('อ่านรูปนี้ไม่ได้ ลองรูปอื่นหรือกดข้าม')}
};
lineStart();
