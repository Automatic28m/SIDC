import { inPolygon } from './geo.js';

const json = (name) => fetch(`/data/${name}`).then((r) => { if (!r.ok) throw new Error(name); return r.json(); });
const bytes = (name) => fetch(`/data/${name}`).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); });

export async function loadData() {
  const [sites, water, province, factories, villages, wells, meta, hand, flow, pop] = await Promise.all([
    ...['sites.json', 'water.json', 'province.json', 'factories.json', 'villages.json', 'wells.json', 'grid.json'].map(json),
    ...['hand.bin', 'flow.bin', 'pop.bin'].map(bytes),
  ]);
  return {
    sites, water, province, factories, villages, wells, meta,
    hand: new Uint8Array(hand), flow: new Uint8Array(flow), pop: new Uint16Array(pop),
    // coordinates outside the province are source errors or out of scope for a cropped map
    factoriesInside: factories.items.filter((f) => inPolygon(province, f.lat, f.lon)),
    factoriesMissing: Object.values(factories.missing).reduce((a, b) => a + b, 0),
  };
}
