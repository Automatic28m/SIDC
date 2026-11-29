# บ่อขยะใกล้บ้านฉัน ปราจีนบุรี (web app)

Next.js (JavaScript) and Tailwind CSS version of `Prachin Buri Data/village_check`, with water,
dump-site simulation and mocked AI features.

```bash
npm install
npm run dev     # http://localhost:3000
npm test
```

## What is real and what is simulated

| Part | Status |
|---|---|
| Dump sites, factories, waterways, villages, wells, population | Open data, see the sources card in the app |
| Rain and river level (ThaiWater), wind (Open-Meteo) | Fetched live by the browser |
| AI features (question answering, report intake, officer assistant, lab drafting, summaries) | **Mock**: rules in `lib/ai/mock.js`, no AI service and no API key |
| LINE, officer login, sending reports | Mock: records stay in the browser |
| Flood, drainage path, groundwater and plume layers | Screening estimates, **not calibrated or validated** |

## Simulations

| Simulation | Method | Main limits |
|---|---|---|
| Flood | Height Above Nearest Drainage on a 90 m grid made from Copernicus GLO-30 | No timing or depth; elevation includes trees and buildings |
| Drainage path | D8 routing with pit filling; mapped waterways lowered 10 m first | Flat land, dykes, culverts and gates are not represented |
| Leachate | Annual water balance: footprint x rain x infiltration share | Pile thickness is an assumption; rain, density and share are cited in `lib/assumptions.js` |
| Odour and smoke | Gaussian plume, neutral atmosphere | Relative outline only; emission rate unknown |
| Groundwater | Height above drainage as a proxy for shallow water table | No water table measurements; no transport modelled |

## Connecting a real AI service later

Replace `runMock` in `app/api/ai/[task]/route.js` with a provider call that returns the same
shapes. Keep the key on the server, check the user's role there, and keep a person approving
replies and lab results.

## Rebuilding the data

`scripts/build_data.py` writes `public/data/`. Its header lists the input files.

```bash
pip install numpy rasterio
python scripts/build_data.py "../Prachin Buri Data/village_check" /path/to/inputs
cd scripts && python -B test_terrain.py
```

## Map

MapLibre GL JS draws the map, with the OpenFreeMap street style, Esri imagery and AWS
terrain tiles for the 3D view. All three need an internet connection. The earlier Leaflet
map is still available by adding `?map=leaflet` to the address. `npm run dev` and
`npm run build` copy the MapLibre worker files into `public/vendor/` first.
