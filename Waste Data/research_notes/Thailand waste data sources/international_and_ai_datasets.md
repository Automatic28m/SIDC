# International statistics on Thailand's waste, and datasets for training waste-detection AI

Checked 2026-11-28. Tags used below:
- **[verified]**: a small request on 2026-11-28 returned the stated content or metadata.
- **[page]**: read through a page fetch that summarises the page.
- **[search only]**: seen only in search-result summaries. Confirm before quoting.

No large files were downloaded. Image counts and contents of image archives were not checked by opening them.

Licence shorthand for a student competition: **OK** = reuse allowed with credit. **NC** = non-commercial only (fine for a student entry, a problem if the product is later sold). **ND** = no sharing of adapted material (risky for training data). **?** = no licence found, so ask the owner or only cite it.

## Catalogue A: international statistics and APIs

### Takeaway
The easiest no-key sources with Thailand rows are the UN SDG API, World Bank Data360 (What a Waste 3.0), the OECD SDMX API (municipal waste), the UN Comtrade preview API and Climate TRACE. Most of the "international" municipal-waste numbers are Thai official numbers passed through, so they are not independent checks.

### Cited Findings

| Source | Access and format | Licence / student use | Size, Thailand coverage, latest year |
|---|---|---|---|
| World Bank What a Waste 3.0 (published 2026-03-20 [search only]; database last updated 2026-09-17) | No-key API: `https://data360api.worldbank.org/data360/data?DATABASE_ID=WB_WAW&REF_AREA=THA` (JSON) [verified]. Page with report and data links: [worldbank.org](https://www.worldbank.org/en/publication/what-a-waste). [Data360 portal](https://data360.worldbank.org/en/dataset/WB_WAW). [Data Catalog entry](https://datacatalog.worldbank.org/search/dataset/0039597/what-a-waste-global-database) returned HTTP 502 | CC BY 4.0 in Data360 dataset metadata [verified]. **OK** | 217 countries and economies. 11 indicators, 39 Thailand records. MSW generation 2023 plus projections to 2050 |
| UN SDG Global Database API | `https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_GENV&areaCode=764` (JSON) [verified]. [Swagger](https://unstats.un.org/sdgs/UNSDGAPIV5/swagger/index.html) | No key. Terms of use not checked | Release 2026.Q3.G.01. Municipal waste to 2023, hazardous and e-waste to 2023, food waste to 2022, beach litter to 2024, city collection coverage 2022 for many provinces |
| UNEP Food Waste Index | Machine-readable via SDG series `AG_FOOD_WST`, `AG_FOOD_WST_PC` [verified]. [UNEP report page](https://www.unep.org/resources/publication/food-waste-index-report-2024) returned 403 to a script | Report licence not checked | Thailand 2022 estimate, split household / retail / out-of-home |
| OECD Data Explorer (SDMX) | `https://sdmx.oecd.org/public/rest/data/OECD.ENV.EPI,DSD_MUNW@DF_MUNW,/all?startPeriod=2014&format=csvfilewithlabels` (CSV), then filter `REF_AREA=THA` [verified]. [Dataflow list](https://sdmx.oecd.org/public/rest/dataflow/all/all/latest?detail=allstubs) | No key. Licence not checked here | Municipal waste has THA, 2014-2024. E-waste and hazardous-waste flows: no THA rows from 2021 onward. Plastic use, waste and leakage flows (`OECD.ENV.EEI`, 1990-2019 plus projections): no THA code in the 2019 slice, only large economies and regional groups |
| UN Comtrade (HS 3915 plastic scrap, HS 8549 e-waste) | No-key preview: `https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=764&period=2024&cmdCode=3915&flowCode=M&partnerCode=0&partner2Code=0&motCode=0&customsCode=C00` (JSON) [verified]. Rate limited (HTTP 429 on fast calls). Full API needs a key (not requested) | Redistribution terms not checked. Cite values, do not republish bulk extracts without checking | Thailand reporter data 2017-2025. HS 8549 exists only from HS 2022 |
| Global E-waste Monitor 2024 | PDF: [report page](https://ewastemonitor.info/the-global-e-waste-monitor-2024/) [verified], [ITU publication page](https://www.itu.int/en/ITU-D/Environment/Pages/Publications/The-Global-E-waste-Monitor-2024.aspx). Country values on the [ITU Thailand page](https://www.itu.int/en/ITU-D/Environment/Pages/Priority-Areas/E-waste/Country%20Pages/Thailand.aspx) [page]. globalewaste.org returned 504 | Licence not found in what was read. **?** | Reference year 2022 |
| Plastic emitted to ocean (2021 river model, via Our World in Data) | CSV: [grapher file](https://ourworldindata.org/grapher/plastic-waste-emitted-to-the-ocean.csv) [verified] | Our World in Data licence not checked for this chart | 2019 only |
| Climate TRACE solid-waste sites | `https://api.climatetrace.org/v6/assets?countries=THA&subsectors=solid-waste-disposal` (JSON) [verified]. [Downloads](https://climatetrace.org/data) | [CC BY 4.0](https://climatetrace.org/terms), with listed exceptions for external data. **OK** | 86 Thai assets, all typed "Dumpsite", with centroids, area, estimated waste tonnage and emissions, plus confidence flags. [Release 5.13.0 dated 2026-11-24](https://climatetrace.org/data) [page] |

### Inferences
- For a prototype, SDG API + Data360 + Climate TRACE give a legally simple base (Data360 and Climate TRACE are CC BY 4.0).
- Climate TRACE tonnage and emissions are model estimates. Use them as a site list with caveats, not as measurements.

### Gaps
- UN SDG, OECD, Comtrade, UNEP and Our World in Data licence texts were not read.
- Data360 returned composition and treatment records for Thailand with no category labels, so those percentages cannot be assigned safely.
- SDG indicator 12.5.1 (national recycling rate) was not queried under its own code. Only municipal recycling series were pulled.

## Catalogue B: AI training data and dumpsite location data

### Takeaway
Thailand-specific image data exists but is small or narrow: pLitterStreet (street litter, CC BY 4.0) and AlphaTrash (bin-style item photos, MIT). Thai complaint text is available in volume from third-party Traffy Fondue extracts and the public Traffy API, but the official reuse terms were not found.

### Cited Findings

#### Aerial, drone and satellite imagery

| Dataset | Content and size | Licence | Thailand? / year |
|---|---|---|---|
| [AerialWaste v3](https://zenodo.org/records/12607190) [verified] | Illegal-landfill aerial/satellite images, six zip files of about 2.6-2.7 GB each plus JSON. [More than 11,700 images](https://github.com/AgaMiko/waste-datasets-review) [page]. The [data paper](https://www.nature.com/articles/s41597-023-01976-9) describes 10,434 images (3,478 positive) at about 20 cm, 30 cm and 50 cm resolution | CC BY-NC-ND 4.0. **NC + ND**. The [first version](https://zenodo.org/records/7034382) is tagged `other-at`. [Site](https://aerialwaste.org/), [code](https://github.com/nahitorres/aerialwaste) | No (mostly Lombardy, Italy). 2024 |
| [DroneWaste](https://zenodo.org/records/17045559) [verified] | 4,993 images, 5,135 annotations, 20 waste types, 17 sites, about 2 cm/px ([paper](https://www.nature.com/articles/s41597-026-07970-1)). `images.tar.gz` 3.9 GB. The record [17288038](https://zenodo.org/records/17288038) listed elsewhere holds only a preprint PDF | CC BY 4.0. **OK** | Thailand not identified. 2025 |
| [Waste-Dumpsites-DroneImagery](https://huggingface.co/datasets/INS-IntelligentNetworkSolutions/Waste-Dumpsites-DroneImagery) [verified] | 12,840 rows with bounding boxes, 1280x1280 tag, about 522 MB parquet | CC BY 4.0. **OK** | Location not stated in what was read |
| [UAVVaste](https://github.com/PUTvision/UAVVaste) | [772 drone images](https://github.com/AgaMiko/waste-datasets-review) [page], litter detection/segmentation | Apache-2.0 [verified]. **OK** | No |
| [MARIDA](https://zenodo.org/records/5151941) [verified] | Sentinel-2 **marine** debris, 1.16 GB. [1,381 patches](https://github.com/AgaMiko/waste-datasets-review) [page] | CC BY 4.0. **OK** | Sea surface, not dumpsites. 2021 |
| [MADOS](https://zenodo.org/records/10664073) [verified] | Sentinel-2 marine debris and oil spill, 4.0 GB | CC BY 4.0. **OK** | Sea surface, not dumpsites. 2024 |
| GDTD and RS4SW | Very-high-resolution dumpsite sets (0.3-1 m for GDTD) described in the [DroneWaste paper](https://www.nature.com/articles/s41597-026-07970-1) | Not checked | GDTD covers some Asian and African cities [search only] |
| WastePNOA | Spanish aerial dumpsite set, [article](https://www.mdpi.com/2072-4292/18/22/4003) (403 to a script) [search only] | Not checked | No |

#### Dumpsite location data

| Dataset | Content | Licence | Thailand? / year |
|---|---|---|---|
| [Global Plastic Watch](https://globalplasticwatch.org/map) | Sentinel-2-based waste-site detections. [API docs UI](https://api.globalplasticwatch.org/) responds [verified]; [methodology page](https://globalplasticwatch.org/methodology) asks users to register interest for access [page] | Website: [CC BY-NC 2.0](https://globalplasticwatch.org/methodology) [page]. Code repository: [CC BY-NC 4.0](https://github.com/earthrise-media/plastics/blob/main/LICENSE.md) [verified]. **NC** | South-East Asia covered. Site timeline March 2017 to December 2020 on the page read [page] |
| [Candidate-site GeoJSON files in the GPW code repository](https://github.com/earthrise-media/plastics/tree/main/data/model_outputs) [verified] | Raw model points (`lon`, `lat`, `name`). Thailand files: 17,151 points (blob detector on 2019-01 to 2021-06 mosaics); 655 points (patch classifier, threshold 0.6); 228 points (threshold 0.8) | CC BY-NC 4.0. **NC** | Yes. Unverified candidates, not confirmed sites. The `threshold_0.3` file (95 points, up to 22 deg N) has the same byte size as the Laos file and looks mislabelled |
| [Climate TRACE](https://climatetrace.org/data) | 86 Thai "Dumpsite" assets [verified] | CC BY 4.0. **OK** | Yes. 2021-2026 confidence years |
| [OpenStreetMap](https://overpass-api.de/api/interpreter) | `landuse=landfill` in Thailand: 65 objects (63 ways, 1 node, 1 relation) from an Overpass count [verified] | ODbL (credit, share-alike for derived databases). **OK** | Yes. Live (2026-11-28) |
| [PCD municipal waste information system](https://thaimsw.pcd.go.th/report_country.php) (Thai, official) | 2025: 119 proper and 1,926 improper disposal sites [verified]. Coordinates and licence not checked | **?** | Yes. 2025 |
| "Open Dumps and the Global Trade in Garbage" [working paper](https://mdgordo.github.io/personalwebsite/Plastics_Waste_Trade.pdf) | Global time series of open dumps from crowdsourced reports checked on high-resolution imagery [search only] | No data link found. **?** | Unknown |

#### Street-level and item photos

| Dataset | Content and size | Licence | Thailand? / year |
|---|---|---|---|
| [pLitterStreet](https://zenodo.org/records/8288500) [verified] | More than 13,000 vehicle-camera street images, COCO boxes, `images.zip` 13.7 GB, annotations 8.8 MB. [Repository](https://github.com/gicait/pLitter) | CC BY 4.0 on Zenodo. **OK** (repository itself has no licence file detected) | **Yes**: Pathum Thani, Ubon Ratchathani, Chiang Rai; also Vietnam, Sri Lanka |
| [AlphaTrash dataset](https://github.com/Patipol-BKK/alphatrash-dataset) [verified] | "5600+" labelled images (5,695 files in the tree), classes general / metal / organic / paper / plastic, about 2.3 GB, last push 2023-03 | MIT. **OK** | **Yes** ([collected in Thailand](https://github.com/Patipol-BKK/AlphaTrash)) |
| [TACO](https://zenodo.org/records/3587843) | [1,500 images](https://github.com/AgaMiko/waste-datasets-review) [page], COCO segmentation, Zenodo zip 2.7 GB (2019). [Site](http://tacodataset.org/), [toolkit](https://github.com/pedropro/TACO) (MIT) | Annotations CC BY 4.0; [images carry individual free licences](http://tacodataset.org/) recorded in the annotation file. **OK** | Thailand not identified |
| [TrashNet](https://huggingface.co/datasets/garythung/trashnet) | 2,527 images, six material classes, original about 3.5 GB ([repository](https://github.com/garythung/trashnet)) | MIT. **OK** | No |
| [SpotGarbage / GINI](https://github.com/spotgarbage/spotgarbage-GINI) | [About 2,400-2,561 web-scraped images](https://github.com/AgaMiko/waste-datasets-review) [page]; repository about 1.4 GB, last push 2017 | No licence file [verified]. A mirror is [listed as CC0](https://github.com/AgaMiko/waste-datasets-review), doubtful for scraped images. **?** | No |
| Community Roboflow sets with Thai titles, e.g. [one](https://universe.roboflow.com/home-y8dvg/-xwbn1), [another](https://universe.roboflow.com/chainy-ltgui/-5impf) [search only] | Mostly small (tens to hundreds of images); Roboflow returns 403 to scripts | Per project, check each. **?** | Uploaded in Thai; capture location unknown |
| Floating litter: [RiSID](https://zenodo.org/records/16927238) (Japan, CC BY 4.0, 5.6 GB) [verified]; [more entries](https://github.com/AgaMiko/waste-datasets-review) | River macroplastic | CC BY 4.0 for RiSID | No |

pLitter also describes floating-litter cameras and data from the Mekong and Ruak rivers in Chiang Rai and the Chao Phraya in Bangkok ([repository](https://github.com/gicait/pLitter)) [verified]. A download link for the floating images was not confirmed.

#### Thai complaint text

| Source | Content | Licence | Notes |
|---|---|---|---|
| [KDAI-NLP/traffy-fondue-type-only](https://huggingface.co/datasets/KDAI-NLP/traffy-fondue-type-only) [verified] | 406,266 rows, about 86 MB: Thai comment, type, timestamp, subdistrict, district, province, multi-label flags. 32,014 rows (7.9%) flagged cleanliness (`is_ความสะอาด`) | Tagged MIT by the uploader. Third-party extract | Best ready-made text-classification set found |
| [KDAI-NLP/traffy-fondue-note-only](https://huggingface.co/datasets/KDAI-NLP/traffy-fondue-note-only) [verified] | 50,288 rows: officer note, description, district, rating | Tagged MIT by the uploader | Resolution text |
| [traffy-fondue-organization-classification](https://huggingface.co/datasets/nvrpansi/traffy-fondue-organization-classification) [verified] | 215,432 rows | Tagged CC BY-SA 4.0 by the uploader | For routing to agencies |
| [Traffy public API](https://publicapi.traffy.in.th/share/teamchadchart/search?limit=1) [verified] | JSON, no key; reported total 1,566,742 records. Fields include description, coords, photo_url, after_photo, address, timestamp, problem type, state | **No licence seen. ?** | Contains locations, photos and free text, so treat as personal data |
| [bkk-traffy-images](https://huggingface.co/datasets/rocketrat/bkk-traffy-images) [verified] | Gated; login required (not attempted) | Unknown | Images |
| [Kaggle Traffy extract 2022-2025](https://www.kaggle.com/datasets/motethansen/traffy-fondue-data-2022-to-2025) | Third-party API pull, listed as GPL 3 [search only] | **?** | Login needed to download |
| Official portals: [Bangkok](https://data.bangkok.go.th/dataset/traffy-fondue), [GD Catalog (Phuket counts)](https://gdcatalog.go.th/dataset/gdpublish-dataset-10-651) | Aggregated counts, not text [search only]. opendata.data.go.th did not respond | "License not specified" on the Bangkok set [search only] | Last update 2023 [search only] |

### Inferences
- A practical detector stack: pretrain on TACO, fine-tune on pLitterStreet (Thai streets), use AlphaTrash for item sorting. For dump piles seen from the air, DroneWaste or the Hugging Face drone set are the permissive options. AerialWaste's ND clause makes it better as a benchmark than as redistributed training material.
- The licence tags on third-party Traffy extracts cannot grant more rights than the platform owner gives. For a competition entry, use them for prototyping, publish no raw records or photos, and say the source terms are unconfirmed.
- Climate TRACE, OSM and the GPW candidate files could seed locations for building a Thai satellite training set, which would then need manual checking.

### Gaps
- Official Traffy Fondue terms of use for API data were not found.
- No Thai government open image dataset of waste was found.
- Geographic composition of TACO, UAVVaste and the Hugging Face drone set was not verified.
- Confirmed (not candidate) Thai sites in Global Plastic Watch were not retrieved or counted. The [PLOS ONE paper](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0278997) reports 996 confirmed sites for all South-East Asia; no Thailand count was extracted.

## Thailand values in international statistics, compared with Thai official figures

### Takeaway
Municipal-waste totals match the Pollution Control Department (PCD) exactly because they come from Thai reporting. Large disagreements appear for e-waste (753 kt vs 439 kt in 2022), food waste, ocean plastic leakage (about 23 kt to about 100 kt or more) and the hazardous-waste series, which drops about tenfold in 2020.

### Cited Findings

#### Thai official baseline: PCD, million tonnes ([PCD system](https://thaimsw.pcd.go.th/report_country.php), add `?year=<Buddhist year>`) [verified]

| Year | Generated | Put to use | Properly disposed | Improperly disposed | Legacy backlog | Proper / improper sites |
|---|---|---|---|---|---|---|
| 2022 (2565) | 25.70 | 8.83 | 9.81 | 7.05 | 9.90 | 111 / 1,963 |
| 2023 (2566) | 26.95 | 9.31 | 10.17 | 7.47 | 27.62 | 114 / 1,965 |
| 2024 (2567) | 27.20 | 10.51 | 10.42 | 6.27 | 28.63 | 120 / 1,937 |
| 2025 (2568) | 27.76 | 10.62 | 11.10 | 6.04 | 25.09 | 119 / 1,926 |

#### Municipal waste
- World Bank WAW 3.0: 26.95 Mt in 2023 (1.03 kg/person/day); 2022 26.72 Mt; projections 29.47 Mt (2030), 32.16 Mt (2040), 33.36 Mt (2050); collection coverage 72.3% (2023). Three unlabelled treatment shares of 34.5%, 27.7% and 37% (2023) — [Data360 API](https://data360api.worldbank.org/data360/data?DATABASE_ID=WB_WAW&REF_AREA=THA)
- UN SDG, generated (Mt): 2015 26.85; 2016 27.07; 2017 27.37; 2018 27.93; 2019 28.71; 2020 25.37; 2021 24.98; 2022 25.70; 2023 26.95. Source given as Thailand's National Statistical Office — [SDG API EN_MWT_GENV](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_GENV&areaCode=764)
- UN SDG, collected (Mt): 2019 23.22; 2020 20.49; 2021 19.51 — [EN_MWT_COLLV](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_COLLV&areaCode=764)
- UN SDG, municipal recycling rate: 25.5% (2014), 32.9% (2018), 37.5% (2019), 21.3% (2020), 20.5% (2021) — [EN_MWT_RCYR](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_RCYR&areaCode=764)
- UN SDG, treatment 2022 (Mt): landfill 7.62; incineration with energy 1.53; incineration without 1.62; composting 0.68; other 5.26 — [EN_MWT_TREATV](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_TREATV&areaCode=764)
- UN SDG city collection coverage 2022 is available by province, e.g. Bangkok 70.2%, Prachin Buri 71.0%, Phuket 90.0%, Surin 10.3% — [EN_REF_WASCOL](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_REF_WASCOL&areaCode=764&pageSize=100)
- OECD, generated / recycling / landfill (Mt): 2022 25.70 / 8.80 / 7.62; 2023 26.95 / 9.31 / 3.87 (composting 2.78); 2024 27.20 / 10.62 / 6.90 (composting 0.72) — [OECD municipal waste flow](https://sdmx.oecd.org/public/rest/data/OECD.ENV.EPI,DSD_MUNW@DF_MUNW,/all?startPeriod=2014&format=csvfilewithlabels)

#### E-waste
- Global E-waste Monitor figures: 753 million kg in 2022, 10.5 kg per person, second-highest in South-East Asia — [ITU Thailand page](https://www.itu.int/en/ITU-D/Environment/Pages/Priority-Areas/E-waste/Country%20Pages/Thailand.aspx) [page]. The page also shows "29" for formal collection/recycling with no unit.
- UN SDG: 439,450 t in 2022 and 442,250 t in 2023, sourced to Thailand's National Statistical Office — [EN_EWT_GENV](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_EWT_GENV&areaCode=764). Per person 6.13 kg (2022), 6.17 kg (2023), flagged estimated — [EN_EWT_GENPCAP](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_EWT_GENPCAP&areaCode=764)
- No Thailand values for e-waste collected or recycled in the SDG series queried [verified].
- Global totals for context: 62 billion kg generated in 2022, 22.3% documented as formally collected and recycled — [GEM 2024 executive summary](https://ewastemonitor.info/wp-content/uploads/2024/03/GEM_2024_18-03_web_executive-Summery.pdf) [verified]

#### Food waste (modelled estimates, UNEP)
- 2022: total 12.64 Mt (176 kg/person); household 6.18 Mt (86 kg); retail 3.58 Mt (50 kg); out-of-home 2.88 Mt (40 kg) — [AG_FOOD_WST](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=AG_FOOD_WST&areaCode=764), [AG_FOOD_WST_PC](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=AG_FOOD_WST_PC&areaCode=764)
- 2019 (earlier edition): total 8.49 Mt; household 5.48 Mt (77 kg/person) — same API.
- Thai comparison: food waste about 36% of 2023 municipal waste, about 9.68 Mt — [search only], one secondary source with no clear PCD attribution ([search hit list included this ONEP page](https://www.onep.go.th/10-%E0%B9%80%E0%B8%A1%E0%B8%A9%E0%B8%B2%E0%B8%A2%E0%B8%99-2569-%E0%B8%82%E0%B8%A2%E0%B8%B0%E0%B8%AD%E0%B8%B2%E0%B8%AB%E0%B8%B2%E0%B8%A3-%E0%B8%9B%E0%B8%B5-69-%E0%B8%AA%E0%B8%B9%E0%B8%8D%E0%B9%80/); the exact page carrying the figure was not confirmed).

#### Hazardous waste
- UN SDG generated (t): 3.46 million (2016), 2.27 million (2018), 1.75 million (2019), 230,538 (2020), 238,135 (2023) — [EN_HAZ_GENV](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_HAZ_GENV&areaCode=764)
- UN SDG imports 2,401 t and exports 50,069 t in 2019 (latest) — [EN_HAZ_IMP](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_HAZ_IMP&areaCode=764), [EN_HAZ_EXP](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_HAZ_EXP&areaCode=764)

#### Plastic scrap and e-waste trade (UN Comtrade, imports from world) [verified]

| Year | HS 3915 tonnes (net weight flagged estimated) | HS 3915 value, million USD |
|---|---|---|
| 2017 | 152,738 | 27.3 |
| 2018 | 552,726 | 72.9 |
| 2019 | 323,169 | 45.4 |
| 2020 | 150,865 | 25.0 |
| 2021 | 159,628 | 40.8 |
| 2022 | 178,090 | 46.5 |
| 2023 | 201,715 | 56.8 |
| 2024 | 149,728 | 57.2 |
| 2025 | no record | no record |

- Source: [Comtrade preview API](https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=764&period=2024&cmdCode=3915&flowCode=M&partnerCode=0&partner2Code=0&motCode=0&customsCode=C00). 2024 top origins: United States 50,696 t, Japan 41,403 t, China 8,115 t, Australia 5,360 t, Canada 5,174 t, Germany 4,787 t.
- Mirror data (other countries' reported exports of HS 3915 to Thailand): 84,947 t from 37 reporters in 2024; 21,806 t from 25 reporters in 2025 (Japan 7,076 t, China 6,350 t, Malaysia 2,890 t) — [Comtrade preview](https://comtradeapi.un.org/public/v1/preview/C/A/HS?period=2025&cmdCode=3915&flowCode=X&partnerCode=764&partner2Code=0&motCode=0&customsCode=C00). Reporting for 2025 may be incomplete.
- Thailand prohibited plastic-scrap imports under HS 3915 from 1 January 2025 ([news report](https://www.thestar.com.my/aseanplus/aseanplus-news/2024/12/18/thailand-bans-imports-of-plastic-waste-from-jan-1), [WTO record](https://qr.wto.org/en/qrs/9094)) [search only].
- HS 8549 (e-waste) imports, value only, no weight: USD 7.15 million (2022), 4.20 (2023), 2.19 (2024), 1.54 (2025) — [Comtrade preview](https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=764&period=2025&cmdCode=8549&flowCode=M&partnerCode=0&partner2Code=0&motCode=0&customsCode=C00)

#### Plastic leakage and marine litter
- 2019 emissions to ocean: Thailand 22,806 t (world 979,458 t), 2021 river model — [Our World in Data CSV](https://ourworldindata.org/grapher/plastic-waste-emitted-to-the-ocean.csv)
- UN SDG modelled beach litter from Thai land sources ending in the ocean (t): 104,078 (2017); 84,055 (2018); 86,455 (2019); 91,281 (2020); 97,829 (2021) — [EN_MAR_BEALIT_OV](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MAR_BEALIT_OV&areaCode=764)
- Surveyed beach litter density (items per 100 m2): 87 (2019), 382 (2021), 348 (2022), 20 (2023), 34 (2024) — [EN_MAR_BEALIT_PUSA](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MAR_BEALIT_PUSA&areaCode=764)
- Other estimates [search only]: land-to-ocean leakage falling from 0.60 Mt (2000) to 0.37 Mt (2019) ([study](https://www.sciencedirect.com/science/article/abs/pii/S0921344923003385)); 336,000 t a year ([hotspotting report](https://plastichotspotting.lifecycleinitiative.org/wp-content/uploads/2020/11/Thailand_Final-report_2020_11_03_SMALL.pdf)); a World Bank material-flow summary gives a far smaller marine figure whose wording was unclear in the search text ([report](https://documents1.worldbank.org/curated/en/099515103152238081/pdf/P17099409744b50fc09e7208a58cb52ae8a.pdf)).

### Inferences
- WB, SDG and OECD municipal totals are the same series as PCD (2023: 26.95 Mt everywhere). Present them as one source, not three confirmations.
- WB's 34.5% and 27.7% equal PCD's 2023 "put to use" (9.31/26.95) and "improperly disposed" (7.47/26.95) shares; 37% is close to the proper-disposal share (37.7%). The mapping is inferred from arithmetic.
- OECD "recycling" for 2023 equals PCD's "put to use" (9.31 Mt), which is broader than material recycling in a strict sense. OECD's 2024 value (10.62 Mt) equals PCD's 2025 figure, not PCD's 2024 figure (10.51 Mt).
- The SDG recycling rate for 2019 (37.5%) does not equal OECD recycling divided by generation (12.52/28.71 = 43.6%), so the denominators or definitions differ.
- The e-waste gap (753 kt vs 439 kt) probably reflects different product coverage and method: the Monitor models all electrical and electronic equipment, the Thai series is a national inventory.
- The 2020 hazardous-waste drop and the PCD backlog jump (9.90 Mt in 2022 to 27.62 Mt in 2023) look like changes in definition or counting, not real changes. Do not chart them as trends without a note.
- Reporter data (149,728 t, 2024) exceeds mirror data (84,947 t); the absence of a 2025 import record is consistent with the ban, but partners still report exports to Thailand in 2025. This could be transit, misclassification, timing or illegal entry; the data cannot say which.

### Gaps
- No methodology note was found explaining the e-waste, hazardous-waste or backlog discrepancies.
- The Thai official e-waste figure from PCD itself was not retrieved.
- No Thailand value for formally recycled e-waste with a clear unit.
- Thailand-specific OECD plastic-leakage values do not appear in the OECD flows checked.

## Is there an open Sentinel-2-scale labelled dumpsite dataset?

### Takeaway
None was found as a packaged, documented release, so the earlier finding is not overturned. A partial route exists: the Global Plastic Watch code repository (CC BY-NC 4.0) holds model code and site geometry from a Sentinel-2 system, but a ready-to-train labelled patch set was not confirmed.

### Cited Findings
- Zenodo API searches (type=dataset) for "sentinel-2 AND dumpsite", "sentinel-2 AND waste sites", "illegal dumping AND satellite" and "dumpsite AND locations AND global" returned 0 records. "sentinel-2 AND landfill AND dataset" returned 3, none a Sentinel-2 dumpsite label set. "sentinel-2 AND plastic waste" returned 11, mostly unrelated — [Zenodo API](https://zenodo.org/api/records?q=sentinel-2+AND+dumpsite&type=dataset) [verified]
- Hugging Face dataset searches for "dumpsite" and "landfill" showed drone imagery and tabular records, no Sentinel-2 dumpsite set — [Hugging Face API](https://huggingface.co/api/datasets?search=dumpsite) [verified]
- Two web searches found only marine Sentinel-2 sets (MARIDA, MADOS) and no land-dumpsite release [search only] — [MADOS](https://marine-pollution.github.io/)
- The Sentinel-2 system behind Global Plastic Watch trained on 213 waste locations and 345 non-waste regions after 13 bootstrapping rounds (1,770 positive and 3,104 negative patch samples; pixel set of 200,663 positive and 3,687,725 negative spectrograms) — [PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0278997) [verified]
- The paper says site data is at globalplasticwatch.org, with an API and public code on GitHub; its data-availability statement does not (in the extract read) promise the labelled patches — [PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0278997)
- The repository is about 590 MB, licensed CC BY-NC 4.0, last pushed 2024-05 — [earthrise-media/plastics](https://github.com/earthrise-media/plastics) [verified]
- Recent labelled dumpsite sets that were found use sub-metre or drone imagery (20-50 cm for AerialWaste; about 2 cm for DroneWaste) — [AerialWaste paper](https://www.nature.com/articles/s41597-023-01976-9), [DroneWaste paper](https://www.nature.com/articles/s41597-026-07970-1)

### Inferences
- A team wanting Sentinel-2 detection would have to build its own labels: take confirmed polygons or points (GPW, Climate TRACE, OSM, PCD site list), pull the matching Sentinel-2 chips and check them by eye. Treat this as a project task, not a download.
- At 10 m per pixel a small dump covers few pixels, so many of Thailand's small open dumps are likely below reliable detection size.

### Gaps
- The GPW repository tree was filtered by file name only; training-data files under other names could exist. Open the repository's data and notebook folders before stating that no labels are published.
- Mendeley Data, IEEE DataPort, Figshare, Radiant MLHub and Google Earth Engine community catalogues were not searched directly. "None found" is not proof of none.
- One planned follow-up search on the global open-dumps working paper's data release was blocked by the session's permission check, so its data availability is unconfirmed.
