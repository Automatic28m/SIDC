"""Agreement between the app's HAND flood model and Sentinel-1 radar (form section 9.4).

The landfill position is not stored here: it is found by matching the 1 Oct 2026 panel of figure 1
in the form against the radar scene. Do not commit coordinates; the repository is public.
setup: pip install numpy pillow scipy rasterio pystac-client planetary-computer
usage: python compare_hand_radar.py [form.docx]
"""
import io, json, sys, zipfile
from pathlib import Path
import numpy as np
from PIL import Image
Image_size=lambda b: Image.open(io.BytesIO(b)).size
ROOT=Path(__file__).resolve().parents[3]
FORM=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/"แบบฟอร์มสมัครเข้าร่วมการประกวด_คนแก้.docx"
z=zipfile.ZipFile(FORM)
FIG=next(z.read(n) for n in z.namelist() if n.endswith(".png") and Image_size(z.read(n))==(1520,1010))
import planetary_computer as pc, rasterio
from pystac_client import Client
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds, transform as wt
from scipy.signal import fftconvolve
bb=(101.36,13.84,101.52,13.98)
cat=Client.open("https://planetarycomputer.microsoft.com/api/stac/v1",modifier=pc.sign_inplace)
it=[i for i in cat.search(collections=["sentinel-1-rtc"],bbox=bb,datetime="2026-01-01/2026-11-30").items() if i.properties.get("sat:orbit_state")=="descending" and "T2308" in i.id]
it.sort(key=lambda i:i.datetime)
db={};ref=None
for i in it:
    k=i.datetime.strftime("%Y%m%d")
    if k[4:6] not in("01","02","03") and k!="20261001": continue
    with rasterio.open(i.assets["vv"].href) as s:
        w=from_bounds(*transform_bounds("EPSG:4326",s.crs,*bb),s.transform).round_offsets().round_lengths()
        a=s.read(1,window=w,boundless=True,fill_value=0).astype("float32"); r=(s.window_transform(w),s.crs,a.shape)
    if ref is None: ref=r
    if r!=ref: print("skip",k,r[2]); continue
    db[k]=10*np.log10(np.maximum(a,1e-5))
print(sorted(db),ref[1],ref[2])
now=db["20261001"]; perm=np.median([v for k,v in db.items() if k[4:6] in("01","02","03")],axis=0)<-18
flood=(now<-18)&~perm
im=np.asarray(Image.open(io.BytesIO(FIG)).convert("RGB")).astype(int)
p=im[32:500,510:1010]; blue=((p[...,2]>200)&(p[...,0]<90)).astype(float)
# red square centre / ring radius in panel
red=(p[...,0]>200)&(p[...,1]<60)&(p[...,2]<60); ry,rx=np.where(red); cy,cx=ry.mean(),rx.mean()
yel=(p[...,0]>220)&(p[...,1]>180)&(p[...,2]<80); yy,yx=np.where(yel); print("centre",cy,cx,"ring r",np.median(np.hypot(yy-cy,yx-cx)))
T=blue-blue.mean(); F=flood-flood.mean()
c=fftconvolve(F,T[::-1,::-1],mode="valid"); j=np.unravel_index(c.argmax(),c.shape)
sub=flood[j[0]:j[0]+p.shape[0],j[1]:j[1]+p.shape[1]]
print("offset",j,"pixel match",(sub==(blue>0)).mean(),"corr",np.corrcoef(sub.ravel(),blue.ravel())[0,1])
row,col=j[0]+cy,j[1]+cx
yy,xx=np.mgrid[0:flood.shape[0],0:flood.shape[1]]; ring=np.hypot(yy-row,xx-col)<=100
print("radar ring flood %",100*flood[ring].mean(), "incl perm",100*(now<-18)[ring].mean())
X,Y=ref[0]*(xx[ring]+.5,yy[ring]+.5); lon,lat=map(np.array,wt(ref[1],"EPSG:4326",X,Y))
D=str(ROOT/"dumpwatch-web/public/data")+"/"; m=json.load(open(D+"grid.json")); H=np.fromfile(D+"hand.bin",np.uint8).reshape(m["rows"],m["cols"])
gr=((m["north"]-lat)/m["dy"]).astype(int); gc=((lon-m["west"])/m["dx"]).astype(int); h=H[gr,gc]
cr=int(np.hypot(yy[ring]-row,xx[ring]-col).argmin()); print("HAND at centre",h[cr]/10)
f=flood[ring]; w=(now<-18)[ring]
# per HAND cell: radar flooded when >=half of its 10 m pixels are water
ids=gr*10000+gc; u,inv=np.unique(ids,return_inverse=True); n=np.bincount(inv); fc=np.bincount(inv,f)/n; hc=np.array([h[ids==q][0] for q in u]); ok=(n>=40)
for rise in(.5,1,2):
    M=h<=rise*10; I=(M&f).sum();U=(M|f).sum()
    Mc=hc[ok]<=rise*10; Fc=fc[ok]>=.5
    print(rise,"model %.0f radar %.0f | pixel agree %.1f IoU %.1f recall %.1f | cell n%d agree %.1f IoU %.1f recall %.1f"%(100*M.mean(),100*f.mean(),100*(M==f).mean(),100*I/U,100*I/f.sum(),ok.sum(),100*(Mc==Fc).mean(),100*(Mc&Fc).sum()/(Mc|Fc).sum(),100*(Mc&Fc).sum()/Fc.sum()))
