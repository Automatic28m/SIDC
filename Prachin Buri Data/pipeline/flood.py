import json,urllib.request,pickle,time,collections,numpy as np,rasterio,openpyxl
from rasterio.windows import from_bounds
from pyproj import Transformer
from concurrent.futures import ThreadPoolExecutor
t0=time.time()
def search(dt):
    q=dict(collections=['sentinel-1-rtc'],bbox=[101.18,13.61,102.0,14.19],datetime=dt,limit=60)
    return json.load(urllib.request.urlopen(urllib.request.Request('https://planetarycomputer.microsoft.com/api/stac/v1/search',json.dumps(q).encode(),{'Content-Type':'application/json'}),timeout=90))['features']
tok=json.load(urllib.request.urlopen('https://planetarycomputer.microsoft.com/api/sas/v1/token/sentinel-1-rtc',timeout=60))['token']
dry=search('2026-01-01T00:00:00Z/2026-01-31T23:59:59Z');wet=search('2026-10-01T00:00:00Z/2026-10-20T23:59:59Z')
print('scenes dry',len(dry),'flood',len(wet))
rows=list(openpyxl.load_workbook('/Volumes/Lexar/RMUTT/SIDC/Prachin Buri Data/watchlist/pit_watchlist.xlsx')['Watchlist'].iter_rows(min_row=2,values_only=True))
fw=Transformer.from_crs(4326,32647,always_xy=True)
def water_frac(sc,lat,lon,h=250):
    x,y=fw.transform(lon,lat);best=[]
    for f in sc:
        epsg=f['properties'].get('proj:epsg') or int(str(f['properties'].get('proj:code')).split(':')[1])
        X,Y=Transformer.from_crs(4326,epsg,always_xy=True).transform(lon,lat)
        with rasterio.open('/vsicurl/'+f['assets']['vv']['href']+'?'+tok) as s:
            b=s.bounds
            if not(b.left+h<X<b.right-h and b.bottom+h<Y<b.top-h): continue
            a=s.read(1,window=from_bounds(X-h,Y-h,X+h,Y+h,transform=s.transform))
        v=a[a>0]
        if v.size<0.9*a.size: continue
        best.append((float((10*np.log10(v)<-17).mean()),f['properties']['datetime'][:10]))
        if len(best)>=3: break
    return best
def one(r):
    try:
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_USE_HEAD='NO',GDAL_HTTP_MAX_RETRY='3'):
            d=water_frac(dry,r[17],r[18]);w=water_frac(wet,r[17],r[18])
        if not d or not w: return r[0],None
        wm=max(w);dm=float(np.median([v for v,_ in d]))
        return r[0],(round(dm,2),round(wm[0],2),wm[1])
    except Exception as e: return r[0],('err',str(e)[:100])
with ThreadPoolExecutor(8) as ex: res=dict(ex.map(one,rows))
ok={k:v for k,v in res.items() if v and v[0]!='err'};err=[v for v in res.values() if v and v[0]=='err']
fl={k:v for k,v in ok.items() if v[1]-v[0]>=0.15}
print('pits with data',len(ok),'errors',len(err),err[:1],'| new water >=15% of 500 m box:',len(fl),'| >=30%:',sum(v[1]-v[0]>=0.3 for v in ok.values()))
for k in(1,2,3,12): print(k,res[k])
pickle.dump(res,open('flood.pkl','wb'));print('seconds',round(time.time()-t0))
