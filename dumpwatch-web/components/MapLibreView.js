'use client';

import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { SPREAD_ZOOM, groupByTambon, tambonOf, amphoeOf } from '@/lib/cluster';
import { LEVELS, UNCONFIRMED, siteStrength, riskRadius, effectiveLength } from '@/lib/risk';
import { TYPES, STATUS } from '@/lib/reports';
import { labSentence } from '@/lib/lab';
import { FACTORY_TYPES } from '@/lib/factories';
import { esc, gmap, dumpPopup, factoryPopup, spread } from '@/lib/popups';
import { lngLat, circleRing, feature, collection, paintCells } from '@/lib/geojson';

maplibregl.setWorkerUrl('/vendor/maplibre/maplibre-gl-worker.mjs');

const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const SATELLITE = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const ELEVATION = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
// MapLibre counts zoom one level lower than Leaflet (512 px tiles).
const OFFSET = 1;
const SPREAD = SPREAD_ZOOM - OFFSET;
const RINGS = [500, 1000, 2000];
// The base style has its own layer names ("water" among them), so ours carry a prefix.
const own = (id) => `app-${id}`;
// extra room at the bottom for the credits line, which wraps on narrow screens
const padding = () => ({ top: 20, left: 20, right: 20, bottom: window.innerWidth < 768 ? 64 : 44 });

const boundsOf = (points) => points.reduce((b, p) => b.extend(lngLat(p)), new maplibregl.LngLatBounds());
const outerRings = (geometry) => (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).map((p) => p[0]);
const circle = (point, radius, properties) => feature('Polygon', [circleRing(point[0], point[1], radius)], properties);
const dot = (lat, lon, properties) => feature('Point', [lon, lat], properties);

