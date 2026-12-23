"""Flood check around the landfill: Sentinel-1 radar, Sentinel-2 optical and the app's HAND model.

No coordinates are stored or printed (public repository): the landfill position is recovered
in memory by matching the published radar figure against the same radar scene.
Radar dates are UTC; add 7 hours for Thai time (20261001 = 2 Oct 2026, 06:08).
Water: radar VV < -18 dB; optical NDWI > 0 and MNDWI > 0. Truth = Sentinel-2, 2 Oct 2026.
setup: pip install numpy pillow scipy rasterio pystac-client planetary-computer
usage: python compare_landfill.py
"""
import json,numpy as np,rasterio,planetary_computer as pc
from pathlib import Path
from PIL import Image
from pystac_client import Client
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds,transform as wt,reproject,Resampling
from scipy.signal import fftconvolve
from scipy import ndimage
R=str(Path(__file__).resolve().parents[3])+'/'; bb=(101.36,13.84,101.52,13.98)
cat=Client.open("https://planetarycomputer.microsoft.com/api/stac/v1",modifier=pc.sign_inplace)
def rd(h):
    with rasterio.open(h) as s:
        w=from_bounds(*transform_bounds("EPSG:4326",s.crs,*bb),s.transform).round_offsets().round_lengths()
        return s.read(1,window=w,boundless=True,fill_value=0).astype('float32'),s.window_transform(w),s.crs
def to(ref,a,tr,crs,m=Resampling.bilinear):
    d=np.zeros(ref[2],'float32'); reproject(a,d,src_transform=tr,src_crs=crs,dst_transform=ref[0],dst_crs=ref[1],resampling=m); return d
its=[i for i in cat.search(collections=["sentinel-1-rtc"],bbox=bb,datetime="2026-01-01/2026-11-30").items() if i.properties['sat:orbit_state']=='descending' and 'T2308' in i.id]
its.sort(key=lambda i:i.datetime); ref=None; db={}
for i in its:
    k=i.datetime.strftime('%Y%m%d')
    if k[4:6]>'03' and k<'20260901': continue
    a,tr,crs=rd(i.assets['vv'].href)
    if ref is None: ref=(tr,crs,a.shape)
    if (tr,crs,a.shape)!=ref: a=to(ref,a,tr,crs)
    db[k]=10*np.log10(np.maximum(a,1e-5))
dry=[k for k in db if k[4:6] in('01','02','03')]; print('dry',dry)
D=np.median([db[k] for k in dry],0); now=db['20261001']; perm=D<-18; fl=(now<-18)&~perm
# landfill centre from the published figure
fig=Image.open(R+'Industrial Waste/ผลเทส-28พย69/img/flood_s1.jpg')
im=np.asarray(fig.convert('RGB')).astype(int);
p=im[32:500,510:1010]; blue=((p[...,2]>200)&(p[...,0]<90)).astype(float)
red=(p[...,0]>200)&(p[...,1]<60)&(p[...,2]<60); ry,rx=np.where(red); cy,cx=ry.mean(),rx.mean()
c=fftconvolve(fl-fl.mean(),(blue-blue.mean())[::-1,::-1],mode='valid'); j=np.unravel_index(c.argmax(),c.shape)
sub=fl[j[0]:j[0]+p.shape[0],j[1]:j[1]+p.shape[1]]; row,col=j[0]+cy,j[1]+cx
print('figure match %.3f'%((sub==(blue>0)).mean()))  # position is used only in memory, never printed
yy,xx=np.mgrid[0:ref[2][0],0:ref[2][1]]; r=np.hypot(yy-row,xx-col)
X,Y=ref[0]*(xx.ravel()+.5,yy.ravel()+.5); lo,la=map(np.array,wt(ref[1],'EPSG:4326',X,Y))
m=json.load(open(R+'dumpwatch-web/public/data/grid.json')); H=np.fromfile(R+'dumpwatch-web/public/data/hand.bin',np.uint8).reshape(m['rows'],m['cols'])
h=H[((m['north']-la)/m['dy']).astype(int),((lo-m['west'])/m['dx']).astype(int)].reshape(ref[2]).astype(float); print('HAND centre m',h[int(row),int(col)]/10)
print('\nRADAR 1km ring: date(UTC) new-water% / all-water% at -18 | new-water% at -16,-17,-19,-20')
for k in db:
    if k<'2026090': continue
    q=r<=100; f=lambda t:100*((db[k]<t)&~(D<t))[q].mean()
    print(k,round(f(-18)),round(100*(db[k]<-18)[q].mean()),'|',[round(f(t)) for t in(-16,-17,-19,-20)])
