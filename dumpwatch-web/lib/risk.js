import { toXY } from './geo.js';

export const LEVELS=[
  {min:0.5,key:'high',label:'สูง',color:'#a50f15'},
  {min:0.25,key:'mid',label:'ปานกลาง',color:'#ef6548'},
  {min:0.1,key:'low',label:'ต่ำ',color:'#fdbb84'}
];
export const VERY_LOW={key:'verylow',label:'ต่ำมาก',color:'#999'};
export const FLOOD_FACTOR=2;                       // assumption, not calibrated
export const UNCONFIRMED=new Set([1,3,6,13,20]);   // no dump visible at the point on satellite view
export const siteStrength=tons=>0.5+0.5*Math.min(Math.max(tons,0),90)/90;
export const effectiveLength=(L,flood)=>flood?L*FLOOD_FACTOR:L;
export const riskAt=(d,s,L)=>s*Math.exp(-d/L);
export const riskRadius=(s,t,L)=>s>t?L*Math.log(s/t):0;
export const riskLevel=v=>LEVELS.find(l=>v>=l.min)||VERY_LOW;
// strongest single site, not a sum: overlapping sites are not added together
export function pointRisk(sites,point,L){
  let best={value:0,site:null,d:Infinity};
  for(const s of sites){
    const [x,y]=toXY(s.lat,s.lon,point), d=Math.hypot(x,y), value=riskAt(d,siteStrength(s.tons),L);
    if(value>best.value) best={value,site:s,d};
  }
  return best;
}