// Layers drawn over the base map, listed from bottom to top.
function addLayers(m, data) {
  const { meta, province } = data;
  const east = meta.west + meta.cols * meta.dx;
  const south = meta.north - meta.rows * meta.dy;
  const corners = [[meta.west, meta.north], [east, meta.north], [east, south], [meta.west, south]];
  const grid = () => Object.assign(document.createElement('canvas'), { width: meta.cols, height: meta.rows });
  const canvases = { hand: grid(), risk: grid() };

  m.addSource('satellite', { type: 'raster', tiles: [SATELLITE], tileSize: 256, maxzoom: 18, attribution: 'Imagery © Esri' });
  m.addLayer({ id: own('satellite'), type: 'raster', source: 'satellite', layout: { visibility: 'none' } });

  for (const [name, opacity] of [['hand', 0.6], ['risk', 0.5]]) {
    m.addSource(name, { type: 'canvas', canvas: canvases[name], coordinates: corners, animate: false });
    m.addLayer({ id: own(name), type: 'raster', source: name, layout: { visibility: 'none' }, paint: { 'raster-opacity': opacity, 'raster-fade-duration': 0 } });
  }

  const source = (id, features = []) => m.addSource(id, { type: 'geojson', data: collection(features) });
  const line = (id, from, paint, extra = {}) => m.addLayer({ id: own(id), type: 'line', source: from, paint, layout: { 'line-cap': 'round', 'line-join': 'round' }, ...extra });
  const dots = (id, radius, fill, stroke, width) => m.addLayer({
    id: own(id), type: 'circle', source: id, paint: { 'circle-radius': radius, 'circle-color': fill, 'circle-stroke-color': stroke, 'circle-stroke-width': width },
  });

  source('water', data.water.filter((w) => w.p.length > 1).map((w) => feature('LineString', w.p.map(lngLat), { t: w.t })));
  line('water', 'water', { 'line-color': '#1f78c8', 'line-opacity': 0.85, 'line-width': ['match', ['get', 't'], 'river', 2.5, 1.3] });

  source('rings', data.sites.map((s) => circle([s.lat, s.lon], 1000)));
  m.addLayer({ id: own('rings'), type: 'fill', source: 'rings', paint: { 'fill-color': '#c0392b', 'fill-opacity': 0.12 } });
  line('rings-edge', 'rings', { 'line-color': '#c0392b', 'line-width': 1 });
  source('unconfirmed');
  line('unconfirmed', 'unconfirmed', { 'line-color': '#222', 'line-width': 1, 'line-dasharray': [4, 4] });

  source('plume');
  m.addLayer({ id: own('plume'), type: 'fill', source: 'plume', paint: { 'fill-color': '#6a1b9a', 'fill-opacity': 0.14 } });
  line('plume-edge', 'plume', { 'line-color': '#6a1b9a', 'line-width': 1 });
  for (const id of ['sim-rings', 'focus-rings']) {
    source(id);
    line(id, id, { 'line-color': '#7b241c', 'line-width': 1.5, 'line-dasharray': [4, 3] });
  }
  source('path');
  line('path', 'path', { 'line-color': '#e65100', 'line-width': 4 });
  source('home-line');
  line('home-line', 'home-line', { 'line-color': '#14532d', 'line-width': 3, 'line-dasharray': [2, 2] });

  for (const id of ['wells', 'sim-point', 'reports', 'labs', 'pick']) source(id, id === 'wells'
    ? data.wells.map((w) => dot(w.lat, w.lon, {
      html: `บ่อน้ำบาดาล${w.depth ? ` ลึก ${w.depth} ม.` : ''} (${w.own === 'public' ? 'ภาครัฐ' : 'ใบอนุญาตประกอบกิจการ'})`,
    }))
    : []);
  dots('wells', 3, 'rgba(0,105,92,0.7)', '#00695c', 1);
  dots('sim-point', 9, '#111', '#fff', 3);
  dots('reports', 7, '#e67e00', '#fff', 2);
  dots('labs', 8, '#6a1b9a', '#fff', 2);
  dots('pick', 9, 'rgba(0,0,0,0)', '#e67e00', 4);

  // everything outside Prachin Buri is covered
  const world = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
  source('mask', [feature('Polygon', [world, ...outerRings(province)])]);
  m.addLayer({ id: own('mask'), type: 'fill', source: 'mask', paint: { 'fill-color': '#f1f0ec' } });
  source('outline', outerRings(province).map((ring) => feature('LineString', ring)));
  line('outline', 'outline', { 'line-color': '#333', 'line-width': 2 });

  for (const id of ['wells', 'reports', 'labs']) {
    m.on('click', own(id), (e) => new maplibregl.Popup().setLngLat(e.features[0].geometry.coordinates).setHTML(e.features[0].properties.html).addTo(m));
    m.on('mouseenter', own(id), () => { m.getCanvas().style.cursor = 'pointer'; });
    m.on('mouseleave', own(id), () => { m.getCanvas().style.cursor = ''; });
  }
  return canvases;
}

// Thai place names where OpenStreetMap has them.
function preferThai(m) {
  for (const layer of m.getStyle().layers) {
    const field = layer.type === 'symbol' && layer.layout?.['text-field'];
    if (field && JSON.stringify(field).includes('name')) m.setLayoutProperty(layer.id, 'text-field', ['coalesce', ['get', 'name:th'], ['get', 'name']]);
  }
}

// A canvas source only re-reads its canvas while "playing".
function refresh(m, name) {
  const source = m.getSource(name);
  source.play();
  m.once('render', () => source.pause());
  m.triggerRepaint();
}

const element = (html, title) => {
  const node = document.createElement('div');
  node.innerHTML = html;
  if (title) node.title = title;
  return node;
};

