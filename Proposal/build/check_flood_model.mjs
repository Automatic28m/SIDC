// Section 3.4: run dumpwatch-web's own HAND and D8 data at the landfill and print the numbers.
// The landfill position comes from Industrial Waste/analysis/sites.local.json (git-ignored,
// ask the owner for it); it is not stored in the public repository.
// usage: node check_flood_model.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const APP = path.join(ROOT, 'dumpwatch-web');
const local = path.join(ROOT, 'Industrial Waste', 'analysis', 'sites.local.json');
if (!fs.existsSync(local)) { console.log('sites.local.json not found'); process.exit(1); }
const { landfill } = JSON.parse(fs.readFileSync(local, 'utf8'));
const { tracePath, cellAt, bearingTo } = await import(path.join(APP, 'lib', 'sim.js'));
const data = (f) => path.join(APP, 'public', 'data', f);
const meta = JSON.parse(fs.readFileSync(data('grid.json')));
const hand = new Uint8Array(fs.readFileSync(data('hand.bin')));
const flow = new Uint8Array(fs.readFileSync(data('flow.bin')));
const p = [landfill.lat, landfill.lon];
const t = tracePath(meta, flow, p, 10);
console.log('height above drainage (m):', hand[cellAt(meta, p[0], p[1])] / 10);
console.log('drainage bearing (deg):', bearingTo(p, t.path[t.path.length - 1]).toFixed(0));
for (const rise of [0.5, 1, 2]) {
  let n = 0, f = 0;
  for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
    if (Math.hypot(dy * 92, dx * 90) > 1000) continue;
    const j = cellAt(meta, p[0] + dy * meta.dy, p[1] + dx * meta.dx);
    if (j < 0 || hand[j] === 255) continue;
    n++; if (hand[j] <= rise * 10) f++;
  }
  console.log(`rise ${rise} m: ${(100 * f / n).toFixed(0)}% of the 1 km ring is low ground`);
}
