// Helpers for MapLibre, which takes [lon, lat] while the rest of the app uses [lat, lon].
import { NO_DATA } from './sim.js';

export const lngLat = ([lat, lon]) => [lon, lat];

export function circleRing(lat, lon, radiusM, steps = 64) {
  const dLat = radiusM / 110570;
  const dLon = radiusM / (111320 * Math.cos((lat * Math.PI) / 180));
  const ring = [];
  for (let k = 0; k < steps; k++) {
    const a = (k / steps) * 2 * Math.PI;
    ring.push([lon + dLon * Math.cos(a), lat + dLat * Math.sin(a)]);
  }
  ring.push(ring[0]);
  return ring;
}

export const feature = (type, coordinates, properties = {}) => ({ type: 'Feature', properties, geometry: { type, coordinates } });
export const collection = (features = []) => ({ type: 'FeatureCollection', features });

// Writes the flood layer straight into an RGBA buffer, one pixel per grid cell.
export function paintCells(pixels, hand, riseM, colour) {
  pixels.fill(0);
  const limit = Math.round(riseM * 10);
  for (let i = 0; i < hand.length; i++) if (hand[i] !== NO_DATA && hand[i] <= limit) pixels.set(colour, i * 4);
}
