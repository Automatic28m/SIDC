// Below this zoom the map shows one bubble per subdistrict; from it upwards, every site.
export const SPREAD_ZOOM = 12;

export const tambonOf = (address) => (String(address).match(/ต\.\s*([^\s]+)/) || [])[1] || 'ไม่ระบุ';
export const amphoeOf = (address) => (String(address).match(/อ\.\s*([^\s]+)/) || [])[1] || '';

export function groupByTambon(items) {
  const groups = new Map();
  for (const item of items) {
    const key = `${item.amphoe}|${item.tambon}`;
    if (!groups.has(key)) groups.set(key, { key, tambon: item.tambon, amphoe: item.amphoe, items: [] });
    groups.get(key).items.push(item);
  }
  return [...groups.values()].map((g) => ({
    ...g,
    lat: g.items.reduce((s, i) => s + i.lat, 0) / g.items.length,
    lon: g.items.reduce((s, i) => s + i.lon, 0) / g.items.length,
  }));
}
