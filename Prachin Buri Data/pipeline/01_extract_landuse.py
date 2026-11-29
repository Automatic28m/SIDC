import sys,json,collections,shapefile,csv,re
from pyproj import Transformer
from openpyxl import Workbook
from openpyxl.styles import Font
d,outdir=sys.argv[1],sys.argv[2]
r=shapefile.Reader(d+'/LU_PRI_2568',encoding='utf-8',encodingErrors='replace')
if '�' in ''.join(str(r.record(i)['LU_DES_TH']) for i in range(50)):
    r=shapefile.Reader(d+'/LU_PRI_2568',encoding='cp874',encodingErrors='replace')
tr=Transformer.from_crs(32647,4326,always_xy=True)
def centroid(s):
    pts=s.points;parts=list(s.parts)+[len(pts)]
    A=cx=cy=0;ox,oy=pts[0]
    for a,b in zip(parts,parts[1:]):
        for (x1,y1),(x2,y2) in zip(pts[a:b],pts[a+1:b]):
            x1-=ox;x2-=ox;y1-=oy;y2-=oy
            c=x1*y2-x2*y1;A+=c;cx+=(x1+x2)*c;cy+=(y1+y2)*c
    return (cx/(3*A)+ox,cy/(3*A)+oy) if A else (ox,oy)
amp=shp=None
rows=[];feats=[]
for i,rec in enumerate(r.iterRecords()):
    codes=re.findall(r'[A-Z]\d{3}',str(rec['LU_CODE']))
    hit=[c for c in codes if c in('M701','M300','M304')]
    if not hit: continue
    s=r.shape(i);lon,lat=tr.transform(*centroid(s))
    cat='garbage_dump' if 'M701' in hit else ('old_pit' if 'M300' in hit else 'soil_pit')
    rows.append([cat,rec['LU_CODE'],rec['LU_DES_TH'],round(float(rec['Area_Rai']),1),round(lat,6),round(lon,6),f'https://www.google.com/maps?q={lat:.6f},{lon:.6f}'])
    g=s.__geo_interface__
    def conv(c): return list(tr.transform(*c)) if isinstance(c[0],float) else [conv(x) for x in c]
    feats.append({'type':'Feature','properties':{'category':cat,'lu_code':rec['LU_CODE'],'rai':rows[-1][3]},'geometry':{'type':g['type'],'coordinates':conv(g['coordinates'])}})
for k in('garbage_dump','old_pit','soil_pit'):
    a=[x[3] for x in rows if x[0]==k];print(k,len(a),'polygons',round(sum(a)),'rai; >=3 rai',sum(v>=3 for v in a))
print(collections.Counter(x[1] for x in rows).most_common(8))
print(rows[0])
rows.sort(key=lambda x:(x[0],-x[3]))
wb=Workbook();w=wb.active;w.title='README'
for l in [['Source','Land Development Department, Prachin Buri land use  - file LU_PRI_2568'],['Download','https://tswc.ldd.go.th/DownloadGIS/web_LU/DataLu/E/Landuse_pri.zip'],['Licence','Dataset page says CC BY-NC-ND. This extract is for internal use; ask LDD before publishing it.'],['garbage_dump','Class M701. Not stated whether industrial or household, legal or illegal.'],['old_pit / soil_pit','Classes M300 / M304. Pits only; no evidence of dumping.'],['latitude, longitude','Polygon centre computed from UTM 47N.'],['Collected','28 November 2026']]: w.append(l)
w.column_dimensions['A'].width=22;w.column_dimensions['B'].width=100
for k in('garbage_dump','old_pit','soil_pit'):
    w=wb.create_sheet(k);w.append(['category','lu_code','description_th','area_rai','latitude','longitude','map_link'])
    for x in rows:
        if x[0]==k:w.append(x)
    for c in w[1]:c.font=Font(bold=True)
    for c,n in zip('ABCDEFG',(15,14,30,10,11,11,50)):w.column_dimensions[c].width=n
    w.freeze_panes='A2';w.auto_filter.ref=w.dimensions
wb.save(outdir+'/PrachinBuri_landuse2025_dumps_pits.xlsx')
json.dump({'type':'FeatureCollection','features':feats},open(outdir+'/PrachinBuri_landuse2025_dumps_pits.geojson','w'),ensure_ascii=False)
