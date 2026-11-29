"""Build index.html from template.html and the source data.

usage: python build.py SITES_CSV OSM_JSON PROVINCES_GEOJSON POPULATION_TIF
       python build.py --reuse   (keep the map data, refresh page, scripts and factories.json)
  SITES_CSV          PCD disposal_site_2568.csv
  OSM_JSON           Overpass result with waterway ways (out geom)
  PROVINCES_GEOJSON  features with properties.shapeName
  POPULATION_TIF     WorldPop tha_pop_2026_CN_100m_R2024B_v1.tif
Needs: numpy, rasterio
"""
import csv, io, json, math, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
SRC = ('https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/'
       '40c04fc0-fb76-4a0c-a652-f4d4f59b600b/download/disposal_site_2568.csv')
RADII = (500, 1000, 2000)


def render(data):
    """Write index.html from the template, the scripts and the already prepared map data."""
    def read(name):
        return (HERE / name).read_text(encoding='utf-8')

    factories = json.dumps(json.loads(read('factories.json')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    page = read('template.html').replace('@SRC@', SRC)
    for mark, name in (('@REPORTS@', 'reports.js'), ('@RISK@', 'risk.js'), ('@ASSISTANT@', 'assistant.js'),
                       ('@LINE@', 'line.js'), ('@DEMO@', 'demo.js'), ('@FACTORYJS@', 'factories.js')):
        page = page.replace(mark, read(name))
    page = page.replace('@FACTORIES@', factories).replace('@DATA@', data)
    (HERE / 'index.html').write_text(page, encoding='utf-8')


if sys.argv[1:] == ['--reuse']:
    previous = (HERE / 'index.html').read_text(encoding='utf-8')
    render(re.search(r'^const D=(.*);$', previous, re.M).group(1))
    print('index.html rebuilt from existing map data')
    raise SystemExit

import numpy as np
import rasterio
from rasterio.windows import from_bounds

SITES, OSM, PROV, POP = sys.argv[1:5]


def metres(lat, lon, olat, olon):
    return (lon - olon) * 111320 * math.cos(math.radians(olat)), (lat - olat) * 110570


def segment_distance(a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, -(a[0] * dx + a[1] * dy) / ((dx * dx + dy * dy) or 1)))
    return math.hypot(a[0] + t * dx, a[1] + t * dy)


def simplify(points, tol=20):
    """Douglas-Peucker on [lat, lon] points, tolerance in metres."""
    if len(points) < 3:
        return points
    o = points[0]
    xy = [metres(p[0], p[1], o[0], o[1]) for p in points]
    keep, stack = {0, len(points) - 1}, [(0, len(points) - 1)]
    while stack:
        i, j = stack.pop()
        far, index = 0, None
        for k in range(i + 1, j):
            a = (xy[i][0] - xy[k][0], xy[i][1] - xy[k][1])
            b = (xy[j][0] - xy[k][0], xy[j][1] - xy[k][1])
            d = segment_distance(a, b)
            if d > far:
                far, index = d, k
        if far > tol:
            keep.add(index)
            stack += [(i, index), (index, j)]
    return [points[k] for k in sorted(keep)]


def population(src, lat, lon):
    """People in grid cells whose centre is within each radius, plus those cells."""
    reach = max(RADII) / 100000
    win = from_bounds(lon - reach, lat - reach, lon + reach, lat + reach, src.transform)
    win = win.round_offsets().round_lengths()
    data = src.read(1, window=win, boundless=True, fill_value=src.nodata).astype('float64')
    t = src.window_transform(win)
    cols, rows = np.meshgrid(np.arange(data.shape[1]) + .5, np.arange(data.shape[0]) + .5)
    xs, ys = t.c + cols * t.a, t.f + rows * t.e
    dist = np.hypot((xs - lon) * 111320 * math.cos(math.radians(lat)), (ys - lat) * 110570)
    valid = np.isfinite(data) & (data > 0) & (data != src.nodata)
    counts = [float(data[valid & (dist <= r)].sum()) for r in RADII]
    near = valid & (dist <= 1000)
    cells = {(round(float(x), 5), round(float(y), 5)): float(v)
             for x, y, v in zip(xs[near], ys[near], data[near])}
    return counts, cells


water = []
for e in json.load(open(OSM, encoding='utf-8'))['elements']:
    if e['type'] != 'way' or 'geometry' not in e:
        continue
    pts = [[round(g['lat'], 5), round(g['lon'], 5)] for g in e['geometry']]
    water.append({'t': e['tags']['waterway'], 'n': e['tags'].get('name', ''), 'p': simplify(pts)})

text = open(SITES, 'rb').read().decode('utf-8-sig')
rows = [r for r in list(csv.reader(io.StringIO(text)))[1:] if 'ปราจีนบุรี' in r[1]]
sites, union = [], {}
with rasterio.open(POP) as src:
    for n, r in enumerate(rows, 1):
        lat, lon = float(r[5]), float(r[6])
        counts, cells = population(src, lat, lon)
        union.update(cells)
        sites.append({'n': n, 'name': r[2].replace('สถานที่กำจัดขยะมูลฝอย ', '').strip(),
                      'addr': r[3].strip(), 'lat': lat, 'lon': lon, 'tons': float(r[11]),
                      'pop': [round(c) for c in counts]})

extra = HERE / 'extra_water.geojson'
if extra.exists():
    for f in json.loads(extra.read_text(encoding='utf-8'))['features']:
        water.append({'t': 'traced', 'n': f['properties']['name'],
                      'p': [[y, x] for x, y in f['geometry']['coordinates']]})
# distance from each site to the nearest line, OSM and traced together
for s in sites:
    best = 9e9
    for w in water:
        xy = [metres(p[0], p[1], s['lat'], s['lon']) for p in w['p']]
        best = min([best] + [segment_distance(a, b) for a, b in zip(xy, xy[1:])])
    s['water'] = round(best)

province = next(f for f in json.load(open(PROV, encoding='utf-8'))['features']
                if f['properties']['shapeName'] == 'Prachin Buri Province')
data = json.dumps({'sites': sites, 'water': water, 'province': province},
                  ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
render(data)

print('waterways', len(water))
for s in sites:
    print(s['n'], 'water', s['water'], 'pop', s['pop'])
print('unique people within 1 km of any site', round(sum(union.values())))
print('index.html bytes', (HERE / 'index.html').stat().st_size)
