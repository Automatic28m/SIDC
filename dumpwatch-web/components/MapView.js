'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SPREAD_ZOOM, groupByTambon, tambonOf, amphoeOf } from '@/lib/cluster';
import { LEVELS, UNCONFIRMED, siteStrength, riskRadius, effectiveLength } from '@/lib/risk';
import { TYPES, STATUS } from '@/lib/reports';
import { labSentence } from '@/lib/lab';
import { centreOf, floodCells } from '@/lib/sim';
import { FACTORY_TYPES } from '@/lib/factories';
import { esc, gmap, dumpPopup, factoryPopup, spread } from '@/lib/popups';

const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services';
const icon = (html, size, anchor) => L.divIcon({ className: '', html, iconSize: size, iconAnchor: anchor || [size[0] / 2, size[1] / 2] });

function paintGrid(meta, cells, colour) {
  const canvas = document.createElement('canvas');
  canvas.width = meta.cols;
  canvas.height = meta.rows;
  const context = canvas.getContext('2d');
  const image = context.createImageData(meta.cols, meta.rows);
  for (const i of cells) image.data.set(colour, i * 4);
  context.putImageData(image, 0, 0);
  const bounds = [[meta.north - meta.rows * meta.dy, meta.west], [meta.north, meta.west + meta.cols * meta.dx]];
  return L.imageOverlay(canvas.toDataURL(), bounds, { interactive: false, pane: 'hand' });
}

