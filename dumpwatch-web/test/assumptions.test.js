import test from 'node:test';
import assert from 'node:assert/strict';
import { START, COVERS, withCover } from '../lib/assumptions.js';
import { leachate } from '../lib/sim.js';

const run = (form) => leachate({
  tonnes: Number(form.tonnes), rainMm: Number(form.rainMm), depthM: Number(form.depthM),
  density: Number(form.density), infiltration: COVERS[form.cover].infiltration,
});

test('the simulator starts from the sourced open-dump values', () => {
  assert.equal(START.cover, 'open');
  assert.equal(START.rainMm, '1561');          // TMD 1991-2020, Kabin Buri
  assert.equal(START.density, '0.3');          // PCD, open dumping
  assert.equal(Math.round(run(START).areaM2), 1667);
  assert.equal(Math.round(run(START).m3PerYear), 1431);
});

test('choosing the handling method sets its density and keeps the other inputs', () => {
  const typed = { ...START, tonnes: '5000', depthM: '3' };
  const compacted = withCover(typed, 'compacted');
  assert.deepEqual([compacted.cover, compacted.density, compacted.tonnes, compacted.depthM], ['compacted', '0.6', '5000', '3']);
  assert.equal(withCover(compacted, 'open').density, '0.3');
});
