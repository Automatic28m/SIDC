# APIs and machine-readable services for waste and illegal dumping in Thailand (focus: Prachin Buri)

All live tests: 2026-11-28, about 19:00-19:10 ICT, small requests, generic User-Agent `waste-research-client/1.0`, no accounts or keys. "Tested" means observed in that session. A "Source" link on a test result is the URL that was requested.

## Key question 1: Catalogue of APIs (base URL, example, auth, format, limits, licence, freshness, waste content)

### Takeaway
The most useful waste content is on government CKAN portals (data.go.th, PCD, Prachin Buri provincial catalogue) as annual CSV tables, plus a factory-location table from the Ministry of Industry (last updated 2023). No tested open service gives live, point-level illegal-dumping reports for Prachin Buri; live data exist for satellite imagery, rain and river levels.

### Cited Findings

#### Summary table

| Service | Base URL | Auth | Format | Tested | Waste relevance |
|---|---|---|---|---|---|
| data.go.th CKAN | https://data.go.th/api/3/action/ | none observed (terms say key) | JSON, CSV | 200 | High |
| gdcatalog.go.th CKAN | https://gdcatalog.go.th/api/3/action/ | none | JSON | 200 | High (metadata) |
| PCD CKAN | https://pcd.gdcatalog.go.th/api/3/action/ | none | JSON, CSV | 200 | Very high |
| BMA CKAN | https://data.bangkok.go.th/api/3/action/ | none | JSON, CSV | 200 | Bangkok only |
| DGA opend gateway | https://opend.data.go.th/get-ckan/ | key | JSON | 401 | Same data |
| Ministry of Industry factories | data.go.th datastore, openapi.industry.go.th | none | JSON, CSV, HTML/RDF viewer | 200 | High |
| MOPH infectious-waste e-Manifest | https://e-manifest.anamai.moph.go.th/emanifest/api/v1/ | none | JSON | 200 | Low-medium |
| Traffy public share | https://publicapi.traffy.in.th/share/teamchadchart/ | none | JSON | 201 | Very low coverage in Prachin Buri |
| Traffy Exchange API | https://publicapi.traffy.in.th/exchange-api | username/password then JWT | JSON, CSV | spec only | Agency data |
| Earth Search STAC | https://earth-search.aws.element84.com/v1 | none | STAC, COG | 200/206 | Imagery |
| Planetary Computer STAC | https://planetarycomputer.microsoft.com/api/stac/v1 | none in test | STAC, COG | 200/206 | Radar imagery |
| Copernicus Data Space | https://stac.dataspace.copernicus.eu/v1 , https://catalogue.dataspace.copernicus.eu/odata/v1 | search none; download account | STAC, OData | 200 | Imagery |
| Overpass | https://overpass-api.de/api/interpreter | none | JSON | 200 after 502s | Empty for Prachin Buri waste tags |
| Nominatim | https://nominatim.openstreetmap.org | none | JSON | 200 | Reverse geocoding |
| ThaiWater | https://api-v3.thaiwater.net/api/v1/thaiwater30/public/ | none | JSON | 200 | Runoff risk |
| TMD observations | https://data.tmd.go.th/api/ | public demo uid/ukey worked | JSON | 200 | Rain |
| TMD NWP forecast | https://data.tmd.go.th/nwpapi/v1/ | token | JSON | 401 | Forecast |
| Open-Meteo | https://api.open-meteo.com , https://flood-api.open-meteo.com | none (non-commercial) | JSON | 200 | Rain, discharge |
| GISTDA gateway | https://api-gateway.gistda.or.th/api/2.0/resources/ | key | JSON | 407 | Flood, fire hotspots |
| NASA FIRMS | https://firms.modaps.eosdis.nasa.gov/api/ | free key | CSV | 400 | Fire hotspots |
| LINE Messaging API | https://api.line.me/v2/bot/ | channel access token | JSON | 401 | Alerts |
| HDX / geoBoundaries | https://data.humdata.org/api/3/ , https://www.geoboundaries.org/api/ | none | GeoJSON, SHP | 200 | Admin boundaries |