export default function MapLibreView({ data, view, onMapClick }) {
  const holder = useRef(null);
  const map = useRef(null);
  const canvases = useRef(null);
  const markers = useRef({ dumps: [], factories: [], home: [] });
  const popup = useRef(null);
  const click = useRef(onMapClick);
  const fit = useRef(() => {});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(8);
  const [show, setShow] = useState({ satellite: false, water: true, dumps: true, factories: true, rings: false, wells: false, terrain: false });
  click.current = onMapClick;

  const setData = (id, features) => map.current.getSource(id).setData(collection(features));
  const visible = (ids, on) => ids.forEach((id) => map.current.setLayoutProperty(own(id), 'visibility', on ? 'visible' : 'none'));
  const clearMarkers = (name) => markers.current[name].splice(0).forEach((marker) => marker.remove());

  // build the map once, cropped to the province
  useEffect(() => {
    const province = boundsOf(outerRings(data.province).flat().map(([lon, lat]) => [lat, lon]));
    const m = new maplibregl.Map({ container: holder.current, style: STYLE, bounds: province, fitBoundsOptions: { padding: padding() }, maxPitch: 70 });
    map.current = m;
    m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-left');
    m.addControl(new maplibregl.ScaleControl(), 'bottom-left');

    // the whole province is the furthest the map zooms out, and the view stays around it
    fit.current = (animate) => {
      m.setMaxBounds(null);
      m.setMinZoom(0);
      const camera = m.cameraForBounds(province, { padding: padding() });
      if (!camera) return;
      m[animate ? 'easeTo' : 'jumpTo']({ ...camera, pitch: m.getPitch(), bearing: 0 });
      m.setMinZoom(camera.zoom - 0.1);
    };
    const keepInside = () => {
      const [dx, dy] = [(province.getEast() - province.getWest()) * 0.4, (province.getNorth() - province.getSouth()) * 0.4];
      const centre = m.getCenter();
      const lng = Math.min(province.getEast() + dx, Math.max(province.getWest() - dx, centre.lng));
      const lat = Math.min(province.getNorth() + dy, Math.max(province.getSouth() - dy, centre.lat));
      if (lng !== centre.lng || lat !== centre.lat) m.easeTo({ center: [lng, lat] });
    };

    m.on('load', () => {
      canvases.current = addLayers(m, data);
      preferThai(m);
      fit.current(false);
      setZoom(m.getZoom());
      setFailed(false);
      setReady(true);
    });
    // only a base map that never arrives counts as a failure; single tiles may drop on a slow line
    m.on('error', (e) => {
      console.warn('map:', e.error?.message);
      if (!canvases.current && !m.style?._loaded) setFailed(true);
    });
    m.on('click', (e) => {
      if (e.originalEvent.target.closest('.maplibregl-marker')) return;
      click.current(e.lngLat.lat, e.lngLat.lng);
    });
    m.on('zoomend', () => setZoom(m.getZoom()));
    m.on('dragend', keepInside);
    const resize = new ResizeObserver(() => m.resize());
    resize.observe(holder.current);
    return () => { resize.disconnect(); m.remove(); canvases.current = null; setReady(false); };
  }, [data]);

  useEffect(() => {
    if (!ready) return;
    visible(['satellite'], show.satellite);
    visible(['water'], show.water);
    visible(['rings', 'rings-edge'], show.rings && !view.risk.on);
    visible(['wells'], show.wells || view.showWells);
  }, [ready, show, view.risk.on, view.showWells]);

  useEffect(() => {
    if (!ready) return;
    const m = map.current;
    if (show.terrain) {
      if (!m.getSource('elevation')) m.addSource('elevation', { type: 'raster-dem', tiles: [ELEVATION], encoding: 'terrarium', tileSize: 256, maxzoom: 13, attribution: 'Elevation: AWS Terrain Tiles' });
      m.setTerrain({ source: 'elevation', exaggeration: 2.5 });
      m.easeTo({ pitch: 60 });
    } else {
      m.setTerrain(null);
      m.easeTo({ pitch: 0, bearing: 0 });
    }
  }, [ready, show.terrain]);

  // one bubble per subdistrict when zoomed out, every site when zoomed in
  const spreadOut = zoom >= SPREAD;
  useEffect(() => {
    if (!ready) return;
    const m = map.current;
    const sites = data.sites.map((s) => ({ ...s, tambon: tambonOf(s.addr), amphoe: amphoeOf(s.addr).replace(/^เมือง.*/, 'เมืองปราจีนบุรี') }));
    const add = (name, node, lat, lon, offset = [0, 0], html) => {
      const marker = new maplibregl.Marker({ element: node, offset }).setLngLat([lon, lat]);
      if (html) marker.setPopup(new maplibregl.Popup({ offset: 14, maxWidth: '280px' }).setHTML(html));
      node.style.zIndex = name === 'dumps' ? 2 : 1;
      markers.current[name].push(marker.addTo(m));
    };
    const kinds = [
      { name: 'dumps', items: sites, label: 'บ่อขยะ', side: -16, one: ({ item }) => add('dumps', element(`<div class="pin-dump">${item.n}</div>`, item.name), item.lat, item.lon, [0, 0], dumpPopup(item)) },
      { name: 'factories', items: data.factoriesInside, label: 'โรงงาน', side: 16, one: ({ item, shift }) => add('factories', element(`<div class="pin-fac" style="background:${FACTORY_TYPES[item.code].color}">${item.code}</div>`, `โรงงานประเภท ${item.code}`), item.lat, item.lon, shift, factoryPopup(item)) },
    ];
    for (const kind of kinds) {
      clearMarkers(kind.name);
      if (!show[kind.name]) continue;
      if (spreadOut) spread(kind.items).forEach(kind.one);
      else groupByTambon(kind.items).forEach((group) => {
        const node = element(`<div class="pin-group ${kind.name}">${group.items.length}<small>${kind.label}</small></div>`, `ต.${group.tambon}: ${kind.label} ${group.items.length} แห่ง`);
        node.style.cursor = 'pointer';
        node.addEventListener('click', () => {
          const area = boundsOf(group.items.map((i) => [i.lat, i.lon]));
          const camera = m.cameraForBounds(area, { padding: 80 });
          m.flyTo({ center: camera.center, zoom: Math.max(SPREAD + 0.1, Math.min(13, camera.zoom)) });
        });
        add(kind.name, node, group.lat, group.lon, [kind.side, 0]);
      });
    }
  }, [ready, spreadOut, show.dumps, show.factories, data]);

  useEffect(() => {
    if (!ready) return;
    const canvas = canvases.current.risk;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    const unconfirmed = [];
    if (view.risk.on) {
      const { meta } = data;
      const length = effectiveLength(view.risk.length, view.risk.flood);
      // weakest level first, so the stronger colour wins where circles overlap
      [...LEVELS].reverse().forEach((level) => data.sites.forEach((s) => {
        const radius = riskRadius(siteStrength(s.tons), level.min, length);
        if (radius <= 0) return;
        context.beginPath();
        circleRing(s.lat, s.lon, radius).forEach(([lon, lat]) => context.lineTo((lon - meta.west) / meta.dx, (meta.north - lat) / meta.dy));
        context.fillStyle = level.color;
        context.fill();
        if (UNCONFIRMED.has(s.n)) unconfirmed.push(circle([s.lat, s.lon], radius));
      }));
      refresh(map.current, 'risk');
    }
    visible(['risk'], view.risk.on);
    setData('unconfirmed', unconfirmed);
  }, [ready, view.risk, data]);

  useEffect(() => {
    if (!ready) return;
    const on = view.riseM > 0;
    if (on) {
      const canvas = canvases.current.hand;
      const context = canvas.getContext('2d');
      const image = context.createImageData(canvas.width, canvas.height);
      paintCells(image.data, data.hand, view.riseM, [33, 113, 181, 255]);
      context.putImageData(image, 0, 0);
      refresh(map.current, 'hand');
    }
    visible(['hand'], on);
  }, [ready, view.riseM, data]);

  useEffect(() => {
    if (!ready) return;
    const sim = view.sim;
    setData('plume', sim ? sim.plume.filter((p) => p.ring.length > 2).map((p) => feature('Polygon', [[...p.ring, p.ring[0]].map(lngLat)])) : []);
    setData('sim-rings', sim ? RINGS.map((r) => circle(sim.point, r)) : []);
    setData('path', sim && sim.path.length > 1 ? [feature('LineString', sim.path.map(lngLat))] : []);
    setData('sim-point', sim ? [dot(sim.point[0], sim.point[1])] : []);
    if (sim) map.current.fitBounds(boundsOf([sim.point, ...sim.path]), { padding: 60, maxZoom: 13, pitch: map.current.getPitch() });
  }, [ready, view.sim]);

  useEffect(() => {
    if (!ready) return;
    clearMarkers('home');
    setData('home-line', []);
    if (!view.home) return;
    const node = element('<div class="pin-home">🏠</div>', 'บ้านของคุณ');
    node.style.zIndex = 3;
    markers.current.home.push(new maplibregl.Marker({ element: node, offset: [0, -11] }).setLngLat(lngLat(view.home.point)).addTo(map.current));
    setData('home-line', [feature('LineString', [view.home.point, view.home.nearest].map(lngLat))]);
    map.current.fitBounds(boundsOf([view.home.point, view.home.nearest]), { padding: 80, maxZoom: 13 });
  }, [ready, view.home]);

  useEffect(() => {
    if (!ready) return;
    popup.current?.remove();
    const s = view.focus;
    setData('focus-rings', s ? RINGS.map((r) => circle([s.lat, s.lon], r)) : []);
    if (!s) return;
    map.current.flyTo({ center: [s.lon, s.lat], zoom: 12.5 });
    popup.current = new maplibregl.Popup({ offset: 14 }).setLngLat([s.lon, s.lat]).setHTML(dumpPopup(s)).addTo(map.current);
  }, [ready, view.focus]);

  useEffect(() => {
    if (!ready) return;
    setData('reports', view.reports.map((r) => dot(r.lat, r.lon, {
      html: `${esc((TYPES[r.type] || ['?'])[0])}<br><small>${esc(STATUS[r.status] || '')}</small>${gmap(r.lat, r.lon)}`,
    })));
    setData('labs', view.labs.map((r) => dot(r.lat, r.lon, { html: `<b>ผลตรวจ</b><br>${esc(labSentence(r))}${gmap(r.lat, r.lon)}` })));
    setData('pick', view.pick ? [dot(view.pick[0], view.pick[1])] : []);
  }, [ready, view.reports, view.labs, view.pick]);

  const toggles = [['terrain', 'ภูมิประเทศ 3 มิติ'], ['satellite', 'ภาพดาวเทียม'], ['water', 'แม่น้ำ คลอง'], ['dumps', 'บ่อขยะ'], ['factories', 'โรงงาน'], ['rings', 'รัศมี 1 กม.'], ['wells', 'บ่อน้ำบาดาล']];
  return (
    <div className="relative h-[48dvh] shrink-0 md:h-auto md:flex-1">
      <div ref={holder} className="!absolute inset-0 z-0 bg-stone-100" aria-label="แผนที่จังหวัดปราจีนบุรี" />
      {failed && (
        <p className="absolute inset-x-4 top-16 z-10 rounded-lg bg-amber-100 p-3 text-sm">
          โหลดแผนที่พื้นหลังไม่สำเร็จ ตรวจสอบอินเทอร์เน็ต หรือ<a className="underline" href="?map=leaflet">ใช้แผนที่แบบเดิม</a>
        </p>
      )}
      <details className="absolute top-2 right-2 z-10 max-w-48 rounded-lg border border-stone-300 bg-white px-2 py-1 text-sm shadow">
        <summary>ชั้นข้อมูล</summary>
        {toggles.map(([key, text]) => (
          <label key={key} className="row my-1">
            <input type="checkbox" checked={show[key]} onChange={(e) => setShow({ ...show, [key]: e.target.checked })} />{text}
          </label>
        ))}
        {show.terrain && <p className="my-1 text-xs text-stone-500">ความสูงถูกขยาย 2.5 เท่า · ลากด้วยปุ่มขวาเพื่อหมุน</p>}
        <button className="chip" onClick={() => fit.current(true)}>ดูทั้งจังหวัด</button>
      </details>
    </div>
  );
}
