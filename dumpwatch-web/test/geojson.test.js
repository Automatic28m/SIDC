import test from 'node:test';
import assert from 'node:assert/strict';
import { lngLat, circleRing, paintCells } from '../lib/geojson.js';
import { distanceM } from '../lib/geo.js';

test('lngLat swaps the app order to the map order', () => {
  assert.deepEqual(lngLat([14.05, 101.37]), [101.37, 14.05]);
});

test('circleRing is a closed ring at the requested radius', () => {
  const ring = circleRing(14.05, 101.37, 1000);
  assert.deepEqual(ring[0], ring[ring.length - 1]);
  for (const [lon, lat] of ring) assert.ok(Math.abs(distanceM([14.05, 101.37], [lat, lon]) - 1000) < 10);
});

test('paintCells colours only cells at or below the water rise', () => {
  const pixels = new Uint8ClampedArray(4 * 4);
  pixels.fill(9);                                    // left over from an earlier slider position
  paintCells(pixels, Uint8Array.from([0, 20, 21, 255]), 2, [1, 2, 3, 255]);
  assert.deepEqual([...pixels], [1, 2, 3, 255, 1, 2, 3, 255, 0, 0, 0, 0, 0, 0, 0, 0]);
});
