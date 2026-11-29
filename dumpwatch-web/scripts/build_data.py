"""Build public/data for the web app.

usage: python build_data.py DEMO_DIR CACHE_DIR
  DEMO_DIR   folder of the HTML demo (index.html, factories.json)
  CACHE_DIR  N??_00_E???.tif Copernicus GLO-30 tiles, pop.tif (WorldPop 2026 100 m),
             villages.json (Overpass nodes), public.csv and private.csv (groundwater wells)
Needs: numpy, rasterio
"""
import csv, glob, io, json, math, pathlib, re, sys

import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject

from terrain import accumulate, burn, hand, route

DEMO, CACHE = map(pathlib.Path, sys.argv[1:3])
OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'data'
STEP = 0.00083          # about 90 m
PAD = 0.08              # margin so rivers entering the province drain correctly
STREAM_KM2 = 2.0        # catchment that counts as a drainage line
BURN_M = 10             # lowering applied to mapped waterways before routing
PROVINCE = 'ปราจีนบุรี'

demo = json.loads(re.search(r'^const D=(.*);$', (DEMO / 'index.html').read_text(encoding='utf-8'), re.M).group(1))
province = demo['province']['geometry']
# only waterways from the map source; the demo's hand-traced lines are left out
waterways = [w for w in demo['water'] if w['t'] != 'traced']


def rings(g):
    polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    return [p[0] for p in polys]


lons = [x for r in rings(province) for x, _ in r]
lats = [y for r in rings(province) for _, y in r]
west, east, south, north = min(lons) - PAD, max(lons) + PAD, min(lats) - PAD, max(lats) + PAD
cols, rows = math.ceil((east - west) / STEP), math.ceil((north - south) / STEP)
transform = from_origin(west, north, STEP, STEP)

dem = np.full((rows, cols), np.nan, dtype='float32')
for path in sorted(glob.glob(str(CACHE / 'N*_E*.tif'))):
    with rasterio.open(path) as src:
        part = np.full((rows, cols), np.nan, dtype='float32')
        reproject(rasterio.band(src, 1), part, dst_transform=transform, dst_crs=src.crs,
                  dst_nodata=np.nan, resampling=Resampling.average)
        dem = np.where(np.isnan(dem), part, dem)
if np.isnan(dem).any():
    sys.exit(f'elevation tiles do not cover the grid: {np.isnan(dem).sum()} empty cells')

mapped = [({'type': 'LineString', 'coordinates': [[lon, lat] for lat, lon in w['p']]}, 1)
          for w in waterways if len(w['p']) > 1]
channel = rasterize(mapped, (rows, cols), transform=transform, all_touched=True).astype(bool)

# drainage directions follow the mapped waterways; heights still use the unburned surface
down, order = route(burn(dem.astype('float64'), channel, BURN_M))
cell_km2 = (STEP * 111.32 * math.cos(math.radians((south + north) / 2))) * (STEP * 110.57)
stream = (accumulate(down, order) * cell_km2 >= STREAM_KM2) | channel.ravel()

inside = rasterize([(province, 1)], (rows, cols), transform=transform).astype(bool)
above = np.clip(np.round(hand(dem.astype('float64'), down, order, stream) * 10), 0, 254).astype('uint8')
above[~inside.ravel()] = 255

# flow direction code, same neighbour order as terrain.route; 8 = outlet
offsets = [-cols, cols, -1, 1, -cols - 1, -cols + 1, cols - 1, cols + 1]
step = down - np.arange(down.size)
flow = np.full(down.size, 8, dtype='uint8')
for code, off in enumerate(offsets):
    flow[(down >= 0) & (step == off)] = code