export default function MapView({ data, view, onMapClick }) {
  const holder = useRef(null);
  const map = useRef(null);
  const groups = useRef({});
  const click = useRef(onMapClick);
  const [zoom, setZoom] = useState(9);
  const [show, setShow] = useState({ satellite: false, water: true, dumps: true, factories: true, rings: false, wells: false });
  click.current = onMapClick;

  // build the map once, cropped to the province
  useEffect(() => {
    const m = L.map(holder.current, { preferCanvas: true, zoomSnap: 0.25, maxBoundsViscosity: 1 });
    map.current = m;
    const outline = L.geoJSON(data.province, { style: { color: '#333', weight: 2, fill: false }, interactive: false });
    const bounds = outline.getBounds();
    m.fitBounds(bounds);
    m.setMinZoom(m.getZoom());
    m.setMaxBounds(bounds.pad(0.1));

    const pane = (name, z, extra = {}) => Object.assign(m.createPane(name).style, { zIndex: z, ...extra });
    pane('hand', 320, { opacity: 0.6, pointerEvents: 'none' });
    pane('risk', 350, { opacity: 0.5, pointerEvents: 'none' });
    pane('mask', 450, { pointerEvents: 'none' });

    // everything outside Prachin Buri is covered
    const polys = data.province.type === 'Polygon' ? [data.province.coordinates] : data.province.coordinates;
    const holes = polys.map((p) => p[0].map(([lon, lat]) => [lat, lon]));
    L.polygon([[[-85, -180], [-85, 180], [85, 180], [85, -180]], ...holes], {
      renderer: L.svg({ pane: 'mask', padding: 1 }), stroke: false, fillColor: '#f1f0ec', fillOpacity: 1, interactive: false, className: 'outside-mask',
    }).addTo(m);
    outline.setStyle({ pane: 'mask' }).addTo(m);

    const g = {
      street: L.tileLayer(`${ESRI}/World_Street_Map/MapServer/tile/{z}/{y}/{x}`, { attribution: 'Tiles © Esri' }),
      sat: L.tileLayer(`${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`, { attribution: 'Imagery © Esri' }),
      water: L.layerGroup(data.water.map((w) => L.polyline(w.p, {
        color: '#1f78c8', weight: w.t === 'river' ? 2.5 : 1.3, opacity: 0.85, interactive: false,
      }))),
      rings: L.layerGroup(data.sites.map((s) => L.circle([s.lat, s.lon], { radius: 1000, color: '#c0392b', weight: 1, fillOpacity: 0.12, interactive: false }))),
      wells: L.layerGroup(data.wells.map((w) => L.circleMarker([w.lat, w.lon], { radius: 3, weight: 1, color: '#00695c', fillOpacity: 0.7 })
        .bindPopup(`บ่อน้ำบาดาล${w.depth ? ` ลึก ${w.depth} ม.` : ''} (${w.own === 'public' ? 'ภาครัฐ' : 'ใบอนุญาตประกอบกิจการ'})`))),
    };
    for (const name of ['dumps', 'factories', 'risk', 'hand', 'sim', 'home', 'focus', 'reports', 'labs', 'pick']) g[name] = L.layerGroup().addTo(m);
    g.riskRenderer = L.svg({ pane: 'risk' });
    groups.current = g;

    m.on('click', (e) => click.current(e.latlng.lat, e.latlng.lng));
    m.on('zoomend', () => setZoom(m.getZoom()));
    setZoom(m.getZoom());
    const resize = new ResizeObserver(() => m.invalidateSize());
    resize.observe(holder.current);
    return () => { resize.disconnect(); m.remove(); };
  }, [data]);

  useEffect(() => {
    const m = map.current;
    const g = groups.current;
    const set = (layer, on) => (on ? layer.addTo(m) : m.removeLayer(layer));
    set(g.sat, show.satellite);
    set(g.street, !show.satellite);
    set(g.water, show.water);
    set(g.rings, show.rings && !view.risk.on);
    set(g.wells, show.wells || view.showWells);
  }, [show, view.risk.on, view.showWells, data]);

  // one bubble per subdistrict when zoomed out, every site when zoomed in
  useEffect(() => {
    const m = map.current;
    const g = groups.current;
    const spreadOut = zoom >= SPREAD_ZOOM;
    const sites = data.sites.map((s) => ({ ...s, tambon: tambonOf(s.addr), amphoe: amphoeOf(s.addr).replace(/^เมือง.*/, 'เมืองปราจีนบุรี') }));
    const kinds = [
      { name: 'dumps', items: sites, label: 'บ่อขยะ', anchor: [34, 18], marker: ({ item }) => L.marker([item.lat, item.lon], { icon: icon(`<div class="pin-dump">${item.n}</div>`, [24, 24]), title: item.name }).bindPopup(dumpPopup(item)) },
      { name: 'factories', items: data.factoriesInside, label: 'โรงงาน', anchor: [2, 18], marker: ({ item, shift }) => L.marker([item.lat, item.lon], {
        icon: icon(`<div class="pin-fac" style="background:${FACTORY_TYPES[item.code].color}">${item.code}</div>`, [30, 20], [15 - shift[0], 10 - shift[1]]), title: `โรงงานประเภท ${item.code}`, zIndexOffset: -1000,
      }).bindPopup(factoryPopup(item), { maxWidth: 260 }) },
    ];
    for (const kind of kinds) {
      g[kind.name].clearLayers();
      if (!show[kind.name]) continue;
      if (spreadOut) spread(kind.items).forEach((entry) => kind.marker(entry).addTo(g[kind.name]));
      else groupByTambon(kind.items).forEach((group) => {
        const title = `ต.${group.tambon}: ${kind.label} ${group.items.length} แห่ง`;
        L.marker([group.lat, group.lon], {
          icon: icon(`<div class="pin-group ${kind.name}">${group.items.length}<small>${kind.label}</small></div>`, [36, 36], kind.anchor), title,
        }).on('click', () => {
          const area = L.latLngBounds(group.items.map((i) => [i.lat, i.lon]));
          m.setView(area.getCenter(), Math.max(SPREAD_ZOOM, Math.min(14, m.getBoundsZoom(area.pad(0.3)))));
        }).bindTooltip(title).addTo(g[kind.name]);
      });
    }
  }, [zoom, show.dumps, show.factories, data]);

  useEffect(() => {
    const g = groups.current;
    g.risk.clearLayers();
    if (!view.risk.on) return;
    const length = effectiveLength(view.risk.length, view.risk.flood);
    // weakest level first, so the stronger colour wins where circles overlap
    [...LEVELS].reverse().forEach((level) => data.sites.forEach((s) => {
      const radius = riskRadius(siteStrength(s.tons), level.min, length);
      if (radius > 0) L.circle([s.lat, s.lon], { renderer: g.riskRenderer, radius, stroke: UNCONFIRMED.has(s.n), color: '#222', weight: 1, dashArray: '4 4', fillColor: level.color, fillOpacity: 1, interactive: false }).addTo(g.risk);
    }));
  }, [view.risk, data]);

  useEffect(() => {
    const g = groups.current;
    g.hand.clearLayers();
    if (view.riseM > 0) paintGrid(data.meta, floodCells(data.hand, view.riseM), [33, 113, 181, 255]).addTo(g.hand);
  }, [view.riseM, data]);

  useEffect(() => {
    const g = groups.current;
    const m = map.current;
    g.sim.clearLayers();
    const sim = view.sim;
    if (!sim) return;
    [...sim.plume].forEach((p) => L.polygon(p.ring, { color: '#6a1b9a', weight: 1, fillOpacity: 0.12, interactive: false }).addTo(g.sim));
    [500, 1000, 2000].forEach((r) => L.circle(sim.point, { radius: r, color: '#7b241c', weight: 1.5, dashArray: '5 5', fill: false, interactive: false }).addTo(g.sim));
    if (sim.path.length > 1) L.polyline(sim.path, { color: '#e65100', weight: 4, interactive: false }).addTo(g.sim);
    L.circleMarker(sim.point, { radius: 9, color: '#fff', weight: 3, fillColor: '#111', fillOpacity: 1 }).bindTooltip('จุดจำลอง').addTo(g.sim);
    m.fitBounds(L.latLngBounds([sim.point, ...sim.path]).pad(0.2), { maxZoom: 14 });
  }, [view.sim, data]);

  useEffect(() => {
    const g = groups.current;
    g.home.clearLayers();
    if (!view.home) return;
    L.marker(view.home.point, { icon: icon('<div class="pin-home">🏠</div>', [30, 30], [15, 26]) }).addTo(g.home);
    L.polyline([view.home.point, view.home.nearest], { color: '#14532d', weight: 3, dashArray: '6 6' }).addTo(g.home);
    map.current.fitBounds(L.latLngBounds([view.home.point, view.home.nearest]).pad(0.4), { maxZoom: 14 });
  }, [view.home, data]);

  useEffect(() => {
    const g = groups.current;
    g.focus.clearLayers();
    const s = view.focus;
    if (!s) return;
    [500, 1000, 2000].forEach((r) => L.circle([s.lat, s.lon], { radius: r, color: '#7b241c', weight: 1.5, dashArray: '5 5', fill: false, interactive: false }).addTo(g.focus));
    map.current.setView([s.lat, s.lon], 13.5);
    L.popup().setLatLng([s.lat, s.lon]).setContent(dumpPopup(s)).openOn(map.current);
  }, [view.focus, data]);

  useEffect(() => {
    const g = groups.current;
    g.reports.clearLayers();
    view.reports.forEach((r) => L.circleMarker([r.lat, r.lon], { radius: 7, color: '#fff', weight: 2, fillColor: '#e67e00', fillOpacity: 1 })
      .bindPopup(`${esc((TYPES[r.type] || ['?'])[0])}<br><small>${esc(STATUS[r.status] || '')}</small>${gmap(r.lat, r.lon)}`).addTo(g.reports));
    g.labs.clearLayers();
    view.labs.forEach((r) => L.circleMarker([r.lat, r.lon], { radius: 8, color: '#fff', weight: 2, fillColor: '#6a1b9a', fillOpacity: 1 })
      .bindPopup(`<b>ผลตรวจ</b><br>${esc(labSentence(r))}${gmap(r.lat, r.lon)}`).addTo(g.labs));
    g.pick.clearLayers();
    if (view.pick) L.circleMarker(view.pick, { radius: 9, color: '#e67e00', weight: 4, fill: false }).addTo(g.pick);
  }, [view.reports, view.labs, view.pick, data]);

  const toggles = [['satellite', 'ภาพดาวเทียม'], ['water', 'แม่น้ำ คลอง'], ['dumps', 'บ่อขยะ'], ['factories', 'โรงงาน'], ['rings', 'รัศมี 1 กม.'], ['wells', 'บ่อน้ำบาดาล']];
  return (
    <div className="relative h-[48dvh] shrink-0 md:h-auto md:flex-1">
      <div ref={holder} className="absolute inset-0 z-0 bg-stone-100" aria-label="แผนที่จังหวัดปราจีนบุรี" />
      <details className="absolute top-2 right-2 z-10 max-w-48 rounded-lg border border-stone-300 bg-white px-2 py-1 text-sm shadow">
        <summary>ชั้นข้อมูล</summary>
        {toggles.map(([key, text]) => (
          <label key={key} className="row my-1">
            <input type="checkbox" checked={show[key]} onChange={(e) => setShow({ ...show, [key]: e.target.checked })} />{text}
          </label>
        ))}
        <button className="chip" onClick={() => map.current.setView(L.geoJSON(data.province).getBounds().getCenter(), map.current.getMinZoom())}>ดูทั้งจังหวัด</button>
      </details>
    </div>
  );
}
