# Industrial and hazardous waste data in Thailand (focus: Prachin Buri and the eastern region)

Research date: 2026-11-28. Thai years: 2560 = 2017, 2565 = 2022, 2568 = 2025, 2569 = 2026.

Verification tags: **[DL]** file downloaded and opened; **[API]** catalogue metadata and URL read via CKAN API, file not opened; **[PAGE]** page fetched; **[SUMMARY]** seen only in search-result summaries, re-check before citing; **[BLOCKED]** site refused or failed.

## Key question 1: What can be downloaded (publisher, URL, format, years, geography, columns, coordinates, licence, update, login)

### Takeaway
Open, no-login CSV/XLSX exists for waste-processing factory registers, a few provincial waste tonnage tables, PCD complaints, community hazardous waste and Customs imports. No downloadable manifest/transport data, illegal-dumping incident register or enforcement register was found, and none of the files opened has coordinates.

All CKAN downloads below needed no login. Coordinates: none in any file whose header was read.

### Cited Findings

**A. DIW's own CKAN (diw-dataset.diw.go.th), licence "Open Data Common"** (newer than the already known gdcatalog copy of the 101/105/106 list)

| Dataset | Direct file | Detail |
|---|---|---|
| Waste-handling factories, types 101/105/106 **[DL]** | [CSV](https://diw-dataset.diw.go.th/dataset/2271d6e9-cac4-4473-bf2b-e948b4ea2d36/resource/9293297a-0e6f-45d4-847d-4c5cb3bf9abf/download/factype101-105-106.csv) ([page](https://diw-dataset.diw.go.th/dataset/factype101-105-106)) | 2,944 rows, national, updated 2026-11-11, declared monthly, down to tambon. Columns: old registration no., fid, type code, type name, class, licence year, factory name, activity, address no., moo, soi, road, tambon, amphoe, province, postcode, capital (M baht), workers, horsepower |
| Factories in Chon Buri, Rayong, Chachoengsao (EEC) **[DL]** | [XLSX](https://diw-dataset.diw.go.th/dataset/0e396901-f467-48f9-98a4-9f8642508644/resource/08cd67da-127d-4c23-97fa-dc98ad6863d6/download/fac-eec-class3.xlsx) | 8,335 rows, same columns, 2026-11-11, monthly. Server labels it text/csv but it is XLSX. Does not include Prachin Buri |
| All class-3 factories **[API]** | [CSV](https://diw-dataset.diw.go.th/dataset/2d778482-a081-4b1e-9803-89e35523c50c/resource/326c8b48-1b0a-4e0e-8eca-4da485abd170/download/factype3.csv) | National, 2026-11-11, monthly, tambon level (waste generators) |
| Chemical use in factories by province **[DL]** | [CSV](https://diw-dataset.diw.go.th/dataset/9f7d6b85-9756-41ba-bc30-56be4f48070a/resource/b2bc63fb-0d12-4966-9c37-94ea7dddae33/download/untitled.csv), [XLSX](https://diw-dataset.diw.go.th/dataset/9f7d6b85-9756-41ba-bc30-56be4f48070a/resource/a83613a1-4629-49bc-8865-d1b17df2a20d/download/untitled.xlsx) | 655 rows: province, industry group no., group name, annual use. No year column. Posted 2026-05-21, yearly. Prachin Buri has 19 rows |

DIW 101/105/106 counts computed from the 2026-11-11 CSV ([source](https://diw-dataset.diw.go.th/dataset/factype101-105-106)):

| Province | 101 | 105 | 106 | Total |
|---|---|---|---|---|
| Chon Buri | 12 | 299 | 112 | 423 |
| Chachoengsao | 2 | 129 | 132 | 263 |
| Rayong | 12 | 143 | 87 | 242 |
| Prachin Buri | 13 | 84 | 71 | 168 |
| Sa Kaeo | 1 | 6 | 10 | 17 |
| Chanthaburi | 1 | 4 | 1 | 6 |
| Nakhon Nayok | 0 | 4 | 0 | 4 |
| Trat | 0 | 0 | 0 | 0 |

**B. Prachin Buri provincial catalogue (prachinburi.gdcatalog.go.th), "Open Data Common"**

| Dataset | Direct file | Detail |
|---|---|---|
| Industrial waste generated **[DL]** | [CSV](https://prachinburi.gdcatalog.go.th/dataset/bd524182-1dda-44b8-a108-6182384428f0/resource/f23d387a-7164-4fb9-add1-e50a56a69ca2/download/untitled.csv) | 28 rows, 2565-2568 x 7 districts; year, district, tonnes, source (provincial industry office); modified 2026-09-23 |
| Industrial waste disposed **[DL]** | [CSV](https://prachinburi.gdcatalog.go.th/dataset/62a0a7a5-9fb3-4fba-bed6-4e3f75458518/resource/6f26dc81-6bd8-464e-bf42-e2a2e6a22c1e/download/untitled.csv) | Same structure |
| Type 101 factory counts **[DL]** | [CSV](https://prachinburi.gdcatalog.go.th/dataset/3e66a646-63f8-46e9-b781-4bb75176bb7e/resource/126e1f1b-1f32-4bff-a8b2-beb19fcfefda/download/untitled.csv) | District x year 2565-2568 |
| Type 105 factory counts **[DL]** | [CSV](https://prachinburi.gdcatalog.go.th/dataset/142c8aab-020b-4826-9bb6-fe8d2a9946a6/resource/3a3ed756-e0a0-49da-ab01-3cb0b39d186a/download/untitled.csv) | Same |
| Type 106 factory counts **[DL]** | [CSV](https://prachinburi.gdcatalog.go.th/dataset/4808248a-54bd-4fdc-81e7-13685c5f576c/resource/88cd91a0-74bc-4647-93f6-ac6b53805560/download/untitled.csv) | Same; modified 2026-10-15 |
| Waste-problem complaints **[DL]** | [CSV](https://prachinburi.gdcatalog.go.th/dataset/9b6bb087-a6ec-410b-8196-6ba0d523de6a/resource/173fafe1-b5c1-47ff-a038-39e2cd1c4485/download/untitled.csv) | Provincial total only: 2564 = 1, 2565 = 1, 2566-2568 = 0 |
| Provincial waste/hazardous waste plans **[API]** | [file](https://prachinburi.gdcatalog.go.th/dataset/31b14ff2-f1e3-4bd5-951a-edd19d85a0da/resource/8409b134-a728-47bb-aab3-fa4a8732c5b8/download/untitled.csv) | Listed as XLSX with a .csv name |

**C. Other eastern provinces**

| Dataset | Direct file | Detail |
|---|---|---|
| Rayong: waste generated **[DL]** | [CSV](https://rayong.gdcatalog.go.th/dataset/4884bc43-3a1b-4ec6-b443-dd892d2394ef/resource/35cefa7f-9438-4a79-b5df-a7748cb6fef0/download/untitled.csv) | 2564-2568; year, factories, tonnes. Open Data Common, modified 2026-05-25. Package also has a ranking file |
| Rayong: reused/recycled waste **[DL]** | [CSV](https://rayong.gdcatalog.go.th/dataset/ca513b58-784c-4c86-b5d1-f0e0637a20c3/resource/71152737-ba89-44fa-bec4-cc577a07ac9d/download/.csv) | Monthly from Jan 2564, 48 rows: month, year, province, hazardous, non-hazardous, total (t). Sister files cover factory lists for Map Ta Phut and IRPC zones (2565) |
| Sa Kaeo: generated **[DL]** | [CSV](https://sakaeo.gdcatalog.go.th/dataset/7ca6c36c-5da0-4ef0-9922-6587f00ca8e7/resource/42bdb878-8d9b-4df9-bb9c-5ee0dffaed52/download/dataset_11_03.csv) | From 2563; hazardous vs non-hazardous, tonnes |
| Sa Kaeo: disposed **[DL]** | [CSV](https://sakaeo.gdcatalog.go.th/dataset/a4a77ef9-8823-473d-b3c4-83c50af8c65a/resource/1c265015-408d-46d1-903e-884e047a1998/download/dataset_11_05.csv) | Same |
| Sa Kaeo: transported **[DL]** | [CSV](https://sakaeo.gdcatalog.go.th/dataset/6a12e276-9324-4929-bbfa-edf4943f3bb7/resource/7ae01322-d6c9-4589-b493-ecfc59c2fd0c/download/dataset_12_06.csv) | Hazardous vs non-hazardous, unit "tonnes per month" |
| Ayutthaya (comparator, central region): disposed **[DL]** | [CSV](https://phranakhonsiayutthaya.gdcatalog.go.th/dataset/f4d1ebc8-c7e9-4247-bae2-ec984403a47d/resource/a5b9cb11-1e0c-42b1-83d4-ff435eb345b1/download/untitled.csv) | 2559-2568: 163,933 t rising to 415,328 t |

- A "กาก" search of the Chon Buri and Chachoengsao provincial catalogues returned only agriculture datasets ([Chon Buri](https://chonburi.gdcatalog.go.th), [Chachoengsao](https://chachoengsao.gdcatalog.go.th)).

**D. PCD (pcd.gdcatalog.go.th), "Open Data Common"**

| Dataset | Direct file | Detail |
|---|---|---|
| Pollution complaints by province and type, 2561-2568 **[DL 2567, 2568]** | [2567](https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/80e120ee-2af8-40f0-9949-14c2f23fa562/download/pollutionpointandreport2567.csv), [2568](https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/13e9d79d-506c-4941-b292-5f4b10342cc2/download/complain-2568.csv) | Province, complaints, %, odour, noise, dust/smoke, wastewater, solid waste, **hazardous waste**, vibration, other. Modified 2026-07-21 |
| Community hazardous waste collected by province, 2560-2568 **[DL 2568]** | [2568 CSV](https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/1a7aa436-cf0f-4adc-9a2f-d8e18a36aaeb/download/hazard_waste_collected_volume_tons_2568.csv) ([all years](https://gdcatalog.go.th/dataset/gdpublish-hazard-waste-collected)) | Province, operating model, responsible body, collection centre, tonnes. Prachin Buri 2568 = 10.662 t. Not industrial waste |
| Community hazardous waste national series **[DL]** | [CSV](https://pcd.gdcatalog.go.th/dataset/a47ebe86-3f74-4f60-b945-9ecdf4def2d0/resource/09094731-3d80-473e-afa4-16bc4254896a/download/hazardous-waste.csv) | 2560-2567 generated, collected, properly managed. 2567: 685,999 / 154,723 / 152,017 t |

**E. Customs imports (catalog.customs.go.th, harvested by data.go.th), "Open Data Common", monthly, national only**

| Dataset | Detail |
|---|---|
| [Imports by 11-digit code](https://data.go.th/dataset/ctm_06_09) **[DL]** | Annual CSV/XLSX 2560-2568 plus monthly Jan-Aug 2569. Year, month, 8-digit HS, statistical code, unit, Thai/English description, quantity, value (THB). About 20 MB per year. Examples: [2567](https://catalog.customs.go.th/dataset/a75edcde-da77-4056-ba62-93fd59903942/resource/0bf3af85-8e89-4bb2-8489-81fbee2bd5d0/download/importvalueperhscode11digits_statisticscode67.csv), [2568](https://catalog.customs.go.th/dataset/a75edcde-da77-4056-ba62-93fd59903942/resource/c60d447d-0b07-43cf-84ae-0db997171cd2/download/importvalueperhscode11digits_statisticscode68.csv), [Aug 2569](https://catalog.customs.go.th/dataset/a75edcde-da77-4056-ba62-93fd59903942/resource/ffbf63da-f4f3-4694-9b27-d08b53ea7c78/download/importvalueperhscode11digits_statisticscode0869.csv) |
| [Imports by 4-digit heading](https://data.go.th/dataset/ctm_06_05) **[DL]** | Value only, no weight; use the 11-digit set for tonnage |

Computed from the 11-digit files ([dataset](https://data.go.th/dataset/ctm_06_09)):

| Calendar year | HS 3915 plastic scrap (t / M THB) | HS 8549 electrical and electronic waste (t / M THB) |
|---|---|---|
| 2022 | 178,090 / 1,640.6 | 1,025 / 248.5 |
| 2023 | 201,715 / 1,980.7 | 566 / 145.7 |
| 2024 | 149,727 / 2,041.7 | 456 / 78.4 |
| 2025 | no rows | 1,236 / 50.9 |
| Jan-Aug 2026 | no rows | about 609 / about 31 |

**F. Ministry of Industry, NESDC and older DIW releases**

- [Industrial complaints by province and month](https://industry.gdcatalog.go.th/dataset/91f846b3-8006-442b-b9bd-a41a1ad6c78e/resource/31cb4879-87fd-4b30-a43d-e25e4fbbd62a/download/complaints-2565.csv) **[DL]**: 924 rows, fiscal 2565 (Oct 2564 onward); Year, Month, province, TOTAL, TOTAL_INPROCESS, TOTAL_CEASE. Open Data Common, modified 2025-10-24. Summed TOTAL / in process / ceased: Chon Buri 84/92/82, Chachoengsao 76/101/0, Rayong 75/127/68, Prachin Buri 34/21/23, Sa Kaeo 16/8/5; national TOTAL 2,055.
- Ministry catalogue also lists [factory licences](https://industry.gdcatalog.go.th/dataset/ba35a31e-9410-4d64-97c2-0a8a9cdd4ff9/resource/5d10112b-5dfa-4ab6-a310-ff337a6cf902/download/data-dic-factorylicensev2.xlsx) (ops_21_01, data dictionary XLSX plus RDF API at openapi.industry.go.th) and factory status by province/TSIC (ops_13_03: operating, closed, suspended) **[API]**. A search there for "กาก", "ของเสีย", "วัตถุอันตราย" returned nothing ([catalogue](https://industry.gdcatalog.go.th)).
- [NESDC eMENSCR portal, "industrial waste entering the system 2559-2565"](https://opendata.nesdc.go.th/dataset/industrial-waste) **[DL]**: [XLSX](https://opendata.nesdc.go.th/dataset/df830ee3-2c09-48b8-8e94-4ad3320034db/resource/2428c58e-e610-413e-897e-f21dd4797e6d/download/.xlsx), publisher DIW, licence "Open Government", last modified 2023-03-08. **This is the online source of the local spreadsheet** (cell contents identical).
- [DIW "unused materials" data on data.go.th](https://data.go.th/dataset/waste) **[DL]**: CC-BY; titles cover storage extensions, permits to move waste off site, **hazardous waste transport notifications** and non-hazardous transport notifications. The [ZIP](https://data.go.th/dataset/f6e4b4f7-c84e-4672-a8fb-9f4ae1cedf18/resource/a155d2e3-3df9-48b9-bf5b-6c2b390900c2/download/waste-_idw_a.zip) (3.6 KB) holds only shortcut files pointing to old Tableau dashboards, **no data rows**; files date from 2020. The [dashboard URL](http://api.diw.go.th/public/tableauPublic.jsp?name=A4) returned HTTP 200 but its content was not examined.
- IEAT datasets seen on data.go.th are mainly announcements about estates; a "การนิคม กาก" search returned zero ([data.go.th](https://data.go.th/dataset/ieat-annoucement)).

**G. Local file: สถิติการบริหารจัดการกากอุตสาหกรรม ตั้งแต่ปี 2559 - 2565.xlsx [DL]**

One sheet, 37 rows: a strategy-alignment header (national strategy, master plan, five DIW projects), then fiscal-year targets and results. National only, no province, no waste codes. Source: [NESDC copy](https://opendata.nesdc.go.th/dataset/industrial-waste).

| Fiscal year | Hazardous waste managed, target / result (Mt) | Waste entering system, target / result (Mt) | Other indicators (result) |
|---|---|---|---|
| 2559 | 1.5 / 1.66 | not given | system capacity 64.84% (target 50) |
| 2560 | 1.18 / 2.132 | 22 / 34.792 | 9,307 factories (target 9,000) |
| 2561 | 1.24 / 2.5 | 23 / 45.78 | 9,414 factories |
| 2562 | 1.56 / 1.33 | 24 / 17.25 | 9,270 factories; technology adoption 100% |
| 2563 | 1.35 / 1.24 | 18.35 / 17.51 | utilisation increase 30.16% |
| 2564 | 1.35 / 1.438 | 19 / 18.086 | utilisation increase 20% |
| 2565 | 1.3 / 1.755 | 17 / 22.164 | utilisation increase 56.31% |

**H. Reports and NGO sources (not machine-readable)**

- NESDC quarterly social report Q3/2569 is the source of the latest national figures, as reported by [The Standard](https://thestandard.co/wealth-in-depth-hazardous-waste-disposal-cost-gap-nesdc/) **[PAGE]**; the original report was not located.
- [PCD community hazardous waste report PDF](https://www.pcd.go.th/wp-content/uploads/2023/05/pcdnew-2023-06-07_03-55-03_613070.pdf): responds (HTTP 200, 7 MB); contents not read.
- EARTH (earththailand.org) returned HTTP 403 **[BLOCKED]**; its incident counts are known only through media.
- [State Audit Office inspection of industrial hazardous waste management (PDF)](https://en.audit.go.th/sites/default/files/files/inspection-results/%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%95%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B8%AA%E0%B8%AD%E0%B8%9A%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%94%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B4%E0%B8%99%E0%B8%87%E0%B8%B2%E0%B8%99_1.pdf) **[SUMMARY]**, not opened.

### Inferences
- The best joinable base for a Prachin Buri map is the DIW 101/105/106 CSV (tambon-level addresses) joined to the already known April 2023 factory-coordinates file, probably on registration number or fid; the join was not tested, and factories licensed after April 2023 would lack points.
- The NESDC file is the same workbook as the local one and has not been extended past 2565.
- The absence of HS 3915 rows in 2025-2026 is consistent with the import ban effective 1 January 2025 ([The Standard on the ban](https://thestandard.co/plastic-waste-import-ban-thailand/), **[SUMMARY]**). Customs declarations do not capture smuggled or misdeclared waste, and HS 8549 does not cover all used electronics.

### Gaps
- No public download of manifest records, transporter lists, vehicle GPS tracks, or generator-to-receiver flows was found.
- No enforcement dataset (Factory Act orders, prosecutions, closures by factory) was found.
- DIW's main website looped on redirects and e-report.diw.go.th returned 403, so DIW annual statistics pages and PDFs there are unchecked.
- data.industry.go.th did not connect; no parliament committee report in full was located.
- No IEAT waste dataset found; no waste-factory capacity or waste-code (accepted waste types) table found.
- factype3 CSV was not opened.

## Key question 2: Latest statistics on industrial waste volumes and the manifest system versus estimated generation

### Takeaway
The newest national figures found are NESDC's: about 24.5 Mt per year on average over 2016-2025, with hazardous waste about 1.5 Mt in 2025. These appear to be reported volumes; no authoritative current estimate of generation versus manifested volume was found.

### Cited Findings
- Average about 24.5 Mt industrial waste per year, 2559-2568, mostly non-hazardous; hazardous rose from about 1.1 Mt (2016) to about 1.5 Mt (2025), stated as +40.8%, partly perhaps due to better reporting. [The Standard citing NESDC](https://thestandard.co/wealth-in-depth-hazardous-waste-disposal-cost-gap-nesdc/) **[PAGE]**. Note: 1.1 to 1.5 is +36%; the 40.8% presumably comes from unrounded values.
- AFP states Thailand handles about 3 Mt hazardous and over 30 Mt non-hazardous industrial waste per year; basis not stated. [France 24, 2026-11-19](https://www.france24.com/en/live-news/20261119-thai-floods-expose-waste-pollution-in-garbage-dump-region) **[PAGE]**. This is about twice NESDC's hazardous figure.
- DIW results for "entering the system": 22.164 Mt total and 1.755 Mt hazardous properly managed in fiscal 2565. [NESDC portal XLSX](https://opendata.nesdc.go.th/dataset/industrial-waste) **[DL]**.
- Prachin Buri, summed from district rows ([generated](https://prachinburi.gdcatalog.go.th/dataset/bd524182-1dda-44b8-a108-6182384428f0/resource/f23d387a-7164-4fb9-add1-e50a56a69ca2/download/untitled.csv), [disposed](https://prachinburi.gdcatalog.go.th/dataset/62a0a7a5-9fb3-4fba-bed6-4e3f75458518/resource/6f26dc81-6bd8-464e-bf42-e2a2e6a22c1e/download/untitled.csv)) **[DL]**:

| Year | Generated (t) | Disposed (t) | Of which Si Maha Phot generated |
|---|---|---|---|
| 2565 | 164,738 | 1,547,887 | 105,433 |
| 2566 | 39,875 | 38,962 | 26,802 |
| 2567 | about 47,643 | about 49,686 | 35,384 |
| 2568 | about 12,051 | about 23,404 | 11,331 |

- Rayong generated: 721,918 t (2564), 709,905 (2565), 698,350 (2566), 631,284 (2567), 538,342 (2568), while reporting factories rose from 1,733 to 2,116. [Rayong CSV](https://rayong.gdcatalog.go.th/dataset/4884bc43-3a1b-4ec6-b443-dd892d2394ef/resource/35cefa7f-9438-4a79-b5df-a7748cb6fef0/download/untitled.csv) **[DL]**.
- Sa Kaeo 2563: hazardous generated 756 t, non-hazardous 25,202 t; hazardous disposed 58,979 t. [generated](https://sakaeo.gdcatalog.go.th/dataset/7ca6c36c-5da0-4ef0-9922-6587f00ca8e7/resource/42bdb878-8d9b-4df9-bb9c-5ee0dffaed52/download/dataset_11_03.csv), [disposed](https://sakaeo.gdcatalog.go.th/dataset/a4a77ef9-8823-473d-b3c4-83c50af8c65a/resource/1c265015-408d-46d1-903e-884e047a1998/download/dataset_11_05.csv) **[DL]**.
- An older, undated and unattributed table (2.75 Mt hazardous per year, 0.9 Mt sent for treatment, 1.85 Mt missing) appears on [a blog](https://www.gotoknow.org/posts/575111) **[SUMMARY]**; not recommended for citation.
- DIW requires e-Manifest with GPS tracking for waste trucks, per news summaries; no public access to the data was indicated. [Bangkokbiznews](https://www.bangkokbiznews.com/business/980275), [Thansettakij](https://www.thansettakij.com/economy/504136) **[SUMMARY]**.

### Inferences
- Provincial tonnage tables are not reliable as measurements: Prachin Buri swings by an order of magnitude between years, disposal in 2565 is about 9 times generation, and the 2568 total is tiny for a province with 168 licensed waste processors. Sa Kaeo disposal far above generation could mean receipts from outside the province or a definitional mismatch; metadata does not say.
- The national series is also volatile (45.78 Mt in 2561 against 17.25 Mt in 2562), suggesting changes in coverage or counting.
- Gaps between "generated" and "disposed" in these files should not be presented as illegally dumped quantities.
- Prachin Buri 105/106/101 district count files appear inconsistent with the DIW register (for example 101 counts of 10, 1, 7, 2 in 2565-2568 against 13 in the register); they may record something other than total stock.

### Gaps
- No current official estimate of industrial or hazardous waste generated versus entering the manifest system.
- No 2566-2569 national update of the DIW indicator table, and no national hazardous/non-hazardous annual table for download.
- The NESDC second dataset, [industrial waste management](https://opendata.nesdc.go.th/dataset/industrial-waste-management), returned HTTP 503 to the API.

## Key question 3: Illegal dumping incidents and complaints by province and year

### Takeaway
No province-by-year dumping table or public coordinate list was found. The best national count is EARTH's compilation of about 380 publicly reported incidents in 2017-2025; Prachin Buri site counts range from 18 to over 60 depending on who counts and how.

### Cited Findings
- EARTH compiled about 380 publicly reported incidents in 2560-2568 from media and social media: about 265 wastewater, about 117 solid industrial waste; likely an undercount; no year or province breakdown. [Thai PBS Policy Watch](https://policywatch.thaipbs.or.th/article/environment-204) **[PAGE]**. [The Standard](https://thestandard.co/wealth-in-depth-hazardous-waste-disposal-cost-gap-nesdc/) gives 382, concentrated in the East.
- EARTH 2025 alone: 31 incidents (17 wastewater, 14 solid waste), in provinces including Chachoengsao, Rayong, Samut Sakhon, Samut Prakan, Chon Buri **[SUMMARY]**, source page not pinned ([search lead](https://greennews.agency/?p=30313)).
- PCD 2555-2564: 79 illegal hazardous industrial waste dumping events; East 45, Central 21, West 8. [Thairath](https://www.thairath.co.th/news/local/2550590) **[SUMMARY]**; PCD original not found.
- Provincial ranking of Rayong 43, Chon Buri 35, Prachin Buri 30, Chachoengsao 19, period not stated. [The Momentum](https://themomentum.co/feature-eec-waste/) **[SUMMARY]**.
- Older EARTH-based ranking over about five years: Rayong, Chon Buri, Prachin Buri, Samut Sakhon, Nakhon Ratchasima. [Bangkok Post opinion](https://www.bangkokpost.com/opinion/opinion/2824508/tackling-a-toxic-waste-crisis) **[SUMMARY]**.
- Prachin Buri, 17 September 2026 hearing: civil society had mapped at least 67 dumping or wastewater discharge points; at least 24 industrial accidents 2017 to 15 August 2026; over 53 pollution-causing sites concentrated in Si Maha Phot and Kabin Buri; nearly 20 unlicensed factories operating; provincial industry office has only 4-5 staff; officials said a public map of dumping sites was being prepared. [Thairath](https://www.thairath.co.th/news/politic/2960310) **[PAGE]**.
- Prachin Buri, 28 October 2026 committee statement (already known): 18 sites, split Si Maha Phot 9, Kabin Buri 7, and 2 in a third district the page extraction rendered as "Si Maha Sawat" (probably Si Mahosot; verify). [Prachatai](https://prachatai.com/journal/2026/10/119229) **[PAGE]**.
- More than 60 suspected illegal dumping sites in Prachin Buri in recent years, per an environmental researcher. [France 24](https://www.france24.com/en/live-news/20261119-thai-floods-expose-waste-pollution-in-garbage-dump-region) **[PAGE]**.
- Over 40 dumping/burial sites in 2025-2026 across Rayong, Chon Buri, Chachoengsao and Prachin Buri holding over 100,000 t. [Thaiger](https://thethaiger.com/news/national/thailand-deportation-foreigners-toxic-waste-imports) **[SUMMARY]**.
- Sa Kaeo: 15 sites found recently. [Policy Watch](https://policywatch.thaipbs.or.th/article/environment-204) **[PAGE]**. Unverified informant claim of over 1 Mt dumped near the Sa Kaeo-Prachin Buri border over a decade. [Nation Thailand](https://www.nationthailand.com/news/general/40073678) **[SUMMARY]**.
- PCD complaints (all pollution sources, not only dumping) ([2567](https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/80e120ee-2af8-40f0-9949-14c2f23fa562/download/pollutionpointandreport2567.csv), [2568](https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/13e9d79d-506c-4941-b292-5f4b10342cc2/download/complain-2568.csv)) **[DL]**:

| Province | 2567 complaints (solid / hazardous waste) | 2568 complaints (solid / hazardous waste) |
|---|---|---|
| National | 1,094 (37 / 4) | 779 (30 / 15) |
| Chon Buri | 61 (3 / 1) | 72 (5 / 5) |
| Chachoengsao | 30 (0 / 1) | 25 (3 / 4) |
| Rayong | 41 (0 / 0) | 28 (1 / 1) |
| Prachin Buri | 9 (0 / 0) | 3 (0 / 0) |
| Sa Kaeo | 1 (0 / 0) | 2 (0 / 0) |

- State cleanup backlog, news summaries: 214,194 t planned for management at 11 sites in 6 provinces (DIW to the House industry committee, 21 October 2026) [Naewna/Post Today leads](https://www.posttoday.com/smart-city/752105); 35,741 t handled 2023-2025 with about 159,243 t awaiting budget [The Standard](https://thestandard.co/thailand-industrial-waste-dumping-crisis/) **[SUMMARY]**.

### Inferences
- The 18, 40+, 60+ and 67 figures use different definitions (confirmed dump sites, suspected sites, sites plus wastewater discharges) and should not be added or treated as a time trend.
- Official complaint files badly under-reflect the Prachin Buri problem (zero hazardous-waste complaints in 2567-2568), so complaint counts are a poor proxy for dumping.
- Any app needing incident points would have to build them from case-by-case news and official statements with manual geocoding; the promised official map is worth watching.

### Gaps
- No incident table by province and year; no EARTH database access; no public coordinate list (consistent with earlier finding).
- The public dumping map mentioned at the September 2026 hearing was not found as published.

## Key question 4: Licensed facilities, enforcement actions and waste imports (latest developments)

### Takeaway
A large national inspection drive started on 2 November 2026 and its first week found about half of inspected waste factories non-compliant, but results exist only as news figures. Customs seizure statistics are likewise news-only.

### Cited Findings
- Inspection target 3,049 category 105/106 factories. 2-9 November: 752 inspected, 375 non-compliant, 470 administrative orders (Section 35(4): 110; Section 37: 338; Section 39: 9). The three section counts sum to 457, not 470. [Naewna](https://www.naewna.com/n/?p=156968) **[PAGE]**.
- Five pilot provinces (Prachin Buri, Chon Buri, Chachoengsao, Rayong, Samut Prakan): target 1,494, inspected 380, non-compliant 296, orders 376. Section 39: Prachin Buri 3 suspended, Rayong 2, Samut Prakan 3, Chachoengsao 1 closure with proposed licence revocation. E-waste factories: 42 of 350 inspected. Next group: Nakhon Pathom, Pathum Thani, Samut Sakhon, Saraburi, Ayutthaya. [Naewna](https://www.naewna.com/n/?p=156968) **[PAGE]**.
- Samut Sakhon 12-13 November: 134 of 146 facilities failed. Waste-plant counts quoted: Chon Buri 410, Samut Prakan 327, Samut Sakhon 267, Chachoengsao 259, Rayong 229, Pathum Thani 205, Prachin Buri 155. [Thai PBS World, 2026-11-24](https://www.thaipbsworld.com/pollution/573227) **[PAGE]**. These differ slightly from the DIW CSV counts above (different definition, probably excluding type 101).
- Customs seizures, 11 months to August 2026: 9,670 t of smuggled waste worth over 234.4 M baht (e-waste 2,700 t, hazardous 6,600 t, plastic scrap 300 t). [Thai PBS World](https://www.thaipbsworld.com/pollution/573227) **[PAGE]**. A related [Prachatai item](https://prachatai.com/journal/2026/09/118779) (187 cases) refused fetching **[SUMMARY]**.
- Customs seizures, 1 October 2024 to 9 June 2025: e-waste 37 cases, 505,073 kg; plastic scrap 13 cases, 445,122 kg. [Bangkokbiznews/government news lead](https://gnews.apps.go.th/news?news=42925) **[SUMMARY]**.
- E-waste import ban list expanded from 428 to 463 items, effective 24 June 2025 **[SUMMARY]** ([timeline article](https://thestructure.live/fact-check-30-years-thai-industrial-e-waste-policy-timeline-law-2026-11-18/)).
- Current maximum fine for illegal dumping under the Factory Act is 200,000 baht. [Thai PBS World](https://www.thaipbsworld.com/pollution/573227) **[PAGE]**.
- DSI took a special case on at least 10,000 t of imported industrial hazardous waste in Rayong (statement dated 19 November 2026). [Thaiger Thai](https://thethaiger.com/th/news/1635632) **[SUMMARY]**.
- October 2026 Prachin Buri landfill leak: PCD sampling found petroleum hydrocarbons of 114,860 mg/L nearest the embankment and under 3 mg/L at 435 m and 850 m; PCD lab results released 14 October. [Nation Thailand](https://www.nationthailand.com/news/general/40072789) **[PAGE]**.

### Inferences
- Enforcement figures are moving weekly; quote them with the as-of date.

### Gaps
- No inspection results after 9 November found as a consolidated table; no factory-level public list of orders.
- No downloadable seizure statistics; the DIW licence status data (revoked/suspended) was not found as open data.
- Newer than 2026-08 Customs monthly files were not listed in the catalogue.