# population in tenths of a person per cell, inside the province only; the total is preserved
with rasterio.open(CACHE / 'pop.tif') as src:
    window = src.window(west, south, east, north).round_offsets().round_lengths()
    data = src.read(1, window=window).astype('float64')
    data[(data == src.nodata) | ~np.isfinite(data) | (data < 0)] = 0
    t = src.window_transform(window)
    r, c = np.nonzero(data)
    x, y = t.c + (c + .5) * t.a, t.f + (r + .5) * t.e
    col = np.floor((x - west) / STEP).astype(int)
    row = np.floor((north - y) / STEP).astype(int)
    ok = (col >= 0) & (col < cols) & (row >= 0) & (row < rows)
    pop = np.zeros((rows, cols))
    np.add.at(pop, (row[ok], col[ok]), data[r[ok], c[ok]])
pop[~inside] = 0
pop_tenths = np.clip(np.round(pop * 10), 0, 65535).astype('<u2')


def in_province(lat, lon):
    hit = False
    for ring in rings(province):
        for (ax, ay), (bx, by) in zip(ring, ring[-1:] + ring[:-1]):
            if (ay > lat) != (by > lat) and lon < (bx - ax) * (lat - ay) / (by - ay) + ax:
                hit = not hit
    return hit


villages = [{'name': e['tags'].get('name:th') or e['tags'].get('name'), 'lat': e['lat'], 'lon': e['lon']}
            for e in json.loads((CACHE / 'villages.json').read_text(encoding='utf-8'))['elements']
            if e.get('tags', {}).get('name') and in_province(e['lat'], e['lon'])]


def wells(name, lat_key, lon_key, depth_key, ownership):
    text = (CACHE / name).read_bytes().decode('utf-8-sig', 'replace')
    out = []
    for raw in csv.DictReader(io.StringIO(text)):
        row = {k.strip(): (v or '').strip(" \t'") for k, v in raw.items() if k}
        if row.get('จังหวัด') != PROVINCE:
            continue
        try:
            lat, lon = float(row[lat_key]), float(row[lon_key])
        except (KeyError, ValueError):
            continue
        if not in_province(lat, lon):
            continue
        try:
            depth = round(float(row[depth_key].strip(" \t'")), 1)
        except (KeyError, ValueError):
            depth = None
        out.append({'lat': round(lat, 5), 'lon': round(lon, 5), 'depth': depth, 'own': ownership})
    return out


all_wells = (wells('public.csv', 'Latitude', 'Longitude', 'ความลึกเจาะ', 'public')
             + wells('private.csv', 'ละติจูด', 'ลองติจูด', 'ความลึกบ่อ (ม.)', 'licensed'))

OUT.mkdir(parents=True, exist_ok=True)


def save(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')


factories = json.loads((DEMO / 'factories.json').read_text(encoding='utf-8'))


def metres_to_line(site, points):
    xy = [((lon - site['lon']) * 111320 * math.cos(math.radians(site['lat'])), (lat - site['lat']) * 110570)
          for lat, lon in points]
    best = math.inf
    for (ax, ay), (bx, by) in zip(xy, xy[1:]):
        dx, dy = bx - ax, by - ay
        t = max(0, min(1, -(ax * dx + ay * dy) / ((dx * dx + dy * dy) or 1)))
        best = min(best, math.hypot(ax + t * dx, ay + t * dy))
    return best


for site in demo['sites']:
    site['water'] = round(min(metres_to_line(site, w['p']) for w in waterways if len(w['p']) > 1))

save('sites.json', demo['sites'])
save('water.json', waterways)
save('province.json', province)
save('factories.json', factories)
save('villages.json', villages)
save('wells.json', all_wells)
save('grid.json', {'west': west, 'north': north, 'dx': STEP, 'dy': STEP, 'cols': cols, 'rows': rows,
                   'streamKm2': STREAM_KM2})
above.tofile(OUT / 'hand.bin')
flow.tofile(OUT / 'flow.bin')
pop_tenths.tofile(OUT / 'pop.bin')

print('grid', cols, 'x', rows, '| population', round(pop.sum()), '| villages', len(villages), '| wells', len(all_wells))
in_prov = above[above != 255]
print('share of province within 1/2/4 m of drainage', [round(float((in_prov <= v).mean()), 3) for v in (10, 20, 40)])
