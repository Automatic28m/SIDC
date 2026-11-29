export const toXY=(lat,lon,o)=>[(lon-o[1])*111320*Math.cos(o[0]*Math.PI/180),(lat-o[0])*110570];
export function segment(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const t=Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dy)/((dx*dx+dy*dy)||1)));
  return [a[0]+t*dx,a[1]+t*dy];
}
export function nearestWater(water,home){
  let best={d:Infinity};
  for(const w of water){
    let prev=toXY(w.p[0][0],w.p[0][1],home);
    for(let i=1;i<w.p.length;i++){
      const cur=toXY(w.p[i][0],w.p[i][1],home), q=segment(prev,cur), d=Math.hypot(q[0],q[1]);
      if(d<best.d) best={d,name:w.n,type:w.t};
      prev=cur;
    }
  }
  return best;
}
export const DIRS=['เหนือ','ตะวันออกเฉียงเหนือ','ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ'];
export function nearestSites(sites,home){
  return sites.map(s=>{
    const [x,y]=toXY(s.lat,s.lon,home);
    return {s,d:Math.hypot(x,y),dir:DIRS[Math.round(((Math.atan2(x,y)*180/Math.PI+360)%360)/45)%8]};
  }).sort((a,b)=>a.d-b.d);
}
export function inPolygon(g,lat,lon){
  const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;
  let inside=false;
  for(const p of polys){const r=p[0];
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [ax,ay]=r[i],[bx,by]=r[j];
      if((ay>lat)!==(by>lat)&&lon<(bx-ax)*(lat-ay)/(by-ay)+ax) inside=!inside;
    }
  }
  return inside;
}
export const distanceM=(a,b)=>Math.hypot(...toXY(b[0],b[1],a));
export const num=n=>Math.round(n).toLocaleString('th-TH');
export const dist=m=>m<1000?num(Math.round(m/10)*10)+' ม.':(m/1000).toFixed(m<3000?2:1)+' กม.';
