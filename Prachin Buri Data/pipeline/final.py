import pickle,json,numpy as np,openpyxl
from openpyxl.styles import Font,PatternFill,Alignment
exec(open('render.py').read().split('with rasterio.Env(**ENV): pass')[0].replace("pickle.dump(ch,open('ranked.pkl','wb'))",""))
orig={r['rank']:r['n'] for r in ch}
CHECK,MAYBE,ORD='check first','unclear','looks ordinary'
note={21:(CHECK,'Pit became several walled ponds with bright ground'),15:(CHECK,'Trees cleared, bright ground and new pond'),19:(CHECK,'Bright white material and grey heaps; bright area grew'),1:(CHECK,'Bare earth spread, next to a mapped waterway'),
4:(MAYBE,'Pond turned bright in Jan 2026, dark again Nov 2026'),8:(MAYBE,'Vivid green ponds darkened beside bright ground'),14:(MAYBE,'Large bright yard, surface changed'),52:(MAYBE,'Small new bright patch'),
2:(ORD,'Quarry pond changed colour'),3:(ORD,'Tracks and small ponds among trees'),5:(ORD,'Ponds darkened'),6:(ORD,'Muddy pond, little visible change'),7:(ORD,'Riverside sand area'),9:(ORD,'Turbid pond changed colour'),10:(ORD,'Pond area grew slightly'),20:(ORD,'One pond drained or covered; small bright spot'),26:(ORD,'Worked pit, little change'),66:(ORD,'Cleared field strip'),37:(ORD,'Mostly farmland and homes'),22:(ORD,'Pond colour change'),100:(ORD,'Small new bright strip by houses')}
byorig={orig[k]:v for k,v in note.items() if k in orig}
pits=[r for r in rows if r['category']!='garbage_dump']
for r in pits:
    g=r['ground_rai']
    r['tier']='A ground change' if g>=1 else ('B water change only' if r['change_rai']>=1 else 'C little change')
    base=g if r['tier'][0]=='A' else r['change_rai']
    r['score']=0 if r['tier'][0]=='C' else round(60*min(base/10,1)+25*max(0,1-r['water_m']/1000)+15*min(r['villages_2km'],3)/3)
    r['review'],r['seen']=byorig.get(r['n'],('not looked at',''))
pits.sort(key=lambda r:(r['tier'],-r['score'],-r['change_rai']))
for i,r in enumerate(pits,1): r['rank']=i
cols=['rank','tier','score','review','seen','category','area_rai','change_rai','ground_rai','vegetation_removed','new_bright_surface','new_water','water_gone','water_colour_shift','water_m','villages_2km','licensed_factory_m','lat','lon']
head=['rank','tier','score','eye_review','what_the_image_shows','type','pit_rai','changed_rai','ground_change_rai','vegetation_removed_rai','new_bright_rai','new_water_rai','water_gone_rai','water_colour_rai','nearest_waterway_m','villages_within_2km','nearest_licensed_factory_m','latitude','longitude','map_link']
out=D+'watchlist/';import os;os.makedirs(out,exist_ok=True)
wb=openpyxl.Workbook();w=wb.active;w.title='Watchlist';w.append(head)
for r in pits:
    w.append([r[c] for c in cols]+[f"https://www.google.com/maps?q={r['lat']},{r['lon']}"])
    if r['review']==CHECK:
        for c in w[w.max_row]: c.fill=PatternFill('solid',fgColor='FCE4D6')
