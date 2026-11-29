"""Build factories.json from the factory register and the coordinate table.

usage: python make_factories.py DIW_CSV COORDINATES_JSON
  DIW_CSV           DIW factype101-105-106.csv (monthly register, no coordinates)
  COORDINATES_JSON  data.go.th datastore result with DISPFACREG, LAT, LNG, STATUS, Last_update
Operator names are never requested. Factory names that are personal names are hidden.
"""
import csv, io, json, pathlib, re, sys

PROVINCE = 'ปราจีนบุรี'
PERSON = re.compile(r'^\s*(นาย|นาง|นางสาว|น\.ส\.|ด\.ช\.|ด\.ญ\.)')


def key(number):
    return re.sub(r'\s+', '', number or '')


rows = [r for r in csv.DictReader(io.StringIO(open(sys.argv[1], 'rb').read().decode('utf-8-sig')))
        if r['จังหวัด'].strip() == PROVINCE]
table = {}
for record in json.load(open(sys.argv[2], encoding='utf-8'))['result']['records']:
    if record.get('LAT') and record.get('LNG'):
        table[key(record['DISPFACREG'])] = record

factories, missing = [], {'101': 0, '105': 0, '106': 0}
for r in rows:
    code = r['รหัสประเภท'][:3]
    hit = table.get(key(r['เลขทะเบียนโรงงานเดิม']))
    if not hit:
        missing[code] += 1
        continue
    name = r['ชื่อโรงงาน'].strip()
    factories.append({
        'no': r['เลขทะเบียนโรงงานเดิม'].strip(), 'code': code,
        'name': 'ไม่แสดงชื่อ (เป็นชื่อบุคคล)' if PERSON.match(name) else name,
        'business': r['ประกอบกิจการ'].strip()[:200], 'tambon': r['ตำบล'].strip(), 'amphoe': r['อำเภอ'].strip(),
        'lat': float(hit['LAT']), 'lon': float(hit['LNG']), 'status': hit.get('STATUS') or ''})

out = {'registered': len(rows), 'missing': missing, 'items': sorted(factories, key=lambda f: (f['code'], f['no']))}
pathlib.Path(__file__).resolve().with_name('factories.json').write_text(
    json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
from collections import Counter
print('registered', len(rows), 'with coordinates', len(factories), dict(Counter(f['code'] for f in factories)), 'missing', missing)
print('status', dict(Counter(f['status'] for f in factories)))
print('hidden names', sum(f['name'].startswith('ไม่แสดง') for f in factories))
print('distinct points', len({(f['lat'], f['lon']) for f in factories}))
