// MapLibre runs part of its work in a web worker, which has to be served as a static file.
import { copyFileSync, mkdirSync } from 'node:fs';

mkdirSync('public/vendor/maplibre', { recursive: true });
for (const name of ['maplibre-gl-worker.mjs', 'maplibre-gl-shared.mjs']) {
  copyFileSync(`node_modules/maplibre-gl/dist/${name}`, `public/vendor/maplibre/${name}`);
}
