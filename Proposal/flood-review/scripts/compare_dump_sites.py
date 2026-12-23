"""HAND <= 0.5 m against Sentinel-2 water within 3 km of the 20 municipal dump sites, 2 Oct 2026.

Permanent water (also water on 15 Jan 2026) and cloudy pixels are left out. Sites with less than
half of the circle clear are skipped. Site positions come from dumpwatch-web/public/data/sites.json.
setup: pip install numpy scipy rasterio pystac-client planetary-computer
usage: python compare_dump_sites.py
"""
import json
from pathlib import Path
import numpy as np,rasterio,planetary_computer as pc
from pystac_client import Client
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds,transform as wt,reproject,Resampling
from scipy import ndimage
from scipy.stats import rankdata
P=str(Path(__file__).resolve().parents[3])+'/dumpwatch-web/public/data/'
S=json.load(open(P+'sites.json')); m=json.load(open(P+'grid.json')); H=np.fromfile(P+'hand.bin',np.uint8).reshape(m['rows'],m['cols'])
cat=Client.open("https://planetarycomputer.microsoft.com/api/stac/v1",modifier=pc.sign_inplace)
def auc(s,y):
    R=rankdata(s);n=y.sum();return (R[y].sum()-n*(n+1)/2)/(n*(~y).sum())
def scene(day,la,lo):
    bb=(lo-.03,la-.03,lo+.03,la+.03); best=None
    for i in cat.search(collections=['sentinel-2-l2a'],intersects=dict(type='Point',coordinates=[lo,la]),datetime=day).items():
        b={}
        for n in('B03','B08','B11','SCL'):
            with rasterio.open(i.assets[n].href) as s:
                w=from_bounds(*transform_bounds("EPSG:4326",s.crs,*bb),s.transform).round_offsets().round_lengths()
                a=s.read(1,window=w,boundless=True,fill_value=0).astype('float32'); t=s.window_transform(w)
            if n=='B03': ref=(t,s.crs,a.shape)
            else:
                d=np.zeros(ref[2],'float32'); reproject(a,d,src_transform=t,src_crs=s.crs,dst_transform=ref[0],dst_crs=ref[1],resampling=Resampling.nearest); a=d
            b[n]=a
        clear=~ndimage.binary_dilation(np.isin(b['SCL'],[0,1,3,8,9,10]),iterations=5)
        if best is None or clear.mean()>best[1].mean(): best=(b,clear,ref)
    return best
tot={'ndwi':[], 'mndwi':[]}
for s in S:
    la,lo=s['lat'],s['lon']; o=scene('2026-10-02',la,lo)
    if o is None: print(s['n'],'no scene');continue
    b,cl,ref=o; dd=scene('2026-01-15',la,lo); same=dd is not None and dd[2][2]==ref[2] and dd[2][0]==ref[0]
    if not same: print(s['n'],'dry scene missing/mismatch'); continue
    bd,cd,_=dd; cl=cl&cd; x,y=wt('EPSG:4326',ref[1],[lo],[la]); c,r0=~ref[0]*(x[0],y[0])
    yy,xx=np.mgrid[0:ref[2][0],0:ref[2][1]]; r=np.hypot(yy+.5-r0,xx+.5-c)
    X,Y=ref[0]*(xx.ravel()+.5,yy.ravel()+.5); lon,lat=map(np.array,wt(ref[1],'EPSG:4326',X,Y))
    h=H[np.clip(((m['north']-lat)/m['dy']).astype(int),0,m['rows']-1),np.clip(((lon-m['west'])/m['dx']).astype(int),0,m['cols']-1)].reshape(ref[2]).astype(float)
    q=(r<=300)&cl&(h<255); f=q.sum()/(r<=300).sum(); line=f"#{s['n']} handsite {h[int(r0),int(c)]/10}m clear{100*f:.0f}%"
    if f<.5: print(line,'cloud'); continue
    g=np.maximum(b['B03']-1000,1)
    for ix,B in(('ndwi','B08'),('mndwi','B11')):
        z=np.maximum(b[B]-1000,1); dryw=np.maximum(bd['B03']-1000,1)>np.maximum(bd[B]-1000,1); wet=(g>z)&~dryw; qq=q&~dryw; w=wet[qq]; M=h[qq]<=5; line+=f' | perm{100*dryw[q].mean():.0f}'
        line+=f" | {ix} water{100*w.mean():.0f} model{100*M.mean():.0f} agree{100*(M==w).mean():.0f} base{100*max(w.mean(),1-w.mean()):.0f} recall{100*(M&w).sum()/max(w.sum(),1):.0f} prec{100*(M&w).sum()/max(M.sum(),1):.0f} auc{100*auc(-h[qq],w):.0f}"
        n1=(r<=30)&cl; line+=f" near300m-water{100*wet[n1].mean():.0f}"
        if w.mean()>.1: tot[ix].append((w,M,s['n']))
    print(line)
for ix,l in tot.items():
    w=np.concatenate([a for a,_,_ in l]);M=np.concatenate([a for _,a,_ in l]); print(ix,'sites with >10% water',[n for *_,n in l],'agree%.0f base%.0f recall%.0f prec%.0f'%tuple(100*v for v in((M==w).mean(),max(w.mean(),1-w.mean()),(M&w).sum()/w.sum(),(M&w).sum()/M.sum())))