print('dry-season water in ring %.1f'%(100*perm[r<=100].mean()))
print('\nMODEL % HAND<=rise'); 
for rr in(100,300): print(rr*10,'m',[ (d,round(100*(h[r<=rr]<=d*10).mean())) for d in(0,.1,.3,.5,1,2,3)])
S2={}
for i in sorted(cat.search(collections=['sentinel-2-l2a'],bbox=bb,datetime='2026-01-01/2026-11-30').items(),key=lambda i:i.datetime):
    k=i.datetime.strftime('%Y%m%d')
    if 'T47PQR' not in i.id or not(k in('20260922','20260929','20261002','20261007','20261017','20261022','20261121') or k<'20260201'and i.properties['eo:cloud_cover']<5): continue
    b={}
    for n in('B03','B08','B11','SCL','B04','B02'):
        a,tr,crs=rd(i.assets[n].href); b[n]=to(ref,a,tr,crs,Resampling.nearest)
    bad=ndimage.binary_dilation(np.isin(b['SCL'],[0,1,3,8,9,10]),iterations=5)
    g,n_,s_=[np.maximum(b[q]-1000,1) for q in('B03','B08','B11')]
    S2[k]=dict(clear=~bad,ndwi=(g-n_)/(g+n_),mndwi=(g-s_)/(g+s_),scl=b['SCL'],rgb=np.dstack([b['B04'],b['B03'],b['B02']]))
print('\nS2 1km ring: date clear% NDWI-water% MNDWI-water% SCLwater%')
for k,s in S2.items():
    q=(r<=100)&s['clear']; print(k,round(100*s['clear'][r<=100].mean()),*[round(100*v,0) for v in ((s['ndwi'][q]>0).mean(),(s['mndwi'][q]>0).mean(),(s['scl'][q]==6).mean())] if q.any() else '-')
def auc(s,y):
    if y.all() or not y.any(): return float('nan')
    from scipy.stats import rankdata
    R_=rankdata(s); n=y.sum(); return (R_[y].sum()-n*(n+1)/2)/(n*(~y).sum())
s=S2['20261002']
print('\nCOMPARE 2 Oct. truth=S2, on clear pixels')
for rr in(100,300,500):
  for ix in('ndwi','mndwi'):
    q=(r<=rr)&s['clear']&(h!=255); w=s[ix][q]>0; rad=now[q]<-18; hh=h[q]
    out=[]
    for d in(.3,.5,1,2):
        M=hh<=d*10; out.append(f"{d}m: model{100*M.mean():.0f}% agree{100*(M==w).mean():.0f} recall{100*(M&w).sum()/w.sum():.0f} FAR{100*(M&~w).sum()/M.sum():.0f} CSI{100*(M&w).sum()/(M|w).sum():.0f}")
    print(rr*10,ix,f"clear{100*q.sum()/(r<=rr).sum():.0f}% truth{100*w.mean():.0f}% base{100*max(w.mean(),1-w.mean()):.0f} HANDauc{100*auc(-hh,w):.0f} | radar{100*rad.mean():.0f}% precision{100*(rad&w).sum()/rad.sum():.0f} recall{100*(rad&w).sum()/w.sum():.0f}"); print('   ','; '.join(out))
