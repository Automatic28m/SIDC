import test from 'node:test';
import assert from 'node:assert/strict';
import { runMock } from '../lib/ai/mock.js';

test('every mock reply says it is a mock', () => {
  assert.equal(runMock('ask', { question: 'ควัน', role: 'villager', labs: [] }).mock, true);
});

test('ask answers only from the knowledge base and cites sources', () => {
  const r = runMock('ask', { question: 'มีควันไฟ', role: 'villager', labs: [] });
  assert.ok(r.sources.length >= 1);
  const none = runMock('ask', { question: 'ราคาทองวันนี้', role: 'villager', labs: [] });
  assert.equal(none.sources.length, 0);
  assert.match(none.answer, /ไม่พบ/);
});

test('intake guesses the report type and asks for what is missing', () => {
  const r = runMock('intake', { text: 'ปลาตายในคลองเมื่อเช้า' });
  assert.equal(r.type, 'animal');
  assert.ok(r.missing.includes('place'));
});

test('triage shows its tool steps and leaves approval to a person', () => {
  const report = { id: 'a', type: 'health', lat: 14.12, lon: 101.79, seen: '2026-11-28T08:00' };
  const sites = [{ n: 7, name: 'x', lat: 14.121, lon: 101.791, tons: 7 }];
  const r = runMock('triage', { report, reports: [report], sites });
  assert.equal(r.priority, 'สูง');
  assert.ok(r.steps.length >= 2);
  assert.equal(r.needsApproval, true);
  assert.match(r.draft, /บ่อ #7/);
});

test('unknown task is rejected', () => {
  assert.throws(() => runMock('nope', {}), /unknown task/);
});
