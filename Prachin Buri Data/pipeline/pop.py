import pickle,numpy as np,rasterio
from rasterio.windows import from_bounds
from pyproj import Transformer
rows,res=pickle.load(open('down.pkl','rb'))
inv=Transformer.from_crs(32647,4326,always_xy=True);fw=Transformer.from_crs(4326,32647,always_xy=True)
with rasterio.open('pop.tif') as s:
    print('size ok',s.width,s.height)
    for r,x in zip(rows,res):
        if r[0] not in(1,2,3,12): continue
        p=x['path'];lo,la=inv.transform(p[:,0],p[:,1])
        w=from_bounds(min(lo)-.006,min(la)-.006,max(lo)+.006,max(la)+.006,s.transform).round_offsets().round_lengths()
        a=s.read(1,window=w);tf=s.window_transform(w);a=np.where(a>0,a,0)
        ii,jj=np.nonzero(a);X,Y=tf*(jj+.5,ii+.5);mx,my=fw.transform(X,Y);pts=np.c_[mx,my]
        keep=np.zeros(len(pts),bool)
        for k in range(0,len(p),50): keep|=(np.linalg.norm(pts[:,None]-p[k:k+50][None],axis=2).min(1)<=500)
        v=a[ii,jj]
        g='gap '+str(x['gap_m'])+' m'
        print('#',r[0],g,'reach',x['reach_km'],'pop within 500 m of path:',int(v[keep].sum()))
