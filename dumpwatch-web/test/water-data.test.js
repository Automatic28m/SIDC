import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { nearestWater } from '../lib/geo.js';

const load = (name) => JSON.parse(fs.readFileSync(new URL(`../public/data/${name}`, import.meta.url)));

test('waterways come from the map source only, with no hand-traced lines', () => {
  assert.deepEqual(load('water.json').filter((w) => w.t === 'traced'), []);
});

test('each dump distance to water matches the waterways that are shipped', () => {
  const water = load('water.json');
  for (const s of load('sites.json')) assert.ok(Math.abs(nearestWater(water, [s.lat, s.lon]).d - s.water) <= 2, `site ${s.n}: ${s.water}`);
});
