// Screening simulations. Every result ranks or outlines places to check; none is calibrated
// and none gives a pollutant concentration.
import { distanceM, toXY } from './geo.js';

// Same neighbour order as scripts/terrain.py; code 8 means the water leaves the grid.
const STEP = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
export const NO_DATA = 255;

// Water balance, annual: leachate = rain x footprint x share that soaks through the waste.
export function leachate({ tonnes, rainMm, infiltration, density, depthM }) {
  const areaM2 = tonnes / density / depthM;
  return { areaM2, m3PerYear: areaM2 * (rainMm / 1000) * infiltration };
}

export function cellAt(meta, lat, lon) {
  const col = Math.floor((lon - meta.west) / meta.dx);
  const row = Math.floor((meta.north - lat) / meta.dy);
  if (col < 0 || row < 0 || col >= meta.cols || row >= meta.rows) return -1;
  return row * meta.cols + col;
}

export const centreOf = (meta, i) => [
  meta.north - (Math.floor(i / meta.cols) + 0.5) * meta.dy,
  meta.west + ((i % meta.cols) + 0.5) * meta.dx,
];

// Follow the D8 drainage direction from a point.
export function tracePath(meta, flow, point, maxKm) {
  let i = cellAt(meta, point[0], point[1]);
  const path = [];
  let metres = 0;
  const seen = new Set();
  while (i >= 0 && !seen.has(i)) {
    seen.add(i);
    const here = centreOf(meta, i);
    if (path.length) metres += distanceM(path[path.length - 1], here);
    path.push(here);
    const code = flow[i];
    if (code > 7 || metres >= maxKm * 1000) break;
    const row = Math.floor(i / meta.cols) + STEP[code][0];
    const col = (i % meta.cols) + STEP[code][1];
    i = col < 0 || row < 0 || col >= meta.cols || row >= meta.rows ? -1 : row * meta.cols + col;
  }
  return { path, km: metres / 1000 };
}

// Items within `metres` of the path, with the distance travelled to reach them.
export function alongPath(path, items, metres) {
  const travelled = [0];
  for (let i = 1; i < path.length; i++) travelled.push(travelled[i - 1] + distanceM(path[i - 1], path[i]));
  const hits = [];
  for (const item of items) {
    const at = path.findIndex((p) => distanceM(p, [item.lat, item.lon]) <= metres);
    if (at >= 0) hits.push({ item, km: travelled[at] / 1000 });
  }
  return hits.sort((a, b) => a.km - b.km);
}

// pop holds tenths of a person per cell.
export function peopleWithin(meta, pop, point, radiusM) {
  const reachLat = radiusM / 110570;
  const reachLon = radiusM / (111320 * Math.cos((point[0] * Math.PI) / 180));
  let tenths = 0;
  for (let lat = point[0] - reachLat - meta.dy; lat <= point[0] + reachLat + meta.dy; lat += meta.dy) {
    const row = Math.floor((meta.north - lat) / meta.dy);
    if (row < 0 || row >= meta.rows) continue;
    const first = Math.max(0, Math.floor((point[1] - reachLon - meta.west) / meta.dx));
    const last = Math.min(meta.cols - 1, Math.floor((point[1] + reachLon - meta.west) / meta.dx));
    for (let col = first; col <= last; col++) {
      const i = row * meta.cols + col;
      if (pop[i] && distanceM(point, centreOf(meta, i)) <= radiusM) tenths += pop[i];
    }
  }
  return tenths / 10;
}

// Gaussian plume from a ground-level source, neutral atmosphere (Pasquill class D, Briggs rural).
const sigmaY = (x) => (0.08 * x) / Math.sqrt(1 + 0.0001 * x);
const sigmaZ = (x) => (0.06 * x) / Math.sqrt(1 + 0.0015 * x);
const centreline = (x, speed) => 1 / (Math.PI * speed * sigmaY(x) * sigmaZ(x));

// Outline of where the concentration is at least `level` times its value 100 m downwind at 1 m/s.
// A relative shape only: the emission rate of a dump is unknown.
export function plumeRing(point, { fromDeg, speedMs }, level) {
  const speed = Math.max(speedMs, 0.5);
  const threshold = level * centreline(100, 1);
  const to = ((fromDeg + 180) * Math.PI) / 180;
  const left = [];
  const right = [];
  for (let x = 25; x <= 10000; x += 25) {
    const c = centreline(x, speed);
    if (c < threshold) {
      if (x > 100) break;
      continue;
    }
    const half = sigmaY(x) * Math.sqrt(2 * Math.log(c / threshold));
    for (const [side, list] of [[1, left], [-1, right]]) {
      const east = x * Math.sin(to) + side * half * Math.cos(to);
      const north = x * Math.cos(to) - side * half * Math.sin(to);
      list.push([point[0] + north / 110570, point[1] + east / (111320 * Math.cos((point[0] * Math.PI) / 180))]);
    }
  }
  return left.length ? [point, ...left, ...right.reverse()] : [];
}

// hand holds Height Above Nearest Drainage in tenths of a metre.
export function floodCells(hand, riseM) {
  const limit = Math.round(riseM * 10);
  const cells = [];
  for (let i = 0; i < hand.length; i++) if (hand[i] !== NO_DATA && hand[i] <= limit) cells.push(i);
  return cells;
}

// Low ground next to drainage usually has a shallow water table. A proxy, not a measurement.
export function groundSusceptibility(handTenths) {
  if (handTenths === NO_DATA || handTenths === undefined) return { key: 'unknown', label: 'ไม่มีข้อมูล' };
  if (handTenths <= 20) return { key: 'high', label: 'สูง' };
  if (handTenths <= 50) return { key: 'mid', label: 'ปานกลาง' };
  return { key: 'low', label: 'ต่ำ' };
}

export const bearingTo = (from, to) => {
  const [x, y] = toXY(to[0], to[1], from);
  return ((Math.atan2(x, y) * 180) / Math.PI + 360) % 360;
};
