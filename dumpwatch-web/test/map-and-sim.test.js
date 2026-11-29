import test from 'node:test';
import assert from 'node:assert/strict';
import { tambonOf, groupByTambon } from '../lib/cluster.js';
import { leachate, cellAt, tracePath, alongPath, peopleWithin, plumeRing, floodCells, groundSusceptibility } from '../lib/sim.js';

test('subdistrict is read from a Thai address', () => {
  assert.equal(tambonOf('บ้านดงยาง หมู่ 7 ต.โนนห้อม อ.เมืองปราจีนบุรี'), 'โนนห้อม');
  assert.equal(tambonOf('ไม่มี'), 'ไม่ระบุ');
});

test('items are grouped per subdistrict and district, positioned at their mean', () => {
  const groups = groupByTambon([
    { tambon: 'ท่าตูม', amphoe: 'ศรีมหาโพธิ', lat: 14, lon: 101 },
    { tambon: 'ท่าตูม', amphoe: 'ศรีมหาโพธิ', lat: 14.2, lon: 101.2 },
    { tambon: 'นาดี', amphoe: 'นาดี', lat: 14.1, lon: 101.8 },
  ]);
  assert.equal(groups.length, 2);
  const g = groups.find((x) => x.tambon === 'ท่าตูม');
  assert.equal(g.items.length, 2);
  assert.ok(Math.abs(g.lat - 14.1) < 1e-9 && Math.abs(g.lon - 101.1) < 1e-9);
});

test('leachate follows the water balance: rain x area x infiltration', () => {
  const r = leachate({ tonnes: 6000, rainMm: 1500, infiltration: 0.5, density: 0.6, depthM: 2 });
  assert.equal(r.areaM2, 5000);
  assert.equal(r.m3PerYear, 3750);
});

// 1 row x 4 columns, every cell draining east (direction code 3), last one an outlet (8)
const meta = { west: 101, north: 14, dx: 0.001, dy: 0.001, cols: 4, rows: 1 };
const flow = Uint8Array.from([3, 3, 3, 8]);

test('cell lookup returns -1 outside the grid', () => {
  assert.equal(cellAt(meta, 13.9995, 101.0015), 1);
  assert.equal(cellAt(meta, 15, 101), -1);
});

test('downstream path follows flow directions to the outlet', () => {
  const t = tracePath(meta, flow, [13.9995, 101.0005], 10);
  assert.equal(t.path.length, 4);
  assert.ok(t.km > 0.3 && t.km < 0.35);
  assert.equal(tracePath(meta, flow, [15, 101], 10).path.length, 0);
});

test('places near the path are listed in downstream order', () => {
  const t = tracePath(meta, flow, [13.9995, 101.0005], 10);
  const hits = alongPath(t.path, [
    { name: 'far', lat: 13.98, lon: 101.002 },
    { name: 'second', lat: 13.9995, lon: 101.0035 },
    { name: 'first', lat: 13.9995, lon: 101.0015 },
  ], 200);
  assert.deepEqual(hits.map((h) => h.item.name), ['first', 'second']);
});

test('people are summed only inside the radius', () => {
  const pop = Uint16Array.from([100, 200, 300, 400]);   // tenths of a person
  assert.equal(peopleWithin(meta, pop, [13.9995, 101.0005], 150), 30);
});

test('the odour plume points downwind of where the wind comes from', () => {
  const ring = plumeRing([14, 101.5], { fromDeg: 0, speedMs: 2 }, 0.1);   // wind from the north
  assert.ok(ring.length > 10);
  assert.ok(Math.min(...ring.map((p) => p[0])) < 13.999);
  assert.ok(Math.max(...ring.map((p) => p[0])) < 14.0005);
});

test('flood cells are those within the water rise, never outside the province', () => {
  assert.deepEqual(floodCells(Uint8Array.from([0, 10, 30, 255]), 2), [0, 1]);
});

test('groundwater susceptibility is a height-above-drainage proxy', () => {
  assert.equal(groundSusceptibility(10).key, 'high');
  assert.equal(groundSusceptibility(40).key, 'mid');
  assert.equal(groundSusceptibility(200).key, 'low');
  assert.equal(groundSusceptibility(255).key, 'unknown');
});
