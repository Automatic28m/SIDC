import pickle,math,sys,numpy as np,rasterio
exec(open('change.py').read().split('def feats')[0])
from PIL import Image,ImageDraw,ImageFont
rows,items,lines,vil,PAIRS,A=pickle.load(open('rows.pkl','rb'))
F=lambda s:ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',s)
ch=sorted([r for r in rows if r['score']>0 and r['category']!='garbage_dump'],key=lambda r:-r['score'])
for i,r in enumerate(ch,1): r['rank']=i
pickle.dump(ch,open('ranked.pkl','wb'))
byn={n:g for n,_,g in items}
def vis(sid,bd):
    with rasterio.Env(**ENV):
        with rasterio.open(A[sid]['visual']['href']) as s:
            w=int((bd[2]-bd[0])/10);return s.read(window=from_bounds(*bd,transform=s.transform),out_shape=(3,w,w),boundless=True,fill_value=0)
def chip(r,P=420):
    g=byn[r['n']];pts=np.array([p for poly in g['coordinates'] for p in poly[0]])
    c=(pts.min(0)+pts.max(0))/2;side=max(600,float((pts.max(0)-pts.min(0)).max())*1.35)
    side=round(side/20)*20;x0=round((c[0]-side/2)/10)*10;y0=round((c[1]-side/2)/10)*10;bd=(x0,y0,x0+side,y0+side)
    out=[]
    for sid in PAIRS[r['tile']]:
        a=vis(sid,bd);a=np.clip((a.astype(float)/255)**0.85*255*1.15,0,255).astype('uint8')
        im=Image.fromarray(a.transpose(1,2,0)).resize((P,P),Image.NEAREST);d=ImageDraw.Draw(im)
        for poly in g['coordinates']:
            q=[((x-x0)/side*P,(y0+side-y)/side*P) for x,y in poly[0]];d.line(q+q[:1],fill=(255,230,0),width=2)
        bar=200/side*P;d.rectangle([10,P-16,10+bar,P-11],fill='white');d.text((10,P-34),'200 m',font=F(14),fill='white')
        out.append(im)
    return out
def sheet(cases,path):
    P=420;H=P+62;S=Image.new('RGB',(P*3+40,H*len(cases)+40),'white');d=ImageDraw.Draw(S)
    for j,t in enumerate(['Jan 2025 (before)','Jan 2026 (compared)','21 Nov 2026 (view only)']): d.text((10+j*(P+10),12),t,font=F(20),fill='black')
    for i,r in enumerate(cases):
        y=40+i*H
        d.text((10,y+4),f"#{r['rank']}  score {r['score']}   {'old pit' if r['category']=='old_pit' else 'soil pit'}  {r['lat']:.5f}, {r['lon']:.5f}",font=F(19),fill='black')
        main=max(['water_gone','new_water','water_colour_shift','vegetation_removed','new_bright_surface'],key=lambda k:r[k])
        d.text((10,y+30),f"changed {r['change_rai']} rai (mostly {main.replace('_',' ')}) | nearest waterway {r['water_m']} m | villages within 2 km: {r['villages_2km']}",font=F(16),fill=(80,80,80))
        for j,im in enumerate(chip(r)): S.paste(im,(10+j*(P+10),y+56))
    S.save(path)
with rasterio.Env(**ENV): pass
sheet(ch[:5],'s1.png');sheet(ch[5:10],'s2.png')
