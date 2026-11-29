import test from 'node:test';
import assert from 'node:assert/strict';
import { distanceM, inPolygon, nearestSites, nearestWater } from '../lib/geo.js';
import { siteStrength, pointRisk, riskLevel, riskRadius } from '../lib/risk.js';
import { relatedReports, isUrgent } from '../lib/reports.js';
import { floodStatus } from '../lib/flood.js';
import { parseLab, compareStandard } from '../lib/lab.js';
import { retrieve } from '../lib/kb.js';

const site = { n: 1, lat: 14, lon: 101.5, tons: 90 };

test('distance of 0.01 degree latitude is about 1.1 km', () => {
  assert.ok(Math.abs(distanceM([14, 101.5], [14.01, 101.5]) - 1105.7) < 1);
});

test('point in polygon', () => {
  const g = { type: 'Polygon', coordinates: [[[101, 13], [102, 13], [102, 14], [101, 14], [101, 13]]] };
  assert.equal(inPolygon(g, 13.5, 101.5), true);
  assert.equal(inPolygon(g, 14.5, 101.5), false);
});

test('nearest sites are sorted and carry a compass direction', () => {
  const far = { n: 2, lat: 14.2, lon: 101.5, tons: 1 };
  const list = nearestSites([far, site], [13.99, 101.5]);
  assert.equal(list[0].s.n, 1);
  assert.equal(list[0].dir, 'เหนือ');
});

test('nearest water measures to the segment, not only its ends', () => {
  const water = [{ n: 'คลอง', t: 'canal', p: [[14, 101.49], [14, 101.51]] }];
  const w = nearestWater(water, [14.001, 101.5]);
  assert.ok(w.d < 120);
  assert.equal(w.name, 'คลอง');
});

test('risk index decays with distance and uses the strongest single site', () => {
  assert.equal(siteStrength(90), 1);
  assert.equal(siteStrength(0), 0.5);
  assert.equal(pointRisk([site, { ...site, n: 2 }], [14, 101.5], 500).value, 1);
  assert.equal(riskLevel(0.3).key, 'mid');
  assert.equal(riskRadius(0.5, 0.6, 500), 0);
});

test('two nearby recent reports make a report urgent', () => {
  const r = (id, seen) => ({ id, type: 'water', lat: 14, lon: 101.5, seen });
  const all = [r('a', '2026-11-01T08:00'), r('b', '2026-11-02T08:00'), r('c', '2026-11-03T08:00'), r('old', '2026-09-01T08:00')];
  assert.equal(relatedReports(all[0], all).length, 2);
  assert.equal(isUrgent(all[0], all), true);
  assert.equal(isUrgent(all[3], all), false);
});

test('missing or stale flood data is unknown, never "none"', () => {
  const now = Date.parse('2026-11-29T12:00:00+07:00');
  assert.equal(floodStatus([14, 101.5], null, null, now).level, 'unknown');
  const station = { tele_station_lat: 14, tele_station_long: 101.5 };
  const rain = [{ station, rainfall_datetime: '2026-11-29 11:00', rain_24h: 120 }];
  assert.equal(floodStatus([14, 101.5], rain, [], now).level, 'warn');
  assert.equal(floodStatus([14, 101.5], [{ ...rain[0], rainfall_datetime: '2026-11-28 01:00' }], [], now).level, 'unknown');
});

test('lab text is parsed and converted to mg/L', () => {
  const d = parseLab('น้ำผิวดิน ตะกั่ว 80 ไมโครกรัม/ลิตร จุด 14.12,101.80 วันที่ 2026-12-03');
  assert.deepEqual([d.medium, d.substance, d.value, d.missing], ['surface', 'Pb', 0.08, []]);
  assert.equal(compareStandard('surface', 'Pb', 0.08).status, 'over');
  assert.equal(compareStandard('surface', 'Cd', 0.01).status, 'depends');
});

test('villagers see only published lab results', () => {
  const labs = [{ id: '1', medium: 'surface', substance: 'Pb', value: 0.08, lat: 14, lon: 101, date: '2026-12-01', published: false }];
  assert.match(retrieve('ผลตรวจตะกั่ว', 'villager', labs)[0].text, /ยังไม่มีผลตรวจ/);
  assert.match(retrieve('ผลตรวจตะกั่ว', 'officer', labs)[0].text, /ตะกั่ว/);
  assert.equal(retrieve('วิธีคำนวณดัชนี', 'villager', []).some((h) => h.id === 'method'), false);
});

test('flood advice is plain text and names the nearby dump', async () => {
  const { floodAdvice } = await import('../lib/flood.js');
  const text = floodAdvice({ d: 500, s: { n: 7 } });
  assert.match(text, /บ่อขยะ #7 500 ม\./);
  assert.doesNotMatch(text, /<br>/);
});
