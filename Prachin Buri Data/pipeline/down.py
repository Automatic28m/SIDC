import json,heapq,collections,time,math,numpy as np,openpyxl,rasterio
from pyproj import Transformer
t0=time.time()
D='/Volumes/Lexar/RMUTT/SIDC/Prachin Buri Data/'
fw=Transformer.from_crs(4326,32647,always_xy=True)
el=json.load(open('osm3.json'))['elements']
ways=[w for w in el if w['type']=='way' and 'geometry' in w]
pos={};G=collections.defaultdict(list);nm={}
for w in ways:
    for nid,p in zip(w['nodes'],w['geometry']):
        pos[nid]=(p['lon'],p['lat']);nm.setdefault(nid,w.get('tags',{}).get('name'))
    for a,b in zip(w['nodes'],w['nodes'][1:]): G[a].append(b)
ids=list(pos);XY=np.array(fw.transform([pos[i][0] for i in ids],[pos[i][1] for i in ids])).T;P=dict(zip(ids,XY))
poi=[]
for e in el:
    if e['type']=='way' and 'geometry' in e: continue
    c=e.get('center',e)
    if 'lat' not in c: continue
    t=e.get('tags',{});kind='village' if 'place' in t else ('school' if t.get('amenity')=='school' else 'temple_etc')
    poi.append((kind,t.get('name:th') or t.get('name') or '',fw.transform(c['lon'],c['lat'])))
ENV=dict(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',AWS_NO_SIGN_REQUEST='YES')
dem={}
def elev(lonlat):
    out=np.full(len(lonlat),np.nan)
    groups=collections.defaultdict(list)
    for i,(lo,la) in enumerate(lonlat): groups[(int(math.floor(la)),int(math.floor(lo)))].append(i)
    with rasterio.Env(**ENV):
        for (la,lo),ix in groups.items():
            if (la,lo) not in dem:
                n=f'Copernicus_DSM_COG_10_N{la:02d}_00_E{lo:03d}_00_DEM'
                with rasterio.open(f'https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif') as s: dem[(la,lo)]=(s.read(1),s.transform)
            a,tf=dem[(la,lo)]
            for i in ix:
                c,r=~tf*lonlat[i];out[i]=a[min(int(r),a.shape[0]-1),min(int(c),a.shape[1]-1)]
    return out
# test 1: do OSM way directions agree with elevation?
agree=collections.Counter()
for w in ways:
    g=w['geometry']
    if len(g)<2: continue
    L=sum(np.linalg.norm(P[a]-P[b]) for a,b in zip(w['nodes'],w['nodes'][1:]))
    if L<2000: continue
    e=elev([(g[0]['lon'],g[0]['lat']),(g[-1]['lon'],g[-1]['lat'])]);d=e[0]-e[1]
    agree['downhill' if d>1 else 'uphill' if d<-1 else 'flat(<=1 m)']+=1
print('direction test (ways>=2 km):',dict(agree))
def trace(lat,lon,maxkm=10):
    s=np.array(fw.transform(lon,lat));d=np.linalg.norm(XY-s,axis=1);k=int(d.argmin());start=ids[k]
    dist={start:0.0};q=[(0.0,start)];prev={}
    while q:
        l,u=heapq.heappop(q)
        if l>dist[u]: continue
        for v in G.get(u,[]):
            n=l+float(np.linalg.norm(P[u]-P[v]))
            if n<=maxkm*1000 and n<dist.get(v,1e18): dist[v]=n;prev[v]=u;heapq.heappush(q,(n,v))
    nodes=list(dist);path=np.array([P[n] for n in nodes]);km=np.array([dist[n] for n in nodes])/1000
    # densify
    pts=[path];ks=[km]
    for v,u in prev.items():
        n=int(np.linalg.norm(P[u]-P[v])//100)
        if n: t=np.linspace(0,1,n+2)[1:-1][:,None];pts.append(P[u]+(P[v]-P[u])*t);ks.append(np.full(n,dist[v]/1000))
    path=np.vstack(pts);km=np.concatenate(ks)
    near=[]
    for kind,name,xy in poi:
        dd=np.linalg.norm(path-np.array(xy),axis=1)
        if dd.min()<=500: near.append((round(float(km[dd<=500].min()),1),kind,name))
    e=elev([(lon,lat),pos[start]])
    return dict(gap_m=round(float(d[k])),drop_m=round(float(e[0]-e[1]),1),reach_km=round(float(km.max()),1),name=next((nm[n] for n in nodes if nm.get(n)),None),near=sorted(near),path=path)
rows=list(openpyxl.load_workbook(D+'watchlist/pit_watchlist.xlsx')['Watchlist'].iter_rows(min_row=2,values_only=True))
res=[trace(r[17],r[18]) for r in rows]
n=len(res)
ok=[x for x in res if x['gap_m']<=500]
print('pits',n,'| waterway <=500 m:',len(ok),'| <=1 km:',sum(x['gap_m']<=1000 for x in res))
print('of <=500 m: trace >=5 km:',sum(x['reach_km']>=5 for x in ok),'| dead end <1 km:',sum(x['reach_km']<1 for x in ok),'| start above waterway:',sum(x['drop_m']>0 for x in ok),'| any village/school/temple near path:',sum(bool(x['near']) for x in ok))
for r,x in zip(rows,res):
    if r[0] in(1,2,3,12): print('#',r[0],{k:x[k] for k in('gap_m','drop_m','reach_km','name')},len(x['near']),x['near'][:6])
import pickle;pickle.dump((rows,res),open('down.pkl','wb'))
print('seconds',round(time.time()-t0))
