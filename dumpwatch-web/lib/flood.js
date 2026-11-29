import { toXY, dist } from './geo.js';

export const API='https://api-v3.thaiwater.net/api/v1/thaiwater30/public/';
export const MAX_AGE=6*3600e3, NEAR_KM=15, FAR_KM=30, CACHE=5*60e3;
export function readings(list,home,now,timeKey,valueKey){
  return (list||[]).map(x=>{
    const st=x.station||{}, [dx,dy]=toXY(st.tele_station_lat,st.tele_station_long,home);
    const raw=x[valueKey], t=Date.parse(String(x[timeKey]).replace(' ','T')+':00+07:00');
    return {value:raw===null||raw===undefined||raw===''?NaN:Number(raw),km:Math.hypot(dx,dy)/1000,t,time:x[timeKey],
      name:(st.tele_station_name||{}).th||'',river:x.river_name||''};
  }).filter(r=>Number.isFinite(r.value)&&Number.isFinite(r.km)&&now-r.t<=MAX_AGE&&r.km<=FAR_KM)
    .sort((a,b)=>a.km-b.km);
}
// level: 'warn' | 'watch' | 'none' | 'unknown'. Missing or old data is never reported as 'none'.
export function floodStatus(home,rainList,riverList,now){
  const rains=readings(rainList,home,now,'rainfall_datetime','rain_24h');
  const close=rains.filter(r=>r.km<=NEAR_KM);
  const rain=close.length?close.reduce((a,b)=>b.value>a.value?b:a):rains[0]||null;
  const river=readings(riverList,home,now,'waterlevel_datetime','situation_level')[0]||null;
  const level=(rain&&rain.value>90)||(river&&river.value>=5)?'warn'
    :(rain&&rain.value>35)||(river&&river.value===4)?'watch'
    :rain&&river?'none':'unknown';
  return {level,rain,river};
}
let feed=null;
export async function getFeeds(){
  if(feed&&Date.now()-feed.at<CACHE) return feed;
  const get=async(path,pick)=>{
    try{
      const r=await fetch(API+path+'?province_code=25',{signal:AbortSignal.timeout(15000)});
      if(!r.ok) return null;
      const d=pick(await r.json());
      return Array.isArray(d)?d:null;
    }catch(e){return null}
  };
  const [rain,river]=await Promise.all([get('rain_24h',j=>j.data),get('waterlevel_load',j=>(j.waterlevel_data||{}).data)]);
  const result={rain,river,at:Date.now()};
  if(rain&&river) feed=result;
  return result;
}
export const RIVER_LEVEL={1:'น้ำน้อยวิกฤต',2:'น้ำน้อย',3:'ปกติ',4:'น้ำมาก',5:'ล้นตลิ่ง'};
export const HEAD={warn:'⚠️ เตือน: มีสัญญาณน้ำท่วมใกล้บ้านคุณ',watch:'เฝ้าระวัง: ฝนมากหรือน้ำในลำน้ำสูง',
  none:'ข้อมูลล่าสุดยังไม่พบสัญญาณน้ำท่วม',unknown:'ข้อมูลไม่พอ บอกไม่ได้ว่ามีน้ำท่วมหรือไม่'};
export function floodAdvice(first){
  return first.d<=2000
    ?`บ้านคุณห่างจากบ่อขยะ #${first.s.n} ${dist(first.d)}\nอย่าใช้น้ำท่วมขังหรือน้ำบ่อที่ถูกท่วม และเลี่ยงการลุยน้ำ`
    :`บ่อขยะที่ใกล้สุดอยู่ห่าง ${dist(first.d)} (เกินเกณฑ์ 2 กม.) แต่ยังควรระวังน้ำท่วม`;
}
export const resetFeeds=()=>{feed=null};