#### data.go.th / gdcatalog / DGA
- Example: `GET https://data.go.th/api/3/action/package_search?q=ขยะ&rows=10` returned 200, count 1,678 — [test](https://data.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=10)
- `datastore_search` (row-level JSON, with `q`, `filters`, `fields`, `limit`) works anonymously on resources with an active datastore — [test](https://data.go.th/api/3/action/datastore_search?resource_id=29e890ac-42d8-4cbd-bb02-3164093737df&limit=2)
- `datastore_search_sql` returned 403 "Access Denied" HTML — [test](https://data.go.th/api/3/action/datastore_search_sql)
- DGA conditions of use: API users register for an API key; maximum 1,000 requests per day per user; datasets fall under the DGA Open Government License; the provider may change limits or suspend the service without notice — [DGA Conditions of Use (2021)](https://data.go.th/uploads/page_images/2021-04-30-061647.317473Conditions-for-Use-of--Open-Government-Data-PortalEN28042021.pdf)
- `https://opend.data.go.th/get-ckan/package_search` returned 401 `{"message":"No API key found in request"}` — [test](https://opend.data.go.th/get-ckan/package_search?q=waste&rows=2)
- No `Access-Control-Allow-Origin` header was returned by data.go.th to a request with an `Origin` header — [test](https://data.go.th/api/3/action/package_search?rows=0)
- Per-dataset licence fields vary: "Open Data Common", "Creative Commons Attributions", "License not specified" — [test](https://data.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=10)

#### PCD (Pollution Control Department) CKAN, 51 datasets
- `package_search?rows=0` returned count 51 — [test](https://pcd.gdcatalog.go.th/api/3/action/package_search?rows=0)
- Disposal sites (`13_01_whm_waste_site`): yearly CSVs 2563-2568 (2020-2025); 2568 file last modified 2026-10-19; stated update frequency yearly; licence Open Data Common — [package](https://pcd.gdcatalog.go.th/api/3/action/package_show?id=cd31be87-632b-4940-bcd8-6ebd00e76c7c)
- 2568 file: 2,073 rows; columns `Number, Province, Disposal name, Address, Operator Name, Latitude, longitude, Rai, Ngan, Square Wa, Disposal Process, Waste Quatities (ton/day)`. Prachin Buri: 20 sites, all with coordinates, all "เทกอง" (open dumping), quantities summing to 340 t/day — [CSV 2568](https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/40c04fc0-fb76-4a0c-a652-f4d4f59b600b/download/disposal_site_2568.csv)
- Example Prachin Buri records (2566 resource, datastore): Prachin Buri town municipality site, Non Hom sub-district, 14.0805, 101.4817, 191 rai, open dumping — [datastore query](https://pcd.gdcatalog.go.th/api/3/action/datastore_search?resource_id=29e890ac-42d8-4cbd-bb02-3164093737df&limit=3&q=%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5)
- Waste generated by province 2568: Prachin Buri value 493.00 — [CSV](https://pcd.gdcatalog.go.th/dataset/506db4fa-ec62-41f2-834b-4cf4566a1ce3/resource/602fd09c-a9a7-4cbe-b25c-a389d01d6bad/download/province_waste_generated_2568.csv)
- Improperly disposed waste 2568: Prachin Buri 353.00 — [CSV](https://pcd.gdcatalog.go.th/dataset/28fb0971-97f5-42bf-8336-8a0d9b9c669d/resource/c71f1ee7-c988-422a-b860-d4d615721bb3/download/province_waste_disposal_illegal_2568.csv)
- Residual accumulated waste 2568: Prachin Buri 349,139.84 — [CSV](https://pcd.gdcatalog.go.th/dataset/6cd4706e-c87c-404e-bcba-a156ab5ad619/resource/b4ce14d1-3662-4726-a534-56c01536f960/download/province_residual_waste_2568.csv)
- Pollution complaints by province 2568 (aggregate only): Prachin Buri 3 complaints (0.39%); Odor 2, Dust/Smoke 3, Solid Waste/Sewage 0, Hazardous Waste 0 — [CSV](https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/13e9d79d-506c-4941-b292-5f4b10342cc2/download/complain-2568.csv)
- Automatic water-quality stations on the Prachin Buri river (`11_04_awq_prachin_buri`): 2568 CSVs for Kabin Buri, Mueang Prachin, Wat Hua Phai, Si Maha Phot; columns include pH, DO, EC, Temp, Turb, BOD, COD, TotalNH3, Salinity. Kabin Buri file: 11,534 hourly-style rows, 1 Jan to 22 Sep 2568 (2025) — [CSV](https://pcd.gdcatalog.go.th/dataset/626c0b2d-9b1e-4e4f-ab64-9867aefbc83b/resource/1e90975d-9b15-4801-8cbf-7a7f95d24724/download/kabin_buri_68.csv)

#### Prachin Buri provincial catalogue
- Waste complaint counts (files named ปี,จำนวนเรื่องร้องเรียน): 2564: 1, 2565: 1, 2566: 0, 2567: 0, 2568: 0. File is CP874/TIS-620 encoded, not UTF-8 — [CSV](https://prachinburi.gdcatalog.go.th/dataset/9b6bb087-a6ec-410b-8196-6ba0d523de6a/resource/173fafe1-b5c1-47ff-a038-39e2cd1c4485/download/untitled.csv)
- Waste generated (t/day) by eastern province and year, UTF-8; Prachin Buri 2561: 520.09 — [CSV](https://prachinburi.gdcatalog.go.th/dataset/bf276d39-117f-49be-a0d7-637e67733e1d/resource/d4449aa0-8a83-415c-80f3-b83efa586d6b/download/untitled.csv)

#### Industrial works / factories
- Dataset `ops_13_04` "ที่ตั้งประกอบกิจการโรงงาน" (Office of the Permanent Secretary, Ministry of Industry): regional CSVs with active datastore; resources last modified April 2023; stated frequency "real time"; licence Open Data Common — [package](https://data.go.th/api/3/action/package_show?id=ops_13_04)
- Eastern region resource `ea528109-ad46-401d-8b38-b928cfa232b2`: fields include `DISPFACREG` (registration number embedding factory type), `FNAME`, `OBJECT`, `STATUS`, `FTUMNAME`, `FAMPNAME`, `LAT`, `LNG`, `Last_update`. The table also has `ONAME` (operator name, which can be a private individual) — [datastore](https://data.go.th/api/3/action/datastore_search?resource_id=ea528109-ad46-401d-8b38-b928cfa232b2&limit=1)
- Prachin Buri filter (`filters={"FPROVNAME":"ปราจีนบุรี"}`, fields limited to registration, status, date): 485 factories, 482 operating, 3 paused; latest `Last_update` 2023-04-18. Parsing the type code from `DISPFACREG`: type 101: 9, type 105: 27, type 106: 14 — [datastore](https://data.go.th/api/3/action/datastore_search?resource_id=ea528109-ad46-401d-8b38-b928cfa232b2&filters=%7B%22FPROVNAME%22%3A%22%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5%22%7D&fields=DISPFACREG,STATUS,Last_update&limit=2000)
- `https://openapi.industry.go.th/gdcatalog/Business_Location_RDF.php` returns 200 but as a paged HTML "RDF/XML Viewer" page, not raw RDF — [test](https://openapi.industry.go.th/gdcatalog/Business_Location_RDF.php)
- Factory types 105 and 106 are the subject of Ministry of Industry waste-handling inspections (news reporting) — [Post Today](https://www.posttoday.com/smart-city/752148)
- DIW waste-movement permits (กอ.1/กอ.2) are handled in an e-waste system documented for operators and officers; no public API was found in the search — [DIW document](https://e-waste.diw.go.th/waste/_document/doc.pdf)

#### MOPH infectious-waste e-Manifest
- `GET .../emanifest_report/usesage_amount?budget_year=2568&type=01` returned 200 JSON; fields `Year, Domain, Province_code, changwatname, hos_type, total, result, date_update` (date_update 2026-11-28). Counts of facilities using the system, not waste locations — [test](https://e-manifest.anamai.moph.go.th/emanifest/api/v1/emanifest_report/usesage_amount?budget_year=2568&type=01)

#### Citizen reporting (Traffy Fondue)
- Public share search with `province=ปราจีนบุรี&limit=1` returned HTTP 201, `total` 1. Fields: `type, org, description, ticket_id, coords, photo_url, after_photo, address, timestamp, problem_type_abdul, star, count_reopen, note, state, last_activity`. The one ticket is road/traffic (not waste), dated 2025-10-28. CORS `*` — [test](https://publicapi.traffy.in.th/share/teamchadchart/search?limit=1&province=%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5)
- `https://publicapi.traffy.in.th/teamchadchart-stat-api/geojson/v1` returned 404 — [test](https://publicapi.traffy.in.th/teamchadchart-stat-api/geojson/v1)
- Exchange API (OpenAPI 3.0.3): endpoints include `/get-auth/v1` (username/password to JWT), `/get-issues/v2` (own organisation by default; `all` capped at 5,000), `/download-issues/v2` (CSV), `/get-org-list/v1`, `/get-type-list/v2`, `/new-issue/v1`, `/update-issue/v1` — [spec](https://exchange.traffy.in.th/openapi.yaml)
- Spec terms: data are raw and uncensored, re-users must comply with PDPA and mask personal data before publishing, and the user of the data carries legal responsibility — [spec](https://exchange.traffy.in.th/openapi.yaml)

#### Satellite imagery
- Earth Search: `POST /v1/search` collection `sentinel-2-l2a`, bbox 101.2,13.7,102.1,14.5: 200, 3,744 matches; newest scenes 2026-11-28 (cloud 44.8% and 26.3%); CORS `*` — [API](https://earth-search.aws.element84.com/v1)
- A 1 KB range read of the red-band COG on AWS returned 206 without credentials — [API](https://earth-search.aws.element84.com/v1/search)
- Earth Search labels the collection licence "proprietary", linking to the Sentinel Data Legal Notice — [collection](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a)
- Planetary Computer: `POST /api/stac/v1/search` collection `sentinel-1-rtc`: 200; newest scenes 2026-11-24 and 2026-11-21; assets `vv`, `vh`. Unsigned asset read 409; anonymous `/api/sas/v1/sign` 200; signed 1 KB read 206 — [API](https://planetarycomputer.microsoft.com/api/stac/v1)
- The `sentinel-1-rtc` collection metadata says licence CC-BY-4.0 and `msft:requires_account: true` — [collection](https://planetarycomputer.microsoft.com/api/stac/v1/collections/sentinel-1-rtc); contradicted in practice by the anonymous signed read above
- Copernicus STAC and OData searches returned 200 anonymously; latest Sentinel-2 L1C over Prachin Buri town was sensed 2026-11-28 03:41 UTC and published 08:14 UTC. STAC asset hrefs are `s3://eodata/...` — [STAC](https://stac.dataspace.copernicus.eu/v1/search?collections=sentinel-2-l2a&bbox=101.2,13.7,102.1,14.5&limit=1), [OData](https://catalogue.dataspace.copernicus.eu/odata/v1/Products)
- Copernicus general-user quotas: Sentinel Hub 10,000 requests and 10,000 processing units per month (300/min); 50,000 direct COG requests per month; 12 TB per rolling 30 days; 4 concurrent connections; access tokens last 10 minutes — [Quotas](https://documentation.dataspace.copernicus.eu/Quotas.html)

#### OpenStreetMap
- Overpass main instance returned 502 "at capacity" several times, then 200 (about 37-40 s). Mirrors tried once: maps.mail.ru 504; overpass.private.coffee timed out at 60 s — [endpoint](https://overpass-api.de/api/interpreter)
- Query for `landuse=landfill` or `amenity~waste_transfer_station|recycling|waste_disposal` in bbox 13.7,101.2,14.5,102.1: 0 elements. Sanity check in the same bbox: 106 `amenity=fuel`. A wider bbox 13.0,100.3,14.6,102.2 had 20 `landuse=landfill` — [endpoint](https://overpass-api.de/api/interpreter)
- Guideline: about 10,000 requests/day and under 1 GB/day; 429 for rate limit, 504 for resource limit — [Overpass commons](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html)
- OSM data are ODbL (stated in each response) — [endpoint](https://overpass-api.de/api/interpreter)
- Nominatim reverse geocode of 14.0509,101.3716 returned 200 with Thai address — [test](https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=14.0509&lon=101.3716&accept-language=th). Policy: max 1 request/s for the whole application, identifying User-Agent/Referer, caching, no auto-complete or systematic queries, attribution — [policy](https://operations.osmfoundation.org/policies/nominatim/)

#### Weather and hydrology
- ThaiWater `rain_24h?province_code=25`: 200, 41 Prachin Buri stations with coordinates, `rain_24h`, `rain_1h`, timestamp 2026-11-28 18:00 — [test](https://api-v3.thaiwater.net/api/v1/thaiwater30/public/rain_24h?province_code=25)
- ThaiWater `waterlevel_load?province_code=25`: 200, 12 stations; `waterlevel_msl`, `storage_percent`, `situation_level`, bank levels, `river_name`; same timestamp; CORS echoes the request origin — [test](https://api-v3.thaiwater.net/api/v1/thaiwater30/public/waterlevel_load?province_code=25)
- ThaiWater `thailand_main` also returned 200 but is about 11 MB; avoid calling it from a browser — [test](https://api-v3.thaiwater.net/api/v1/thaiwater30/public/thailand_main)
- ThaiWater publishes API definitions for monitoring stations and large reservoirs on its standards site — [standard](https://standard.thaiwater.net/?p=6830)
- TMD `WeatherToday/V2/?uid=api&ukey=api12345&format=json`: 200, 128 stations including PRACHIN BURI and KABIN BURI, observation 2026-11-28 07:00 — [test](https://data.tmd.go.th/api/WeatherToday/V2/?uid=api&ukey=api12345&format=json)
- TMD NWP forecast without token: 401 `Unauthenticated`; response header `x-ratelimit-limit: 60` — [test](https://data.tmd.go.th/nwpapi/v1/forecast/location/hourly/at?lat=14.05&lon=101.37)
- Open-Meteo forecast and flood APIs: 200; example returned 0.00 mm precipitation for 28-30 Nov and river discharge 0.37 m³/s at 14.05,101.37 — [forecast](https://api.open-meteo.com/v1/forecast?latitude=14.05&longitude=101.37&daily=precipitation_sum&forecast_days=3&timezone=Asia%2FBangkok), [flood](https://flood-api.open-meteo.com/v1/flood?latitude=14.05&longitude=101.37&daily=river_discharge&forecast_days=3)
- Open-Meteo free tier: non-commercial only; under 10,000 calls/day, 5,000/hour, 600/minute, 300,000/month; CC-BY 4.0 — [terms](https://open-meteo.com/en/terms)

#### GISTDA and NASA FIRMS (brief re-check)
- GISTDA gateway `features/flood/1day` and `features/viirs/1day`: 407 `Authentication Required` — [test](https://api-gateway.gistda.or.th/api/2.0/resources/features/flood/1day?limit=1)
- FIRMS area API with a dummy key: 400 `Invalid MAP_KEY.` — [test](https://firms.modaps.eosdis.nasa.gov/api/area/csv/NOKEY/VIIRS_SNPP_NRT/101.2,13.7,102.1,14.5/1)
- FIRMS key is free by email; 5,000 transactions per 10 minutes — [MAP_KEY](https://firms.modaps.eosdis.nasa.gov/api/map_key/)

#### Boundaries
- HDX `cod-ab-tha`: GeoJSON, SHP, GDB, XLSX downloads; CC BY-IGO; metadata modified 2026-11-23; expected update yearly — [API](https://data.humdata.org/api/3/action/package_show?id=cod-ab-tha)
- geoBoundaries THA ADM2: 928 districts, source Royal Thai Survey Department / OCHA, boundary year 2019, CC BY 3.0 IGO — [API](https://www.geoboundaries.org/api/current/gbOpen/THA/ADM2/)
- A community repository of Thai GIS layers is reachable — [OpenGISData-Thailand](https://raw.githubusercontent.com/chingchai/OpenGISData-Thailand/master/README.md)
- gdcatalog search `ขอบเขตการปกครอง ตำบล` returned only 4 results, the only boundary files seen being Uttaradit province GeoJSON — [test](https://gdcatalog.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%AD%E0%B8%9A%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9B%E0%B8%81%E0%B8%84%E0%B8%A3%E0%B8%AD%E0%B8%87+%E0%B8%95%E0%B8%B3%E0%B8%9A%E0%B8%A5&rows=6)

#### LINE Messaging API (alerts)
- `POST https://api.line.me/v2/bot/message/push` without a token: 401 "Authorization header required ... Bearer" — [endpoint](https://api.line.me/v2/bot/message/push)
- Push, multicast, broadcast and narrowcast count toward the monthly quota; reply messages do not; over-quota sends return an error. The page cites a Communication Plan with up to 200 free messages/month — [pricing](https://developers.line.biz/en/docs/messaging-api/pricing/)
- Rate limits per channel: push 2,000 req/s, multicast 200 req/s, broadcast 60 req/hour (the last value should be re-verified; page layout was ambiguous to the extraction) — [reference](https://developers.line.biz/en/reference/messaging-api/nojs/)
- Thailand plan figures from secondary sources: free about 300 messages/month; Basic 1,280 THB for 15,000; Pro 1,780 THB for 35,000, excluding VAT — [SleekFlow](https://sleekflow.io/blog/line-business-account-set-up), [True](https://business.true.th/en/solutions/line-business-solution)
- A secondary article reports that from 1 February 2027 Thai LINE OA accounts get 25,000 free Reply API messages/month, with paid arrangement above that (announced 30 October 2026) — [Relevant Audience](https://www.relevantaudience.com/social-media-marketing/line-reply-api-25000-free-messages-agency-global-platform/)
- LINE Notify ended on 31 March 2025; the Messaging API is the stated replacement — [LINE developers](https://developers.line.biz/en/news/tags/end-of-life/1/)

### Inferences
- The PCD "illegal/improper disposal" and "generated" figures (353 and 493 for Prachin Buri) are probably tonnes per day, and the residual figure tonnes; the CSV headers give no unit. About 72% of generation would then be improperly disposed.
- "waste_disposal_illegal" is PCD's measure of improperly managed municipal waste, not a count of illegal-dumping incidents.
- Factory types 101, 105 and 106 (waste treatment, sorting/landfill, recycling) are a usable "licensed waste handler" layer (51 in Prachin Buri), but the list dates from April 2023 and should be labelled as such.
- Do not ingest or display `ONAME` from the factory table (personal data); request only needed columns with `fields=`.
- data.go.th works without a key today, but the published terms require registration; a production app should register and cache, and call from a server (no CORS header observed).
- Zero OSM waste features and one Traffy ticket mean the app cannot rely on existing crowd data for Prachin Buri; it would need to collect its own reports.
- Optical imagery was same-day but cloudy; radar (Sentinel-1) is the cloud-independent complement. Neither Sentinel resolution (about 10 m) is likely to detect small roadside dumps.
- Traffy's public share endpoint is not in the published Exchange API spec, so it should be treated as unsupported.

### Gaps
- GISTDA key registration, terms and rate limits: no official page found.
- ThaiWater API v3 terms of use, licence and rate limits: none found.
- TMD terms and rate limits for the observation API: none found. The demo uid/ukey may not be intended for production.
- Traffy rate limits and licence for the public share endpoint; how to obtain Exchange API credentials: not found.
- No DIW public API for waste manifests, hazardous-waste movements or violations was found. A data.go.th filter `organization:department-of-industrial-works` returned 0 (the slug may be wrong).
- DOPA: no official boundary API was identified or tested.
- LDD: only the portal page https://eis.ldd.go.th/lddeis/ was reached (200); no land-use API/WMS was verified. A gdcatalog search for Prachin Buri land use returned one unrelated soil-suitability table.
- Earth Search rate limits and Planetary Computer rate limits/terms of service were not researched.
- LINE Thailand official price page was not read; webhook and quota-check endpoints were not tested.
- Other citizen channels (PCD 1650, government 1111 hotline, DIW complaint channels): no API searched in depth or found.

## Key question 2: Which work anonymously right now?

### Takeaway
CKAN portals, ThaiWater, Open-Meteo, TMD observations (demo key), STAC searches, imagery reads, boundaries and the Traffy share search all work without signup. DGA's gateway, GISTDA, FIRMS, TMD forecast, LINE and Traffy Exchange need credentials.

### Cited Findings

| Request | Status | What came back |
|---|---|---|
| [data.go.th package_search ขยะ](https://data.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=10) | 200 | count 1,678 |
| [gdcatalog package_search ขยะ](https://gdcatalog.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=10) | 200 | count 1,077 |
| [BMA package_search ขยะ](https://data.bangkok.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=5) | 200 | count 39 |
| [PCD package_search](https://pcd.gdcatalog.go.th/api/3/action/package_search?rows=0) | 200 | count 51 |
| [data.go.th datastore_search](https://data.go.th/api/3/action/datastore_search?resource_id=29e890ac-42d8-4cbd-bb02-3164093737df&limit=2) | 200 | JSON records |
| [datastore_search_sql](https://data.go.th/api/3/action/datastore_search_sql) | 403 | blocked |
| [opend.data.go.th](https://opend.data.go.th/get-ckan/package_search?q=waste&rows=2) | 401 | no API key |
| [e-Manifest](https://e-manifest.anamai.moph.go.th/emanifest/api/v1/emanifest_report/usesage_amount?budget_year=2568&type=01) | 200 | JSON, 19 KB |
| [Traffy share search](https://publicapi.traffy.in.th/share/teamchadchart/search?limit=1&province=%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5) | 201 | total 1 |
| [Earth Search](https://earth-search.aws.element84.com/v1) | 200, asset 206 | 3,744 S2 matches |
| [Planetary Computer](https://planetarycomputer.microsoft.com/api/stac/v1) | 200, signed asset 206 | S1 RTC scenes |
| [Copernicus STAC](https://stac.dataspace.copernicus.eu/v1/search?collections=sentinel-2-l2a&bbox=101.2,13.7,102.1,14.5&limit=1) | 200 | search only tested |
| [Overpass](https://overpass-api.de/api/interpreter) | 502 then 200 | intermittent |
| [Nominatim](https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=14.0509&lon=101.3716&accept-language=th) | 200 | Thai address |
| [ThaiWater rain](https://api-v3.thaiwater.net/api/v1/thaiwater30/public/rain_24h?province_code=25) | 200 | 41 stations |
| [ThaiWater water level](https://api-v3.thaiwater.net/api/v1/thaiwater30/public/waterlevel_load?province_code=25) | 200 | 12 stations |
| [TMD WeatherToday](https://data.tmd.go.th/api/WeatherToday/V2/?uid=api&ukey=api12345&format=json) | 200 | 128 stations |
| [TMD NWP](https://data.tmd.go.th/nwpapi/v1/forecast/location/hourly/at?lat=14.05&lon=101.37) | 401 | token needed |
| [Open-Meteo](https://api.open-meteo.com/v1/forecast?latitude=14.05&longitude=101.37&daily=precipitation_sum&forecast_days=3&timezone=Asia%2FBangkok) | 200 | rain forecast |
| [GISTDA](https://api-gateway.gistda.or.th/api/2.0/resources/features/flood/1day?limit=1) | 407 | key needed |
| [FIRMS](https://firms.modaps.eosdis.nasa.gov/api/area/csv/NOKEY/VIIRS_SNPP_NRT/101.2,13.7,102.1,14.5/1) | 400 | invalid key |
| [LINE push](https://api.line.me/v2/bot/message/push) | 401 | token needed |
| [HDX](https://data.humdata.org/api/3/action/package_show?id=cod-ab-tha) | 200 | download URLs |
| [geoBoundaries](https://www.geoboundaries.org/api/current/gbOpen/THA/ADM2/) | 200 | metadata JSON |

### Inferences
- A keyless prototype is feasible using PCD CSVs, ThaiWater, Open-Meteo (non-commercial), Earth Search and HDX boundaries; keys would be needed for LINE alerts and GISTDA/FIRMS hotspots.
- Overpass should be queried once and cached, not called per page view.

### Gaps
- Anonymous success is a single-session observation; none of these tests shows reliability or sustained rate limits.
- Imagery full-file download from Copernicus was not tested (account required for tokens per the quota page context).

## Key question 3: Does CKAN package_search work for ขยะ, กากอุตสาหกรรม, waste? Most relevant datasets

### Takeaway
Yes, on data.go.th, gdcatalog.go.th, the PCD portal and BMA. Results are mostly small provincial annual tables; the most valuable are PCD's national tables and the factory-location dataset. A search for illegal dumping (ลักลอบทิ้ง) finds essentially nothing usable.

### Cited Findings

#### Result counts

| Query | Portal | Count |
|---|---|---|
| ขยะ | data.go.th / gdcatalog | 1,678 / 1,077 |
| กากอุตสาหกรรม | data.go.th / gdcatalog | 45 / 24 |
| waste | data.go.th | 203 |
| ขยะ ปราจีนบุรี | data.go.th / gdcatalog | 34 / 22 |
| สถานที่กำจัดขยะมูลฝอย | data.go.th | 117 |
| ลักลอบทิ้ง | data.go.th | 3 |
| โรงงาน ปราจีนบุรี | data.go.th | 2 |
| กรมโรงงานอุตสาหกรรม ของเสีย | data.go.th | 21 |
| ปราจีนบุรี กากของเสีย | data.go.th | 0 |
| โรงงาน ลำดับที่ 105 106 | gdcatalog | 0 |

Source: [data.go.th package_search](https://data.go.th/api/3/action/package_search), [gdcatalog package_search](https://gdcatalog.go.th/api/3/action/package_search) (tested 2026-11-28).

- The three ลักลอบทิ้ง hits are an infectious-waste e-Manifest dataset, Rayong accumulated waste, and Si Sa Ket improperly disposed waste; none is a list of dumping incidents — [search](https://data.go.th/api/3/action/package_search?q=%E0%B8%A5%E0%B8%B1%E0%B8%81%E0%B8%A5%E0%B8%AD%E0%B8%9A%E0%B8%97%E0%B8%B4%E0%B9%89%E0%B8%87)

#### National datasets (most relevant)
- Disposal sites (PCD) — [CSV 2568](https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/40c04fc0-fb76-4a0c-a652-f4d4f59b600b/download/disposal_site_2568.csv), [CSV 2567](https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/2bf8e755-0a31-4e34-b224-814566c11334/download/landfill2567.csv)
- Generated / improperly disposed / residual waste by province: PCD ids `13_07_whm_waste_house_generate_prov`, `13_10_whm_waste_house_dis_illegal`, `13_11_whm_waste_house_accumulate` (resource URLs in key question 1); updated Aug 2026 — [PCD list](https://pcd.gdcatalog.go.th/api/3/action/package_search?rows=60)
- Complaints and pollution sources `15_01_cps_complain`; updated July 2026 — [CSV 2568](https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/13e9d79d-506c-4941-b292-5f4b10342cc2/download/complain-2568.csv)
- Community hazardous waste `13_02`, `13_03`, `13_04`, `13_12`; updated June 2026 — [PCD list](https://pcd.gdcatalog.go.th/api/3/action/package_search?rows=60)
- Waste generation rate per person — [CSV](https://pcd.gdcatalog.go.th/dataset/774492a6-cbe2-4aad-bf95-5597ba9971dd/resource/ff63c3e1-c7a0-4ba7-995e-1ae4ed012da5/download/wasterateperperson.csv)
- Factory locations, eastern region — [CSV](https://industry.gdcatalog.go.th/dataset/a4e85b60-3fd5-4c50-9450-5e139cb1b0e1/resource/ea528109-ad46-401d-8b38-b928cfa232b2/download/eastern.csv) (contains operator names; not downloaded in full)

#### Prachin Buri datasets (provincial office, modified Sep-Oct 2026)
- Waste generated — [CSV](https://prachinburi.gdcatalog.go.th/dataset/bf276d39-117f-49be-a0d7-637e67733e1d/resource/d4449aa0-8a83-415c-80f3-b83efa586d6b/download/untitled.csv)
- Annual waste disposal quantity — [CSV](https://prachinburi.gdcatalog.go.th/dataset/f8fcda39-b602-42a9-8bdb-d9bc72cc84ea/resource/b3e6abf4-90a0-4247-9d13-ae42ea5066c6/download/untitled.csv)
- Sanitary disposal sites — [CSV](https://prachinburi.gdcatalog.go.th/dataset/f098d063-5e79-4e0d-9578-9062d99795e7/resource/1ab17be8-848c-44d2-b211-0fb815577a14/download/untitled.csv)
- Number of disposal sites — [CSV](https://prachinburi.gdcatalog.go.th/dataset/3e3ad83d-e35a-43dc-9532-1894be147352/resource/92e88002-a5e8-4d0d-84ec-f4f912b1150e/download/untitled.csv)
- Waste complaints count — [CSV](https://prachinburi.gdcatalog.go.th/dataset/9b6bb087-a6ec-410b-8196-6ba0d523de6a/resource/173fafe1-b5c1-47ff-a038-39e2cd1c4485/download/untitled.csv)
- Local governments with / without collection service — [with](https://prachinburi.gdcatalog.go.th/dataset/dd89719b-2aa6-4dbc-9a0a-3a00f6e6d4a8/resource/a961d443-b406-4125-a0ba-534b883f5615/download/untitled.csv), [without](https://prachinburi.gdcatalog.go.th/dataset/c42556c8-7e3a-4cfa-a947-ff163fd44452/resource/71cff1e7-da78-4e36-ac6e-fb5cda9a40cc/download/untitled.csv)
- Number of industrial factories — [CSV](https://prachinburi.gdcatalog.go.th/dataset/8d13fa51-6110-49eb-8977-1377acb4a0d0/resource/b9228f1d-c8b0-4f20-8cde-cdb163d32e28/download/untitled.csv)

#### Industrial waste tables from other provinces (neighbouring or useful as models)
- Sa Kaeo (borders Prachin Buri): industrial waste generated and disposed — [generated](https://sakaeo.gdcatalog.go.th/dataset/7ca6c36c-5da0-4ef0-9922-6587f00ca8e7/resource/42bdb878-8d9b-4df9-bb9c-5ee0dffaed52/download/dataset_11_03.csv), [disposed](https://sakaeo.gdcatalog.go.th/dataset/a4a77ef9-8823-473d-b3c4-83c50af8c65a/resource/1c265015-408d-46d1-903e-884e047a1998/download/dataset_11_05.csv)
- Lop Buri (hazardous / non-hazardous) — [non-hazardous](https://lopburi.gdcatalog.go.th/dataset/2d4b3f17-85df-4c87-8b82-5056c35fd74c/resource/0ac603cc-5580-4179-b58b-831abe50204f/download/raffle-non-d.csv), [hazardous](https://lopburi.gdcatalog.go.th/dataset/2d4b3f17-85df-4c87-8b82-5056c35fd74c/resource/79c73282-7f95-41f7-aefd-da41cbcb115a/download/raffle-dangerous.csv)
- Saraburi — [CSV](https://saraburi.gdcatalog.go.th/dataset/d866f3c2-4ca0-4619-96b6-2454186d60d2/resource/5ca6bed2-f2e4-4736-953b-f59930dfe5bc/download/industrial-waste.csv)
- NSO StatHub series on industrial waste notified for receipt, linked from a Nonthaburi catalogue entry (not tested) — [StatHub](https://stathub.nso.go.th/vis?tm=%E0%B8%81%E0%B8%B2%E0%B8%81%E0%B8%AD%E0%B8%B8%E0%B8%95%E0%B8%AA%E0%B8%B2%E0%B8%AB%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1&df[ds]=ds-stathub-release&df[id]=DF_21DI_WASTE_RCV&df[ag]=TNSO&df[vs]=1.0)

#### Bangkok (not relevant to Prachin Buri, shows what a rich city portal offers)
- Public bin GPS points — [CSV](https://data.bangkok.go.th/dataset/a0747b8e-8c0b-4965-937d-53c900b73708/resource/3c0c78f6-1337-4ca7-9366-5d9046be7f47/download/env_gps_bin.csv)

### Inferences
- Provincial files have inconsistent names (`untitled.csv`), encodings (CP874 and UTF-8) and schemas, so an app should ingest selected files with per-file handling rather than rely on live search.
- Official complaint counts near zero (provincial waste complaints 0 in 2566-2568; PCD 2568 solid-waste complaints 0) more likely reflect limited reporting channels or recording than an absence of dumping. The two sources may cover different complaint channels.
- The modification date of catalogue metadata is not the data year; check the year column or filename.

### Gaps
- Not every listed Prachin Buri file was opened; the year coverage of the unopened ones is unverified.
- Only the first 5-10 hits per query were reviewed; there may be further relevant datasets.
- No dataset with point-level illegal-dumping incidents or industrial-waste transport records for Prachin Buri was found.