for c in w[1]: c.font=Font(bold=True);c.alignment=Alignment(wrap_text=True)
for i in range(len(head)): w.column_dimensions[openpyxl.utils.get_column_letter(i+1)].width=13
w.column_dimensions['E'].width=48;w.column_dimensions['T'].width=48;w.freeze_panes='B2';w.auto_filter.ref=w.dimensions
m=wb.create_sheet('Method')
for l in [['Images','Sentinel-2 L2A, 2025-01-15 and 2026-01-12 (eastern tile: 2025-01-05 and 2026-01-12). Nov 2026 shown for viewing only.'],['Tier A','Vegetation removed or new bright surface of at least 1 rai'],['Tier B','Other change (water) of at least 1 rai'],['Score','60 x min(change/10 rai,1) + 25 x closeness to waterway (0 at 1 km) + 15 x villages within 2 km (max 3). Tier A uses ground change.'],['Thresholds','NDVI>0.45 to <0.15 with BSI +0.15; NDWI>0 water; brightness +0.08 and >0.2; water RGB distance >0.04; clumps under 5 pixels removed'],['Overlap','The five change classes can share pixels; changed_rai and ground_change_rai count each pixel once.'],['Limits','Thresholds are untested against confirmed sites. A high score is NOT evidence of waste. Eye review was one pass on 10 m images.'],['Licence','Pit outlines: Land Development Department (CC BY-NC-ND), internal use. Waterways and villages: OpenStreetMap contributors. Contains modified Copernicus Sentinel data 2025-2026.']]: m.append(l)
m.column_dimensions['A'].width=14;m.column_dimensions['B'].width=130
wb.save(out+'pit_watchlist.xlsx')
json.dump({'type':'FeatureCollection','features':[{'type':'Feature','geometry':{'type':'Point','coordinates':[r['lon'],r['lat']]},'properties':{k:r[k] for k in cols}} for r in pits]},open(out+'pit_watchlist.geojson','w'),ensure_ascii=False)
byn_r={r['n']:r for r in pits}
def cases(ids,path):
    P=420;H=P+62;S=Image.new('RGB',(P*3+40,H*len(ids)+66),'white');d=ImageDraw.Draw(S)
    for j,t in enumerate(['Jan 2025','Jan 2026','21 Nov 2026 (view only)']): d.text((10+j*(P+10),12),t,font=F(20),fill='black')
    for i,k in enumerate(ids):
        r=byn_r[orig[k]];y=40+i*H
        d.text((10,y+4),f"Watch list #{r['rank']} ({r['review']}): {r['seen']}",font=F(19),fill='black')
        d.text((10,y+30),f"{r['lat']:.5f}, {r['lon']:.5f} | changed {r['change_rai']} rai, ground {r['ground_rai']} rai | waterway {r['water_m']} m | villages within 2 km: {r['villages_2km']}",font=F(16),fill=(80,80,80))
        for j,im in enumerate(chip(r)): S.paste(im,(10+j*(P+10),y+56))
    d.text((10,S.height-20),'Contains modified Copernicus Sentinel data 2025-2026. Pit outline: Land Development Department. Change does not mean waste.',font=F(13),fill=(90,90,90));S.save(path)
cases([21,15,19,1],out+'examples_check_first.png');cases([2,9],out+'examples_ordinary.png')
# overview
allp=np.array([fw.transform(r['lon'],r['lat']) for r in pits]);x0,y0=allp.min(0)-4000;x1,y1=allp.max(0)+4000
W=1600;sc=W/(x1-x0);H=int((y1-y0)*sc);S=Image.new('RGB',(W,H+90),'white');d=ImageDraw.Draw(S)
xy=lambda x,y:((x-x0)*sc,90+(y1-y)*sc)
for l in lines: d.line([xy(*p) for p in l],fill=(150,190,230),width=1)
col={'A':(200,40,30),'B':(240,170,40),'C':(150,150,150)}
for r,p in sorted(zip(pits,[fw.transform(r['lon'],r['lat']) for r in pits]),key=lambda t:-ord(t[0]['tier'][0])):
    x,y=xy(*p);t=r['tier'][0];s={'A':9,'B':6,'C':4}[t];d.ellipse([x-s,y-s,x+s,y+s],fill=col[t])
    if r['review']==CHECK: d.ellipse([x-16,y-16,x+16,y+16],outline='black',width=3);d.text((x+18,y-12),f"#{r['rank']}",font=F(22),fill='black')
n={t:sum(r['tier'][0]==t for r in pits) for t in 'ABC'}
d.text((20,14),f'Prachin Buri: {len(pits)} mapped pits, change Jan 2025 to Jan 2026',font=F(30),fill='black')
x=20
for t,l in [('A','ground change'),('B','water change only'),('C','little change')]:
    d.ellipse([x,58,x+16,74],fill=col[t]);d.text((x+24,56),f'{l}: {n[t]}',font=F(20),fill='black');x+=300
d.ellipse([x,54,x+24,78],outline='black',width=3);d.text((x+32,56),'check first (by eye)',font=F(20),fill='black')
d.text((20,H+66),'Blue: waterways (OpenStreetMap). Contains modified Copernicus Sentinel data. Not a map of dump sites.',font=F(16),fill=(80,80,80))
S.save(out+'overview_map.png')
print(n,len(pits))
for r in pits:
    if r['review']==CHECK: print(r['rank'],r['tier'],r['score'],r['lat'],r['lon'],r['ground_rai'],r['water_m'],r['villages_2km'],r['licensed_factory_m'])
print('dumps',[(r['change_rai'],r['new_bright_surface'],r['vegetation_removed']) for r in rows if r['category']=='garbage_dump'])
