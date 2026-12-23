import csv,io,json,sys
from collections import Counter
R='dumpwatch-web/public/data/'   # run from the repository root
have=json.load(open(R+'wells.json'))
for f,la,lo,own in(('dgr','Latitude','Longitude','public'),('gcl','ละติจูด','ลองติจูด','licensed')):
    b=open(f'wells_dl/{f}.csv','rb').read();rows=list(csv.DictReader(io.StringIO(b.decode('utf-8-sig','replace'))))
    print(f,'rows',len(rows),'cols',[k.strip() for k in list(rows[0]) if k][:30])
    pts=Counter()
    for r in rows:
        r={k.strip():(v or '').strip(" \t'") for k,v in r.items() if k and isinstance(v,(str,type(None)))}
        if r.get('จังหวัด')!='ปราจีนบุรี': continue
        try: pts[(round(float(r[la]),5),round(float(r[lo]),5))]+=1
        except(KeyError,ValueError): pass
    h=[(w['lat'],w['lon']) for w in have if w['own']==own]
    print('  prachinburi with coords',sum(pts.values()),'| prototype',len(h),'| matched',sum(p in pts for p in h))
