import json,math,urllib.request,numpy as np,rasterio,openpyxl,pickle
from rasterio.windows import from_bounds,Window
from rasterio.features import rasterize,sieve
from rasterio.enums import Resampling
from pyproj import Transformer
from concurrent.futures import ThreadPoolExecutor
D='/Volumes/Lexar/RMUTT/SIDC/Prachin Buri Data/'
fw=Transformer.from_crs(4326,32647,always_xy=True)
def stac(i):
    q=dict(collections=['sentinel-2-l2a'],ids=[i])
    return json.load(urllib.request.urlopen(urllib.request.Request('https://earth-search.aws.element84.com/v1/search',json.dumps(q).encode(),{'Content-Type':'application/json'}),timeout=90))['features'][0]['assets']
PAIRS=[('S2A_47PQR_20250115_0_L2A','S2A_47PQR_20260112_0_L2A','S2B_47PQR_20261121_0_L2A'),
       ('S2A_47PRR_20250105_0_L2A','S2A_47PRR_20260112_1_L2A','S2B_47PRR_20261121_0_L2A')]
A={i:stac(i) for p in PAIRS for i in p}
B=['blue','green','red','nir','swir16','scl']
ENV=dict(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='2',AWS_NO_SIGN_REQUEST='YES',VSI_CACHE='TRUE')
def read(sid,bounds,res=10):
    w=int(round((bounds[2]-bounds[0])/res));h=int(round((bounds[3]-bounds[1])/res));out={}
    with rasterio.Env(**ENV):
        for b in B:
            with rasterio.open(A[sid][b]['href']) as s:
                out[b]=s.read(1,window=from_bounds(*bounds,transform=s.transform),out_shape=(h,w),boundless=True,fill_value=0,resampling=Resampling.nearest)
    return out
def snap(v,f): return f(v/20)*20
def feats():
    f=json.load(open(D+'PrachinBuri_landuse2025_dumps_pits.geojson'))['features']
    for n,x in enumerate(f):
        g=x['geometry'];polys=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
        u=[[[list(fw.transform(*p[:2])) for p in ring] for ring in poly] for poly in polys]
        yield n,x['properties'],{'type':'MultiPolygon','coordinates':u}
def analyse(item):
    n,pr,g=item
    pts=np.array([p for poly in g['coordinates'] for p in poly[0]])
    bd=(snap(pts[:,0].min()-60,math.floor),snap(pts[:,1].min()-60,math.floor),snap(pts[:,0].max()+60,math.ceil),snap(pts[:,1].max()+60,math.ceil))
    best=None
    for k,(a,b,c) in enumerate(PAIRS):
        x=read(a,bd);y=read(b,bd)
        h,w=x['red'].shape;tf=rasterio.transform.from_bounds(*bd,w,h)
        inside=rasterize([(g,1)],out_shape=(h,w),transform=tf,all_touched=False).astype(bool)
        bad=[0,1,3,8,9,10]
        ok=inside&~np.isin(x['scl'],bad)&~np.isin(y['scl'],bad)&(x['red']>0)&(y['red']>0)
        frac=ok.sum()/max(inside.sum(),1)
        if best is None or frac>best[0]: best=(frac,k,x,y,ok,inside)
        if frac>0.95: break
    frac,k,x,y,ok,inside=best
    def idx(d):
        bl,gr,rd,ni,sw=[d[b].astype('float32')/10000 for b in B[:5]]
        e=1e-6
        return (ni-rd)/(ni+rd+e),(gr-ni)/(gr+ni+e),((sw+rd)-(ni+bl))/((sw+rd)+(ni+bl)+e),(bl+gr+rd)/3,np.stack([bl,gr,rd])
    v1,w1,s1,m1,r1=idx(x);v2,w2,s2,m2,r2=idx(y)
    wa,wb=w1>0,w2>0
    cls={'vegetation_removed':(v1>0.45)&(v2<0.15)&(s2-s1>0.15),
         'new_water':wb&~wa,'water_gone':wa&~wb,
         'new_bright_surface':(m2-m1>0.08)&(m2>0.2),
         'water_colour_shift':wa&wb&(np.sqrt(((r2-r1)**2).sum(0))>0.04)}
    u=np.zeros(ok.shape,bool)
    for m in cls.values(): m&=ok; u|=m
    if u.any(): u=sieve(u.astype('uint8'),size=5).astype(bool)&u
    rai={c:round(float((m&u).sum())*100/1600,1) for c,m in cls.items()}
    gr=(cls['vegetation_removed']|cls['new_bright_surface'])&u
    rai['ground_rai']=round(float(gr.sum())*100/1600,1)
    return n,dict(tile=k,valid=round(float(frac),2),change_rai=round(float(u.sum())*100/1600,1),**rai)
items=list(feats())
with ThreadPoolExecutor(8) as ex: res=dict(ex.map(analyse,items))
pickle.dump((res,PAIRS,A),open('res.pkl','wb'))
# context
osm=json.load(open('osm.json'))['elements']
lines=[np.array([fw.transform(p['lon'],p['lat']) for p in e['geometry']]) for e in osm if e['type']=='way']
seg0=np.vstack([l[:-1] for l in lines]);seg1=np.vstack([l[1:] for l in lines])
vil=np.array([fw.transform(e['lon'],e['lat']) for e in osm if e['type']=='node'])
fac=list(openpyxl.load_workbook(D+'PrachinBuri_waste_sites.xlsx')['Licensed_waste_factories'].iter_rows(min_row=2,values_only=True))
fac=np.array([fw.transform(r[9],r[8]) for r in fac if r[8]])
def segdist(pts):
    d=seg1-seg0;L=(d**2).sum(1)+1e-9;best=1e12
    for p in pts:
        t=np.clip(((p-seg0)*d).sum(1)/L,0,1);best=min(best,np.sqrt(((seg0+t[:,None]*d-p)**2).sum(1)).min())
    return float(best)
inv=Transformer.from_crs(32647,4326,always_xy=True)
rows=[]
for n,pr,g in items:
    pts=np.array([p for poly in g['coordinates'] for p in poly[0]]);c=pts.mean(0);r=res[n]
    wd=segdist(pts[::max(1,len(pts)//60)])
    nv=int((np.sqrt(((vil-c)**2).sum(1))<=2000).sum())
    fd=float(np.sqrt(((fac-c)**2).sum(1)).min())
    sc=60*min(r['change_rai']/10,1)+25*max(0,1-wd/1000)+15*min(nv,3)/3 if r['change_rai']>0 else 0
    if r['valid']<0.8: sc=0
    lon,lat=inv.transform(*c)
    rows.append(dict(n=n,category=pr['category'],area_rai=pr['rai'],lat=round(lat,6),lon=round(lon,6),score=round(sc),water_m=round(wd),villages_2km=nv,licensed_factory_m=round(fd),**r))
pickle.dump((rows,items,lines,vil.tolist(),PAIRS,A),open('rows.pkl','wb'))
ch=[r for r in rows if r['change_rai']>0 and r['valid']>=0.8]
print('analysed',len(rows),'low-valid',sum(r['valid']<0.8 for r in rows),'with change',len(ch),'>=1 rai',sum(r['change_rai']>=1 for r in ch),'>=3',sum(r['change_rai']>=3 for r in ch))
for r in sorted(ch,key=lambda r:-r['score'])[:14]: print(r)
