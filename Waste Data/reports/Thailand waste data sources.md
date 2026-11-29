# Thailand maps its waste, not its dumping

**The most useful fact for the team is that no open dataset of illegal industrial dumping exists for Prachin Buri or any other province, so a dumping tracker has to build that layer itself.** What can be downloaded today is the context around it: a monthly national register of waste-handling factories, factory coordinates last updated in 2023, official municipal disposal sites with coordinates, district tonnage tables, free satellite imagery, rain and river feeds, and boundary files. None of these records who moved which waste where, and the official complaint files show almost no hazardous-waste complaints in a province at the centre of the current news. No ready-made Sentinel-2 training set for land dumpsites was found either. The app's own value therefore lies in verified citizen reports, hand-checked incident points and honest satellite screening, laid over official layers. This report is a source store: findings come first, and the register at the end gives every full URL with format, access, years and how far it was checked. All checks date from **28 November 2026**.

The register and tables use six labels. **Opened** means a file or page of data was downloaded and read. **Tested live** means a request returned the described response. **Page read** means an article or documentation page was read. **Listed or link only** means the content was not examined. **Search summary only** means the claim needs confirmation before anyone quotes it. **Failed or refused** means the source did not deliver. Thai years convert by subtracting 543 (2568 = 2025).

## What to use first: official layers underneath, own reports on top

Build the map in this order. Register codes in brackets point to the full entry.

| Order | Use | Source | Watch out for |
|---|---|---|---|
| 1 | Province, district, sub-district base map | [HDX boundaries](https://data.humdata.org/api/3/action/package_show?id=cod-ab-tha) (D06) | CC BY-IGO, credit required |
| 2 | Licensed waste handlers | [DIW types 101/105/106 CSV](https://diw-dataset.diw.go.th/dataset/2271d6e9-cac4-4473-bf2b-e948b4ea2d36/resource/9293297a-0e6f-45d4-847d-4c5cb3bf9abf/download/factype101-105-106.csv) (A01) | Opened; addresses only |
| 3 | Points for those factories | [Ministry of Industry factory table](https://data.go.th/api/3/action/datastore_search?resource_id=ea528109-ad46-401d-8b38-b928cfa232b2&filters=%7B%22FPROVNAME%22%3A%22%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5%22%7D&fields=DISPFACREG,STATUS,Last_update&limit=2000) (A05) | April 2023; never request operator names |
| 4 | Known municipal dumps, to separate them from new suspects | [PCD disposal sites 2025](https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/40c04fc0-fb76-4a0c-a652-f4d4f59b600b/download/disposal_site_2568.csv) (B06) | 20 Prachin Buri sites, all open dumps |
| 5 | Satellite screening | [Sentinel-2](https://earth-search.aws.element84.com/v1) and [Sentinel-1 radar](https://planetarycomputer.microsoft.com/api/stac/v1) (D01, D02) | About 10 m pixels |
| 6 | Runoff and exposure context for alerts | [Rain](https://api-v3.thaiwater.net/api/v1/thaiwater30/public/rain_24h?province_code=25), [river level](https://api-v3.thaiwater.net/api/v1/thaiwater30/public/waterlevel_load?province_code=25), [water quality](https://pcd.gdcatalog.go.th/dataset/626c0b2d-9b1e-4e4f-ab64-9867aefbc83b/resource/1e90975d-9b15-4801-8cbf-7a7f95d24724/download/kabin_buri_68.csv) (C09, C10) | ThaiWater terms not found |
| 7 | Alerts | [LINE Messaging API](https://api.line.me/v2/bot/message/push) (C15) | Token and monthly quota |
| 8 | Incident seed points | [Thairath](https://www.thairath.co.th/news/politic/2960310), [Prachatai](https://prachatai.com/journal/2026/10/119229) and other news (G) | Hand-geocode and label as reported |

**The factory join is the first thing to test, because it will be incomplete.** The November 2026 DIW register lists **168** type 101, 105 and 106 factories in Prachin Buri ([DIW](https://diw-dataset.diw.go.th/dataset/factype101-105-106)). The April 2023 location table yields only 9, 27 and 14 of those types, **50 in total** ([datastore query](https://data.go.th/api/3/action/datastore_search?resource_id=ea528109-ad46-401d-8b38-b928cfa232b2&filters=%7B%22FPROVNAME%22%3A%22%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5%22%7D&fields=DISPFACREG,STATUS,Last_update&limit=2000)). Matching on registration number has not been tried. Unmatched factories need geocoding from their address, at sub-district precision at best, and the map should show which points are exact.

For the pitch, lead with figures that are dated and traceable: the district industrial waste tables, the DIW factory counts, the November inspection results and the zero properly disposed municipal waste in the province. For model work, start with permissive image sets for citizen photos (pLitterStreet, DroneWaste) and treat satellite detection as a labelling project the team runs itself.

## Industrial waste data stops at registers and totals

**Open downloads describe facilities and annual tonnage, not movements.** No public file of manifest records, transporter lists, truck GPS tracks, generator-to-receiver flows, enforcement orders by factory or accepted waste codes was found. News reports say DIW requires an electronic manifest with truck GPS tracking, with no public access indicated (search summary only; [Bangkokbiznews](https://www.bangkokbiznews.com/business/980275)). The DIW transport-notification package on data.go.th holds only shortcuts to old dashboards ([data.go.th](https://data.go.th/dataset/waste)).

The register of waste handlers is the strongest asset. It holds 2,944 national rows and is declared monthly ([DIW](https://diw-dataset.diw.go.th/dataset/factype101-105-106)). Counts below come from the 11 November 2026 file.

| Province | Type 101 | Type 105 | Type 106 | Total |
|---|---|---|---|---|
| Chon Buri | 12 | 299 | 112 | 423 |
| Chachoengsao | 2 | 129 | 132 | 263 |
| Rayong | 12 | 143 | 87 | 242 |
| **Prachin Buri** | 13 | 84 | 71 | **168** |
| Sa Kaeo | 1 | 6 | 10 | 17 |
| Chanthaburi | 1 | 4 | 1 | 6 |
| Nakhon Nayok | 0 | 4 | 0 | 4 |
| Trat | 0 | 0 | 0 | 0 |

Types 101, 105 and 106 cover waste treatment, sorting or landfill, and recycling. A news count of 155 waste plants in Prachin Buri ([Thai PBS World](https://www.thaipbsworld.com/pollution/573227)) equals types 105 plus 106 above, so it most likely excludes type 101.

### Provincial tonnage swings too much to measure leakage

| Prachin Buri | Generated (t) | Disposed (t) | Si Maha Phot generated (t) |
|---|---|---|---|
| 2022 | 164,738 | 1,547,887 | 105,433 |
| 2023 | 39,875 | 38,962 | 26,802 |
| 2024 | about 47,643 | about 49,686 | 35,384 |
| 2025 | about 12,051 | about 23,404 | 11,331 |

These are sums of district rows ([generated](https://prachinburi.gdcatalog.go.th/dataset/bd524182-1dda-44b8-a108-6182384428f0/resource/f23d387a-7164-4fb9-add1-e50a56a69ca2/download/untitled.csv), [disposed](https://prachinburi.gdcatalog.go.th/dataset/62a0a7a5-9fb3-4fba-bed6-4e3f75458518/resource/6f26dc81-6bd8-464e-bf42-e2a2e6a22c1e/download/untitled.csv)). Output falls by an order of magnitude, 2022 disposal is about nine times generation, and no metadata explains either. **A gap between the two columns is not a quantity of illegally dumped waste.** The district factory-count files from the same catalogue also disagree with the DIW register, for example type 101 counts of 10, 1, 7 and 2 across 2022-2025 against 13 ([type 101 file](https://prachinburi.gdcatalog.go.th/dataset/3e66a646-63f8-46e9-b781-4bb75176bb7e/resource/126e1f1b-1f32-4bff-a8b2-beb19fcfefda/download/untitled.csv)). Rayong's series is smoother, falling from 721,918 t in 2021 to 538,342 t in 2025 while reporting factories rose from 1,733 to 2,116 ([Rayong](https://rayong.gdcatalog.go.th/dataset/4884bc43-3a1b-4ec6-b443-dd892d2394ef/resource/35cefa7f-9438-4a79-b5df-a7748cb6fef0/download/untitled.csv)).

Nationally, NESDC figures reported in the press give about **24.5 million t of industrial waste a year over 2016-2025**, mostly non-hazardous, with hazardous waste rising from about 1.1 to about 1.5 million t; the article states a 40.8% rise, while the rounded figures give 36% ([The Standard](https://thestandard.co/wealth-in-depth-hazardous-waste-disposal-cost-gap-nesdc/)). AFP puts hazardous waste at about 3 million t and non-hazardous at over 30 million t, without stating a basis ([France 24](https://www.france24.com/en/live-news/20261119-thai-floods-expose-waste-pollution-in-garbage-dump-region)). The DIW workbook shows 22.164 million t entering the system and 1.755 million t of hazardous waste properly managed in fiscal 2022, after a swing from 45.78 million t in 2018 to 17.25 million t in 2019 ([NESDC portal](https://opendata.nesdc.go.th/dataset/df830ee3-2c09-48b8-8e94-4ad3320034db/resource/2428c58e-e610-413e-897e-f21dd4797e6d/download/.xlsx)). No current official estimate of generation against manifested volume was found.

### Dumping counts depend on who counts

The environmental group EARTH compiled **about 380 publicly reported incidents in 2017-2025** (about 265 wastewater, about 117 solid waste), likely an undercount and with no province or year table ([Policy Watch](https://policywatch.thaipbs.or.th/article/environment-204)). For Prachin Buri, a committee statement of 28 October 2026 names **18** sites: nine in Si Maha Phot, seven in Kabin Buri and two in Si Mahosot ([Prachatai](https://prachatai.com/journal/2026/10/119229)). A researcher cites **more than 60** suspected sites ([France 24](https://www.france24.com/en/live-news/20261119-thai-floods-expose-waste-pollution-in-garbage-dump-region)). Civil society had mapped **at least 67** dumping or wastewater discharge points by a 17 September hearing, where officials said a public map was being prepared and the provincial industry office was described as having only four or five staff ([Thairath](https://www.thairath.co.th/news/politic/2960310)). These use different definitions and must not be added or read as a trend. The official map was not found published.

Complaint files are a poor proxy. The PCD recorded 9 complaints of all kinds in Prachin Buri in 2024 and 3 in 2025, **none about solid or hazardous waste** ([2024](https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/80e120ee-2af8-40f0-9949-14c2f23fa562/download/pollutionpointandreport2567.csv), [2025](https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/13e9d79d-506c-4941-b292-5f4b10342cc2/download/complain-2568.csv)). The provincial waste-complaint file shows one case each in 2021 and 2022 and zero in 2023-2025 ([province](https://prachinburi.gdcatalog.go.th/dataset/9b6bb087-a6ec-410b-8196-6ba0d523de6a/resource/173fafe1-b5c1-47ff-a038-39e2cd1c4485/download/untitled.csv)). The Ministry of Industry file shows 34 industrial complaints there in fiscal 2022 ([ministry](https://industry.gdcatalog.go.th/dataset/91f846b3-8006-442b-b9bd-a41a1ad6c78e/resource/31cb4879-87fd-4b30-a43d-e25e4fbbd62a/download/complaints-2565.csv)); its in-process and closed columns do not reconcile with the totals in every province.

Enforcement figures are moving weekly. A drive covering 3,049 type 105 and 106 factories found **375 of 752 non-compliant** from 2 to 9 November 2026, with 470 administrative orders reported although the three section counts add to 457; in five pilot provinces, 296 of 380 failed and three Prachin Buri factories were suspended ([Naewna](https://www.naewna.com/n/?p=156968)). Customs reported 9,670 t of smuggled waste in the eleven months to August 2026, and the maximum Factory Act fine for illegal dumping is 200,000 baht ([Thai PBS World](https://www.thaipbsworld.com/pollution/573227)). After an October 2026 Prachin Buri landfill leak, PCD sampling found petroleum hydrocarbons of 114,860 mg/L nearest the embankment and under 3 mg/L at 435 m and 850 m ([Nation Thailand](https://www.nationthailand.com/news/general/40072789)).

For import context, Customs files show plastic scrap (HS 3915) at 178,090 t in 2022, 201,715 t in 2023 and 149,727 t in 2024, with no rows in 2025 or January-August 2026; electrical and electronic waste (HS 8549) was 1,025 t, 566 t, 456 t and 1,236 t in 2022-2025 and about 609 t in January-August 2026 ([Customs](https://data.go.th/dataset/ctm_06_09)). The missing plastic rows fit the import ban from January 2025. Declarations cannot show smuggled or misdeclared loads.

## Municipal waste is far better documented

The Pollution Control Department publishes province files for 2020-2025 that share one province-name key. For 2025 it reports **27.76 million t generated**, 10.62 million t utilized, 11.10 million t properly disposed, 6.04 million t improperly disposed, a 25.09 million t backlog, and only **119 proper disposal sites against 1,926 improper ones** ([PCD dashboard](https://thaimsw.pcd.go.th/report_country.php)). "Utilized" includes composting and similar uses, so it is not a recycling rate ([State of Pollution 2025](https://www.pcd.go.th/wp-content/uploads/2026/07/pcdnew-2026-11-23_02-57-28_343236.pdf)).

| Prachin Buri | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|---|
| Generated, t/day | 511.6 | 485 | 448 | 451 | 460 | 493 |
| Utilized, t/day | 137.2 | 101 | 90 | 100 | 107 | 140 |
| Properly disposed | none | none | none | none | none | none |
| Improperly disposed, t/day | 374.4 | 384 | 358 | 351 | 353 | 353 |
| Backlog, t | 203,407 | 199,373 | 222,900 | 256,040 | 256,040 (fix: 336,188) | 349,139.84 |

Sources: [generated](https://gdcatalog.go.th/dataset/gdpublish-waste-data-province), [utilized](https://gdcatalog.go.th/dataset/gdpublish-13-8-waste-commu-recover), [proper](https://gdcatalog.go.th/dataset/gdpublish-13-9-waste-commu-dis-legal), [improper](https://gdcatalog.go.th/dataset/gdpublish-13-10-waste-commu-dis-illegal), [backlog](https://gdcatalog.go.th/dataset/gdpublish-13-11-residual-waste). **PCD site totals differ between pages.** The 2025 site file has 2,073 rows nationally, matching the 119 proper, 1,926 improper and 28 transfer stations on the dashboard. The province-by-province search list on thaimsw.pcd.go.th, collected on 26 November 2026, gave 1,945 unique sites (101 proper, 1,822 improper, 22 transfer). State which one is used when quoting a count.

**"Improperly disposed" measures how municipal waste was managed; it does not count illegal-dumping incidents.** The 2025 site file lists 20 Prachin Buri sites, all open dumps with coordinates, taking 340 t/day ([site file](https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/40c04fc0-fb76-4a0c-a652-f4d4f59b600b/download/disposal_site_2568.csv)). A Department of Local Administration file gives a lower backlog of 218,691 t across two clusters ([DLA](https://opendata.dla.go.th/dataset/1afe6727-2d3e-44b4-8aa4-ee3432bd2e2f/resource/34c4e05e-3a02-4ef0-b2f2-1cc4db145e79/download/2568-clusters-76-.xlsx)). The household survey shows burning of garbage falling from 27.6% of households in 2021 to 14.5% in 2025, in a multiple-answer question ([NSO](https://catalogapi.nso.go.th/api/index?table=SES_0705_08_0060_01&format=csv)).

Other streams are national. The 2025 report estimates about 9.26 million t of food waste, 2.94 million t of single-use plastic waste (75% not utilized) and 1,089,929 t of household hazardous waste, of which only 3.10% was properly managed; infectious waste was 91,071.95 t, 99.2% properly treated ([State of Pollution 2025, pp. 22-30](https://www.pcd.go.th/wp-content/uploads/2026/07/pcdnew-2026-11-23_02-57-28_343236.pdf)). The hazardous-waste method changed in 2025, so it cannot be compared with 2024's 685,999 t ([national CSV](https://pcd.gdcatalog.go.th/dataset/a47ebe86-3f74-4f60-b945-9ecdf4def2d0/resource/09094731-3d80-473e-afa4-16bc4254896a/download/hazardous-waste.csv)).

Clean the files before use. The 2025 province files contain a total row that doubles any column sum ([file](https://pcd.gdcatalog.go.th/dataset/506db4fa-ec62-41f2-834b-4cf4566a1ce3/resource/602fd09c-a9a7-4cbe-b25c-a389d01d6bad/download/province_waste_generated_2568.csv)); a [clean copy](https://prachinburi.gdcatalog.go.th/dataset/60296e70-d7d9-4bc8-a5d8-a05b81c10923/resource/46cd2cd6-85b8-49bd-a496-e3fd58b6430d/download/untitled.csv) exists for generation. Encodings mix UTF-8 and CP874, many files are named untitled.csv, and site-file columns change between years. The same report gives 6.04 million t improperly disposed in its headline and 4.80 million t in its flow text; the difference equals the 1.24 million t managed at source, which suggests two definitions ([report](https://www.pcd.go.th/wp-content/uploads/2026/07/pcdnew-2026-11-23_02-57-28_343236.pdf)).

## Satellites and APIs work, but dumpsite labels are missing

**A map prototype can run without paid data or API keys; alerts are the exception.** CKAN catalogues on [data.go.th](https://data.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=10), [PCD](https://pcd.gdcatalog.go.th/api/3/action/package_search?rows=0) and [gdcatalog](https://gdcatalog.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=10) answered anonymously, as did ThaiWater, [Open-Meteo](https://api.open-meteo.com/v1/forecast?latitude=14.05&longitude=101.37&daily=precipitation_sum&forecast_days=3&timezone=Asia%2FBangkok), Thai Meteorological Department observations through a [demo key](https://data.tmd.go.th/api/WeatherToday/V2/?uid=api&ukey=api12345&format=json), and imagery search. [GISTDA](https://api-gateway.gistda.or.th/api/2.0/resources/features/flood/1day?limit=1), [FIRMS](https://firms.modaps.eosdis.nasa.gov/api/area/csv/NOKEY/VIIRS_SNPP_NRT/101.2,13.7,102.1,14.5/1), the Meteorological Department forecast, LINE and the Traffy Exchange API need credentials. The DGA terms still require registration and cap use at 1,000 requests a day ([terms](https://data.go.th/uploads/page_images/2021-04-30-061647.317473Conditions-for-Use-of--Open-Government-Data-PortalEN28042021.pdf)), and data.go.th sent no cross-origin header, so call it from a server and cache.

Imagery over Prachin Buri was fresh: Sentinel-2 scenes from the day of testing, though one pair showed 44.8% and 26.3% cloud ([Earth Search](https://earth-search.aws.element84.com/v1)), and radar scenes from 21 and 24 November ([Planetary Computer](https://planetarycomputer.microsoft.com/api/stac/v1)). Radar sees through cloud. At about 10 m, neither is likely to find a small roadside dump; screening should flag larger ground changes for a person to check.

Crowd data will not fill the gap. A Traffy public search for Prachin Buri returned **one ticket**, about a road ([Traffy](https://publicapi.traffy.in.th/share/teamchadchart/search?limit=1&province=%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5)). An OpenStreetMap query for landfill and waste-facility tags over the province area returned **zero** objects, while the same box held 106 fuel stations ([Overpass](https://overpass-api.de/api/interpreter)).

**No packaged, documented Sentinel-2 dumpsite label set was found**; this is a limit of the search, not proof that none exists. The closest system trained on 213 waste locations ([PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0278997)), and its repository offers code and unverified Thai candidate points under a non-commercial licence ([repository](https://github.com/earthrise-media/plastics/tree/main/data/model_outputs)). Labelled dumpsite sets use sub-metre or drone imagery, which suits photo verification rather than 10 m screening.

| Task | Best candidate | Licence | Thai content |
|---|---|---|---|
| Street litter in citizen or vehicle photos | [pLitterStreet](https://zenodo.org/records/8288500) | CC BY 4.0 | Yes |
| Item sorting | [AlphaTrash](https://github.com/Patipol-BKK/alphatrash-dataset), [TACO](https://zenodo.org/records/3587843) | MIT; CC BY 4.0 annotations | AlphaTrash only |
| Dump piles from drones | [DroneWaste](https://zenodo.org/records/17045559), [drone dumpsite set](https://huggingface.co/datasets/INS-IntelligentNetworkSolutions/Waste-Dumpsites-DroneImagery) | CC BY 4.0 | Not identified |
| Aerial illegal-landfill benchmark | [AerialWaste](https://zenodo.org/records/12607190) | CC BY-NC-ND 4.0 | No |
| Candidate locations to label | [Climate TRACE](https://api.climatetrace.org/v6/assets?countries=THA&subsectors=solid-waste-disposal), [GPW points](https://github.com/earthrise-media/plastics/tree/main/data/model_outputs), OpenStreetMap, PCD sites | Mixed | Yes |
| Thai complaint text classification | [Traffy extract](https://huggingface.co/datasets/KDAI-NLP/traffy-fondue-type-only) | Uploader's tag only | Yes |

The Traffy extract has 406,266 rows, of which 32,014 are flagged as cleanliness complaints. Climate TRACE lists 86 Thai dumpsites with modelled tonnage ([API](https://api.climatetrace.org/v6/assets?countries=THA&subsectors=solid-waste-disposal)), and OpenStreetMap had 65 landfill objects nationally ([Overpass](https://overpass-api.de/api/interpreter)).

International statistics add context but little independent evidence. [World Bank](https://data360api.worldbank.org/data360/data?DATABASE_ID=WB_WAW&REF_AREA=THA), [UN SDG](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_GENV&areaCode=764) and [OECD](https://sdmx.oecd.org/public/rest/data/OECD.ENV.EPI,DSD_MUNW@DF_MUNW,/all?startPeriod=2014&format=csvfilewithlabels) municipal totals repeat Thai reporting (26.95 million t in 2023), so cite them as one source. OECD's 2024 recycling value of 10.62 million t equals the PCD figure for 2025, a possible year misalignment. E-waste for 2022 is 753,000 t in the Global E-waste Monitor ([ITU](https://www.itu.int/en/ITU-D/Environment/Pages/Priority-Areas/E-waste/Country%20Pages/Thailand.aspx)) and 439,450 t in the UN series ([SDG API](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_EWT_GENV&areaCode=764)). The UN hazardous-waste series falls from 1.75 million t in 2019 to 230,538 t in 2020 ([SDG API](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_HAZ_GENV&areaCode=764)), which looks like a definition change. Food waste of 12.64 million t in 2022 is a model estimate ([SDG API](https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=AG_FOOD_WST&areaCode=764)), well above PCD's 2025 figure.

## Licences, personal data and gaps limit what the app can claim

**Several attractive sources restrict reuse.** AerialWaste bars commercial use and sharing of adapted material. Global Plastic Watch data and code are non-commercial, as is [Open-Meteo's free tier](https://open-meteo.com/en/terms). These may suit a student entry and block a later product. OpenStreetMap's ODbL requires credit and share-alike for derived databases. The [PCD dashboard](https://thaimsw.pcd.go.th/report_country.php) says All Rights Reserved even though PCD's CSVs are catalogued as open. "Open Data Common" is a catalogue label whose terms were not read, and some datasets state no licence. Third-party Traffy extracts carry MIT or share-alike tags that cannot grant more than the platform owner allows, and no official reuse terms for the public share feed were found. SpotGarbage, built from scraped web images, has no licence file. Comtrade, OECD, UN and ITU terms were not checked, so cite values and do not republish bulk extracts.

**Treat citizen and factory data as personal data.** The factory table's ONAME field can name a private individual ([datastore](https://data.go.th/api/3/action/datastore_search?resource_id=ea528109-ad46-401d-8b38-b928cfa232b2&limit=1)); exclude it with the fields parameter. Disposal-site files also carry an operator column. Traffy records hold coordinates, photos and free text, and its specification places PDPA compliance, masking and legal responsibility on the re-user ([specification](https://exchange.traffy.in.th/openapi.yaml)). For the team's own reports, collect the minimum, get consent, blur faces and number plates, keep reporter identity and precise home locations private, and publish no raw Traffy records. A marker on a map can read as an accusation: show each point's source, date and status (reported, official, satellite candidate, verified), and do not name a company as a dumper without an official finding. Provide a correction route. Follow the [Nominatim limit](https://operations.osmfoundation.org/policies/nominatim/) of one request a second and cache Overpass results.

**The main gaps remain.** Missing are incident tables by province and year, public coordinates of illegal dumps, manifest and transport data, factory-level enforcement records, downloadable seizure statistics, per-municipality tonnage and any Thai government image set of waste. EARTH's website refused access, DIW's main site and e-report pages could not be read, and ThaiWater, GISTDA and Meteorological Department terms were not found. No official note explains the backlog "fix" file or the volatility in industrial totals. Worth requesting directly: the promised Prachin Buri dumping map, the post-9-November inspection results and EARTH's incident database.

## Conclusion

The team's opening is narrower and stronger than "an AI that finds illegal dumps from space". Official data can say where licensed waste handlers and known municipal dumps are; it cannot say where waste went. An app that records dated, checkable observations and sets them beside those layers would create the missing dataset rather than repackage existing ones. That also sets the right success measure: the share of alerts that a person confirms, not the number of red markers.

Two quick experiments decide the design. Join the factory register to the 2023 coordinates and see how many of the 168 Prachin Buri waste handlers get a trustworthy point. Then take a few publicly reported dump sites and check by eye whether they are visible in Sentinel-2 and Sentinel-1 before and after dumping. If most are not, satellite imagery belongs in the app as supporting evidence and a screen for large sites, with citizen reports as the primary signal.

## Source register

Every entry gives publisher or name, format, years, licence or access, check status and full URL. "Licence not checked" means permission to reuse is unknown, not granted.

### A. Industrial, hazardous and enforcement data

**A01. Waste-handling factories, types 101/105/106 (Department of Industrial Works, DIW)**  
CSV; 2,944 national rows to tambon level, no coordinates; updated 2026-11-11, declared monthly; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
File: <https://diw-dataset.diw.go.th/dataset/2271d6e9-cac4-4473-bf2b-e948b4ea2d36/resource/9293297a-0e6f-45d4-847d-4c5cb3bf9abf/download/factype101-105-106.csv>  
Dataset page: <https://diw-dataset.diw.go.th/dataset/factype101-105-106>

**A02. Factories in Chon Buri, Rayong, Chachoengsao (DIW)**  
XLSX (served as text/csv); 8,335 rows; 2026-11-11, monthly; excludes Prachin Buri; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://diw-dataset.diw.go.th/dataset/0e396901-f467-48f9-98a4-9f8642508644/resource/08cd67da-127d-4c23-97fa-dc98ad6863d6/download/fac-eec-class3.xlsx>

**A03. All class-3 factories, potential waste generators (DIW)**  
CSV; national, tambon level; 2026-11-11, monthly; Catalogue label "Open Data Common", no login  
Checked: *Listed or link only, content not read*  
<https://diw-dataset.diw.go.th/dataset/2d778482-a081-4b1e-9803-89e35523c50c/resource/326c8b48-1b0a-4e0e-8eca-4da485abd170/download/factype3.csv>

**A04. Chemical use in factories by province (DIW)**  
CSV and XLSX; 655 rows, no year column; posted 2026-05-21; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
CSV: <https://diw-dataset.diw.go.th/dataset/9f7d6b85-9756-41ba-bc30-56be4f48070a/resource/b2bc63fb-0d12-4966-9c37-94ea7dddae33/download/untitled.csv>  
XLSX: <https://diw-dataset.diw.go.th/dataset/9f7d6b85-9756-41ba-bc30-56be4f48070a/resource/a83613a1-4629-49bc-8865-d1b17df2a20d/download/untitled.xlsx>

**A05. Factory locations, eastern region: ที่ตั้งประกอบกิจการโรงงาน (Ministry of Industry, ops_13_04)**  
CSV and JSON datastore with LAT/LNG; data to April 2023; Catalogue label "Open Data Common", no login; contains operator names (ONAME)  
Checked: *Tested live (datastore); full CSV not downloaded*  
Package: <https://data.go.th/api/3/action/package_show?id=ops_13_04>  
Sample row: <https://data.go.th/api/3/action/datastore_search?resource_id=ea528109-ad46-401d-8b38-b928cfa232b2&limit=1>  
Prachin Buri query without names: <https://data.go.th/api/3/action/datastore_search?resource_id=ea528109-ad46-401d-8b38-b928cfa232b2&filters=%7B%22FPROVNAME%22%3A%22%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5%22%7D&fields=DISPFACREG,STATUS,Last_update&limit=2000>  
Full CSV: <https://industry.gdcatalog.go.th/dataset/a4e85b60-3fd5-4c50-9450-5e139cb1b0e1/resource/ea528109-ad46-401d-8b38-b928cfa232b2/download/eastern.csv>  
Paged HTML viewer: <https://openapi.industry.go.th/gdcatalog/Business_Location_RDF.php>

**A06. Factory licence data dictionary (Ministry of Industry, ops_21_01)**  
XLSX dictionary plus RDF service at openapi.industry.go.th; licence not recorded  
Checked: *Listed or link only, content not read*  
Dictionary: <https://industry.gdcatalog.go.th/dataset/ba35a31e-9410-4d64-97c2-0a8a9cdd4ff9/resource/5d10112b-5dfa-4ab6-a310-ff337a6cf902/download/data-dic-factorylicensev2.xlsx>  
Catalogue, also lists factory status ops_13_03: <https://industry.gdcatalog.go.th>

**A07. Prachin Buri industrial waste generated, by district**  
CSV; 2022-2025, 28 rows, tonnes; modified 2026-09-23; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://prachinburi.gdcatalog.go.th/dataset/bd524182-1dda-44b8-a108-6182384428f0/resource/f23d387a-7164-4fb9-add1-e50a56a69ca2/download/untitled.csv>

**A08. Prachin Buri industrial waste disposed, by district**  
CSV; 2022-2025, tonnes; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://prachinburi.gdcatalog.go.th/dataset/62a0a7a5-9fb3-4fba-bed6-4e3f75458518/resource/6f26dc81-6bd8-464e-bf42-e2a2e6a22c1e/download/untitled.csv>

**A09. Prachin Buri factory counts, types 101, 105, 106**  
CSV; district by year 2022-2025; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
Type 101: <https://prachinburi.gdcatalog.go.th/dataset/3e66a646-63f8-46e9-b781-4bb75176bb7e/resource/126e1f1b-1f32-4bff-a8b2-beb19fcfefda/download/untitled.csv>  
Type 105: <https://prachinburi.gdcatalog.go.th/dataset/142c8aab-020b-4826-9bb6-fe8d2a9946a6/resource/3a3ed756-e0a0-49da-ab01-3cb0b39d186a/download/untitled.csv>  
Type 106: <https://prachinburi.gdcatalog.go.th/dataset/4808248a-54bd-4fdc-81e7-13685c5f576c/resource/88cd91a0-74bc-4647-93f6-ac6b53805560/download/untitled.csv>

**A10. Prachin Buri waste-problem complaint counts**  
CSV (CP874/TIS-620); 2021-2025, provincial totals; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://prachinburi.gdcatalog.go.th/dataset/9b6bb087-a6ec-410b-8196-6ba0d523de6a/resource/173fafe1-b5c1-47ff-a038-39e2cd1c4485/download/untitled.csv>

**A11. Prachin Buri waste and hazardous waste plans**  
Listed as XLSX with a .csv file name; Catalogue label "Open Data Common", no login  
Checked: *Listed or link only, content not read*  
<https://prachinburi.gdcatalog.go.th/dataset/31b14ff2-f1e3-4bd5-951a-edd19d85a0da/resource/8409b134-a728-47bb-aab3-fa4a8732c5b8/download/untitled.csv>

**A12. Rayong industrial waste generated**  
CSV; 2021-2025; modified 2026-05-25; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://rayong.gdcatalog.go.th/dataset/4884bc43-3a1b-4ec6-b443-dd892d2394ef/resource/35cefa7f-9438-4a79-b5df-a7748cb6fef0/download/untitled.csv>

**A13. Rayong industrial waste reused or recycled**  
CSV; monthly from January 2021; hazardous and non-hazardous tonnes; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://rayong.gdcatalog.go.th/dataset/ca513b58-784c-4c86-b5d1-f0e0637a20c3/resource/71152737-ba89-44fa-bec4-cc577a07ac9d/download/.csv>

**A14. Sa Kaeo industrial waste generated, disposed, transported**  
CSV; from 2020; transport file in tonnes per month; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
Generated: <https://sakaeo.gdcatalog.go.th/dataset/7ca6c36c-5da0-4ef0-9922-6587f00ca8e7/resource/42bdb878-8d9b-4df9-bb9c-5ee0dffaed52/download/dataset_11_03.csv>  
Disposed: <https://sakaeo.gdcatalog.go.th/dataset/a4a77ef9-8823-473d-b3c4-83c50af8c65a/resource/1c265015-408d-46d1-903e-884e047a1998/download/dataset_11_05.csv>  
Transported: <https://sakaeo.gdcatalog.go.th/dataset/6a12e276-9324-4929-bbfa-edf4943f3bb7/resource/7ae01322-d6c9-4589-b493-ecfc59c2fd0c/download/dataset_12_06.csv>

**A15. Ayutthaya industrial waste disposed (comparison province)**  
CSV; 2016-2025; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://phranakhonsiayutthaya.gdcatalog.go.th/dataset/f4d1ebc8-c7e9-4247-bae2-ec984403a47d/resource/a5b9cb11-1e0c-42b1-83d4-ff435eb345b1/download/untitled.csv>

**A16. Lop Buri and Saraburi industrial waste tables**  
CSV; years and licence not checked  
Checked: *Listed or link only, content not read*  
Lop Buri non-hazardous: <https://lopburi.gdcatalog.go.th/dataset/2d4b3f17-85df-4c87-8b82-5056c35fd74c/resource/0ac603cc-5580-4179-b58b-831abe50204f/download/raffle-non-d.csv>  
Lop Buri hazardous: <https://lopburi.gdcatalog.go.th/dataset/2d4b3f17-85df-4c87-8b82-5056c35fd74c/resource/79c73282-7f95-41f7-aefd-da41cbcb115a/download/raffle-dangerous.csv>  
Saraburi: <https://saraburi.gdcatalog.go.th/dataset/d866f3c2-4ca0-4619-96b6-2454186d60d2/resource/5ca6bed2-f2e4-4736-953b-f59930dfe5bc/download/industrial-waste.csv>

**A17. NSO StatHub series on industrial waste notified for receipt**  
Web statistics view; licence not checked  
Checked: *Listed or link only, content not read*  
<https://stathub.nso.go.th/vis?tm=%E0%B8%81%E0%B8%B2%E0%B8%81%E0%B8%AD%E0%B8%B8%E0%B8%95%E0%B8%AA%E0%B8%B2%E0%B8%AB%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1&df[ds]=ds-stathub-release&df[id]=DF_21DI_WASTE_RCV&df[ag]=TNSO&df[vs]=1.0>

**A18. Industrial complaints by province and month (Ministry of Industry)**  
CSV; 924 rows, fiscal 2022 (from October 2021); modified 2025-10-24; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://industry.gdcatalog.go.th/dataset/91f846b3-8006-442b-b9bd-a41a1ad6c78e/resource/31cb4879-87fd-4b30-a43d-e25e4fbbd62a/download/complaints-2565.csv>

**A19. Industrial waste entering the system 2559-2565 (DIW data on the NESDC portal)**  
XLSX; fiscal 2016-2022, national; "Open Government" licence; last modified 2023-03-08; same content as the team's file สถิติการบริหารจัดการกากอุตสาหกรรม ตั้งแต่ปี 2559 - 2565.xlsx  
Checked: *Opened*  
File: <https://opendata.nesdc.go.th/dataset/df830ee3-2c09-48b8-8e94-4ad3320034db/resource/2428c58e-e610-413e-897e-f21dd4797e6d/download/.xlsx>  
Dataset page: <https://opendata.nesdc.go.th/dataset/industrial-waste>

**A20. NESDC second dataset, industrial waste management**  
API returned HTTP 503  
Checked: *Failed or refused*  
<https://opendata.nesdc.go.th/dataset/industrial-waste-management>

**A21. DIW "unused materials" data on data.go.th, including hazardous waste transport notifications**  
CC-BY; the 3.6 KB ZIP holds only shortcuts to old dashboards, no data rows; files date from 2020  
Checked: *Opened (no data inside); dashboard answered HTTP 200, content not read*  
Dataset page: <https://data.go.th/dataset/waste>  
ZIP: <https://data.go.th/dataset/f6e4b4f7-c84e-4672-a8fb-9f4ae1cedf18/resource/a155d2e3-3df9-48b9-bf5b-6c2b390900c2/download/waste-_idw_a.zip>  
Dashboard: <http://api.diw.go.th/public/tableauPublic.jsp?name=A4>

**A22. DIW waste-movement permit system document (กอ.1/กอ.2)**  
PDF for operators and officers; no public API found  
Checked: *Search summary only*  
<https://e-waste.diw.go.th/waste/_document/doc.pdf>

**A23. IEAT (industrial estates) datasets**  
Mostly announcements; no waste dataset found  
Checked: *Listed or link only, content not read*  
<https://data.go.th/dataset/ieat-annoucement>

**A24. PCD pollution complaints by province and type**  
CSV; series 2018-2025 (2024 and 2025 files opened); modified 2026-07-21; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
2024: <https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/80e120ee-2af8-40f0-9949-14c2f23fa562/download/pollutionpointandreport2567.csv>  
2025: <https://pcd.gdcatalog.go.th/dataset/3f0b64bd-e03b-49ca-a577-7a4480e38ca8/resource/13e9d79d-506c-4941-b292-5f4b10342cc2/download/complain-2568.csv>

**A25. Community hazardous waste, national series (PCD)**  
CSV; 2017-2024 generated, collected, properly managed; household waste, not industrial; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://pcd.gdcatalog.go.th/dataset/a47ebe86-3f74-4f60-b945-9ecdf4def2d0/resource/09094731-3d80-473e-afa4-16bc4254896a/download/hazardous-waste.csv>

**A26. Customs imports by 11-digit code (Thai Customs)**  
CSV/XLSX, about 20 MB per year; annual 2017-2025 plus monthly January-August 2026; national only; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
Dataset page: <https://data.go.th/dataset/ctm_06_09>  
2024: <https://catalog.customs.go.th/dataset/a75edcde-da77-4056-ba62-93fd59903942/resource/0bf3af85-8e89-4bb2-8489-81fbee2bd5d0/download/importvalueperhscode11digits_statisticscode67.csv>  
2025: <https://catalog.customs.go.th/dataset/a75edcde-da77-4056-ba62-93fd59903942/resource/c60d447d-0b07-43cf-84ae-0db997171cd2/download/importvalueperhscode11digits_statisticscode68.csv>  
August 2026: <https://catalog.customs.go.th/dataset/a75edcde-da77-4056-ba62-93fd59903942/resource/ffbf63da-f4f3-4694-9b27-d08b53ea7c78/download/importvalueperhscode11digits_statisticscode0869.csv>

**A27. Customs imports by 4-digit heading**  
CSV/XLSX; value only, no weight; Catalogue label "Open Data Common", no login  
Checked: *Opened*  
<https://data.go.th/dataset/ctm_06_05>

**A28. State Audit Office inspection of industrial hazardous waste management**  
PDF; licence not checked  
Checked: *Search summary only*  
<https://en.audit.go.th/sites/default/files/files/inspection-results/%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%95%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B8%AA%E0%B8%AD%E0%B8%9A%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%94%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B4%E0%B8%99%E0%B8%87%E0%B8%B2%E0%B8%99_1.pdf>

**A29. Chon Buri and Chachoengsao provincial catalogues**  
A search for กาก returned only agriculture datasets  
Checked: *Tested live*  
Chon Buri: <https://chonburi.gdcatalog.go.th>  
Chachoengsao: <https://chachoengsao.gdcatalog.go.th>


### B. Municipal, household hazardous and infectious waste

PCD files carry the catalogue label "Open Data Common" and needed no login. B01-B08 list every yearly file. Years in file names are Buddhist Era (2563 = 2020, 2568 = 2025).

**B01. Waste generated by province**  
CSV; 2020-2025; tonnes per day  
Checked: *Opened*  
Dataset page: <https://gdcatalog.go.th/dataset/gdpublish-waste-data-province>  
2563: <https://pcd.gdcatalog.go.th/dataset/506db4fa-ec62-41f2-834b-4cf4566a1ce3/resource/3054c5ad-8412-45b3-8927-eb51d7381fc3/download/province_waste_generated_2563.csv>  
2564: <https://pcd.gdcatalog.go.th/dataset/506db4fa-ec62-41f2-834b-4cf4566a1ce3/resource/62f1ff58-da1b-4563-a192-f2c0c7b19290/download/province_waste_generated_2564.csv>  
2565: <https://pcd.gdcatalog.go.th/dataset/506db4fa-ec62-41f2-834b-4cf4566a1ce3/resource/a6dba98f-5be1-435d-add7-eadf6933a505/download/province_waste_generated_2565.csv>  
2566: <https://pcd.gdcatalog.go.th/dataset/506db4fa-ec62-41f2-834b-4cf4566a1ce3/resource/8dea0bf6-fd7a-4ea6-b4a3-4dd2fa9c5ff6/download/province_waste_generated_2566.csv>  
2567: <https://pcd.gdcatalog.go.th/dataset/506db4fa-ec62-41f2-834b-4cf4566a1ce3/resource/7d5d1270-fc74-4d1a-bc0c-c389b19ae093/download/province_waste_generated_2567.csv>  
2568: <https://pcd.gdcatalog.go.th/dataset/506db4fa-ec62-41f2-834b-4cf4566a1ce3/resource/602fd09c-a9a7-4cbe-b25c-a389d01d6bad/download/province_waste_generated_2568.csv>

**B02. Waste utilized by province**  
CSV; 2020-2025  
Checked: *Opened*  
Dataset page: <https://gdcatalog.go.th/dataset/gdpublish-13-8-waste-commu-recover>  
2563: <https://pcd.gdcatalog.go.th/dataset/bbf225d6-9a8d-4818-9179-59b1bb7b2243/resource/6363376a-2190-490c-94ed-54a45c16ffaa/download/province_waste_recovered_2563.csv>  
2564: <https://pcd.gdcatalog.go.th/dataset/bbf225d6-9a8d-4818-9179-59b1bb7b2243/resource/0f1f6122-6fc8-442f-863e-dd1d1338ce10/download/province_waste_recovered_2564.csv>  
2565: <https://pcd.gdcatalog.go.th/dataset/bbf225d6-9a8d-4818-9179-59b1bb7b2243/resource/8fc778c6-89bb-4554-a87b-ea973a1c4782/download/province_waste_recovered_2565.csv>  
2566: <https://pcd.gdcatalog.go.th/dataset/bbf225d6-9a8d-4818-9179-59b1bb7b2243/resource/d4182288-6a02-4f7a-a83c-0efc9378d9dc/download/province_waste_recovered_2566.csv>  
2567: <https://pcd.gdcatalog.go.th/dataset/bbf225d6-9a8d-4818-9179-59b1bb7b2243/resource/5eeddef8-b30c-41e0-8f2d-8fb4cf9c338b/download/province_waste_recovered_2567.csv>  
2568: <https://pcd.gdcatalog.go.th/dataset/bbf225d6-9a8d-4818-9179-59b1bb7b2243/resource/fcba65a2-5a10-4511-84a4-a11b81347a9d/download/province_waste_recovered_2568.csv>

**B03. Properly disposed waste by province**  
CSV; 2020-2025  
Checked: *Opened*  
Dataset page: <https://gdcatalog.go.th/dataset/gdpublish-13-9-waste-commu-dis-legal>  
2563: <https://pcd.gdcatalog.go.th/dataset/35a3dcfc-6e99-4b6d-9447-cd11ea708930/resource/8a77ddb3-abea-4f23-a9a3-86339c5f7a4f/download/province_waste_disposal_legal_2563.csv>  
2564: <https://pcd.gdcatalog.go.th/dataset/35a3dcfc-6e99-4b6d-9447-cd11ea708930/resource/0f308e87-8aee-4a72-9777-9d6786dc68bc/download/province_waste_disposal_legal_2564.csv>  
2565: <https://pcd.gdcatalog.go.th/dataset/35a3dcfc-6e99-4b6d-9447-cd11ea708930/resource/c3f0ba08-4193-44f2-957d-b7a2f0b4d475/download/province_waste_disposal_legal_2565.csv>  
2566: <https://pcd.gdcatalog.go.th/dataset/35a3dcfc-6e99-4b6d-9447-cd11ea708930/resource/5ff42bbc-9b27-42b6-b3a5-171e374f616c/download/province_waste_disposal_legal_2566.csv>  
2567: <https://pcd.gdcatalog.go.th/dataset/35a3dcfc-6e99-4b6d-9447-cd11ea708930/resource/93bb6898-8525-4b4f-88a5-91a34d89dfae/download/province_waste_disposal_legal_2567.csv>  
2568: <https://pcd.gdcatalog.go.th/dataset/35a3dcfc-6e99-4b6d-9447-cd11ea708930/resource/0de5946c-ccce-401e-a43e-19ac8b9a9628/download/province_waste_disposal_legal_2568.csv>

**B04. Improperly disposed waste by province**  
CSV; 2020-2025; not a count of illegal dumping  
Checked: *Opened*  
Dataset page: <https://gdcatalog.go.th/dataset/gdpublish-13-10-waste-commu-dis-illegal>  
2563: <https://pcd.gdcatalog.go.th/dataset/28fb0971-97f5-42bf-8336-8a0d9b9c669d/resource/1d13950f-4215-4158-8f9b-e8da43cabf92/download/province_waste_disposal_illegal_2563.csv>  
2564: <https://pcd.gdcatalog.go.th/dataset/28fb0971-97f5-42bf-8336-8a0d9b9c669d/resource/7e75f13a-b5cc-450b-bf83-a6611fa9547b/download/province_waste_disposal_illegal_2564.csv>  
2565: <https://pcd.gdcatalog.go.th/dataset/28fb0971-97f5-42bf-8336-8a0d9b9c669d/resource/ea0bde00-c9a2-4714-bc72-1a133d91bfca/download/province_waste_disposal_illegal_2565.csv>  
2566: <https://pcd.gdcatalog.go.th/dataset/28fb0971-97f5-42bf-8336-8a0d9b9c669d/resource/94bdeebb-1e5f-429b-b39f-e5f8993fbd8f/download/province_waste_disposal_illegal_2566.csv>  
2567: <https://pcd.gdcatalog.go.th/dataset/28fb0971-97f5-42bf-8336-8a0d9b9c669d/resource/19e6bc19-f5ed-4197-88a8-a09bb66f07cd/download/province_waste_disposal_illegal_2567.csv>  
2568: <https://pcd.gdcatalog.go.th/dataset/28fb0971-97f5-42bf-8336-8a0d9b9c669d/resource/c71f1ee7-c988-422a-b860-d4d615721bb3/download/province_waste_disposal_illegal_2568.csv>

**B05. Backlog (residual) waste by province**  
CSV; 2020-2025 plus a 2024 "fix" file; tonnes  
Checked: *Opened*  
Dataset page: <https://gdcatalog.go.th/dataset/gdpublish-13-11-residual-waste>  
2563: <https://pcd.gdcatalog.go.th/dataset/6cd4706e-c87c-404e-bcba-a156ab5ad619/resource/b9104372-9b44-4b03-9813-db972b83cb55/download/province_residual_waste_2563.csv>  
2564: <https://pcd.gdcatalog.go.th/dataset/6cd4706e-c87c-404e-bcba-a156ab5ad619/resource/6c675e41-d82b-4e4f-9b98-4a491d6e8082/download/province_residual_waste_2564.csv>  
2565: <https://pcd.gdcatalog.go.th/dataset/6cd4706e-c87c-404e-bcba-a156ab5ad619/resource/f45f4acd-f266-480e-9d6e-5ae030c5ab23/download/province_residual_waste_2565.csv>  
2566: <https://pcd.gdcatalog.go.th/dataset/6cd4706e-c87c-404e-bcba-a156ab5ad619/resource/00a96fd3-d6fb-4ec4-9dbb-0147b98c4aaa/download/province_residual_waste_2566.csv>  
2567: <https://pcd.gdcatalog.go.th/dataset/6cd4706e-c87c-404e-bcba-a156ab5ad619/resource/422a8cf3-f235-4f95-91ca-0451e1d4300d/download/province_residual_waste_2567.csv>  
2567 fix: <https://pcd.gdcatalog.go.th/dataset/6cd4706e-c87c-404e-bcba-a156ab5ad619/resource/3eda4660-e9d0-49d7-bf4c-00d4adc40d14/download/province_residual_waste_2567_fix.csv>  
2568: <https://pcd.gdcatalog.go.th/dataset/6cd4706e-c87c-404e-bcba-a156ab5ad619/resource/b4ce14d1-3662-4726-a534-56c01536f960/download/province_residual_waste_2568.csv>

**B06. Municipal disposal sites with coordinates**  
CSV; 2020-2025, yearly; schema and encoding vary by year  
Checked: *Opened*  
Dataset page: <https://gdcatalog.go.th/dataset/gdpublish-dataset-31-016>  
2563: <https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/55c20bc9-6849-4acb-8f1e-a58946ff8db5/download/untitled.csv>  
2564: <https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/832d7396-ca68-44ea-b9f4-9040c21cf82b/download/disposal_site_2564.csv>  
2565: <https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/d0962ff5-30bb-4776-a84e-67726a6bac57/download/landfill2565.csv>  
2566: <https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/29e890ac-42d8-4cbd-bb02-3164093737df/download/landfill2566.csv>  
2567: <https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/2bf8e755-0a31-4e34-b224-814566c11334/download/landfill2567.csv>  
2568: <https://pcd.gdcatalog.go.th/dataset/cd31be87-632b-4940-bcd8-6ebd00e76c7c/resource/40c04fc0-fb76-4a0c-a652-f4d4f59b600b/download/disposal_site_2568.csv>

**B07. Household hazardous waste collected**  
CSV; 2017-2025; province and collection centre  
Checked: *Opened*  
Dataset page: <https://gdcatalog.go.th/dataset/gdpublish-hazard-waste-collected>  
2560: <https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/8ff8591f-2929-4f0d-a120-063a5f24d1da/download/hazard_waste_collected_volume_tons_2560.csv>  
2561: <https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/05be34d0-1e4b-415d-8478-1652d7337e2b/download/hazard_waste_collected_volume_tons_2561.csv>  
2562: <https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/6d888407-557d-49ab-b0da-06ef9629e197/download/hazard_waste_collected_volume_tons_2562.csv>  
2563: <https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/41fdff93-5ff9-407d-a331-60e89ad539b0/download/hazard_waste_collected_volume_tons_2563.csv>  
2564: <https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/19e83eaa-5162-43bd-acf3-6939f50d854c/download/hazard_waste_collected_volume_tons_2564.csv>  
2565: <https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/77256e5f-f396-47ea-8c55-ff6cbbb1bbe1/download/hazard_waste_collected_volume_tons_2565.csv>  
2566: <https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/6e127ae3-7fce-4dbb-a385-e29b33de820f/download/hazard_waste_collected_volume_tons_2566.csv>  
2567: <https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/6572dfae-a2fb-4149-acc9-7fc1fea474d5/download/hazard_waste_collected_volume_tons_2567.csv>  
2568: <https://pcd.gdcatalog.go.th/dataset/8237441c-cb96-4093-aea1-e1b01034ccc0/resource/1a7aa436-cf0f-4adc-9a2f-d8e18a36aaeb/download/hazard_waste_collected_volume_tons_2568.csv>

**B08. Household hazardous waste sent to disposal**  
CSV; 2018-2025  
Checked: *Opened*  
Dataset page: <https://gdcatalog.go.th/dataset/gdpublish-household-hazardous-waste-disposed>  
2561: <https://pcd.gdcatalog.go.th/dataset/27df3c93-c6e3-41e4-84e2-2dd96df5aa08/resource/8100dc17-51fd-45cd-91f0-eec0bb38321a/download/hazard_waste_household_disposed_2561.csv>  
2562: <https://pcd.gdcatalog.go.th/dataset/27df3c93-c6e3-41e4-84e2-2dd96df5aa08/resource/0813c1d1-1e01-4086-9361-ee9aa90af19e/download/hazard_waste_household_disposed_2562.csv>  
2563: <https://pcd.gdcatalog.go.th/dataset/27df3c93-c6e3-41e4-84e2-2dd96df5aa08/resource/24675ff7-b7c7-4bad-8d0d-666523416078/download/hazard_waste_household_disposed_2563.csv>  
2564: <https://pcd.gdcatalog.go.th/dataset/27df3c93-c6e3-41e4-84e2-2dd96df5aa08/resource/c0184030-5ba2-4723-b7bb-af2264f3748f/download/hazard_waste_household_disposed_2564.csv>  
2565: <https://pcd.gdcatalog.go.th/dataset/27df3c93-c6e3-41e4-84e2-2dd96df5aa08/resource/b9a1cb69-d8a0-4f7c-b68f-7f47349302e4/download/hazard_waste_household_disposed_2565.csv>  
2566: <https://pcd.gdcatalog.go.th/dataset/27df3c93-c6e3-41e4-84e2-2dd96df5aa08/resource/5f6d6f78-5d30-4305-85d4-6e419e1be0f6/download/hazard_waste_household_disposed_2566.csv>  
2567: <https://pcd.gdcatalog.go.th/dataset/27df3c93-c6e3-41e4-84e2-2dd96df5aa08/resource/cd1e6311-61df-4db6-852d-8e7d5f610882/download/hazard_waste_household_disposed_2567.csv>  
2568: <https://pcd.gdcatalog.go.th/dataset/27df3c93-c6e3-41e4-84e2-2dd96df5aa08/resource/c2dffa40-1157-42da-bc1d-7ac7bd4582f3/download/hazard_waste_household_disposed_2568.csv>

**B09. Clean 2025 generation file (77 provinces, unit column, no total row)**  
CSV; republished on the Prachin Buri catalogue  
Checked: *Opened*  
<https://prachinburi.gdcatalog.go.th/dataset/60296e70-d7d9-4bc8-a5d8-a05b81c10923/resource/46cd2cd6-85b8-49bd-a496-e3fd58b6430d/download/untitled.csv>

**B10. National series: utilized tonnage, utilized share, proper disposal, rate per person (PCD)**  
CSV; 2018-2024 (utilized), 2020-2024 (proper disposal and rate)  
Checked: *Opened*  
Utilized: <https://pcd.gdcatalog.go.th/dataset/c4a8375b-37ab-491d-9ede-a2028659fb44/resource/cbabcb7e-c636-4025-9ee2-2913bd5fb087/download/solidwastereused.csv>  
Share: <https://pcd.gdcatalog.go.th/dataset/1f56fac8-4132-4b02-99e5-29e97418e2bf/resource/7ce91cd4-5498-4d10-91cc-20f84a7efeab/download/wastepropotion.csv>  
Properly disposed: <https://pcd.gdcatalog.go.th/dataset/de40703e-66ac-4b37-ad73-42b7c4e9f9ff/resource/e1e63c76-5738-4a49-822c-6248303b5381/download/wastecorrectly.csv>  
Kg per person per day: <https://pcd.gdcatalog.go.th/dataset/774492a6-cbe2-4aad-bf95-5597ba9971dd/resource/ff63c3e1-c7a0-4ba7-995e-1ae4ed012da5/download/wasterateperperson.csv>

**B11. The same national series as catalogued on data.go.th**  
CSV; some CP874; 2017-2025 depending on series  
Checked: *Opened*  
HHW generated/collected/managed: <https://data.go.th/dataset/hazardous-waste>  
HHW generation estimate: <https://data.go.th/dataset/household_hazardous_waste_predict>  
Properly disposed: <https://data.go.th/dataset/_13_05_wastecorrectly>  
Utilized: <https://data.go.th/dataset/waste2>  
Utilized share: <https://data.go.th/dataset/waste-ratio>  
Rate per person: <https://data.go.th/dataset/_13_06>

**B12. State of Pollution Report 2025 (PCD)**  
PDF, 41 MB, 310 pages, Thai; reuse licence not checked  
Checked: *Opened*  
Later upload, used here: <https://www.pcd.go.th/wp-content/uploads/2026/07/pcdnew-2026-11-23_02-57-28_343236.pdf>  
Publication page: <https://www.pcd.go.th/publication/41030/>  
Earlier upload, differs on some pages: <https://www.pcd.go.th/wp-content/uploads/2026/07/pcdnew-2026-08-19_03-46-34_726016.pdf>

**B13. Third file on the same publication page**  
PDF, 1 page, no extractable text  
Checked: *Opened*  
<https://www.pcd.go.th/wp-content/uploads/2026/07/pcdnew-2026-08-19_03-37-53_666529.pdf>

**B14. Municipal disposal-site report 2025 (PCD)**  
PDF, 53 MB, 277 pages; Prachin Buri table on PDF page 140; licence not checked  
Checked: *Opened*  
File: <https://www.pcd.go.th/wp-content/uploads/2026/05/pcdnew-2026-05-07_07-04-49_489749.pdf>  
Page: <https://www.pcd.go.th/publication/39754/>

**B15. Municipal disposal-site report 2024 (PCD)**  
PDF, 92 MB  
Checked: *Listed or link only, content not read*  
File: <https://www.pcd.go.th/wp-content/uploads/2025/06/pcdnew-2025-06-09_02-33-11_404990.pdf>  
Page: <https://www.pcd.go.th/publication/35729/>

**B16. Community hazardous waste report (PCD)**  
PDF, 7 MB  
Checked: *Listed or link only, content not read*  
<https://www.pcd.go.th/wp-content/uploads/2023/05/pcdnew-2023-06-07_03-55-03_613070.pdf>

**B17. National municipal waste dashboard (thaimsw)**  
HTML; year selector from 2013 (add ?year=Buddhist year); footer reads All Rights Reserved  
Checked: *Opened*  
<https://thaimsw.pcd.go.th/report_country.php>

**B18. Household hazardous waste dashboard (thaimsw)**  
HTML; figures not extracted  
Checked: *Listed or link only, content not read*  
<https://thaimsw.pcd.go.th/report_country_dangerous_waste.php>

**B19. Prachin Buri generation: t/day, t/year, per house, per person**  
4 CSVs; 2018-2025; Open Data Common  
Checked: *Opened*  
Dataset: <https://prachinburi.gdcatalog.go.th/dataset/dataset_20_01>  
t/day file: <https://prachinburi.gdcatalog.go.th/dataset/bf276d39-117f-49be-a0d7-637e67733e1d/resource/d4449aa0-8a83-415c-80f3-b83efa586d6b/download/untitled.csv>

**B20. Prachin Buri disposal sites with coordinates**  
CSV; starts at 2022; Open Data Common  
Checked: *Opened*  
Dataset: <https://prachinburi.gdcatalog.go.th/dataset/dataset_20_29>

**B21. Prachin Buri site counts and proper-site counts**  
CSV (CP874); 2022-2025  
Checked: *Opened*  
All sites: <https://prachinburi.gdcatalog.go.th/dataset/dataset_20_15>  
Proper sites: <https://prachinburi.gdcatalog.go.th/dataset/dataset_20_07>

**B22. Prachin Buri collection coverage, trucks, dump fires**  
CSV; collection coverage 2022-2024, trucks from 2022, dump fires 2021-2024; Open Data Common  
Checked: *Opened*  
With collection: <https://prachinburi.gdcatalog.go.th/dataset/dataset_20_16>  
Without collection: <https://prachinburi.gdcatalog.go.th/dataset/dataset_20_17>  
6-wheel trucks: <https://prachinburi.gdcatalog.go.th/dataset/dataset_20_18>  
4-wheel trucks: <https://prachinburi.gdcatalog.go.th/dataset/dataset_20_19>  
Dump fires: <https://prachinburi.gdcatalog.go.th/dataset/dataset_20_21>

**B23. Prachin Buri infectious waste at health facilities**  
CSV (CP874); 2020-2024, district; licence not specified  
Checked: *Opened*  
<https://prachinburi.gdcatalog.go.th/dataset/dataset_20_20>

**B24. PCD province files republished by Prachin Buri**  
CSV; to 2025; Open Data Common; updated 2026-10-02  
Checked: *Opened*  
<https://prachinburi.gdcatalog.go.th/dataset/pcd-13_7_waste_commu_generate_prov>

**B25. Other Prachin Buri files: disposal quantity, sanitary sites, factory count**  
CSV; years not checked  
Checked: *Listed or link only, content not read*  
Disposal quantity: <https://prachinburi.gdcatalog.go.th/dataset/f8fcda39-b602-42a9-8bdb-d9bc72cc84ea/resource/b3e6abf4-90a0-4247-9d13-ae42ea5066c6/download/untitled.csv>  
Sanitary sites: <https://prachinburi.gdcatalog.go.th/dataset/f098d063-5e79-4e0d-9578-9062d99795e7/resource/1ab17be8-848c-44d2-b211-0fb815577a14/download/untitled.csv>  
Site count: <https://prachinburi.gdcatalog.go.th/dataset/3e3ad83d-e35a-43dc-9532-1894be147352/resource/92e88002-a5e8-4d0d-84ec-f4f912b1150e/download/untitled.csv>  
Factories: <https://prachinburi.gdcatalog.go.th/dataset/8d13fa51-6110-49eb-8977-1377acb4a0d0/resource/b9228f1d-c8b0-4f20-8cde-cdb163d32e28/download/untitled.csv>

**B26. Waste-management clusters (Department of Local Administration)**  
XLSX; as of 2 January 2025; Open Data Common  
Checked: *Opened*  
File: <https://opendata.dla.go.th/dataset/1afe6727-2d3e-44b4-8aa4-ee3432bd2e2f/resource/34c4e05e-3a02-4ef0-b2f2-1cc4db145e79/download/2568-clusters-76-.xlsx>  
Page: <https://data.go.th/dataset/clusters>

**B27. Infectious waste generated and properly treated (Department of Health)**  
JSON; 2020-2025, national; Open Data Common  
Checked: *Opened*  
JSON: <https://dashboard.anamai.moph.go.th/dashboard/infectiouswaste/datainfec>  
Page: <https://data.go.th/dataset/infectiouswaste>

**B28. Hospitals using the infectious-waste e-Manifest**  
JSON API, no key; 2025, by province; Open Data Common; counts users of the system, not waste sites  
Checked: *Tested live*  
API: <https://e-manifest.anamai.moph.go.th/emanifest/api/v1/emanifest_report/usesage_amount?budget_year=2568&type=01>  
Page: <https://data.go.th/dataset/0924_e-manifest>

**B29. Public-hospital infectious waste compliance**  
CSV; 2023, 958 rows; Open Data Common; some rows are implausible  
Checked: *Opened*  
File: <https://datacatalog.anamai.moph.go.th/dataset/3136b8e5-0e50-4818-8aa3-6c2b6b4c69aa/resource/20940aae-ed4c-4097-82ed-e8f0459737b6/download/manifest1.csv>  
Page: <https://data.go.th/dataset/anamai_manifest01>

**B30. Disposal sites by fire risk (Department of Health)**  
CSV; 2,424 sites dated 2023-2024; Open Data Common  
Checked: *Opened*  
File: <https://datacatalog.anamai.moph.go.th/dataset/1dc2f381-45bc-4594-9087-8deff67e03ab/resource/277a29d9-52a5-44f8-a54c-8dd50831206c/download/wastemanagement.csv>  
Page: <https://data.go.th/dataset/0955_waste-management>

**B31. Households by garbage disposal method (National Statistical Office)**  
CSV and JSON; 2011-2025, by province; CC Attribution  
Checked: *Opened*  
CSV: <https://catalogapi.nso.go.th/api/index?table=SES_0705_08_0060_01&format=csv>  
Page: <https://catalog.nso.go.th/dataset/0705_08_0028>

**B32. Bangkok: collection by district, technology, composition**  
CSV; 2017-2023 depending on file; licence mostly not specified (composition: Open Data Common)  
Checked: *Opened*  
Monthly by district: <https://data.bangkok.go.th/dataset/2ab09309-b85f-4db0-9651-dce396f620f1/resource/0f76b9bf-ed5d-4386-bea2-16e245ea8b28/download/env0004.csv>  
Page: <https://data.bangkok.go.th/dataset/https-webportal-bangkok-go-th-environmentbma>  
By technology: <https://data.bangkok.go.th/dataset/af62128f-566b-4831-aece-1784041807d3/resource/55e93768-9427-4807-a791-e1f9350958d5/download/env0011-65.csv>  
Technology page: <https://data.bangkok.go.th/dataset/env0011>  
Composition 2022: <https://data.bangkok.go.th/dataset/a5e63301-7508-40ba-b8d2-9a5c6786fd80/resource/ee48268a-4501-4cba-a5b8-cf0d6d493ef9/download/garbage_element.csv>  
Yearly by district: <https://data.bangkok.go.th/dataset/58771fe2-7614-4ebc-ab0b-a85c84fe19be/resource/f08ef6ac-4c78-47c5-952c-46ffa6e93579/download/garbage.csv>  
District totals, no year or unit: <https://data.bangkok.go.th/dataset/693011d9-70d3-4b38-aced-af040a2ad6ec/resource/0f094f40-c0c9-42ea-8cdb-29ec0f40cecd/download/quantity_waste.csv>

**B33. Bangkok: infectious, hazardous, floating waste, disposal centres**  
CSV; 2022-2026 depending on file; licence not specified  
Checked: *Opened*  
Infectious 2024: <https://data.bangkok.go.th/dataset/f572c566-c69f-433b-a35b-86daac53f338/resource/0cb2e1da-fa5a-4e48-b208-93837a465b63/download/env_infected_waste.csv>  
Hazardous 2022: <https://data.bangkok.go.th/dataset/e0b69968-8557-4986-844a-99ca10369e3e/resource/a42ff53e-8ea1-4b59-b300-1bef02837b04/download/env0005-65_2.csv>  
Floating waste 2025-2026: <https://data.bangkok.go.th/dataset/96ca0693-2c9a-4374-a5ab-b224b3dce07a/resource/29d5e4c5-2ebc-4b20-9109-ef3adba59f21/download/env_water_waste.csv>  
Disposal centres: <https://data.bangkok.go.th/dataset/22c0e1ca-4f73-4ae2-ad79-5c76dca9db82/resource/c5047db4-41ee-4b63-953f-4ee58cb6fcd0/download/waste_center.csv>

**B34. Public bin GPS points, Bangkok**  
CSV; licence not checked  
Checked: *Listed or link only, content not read*  
<https://data.bangkok.go.th/dataset/a0747b8e-8c0b-4965-937d-53c900b73708/resource/3c0c78f6-1337-4ca7-9366-5d9046be7f47/download/env_gps_bin.csv>

**B35. Further provincial files on data.go.th (example page)**  
1,061 full-text hits for ขยะมูลฝอย, not all relevant  
Checked: *Listed or link only, content not read*  
<https://data.go.th/dataset/dataset_16_261>


### C. APIs and live services

All live tests ran on 2026-11-28 with small requests and no account. A single success does not show reliability or sustained rate limits.

**C01. data.go.th CKAN**  
JSON/CSV; no key observed, but terms require one and cap use at 1,000 requests per user per day; no CORS header seen; licences vary by dataset  
Checked: *Tested live*  
Search: <https://data.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=10>  
Row-level datastore: <https://data.go.th/api/3/action/datastore_search?resource_id=29e890ac-42d8-4cbd-bb02-3164093737df&limit=2>  
Terms: <https://data.go.th/uploads/page_images/2021-04-30-061647.317473Conditions-for-Use-of--Open-Government-Data-PortalEN28042021.pdf>

**C02. data.go.th SQL search**  
HTTP 403  
Checked: *Failed or refused*  
<https://data.go.th/api/3/action/datastore_search_sql>

**C03. DGA gateway (opend.data.go.th)**  
HTTP 401 without API key  
Checked: *Failed or refused*  
<https://opend.data.go.th/get-ckan/package_search?q=waste&rows=2>

**C04. gdcatalog, PCD and Bangkok CKAN**  
JSON, no key  
Checked: *Tested live*  
gdcatalog: <https://gdcatalog.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=10>  
PCD, 51 datasets: <https://pcd.gdcatalog.go.th/api/3/action/package_search?rows=0>  
Bangkok: <https://data.bangkok.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%A2%E0%B8%B0&rows=5>

**C05. Other catalogue search APIs that answered anonymously**  
Path /api/3/action/package_search  
Checked: *Tested live*  
Prachin Buri: <https://prachinburi.gdcatalog.go.th>  
NSO: <https://catalog.nso.go.th>  
DLA: <https://opendata.dla.go.th>  
Department of Health: <https://datacatalog.anamai.moph.go.th>

**C06. Search for ลักลอบทิ้ง (illegal dumping)**  
3 hits, none an incident list  
Checked: *Tested live*  
<https://data.go.th/api/3/action/package_search?q=%E0%B8%A5%E0%B8%B1%E0%B8%81%E0%B8%A5%E0%B8%AD%E0%B8%9A%E0%B8%97%E0%B8%B4%E0%B9%89%E0%B8%87>

**C07. Traffy Fondue public share search**  
JSON with coordinates and photo links, no key; HTTP 201; not in the published API specification; no licence seen  
Checked: *Tested live*  
<https://publicapi.traffy.in.th/share/teamchadchart/search?limit=1&province=%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5>

**C08. Traffy Exchange API specification**  
OpenAPI 3.0.3; username and password, then token; terms require PDPA compliance and masking  
Checked: *Specification read; endpoints not called*  
<https://exchange.traffy.in.th/openapi.yaml>

**C09. PCD river water-quality stations, Prachin Buri river (Kabin Buri file)**  
CSV; 1 January to 22 September 2025; pH, DO, EC, BOD, COD and others; Open Data Common  
Checked: *Opened*  
<https://pcd.gdcatalog.go.th/dataset/626c0b2d-9b1e-4e4f-ab64-9867aefbc83b/resource/1e90975d-9b15-4801-8cbf-7a7f95d24724/download/kabin_buri_68.csv>

**C10. ThaiWater rain and river level**  
JSON, no key; 41 rain and 12 level stations in Prachin Buri; terms, licence and limits not found  
Checked: *Tested live*  
Rain 24 h: <https://api-v3.thaiwater.net/api/v1/thaiwater30/public/rain_24h?province_code=25>  
Water level: <https://api-v3.thaiwater.net/api/v1/thaiwater30/public/waterlevel_load?province_code=25>  
Standards page: <https://standard.thaiwater.net/?p=6830>

**C11. Thai Meteorological Department observations and forecast**  
JSON; observations worked with the public demo key (production suitability unconfirmed); forecast returned 401  
Checked: *Tested live*  
Observations: <https://data.tmd.go.th/api/WeatherToday/V2/?uid=api&ukey=api12345&format=json>  
Forecast, token needed: <https://data.tmd.go.th/nwpapi/v1/forecast/location/hourly/at?lat=14.05&lon=101.37>

**C12. Open-Meteo weather and flood**  
JSON, no key; free tier non-commercial only, under 10,000 calls per day; CC BY 4.0  
Checked: *Tested live*  
Forecast: <https://api.open-meteo.com/v1/forecast?latitude=14.05&longitude=101.37&daily=precipitation_sum&forecast_days=3&timezone=Asia%2FBangkok>  
River discharge: <https://flood-api.open-meteo.com/v1/flood?latitude=14.05&longitude=101.37&daily=river_discharge&forecast_days=3>  
Terms: <https://open-meteo.com/en/terms>

**C13. GISTDA flood and fire hotspot gateway**  
Key required (HTTP 407); terms and limits not found  
Checked: *Failed or refused*  
<https://api-gateway.gistda.or.th/api/2.0/resources/features/flood/1day?limit=1>

**C14. NASA FIRMS fire hotspots**  
CSV; free key by email, 5,000 transactions per 10 minutes  
Checked: *Failed with dummy key; key page read*  
API: <https://firms.modaps.eosdis.nasa.gov/api/area/csv/NOKEY/VIIRS_SNPP_NRT/101.2,13.7,102.1,14.5/1>  
Key: <https://firms.modaps.eosdis.nasa.gov/api/map_key/>

**C15. LINE Messaging API**  
Channel access token (401 without); push and broadcast count against a monthly quota  
Checked: *Tested live (401); documentation read*  
Push: <https://api.line.me/v2/bot/message/push>  
Pricing: <https://developers.line.biz/en/docs/messaging-api/pricing/>  
Reference: <https://developers.line.biz/en/reference/messaging-api/nojs/>  
LINE Notify end of life: <https://developers.line.biz/en/news/tags/end-of-life/1/>

**C16. Thai LINE plan prices and 2027 reply-message change**  
Secondary sources, not LINE's Thai price page  
Checked: *Search summary only*  
SleekFlow: <https://sleekflow.io/blog/line-business-account-set-up>  
True: <https://business.true.th/en/solutions/line-business-solution>  
Relevant Audience: <https://www.relevantaudience.com/social-media-marketing/line-reply-api-25000-free-messages-agency-global-platform/>


### D. Imagery, maps and boundaries

**D01. Earth Search STAC, Sentinel-2 L2A**  
Cloud-optimised GeoTIFF; no key; collection labelled "proprietary" with a link to the Sentinel Data Legal Notice  
Checked: *Tested live*  
API: <https://earth-search.aws.element84.com/v1>  
Collection and licence: <https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a>

**D02. Planetary Computer STAC, Sentinel-1 radar (RTC)**  
Anonymous signing worked; metadata says CC-BY-4.0 and also that an account is required  
Checked: *Tested live*  
API: <https://planetarycomputer.microsoft.com/api/stac/v1>  
Collection: <https://planetarycomputer.microsoft.com/api/stac/v1/collections/sentinel-1-rtc>

**D03. Copernicus Data Space**  
Search without login; downloads need an account; free quotas apply  
Checked: *Tested live (search only); quota page read*  
STAC: <https://stac.dataspace.copernicus.eu/v1/search?collections=sentinel-2-l2a&bbox=101.2,13.7,102.1,14.5&limit=1>  
OData: <https://catalogue.dataspace.copernicus.eu/odata/v1/Products>  
Quotas: <https://documentation.dataspace.copernicus.eu/Quotas.html>

**D04. OpenStreetMap through Overpass**  
JSON; ODbL (credit and share-alike); about 10,000 requests and 1 GB per day; the server often returned 502 before succeeding  
Checked: *Tested live*  
API: <https://overpass-api.de/api/interpreter>  
Usage guide: <https://dev.overpass-api.de/overpass-doc/en/preface/commons.html>

**D05. Nominatim reverse geocoding**  
JSON; at most 1 request per second per application, identification, caching and attribution required  
Checked: *Tested live*  
Request: <https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=14.0509&lon=101.3716&accept-language=th>  
Policy: <https://operations.osmfoundation.org/policies/nominatim/>

**D06. Thailand administrative boundaries (HDX cod-ab-tha)**  
GeoJSON, SHP, GDB, XLSX; CC BY-IGO; metadata 2026-11-23  
Checked: *Tested live*  
<https://data.humdata.org/api/3/action/package_show?id=cod-ab-tha>

**D07. geoBoundaries Thailand districts**  
928 districts, boundary year 2019; CC BY 3.0 IGO  
Checked: *Tested live*  
<https://www.geoboundaries.org/api/current/gbOpen/THA/ADM2/>

**D08. Community repository of Thai GIS layers**  
Licence not checked  
Checked: *Listed or link only, content not read*  
<https://raw.githubusercontent.com/chingchai/OpenGISData-Thailand/master/README.md>

**D09. Land Development Department portal**  
Portal answered; no land-use API verified  
Checked: *Listed or link only, content not read*  
<https://eis.ldd.go.th/lddeis/>


### E. International statistics

**E01. World Bank What a Waste 3.0**  
JSON API, no key; generation 2023 and projections to 2050; CC BY 4.0  
Checked: *Tested live*  
API: <https://data360api.worldbank.org/data360/data?DATABASE_ID=WB_WAW&REF_AREA=THA>  
Portal: <https://data360.worldbank.org/en/dataset/WB_WAW>  
Report page: <https://www.worldbank.org/en/publication/what-a-waste>

**E02. World Bank Data Catalog entry**  
HTTP 502  
Checked: *Failed or refused*  
<https://datacatalog.worldbank.org/search/dataset/0039597/what-a-waste-global-database>

**E03. UN SDG API: municipal waste**  
JSON, no key; to 2023; city coverage 2022 by province; terms not checked  
Checked: *Tested live*  
Generated: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_GENV&areaCode=764>  
Collected: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_COLLV&areaCode=764>  
Recycling rate: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_RCYR&areaCode=764>  
Treatment: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MWT_TREATV&areaCode=764>  
City collection coverage: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_REF_WASCOL&areaCode=764&pageSize=100>  
Swagger: <https://unstats.un.org/sdgs/UNSDGAPIV5/swagger/index.html>

**E04. UN SDG API: e-waste, hazardous, food waste, marine litter**  
JSON, no key; latest 2022-2024; terms not checked  
Checked: *Tested live*  
E-waste: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_EWT_GENV&areaCode=764>  
E-waste per person: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_EWT_GENPCAP&areaCode=764>  
Hazardous generated: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_HAZ_GENV&areaCode=764>  
Hazardous imports: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_HAZ_IMP&areaCode=764>  
Hazardous exports: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_HAZ_EXP&areaCode=764>  
Food waste: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=AG_FOOD_WST&areaCode=764>  
Food waste per person: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=AG_FOOD_WST_PC&areaCode=764>  
Modelled beach litter: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MAR_BEALIT_OV&areaCode=764>  
Surveyed beach litter: <https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=EN_MAR_BEALIT_PUSA&areaCode=764>

**E05. UNEP Food Waste Index report 2024**  
Report page refused automated access (403); report licence not checked  
Checked: *Failed or refused*  
<https://www.unep.org/resources/publication/food-waste-index-report-2024>

**E06. OECD Data Explorer, municipal waste**  
CSV through SDMX, no key; Thailand 2014-2024; licence not checked  
Checked: *Tested live*  
Data: <https://sdmx.oecd.org/public/rest/data/OECD.ENV.EPI,DSD_MUNW@DF_MUNW,/all?startPeriod=2014&format=csvfilewithlabels>  
Dataflow list: <https://sdmx.oecd.org/public/rest/dataflow/all/all/latest?detail=allstubs>

**E07. UN Comtrade preview: HS 3915 plastic scrap, HS 8549 e-waste**  
JSON, no key, rate limited; 2017-2025; redistribution terms not checked  
Checked: *Tested live*  
Plastic scrap 2024: <https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=764&period=2024&cmdCode=3915&flowCode=M&partnerCode=0&partner2Code=0&motCode=0&customsCode=C00>  
E-waste 2025: <https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=764&period=2025&cmdCode=8549&flowCode=M&partnerCode=0&partner2Code=0&motCode=0&customsCode=C00>  
Partner-reported exports to Thailand 2025: <https://comtradeapi.un.org/public/v1/preview/C/A/HS?period=2025&cmdCode=3915&flowCode=X&partnerCode=764&partner2Code=0&motCode=0&customsCode=C00>

**E08. Global E-waste Monitor 2024**  
PDF and country page; reference year 2022; licence not found  
Checked: *Page read*  
Report: <https://ewastemonitor.info/the-global-e-waste-monitor-2024/>  
Thailand values: <https://www.itu.int/en/ITU-D/Environment/Pages/Priority-Areas/E-waste/Country%20Pages/Thailand.aspx>  
Publication page: <https://www.itu.int/en/ITU-D/Environment/Pages/Publications/The-Global-E-waste-Monitor-2024.aspx>  
Executive summary: <https://ewastemonitor.info/wp-content/uploads/2024/03/GEM_2024_18-03_web_executive-Summery.pdf>

**E09. Plastic emitted to the ocean (Our World in Data)**  
CSV; 2019 model estimate only; chart licence not checked  
Checked: *Tested live*  
<https://ourworldindata.org/grapher/plastic-waste-emitted-to-the-ocean.csv>

**E10. Climate TRACE solid-waste sites**  
JSON API; 86 Thai "Dumpsite" assets with centroids; modelled tonnage and emissions; CC BY 4.0 with listed exceptions  
Checked: *Tested live*  
API: <https://api.climatetrace.org/v6/assets?countries=THA&subsectors=solid-waste-disposal>  
Downloads: <https://climatetrace.org/data>  
Terms: <https://climatetrace.org/terms>

**E11. Other plastic leakage estimates**  
Estimates differ widely; confirm before quoting  
Checked: *Search summary only*  
Study: <https://www.sciencedirect.com/science/article/abs/pii/S0921344923003385>  
Hotspotting report: <https://plastichotspotting.lifecycleinitiative.org/wp-content/uploads/2020/11/Thailand_Final-report_2020_11_03_SMALL.pdf>  
World Bank material flow: <https://documents1.worldbank.org/curated/en/099515103152238081/pdf/P17099409744b50fc09e7208a58cb52ae8a.pdf>  
SWITCH-Asia profile: <https://www.switch-asia.eu/site/assets/files/4411/plastic_policies_th.pdf>

**E12. Thailand plastic-scrap import ban from 1 January 2025**  
News and WTO record  
Checked: *Search summary only*  
News: <https://www.thestar.com.my/aseanplus/aseanplus-news/2024/12/18/thailand-bans-imports-of-plastic-waste-from-jan-1>  
WTO: <https://qr.wto.org/en/qrs/9094>  
Thai news: <https://thestandard.co/plastic-waste-import-ban-thailand/>


### F. Datasets for training and testing models

Record pages and metadata were checked; image archives were not downloaded, so image counts are as published.

**F01. AerialWaste v3: illegal landfills, aerial and satellite**  
About 20-50 cm imagery, mostly Italy; 2024; CC BY-NC-ND 4.0 (non-commercial, no sharing of adaptations)  
Checked: *Record checked*  
Record: <https://zenodo.org/records/12607190>  
Data paper: <https://www.nature.com/articles/s41597-023-01976-9>  
First version: <https://zenodo.org/records/7034382>  
Site: <https://aerialwaste.org/>  
Code: <https://github.com/nahitorres/aerialwaste>

**F02. DroneWaste**  
4,993 images, 20 waste types, about 2 cm per pixel; 2025; CC BY 4.0; 3.9 GB  
Checked: *Record checked*  
Record: <https://zenodo.org/records/17045559>  
Paper: <https://www.nature.com/articles/s41597-026-07970-1>  
Preprint-only record: <https://zenodo.org/records/17288038>

**F03. Waste-Dumpsites-DroneImagery**  
12,840 rows with boxes, about 522 MB; CC BY 4.0; location not stated  
Checked: *Record checked*  
<https://huggingface.co/datasets/INS-IntelligentNetworkSolutions/Waste-Dumpsites-DroneImagery>

**F04. UAVVaste**  
772 drone litter images; Apache-2.0  
Checked: *Licence checked*  
Repository: <https://github.com/PUTvision/UAVVaste>  
Dataset list used for counts: <https://github.com/AgaMiko/waste-datasets-review>

**F05. MARIDA and MADOS (Sentinel-2 marine debris and oil)**  
1.16 GB and 4.0 GB; CC BY 4.0; sea surface only  
Checked: *Records checked*  
MARIDA: <https://zenodo.org/records/5151941>  
MADOS: <https://zenodo.org/records/10664073>  
MADOS site: <https://marine-pollution.github.io/>

**F06. WastePNOA (Spanish aerial dumpsites)**  
Article refused automated access; licence not checked  
Checked: *Search summary only*  
<https://www.mdpi.com/2072-4292/18/22/4003>

**F07. pLitterStreet: Thai street litter**  
More than 13,000 vehicle-camera images (Pathum Thani, Ubon Ratchathani, Chiang Rai; also Vietnam, Sri Lanka); images 13.7 GB; CC BY 4.0 on Zenodo; repository has no licence file  
Checked: *Record checked*  
Record: <https://zenodo.org/records/8288500>  
Repository: <https://github.com/gicait/pLitter>

**F08. AlphaTrash: item photos collected in Thailand**  
About 5,600 images, 5 classes, about 2.3 GB; MIT; last update 2023  
Checked: *Repository checked*  
Dataset: <https://github.com/Patipol-BKK/alphatrash-dataset>  
Project: <https://github.com/Patipol-BKK/AlphaTrash>

**F09. TACO**  
About 1,500 images, segmentation; annotations CC BY 4.0, images under individual free licences  
Checked: *Page read*  
Record: <https://zenodo.org/records/3587843>  
Site: <http://tacodataset.org/>  
Toolkit: <https://github.com/pedropro/TACO>

**F10. TrashNet**  
2,527 images, 6 classes; MIT  
Checked: *Page read*  
Hugging Face: <https://huggingface.co/datasets/garythung/trashnet>  
Repository: <https://github.com/garythung/trashnet>

**F11. SpotGarbage / GINI**  
Web-scraped images; no licence file  
Checked: *Repository checked*  
<https://github.com/spotgarbage/spotgarbage-GINI>

**F12. Roboflow community sets with Thai titles**  
Small; licence per project  
Checked: *Search summary only*  
Example 1: <https://universe.roboflow.com/home-y8dvg/-xwbn1>  
Example 2: <https://universe.roboflow.com/chainy-ltgui/-5impf>

**F13. RiSID river litter (Japan)**  
CC BY 4.0, 5.6 GB  
Checked: *Record checked*  
<https://zenodo.org/records/16927238>

**F14. Global Plastic Watch sites**  
Sentinel-2 detections, timeline 2017-2020 on the page read; website CC BY-NC 2.0; access by registering interest  
Checked: *Page read; Thai confirmed sites not retrieved*  
Map: <https://globalplasticwatch.org/map>  
Methodology: <https://globalplasticwatch.org/methodology>  
API page: <https://api.globalplasticwatch.org/>

**F15. Global Plastic Watch code and Thai candidate points**  
GeoJSON; unverified model candidates (17,151, 655 and 228 points in three files); CC BY-NC 4.0  
Checked: *Repository checked*  
Model outputs: <https://github.com/earthrise-media/plastics/tree/main/data/model_outputs>  
Repository: <https://github.com/earthrise-media/plastics>  
Licence: <https://github.com/earthrise-media/plastics/blob/main/LICENSE.md>  
Method paper: <https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0278997>

**F16. Zenodo and Hugging Face searches for Sentinel-2 dumpsite labels**  
No suitable set returned  
Checked: *Tested live*  
Zenodo: <https://zenodo.org/api/records?q=sentinel-2+AND+dumpsite&type=dataset>  
Hugging Face: <https://huggingface.co/api/datasets?search=dumpsite>

**F17. Global open-dumps working paper**  
No data link found  
Checked: *Search summary only*  
<https://mdgordo.github.io/personalwebsite/Plastics_Waste_Trade.pdf>

**F18. Traffy complaint text extracts (third party)**  
406,266 rows (type), 50,288 rows (officer notes), tagged MIT by uploader; 215,432 rows (routing), tagged CC BY-SA 4.0  
Checked: *Records checked*  
Type labels: <https://huggingface.co/datasets/KDAI-NLP/traffy-fondue-type-only>  
Officer notes: <https://huggingface.co/datasets/KDAI-NLP/traffy-fondue-note-only>  
Agency routing: <https://huggingface.co/datasets/nvrpansi/traffy-fondue-organization-classification>

**F19. Traffy public API, national**  
JSON; reported total 1,566,742 records; no licence seen; personal data  
Checked: *Tested live*  
<https://publicapi.traffy.in.th/share/teamchadchart/search?limit=1>

**F20. Other Traffy copies**  
Gated images, a Kaggle extract (listed GPL 3, login) and portals with counts only  
Checked: *Search summary only*  
Images, login: <https://huggingface.co/datasets/rocketrat/bkk-traffy-images>  
Kaggle: <https://www.kaggle.com/datasets/motethansen/traffy-fondue-data-2022-to-2025>  
Bangkok portal: <https://data.bangkok.go.th/dataset/traffy-fondue>  
Phuket counts: <https://gdcatalog.go.th/dataset/gdpublish-dataset-10-651>


### G. News, official statements and secondary reports

News is a citation source, not open data. Quote with the date and link; do not republish text or photos.

**G01. The Standard, summarising the NESDC Q3/2026 social report**  
National industrial and hazardous waste, 2016-2025; original report not located  
Checked: *Page read*  
<https://thestandard.co/wealth-in-depth-hazardous-waste-disposal-cost-gap-nesdc/>

**G02. France 24 / AFP, 19 November 2026**  
National volumes and Prachin Buri suspected sites  
Checked: *Page read*  
<https://www.france24.com/en/live-news/20261119-thai-floods-expose-waste-pollution-in-garbage-dump-region>

**G03. Thai PBS Policy Watch**  
EARTH incident compilation 2017-2025; Sa Kaeo sites  
Checked: *Page read*  
<https://policywatch.thaipbs.or.th/article/environment-204>

**G04. Thairath, Prachin Buri hearing of 17 September 2026**  
Civil-society site count, local capacity  
Checked: *Page read*  
<https://www.thairath.co.th/news/politic/2960310>

**G05. Prachatai, committee statement of 28 October 2026**  
18 Prachin Buri sites  
Checked: *Page read*  
<https://prachatai.com/journal/2026/10/119229>

**G06. Naewna, inspection results 2-9 November 2026**  
Waste-factory inspections and orders  
Checked: *Page read*  
<https://www.naewna.com/n/?p=156968>

**G07. Thai PBS World, 24 November 2026**  
Inspections, Customs seizures, fine ceiling  
Checked: *Page read*  
<https://www.thaipbsworld.com/pollution/573227>

**G08. Nation Thailand, Prachin Buri landfill leak, October 2026**  
PCD sampling results  
Checked: *Page read*  
<https://www.nationthailand.com/news/general/40072789>

**G09. Thairath**  
PCD count of illegal hazardous dumping 2012-2021  
Checked: *Search summary only*  
<https://www.thairath.co.th/news/local/2550590>

**G10. The Momentum**  
Eastern province ranking, period not stated  
Checked: *Search summary only*  
<https://themomentum.co/feature-eec-waste/>

**G11. Bangkok Post opinion**  
EARTH-based province ranking  
Checked: *Search summary only*  
<https://www.bangkokpost.com/opinion/opinion/2824508/tackling-a-toxic-waste-crisis>

**G12. Green News**  
Lead for EARTH 2025 incident count; exact page not confirmed  
Checked: *Search summary only*  
<https://greennews.agency/?p=30313>

**G13. Thaiger**  
Eastern dumping sites 2025-2026  
Checked: *Search summary only*  
<https://thethaiger.com/news/national/thailand-deportation-foreigners-toxic-waste-imports>

**G14. Nation Thailand**  
Unverified informant claim, Sa Kaeo border  
Checked: *Search summary only*  
<https://www.nationthailand.com/news/general/40073678>

**G15. Post Today**  
Cleanup backlog lead  
Checked: *Search summary only*  
<https://www.posttoday.com/smart-city/752105>

**G16. Post Today**  
Inspections of types 105 and 106  
Checked: *Search summary only*  
<https://www.posttoday.com/smart-city/752148>

**G17. The Standard**  
Cleanup progress 2023-2025  
Checked: *Search summary only*  
<https://thestandard.co/thailand-industrial-waste-dumping-crisis/>

**G18. Bangkokbiznews and Thansettakij**  
e-Manifest and truck GPS requirement  
Checked: *Search summary only*  
<https://www.bangkokbiznews.com/business/980275>  
<https://www.thansettakij.com/economy/504136>

**G19. Prachatai**  
Customs cases to 2026  
Checked: *Failed or refused*  
<https://prachatai.com/journal/2026/09/118779>

**G20. Government news site**  
Customs seizures October 2024 to June 2025  
Checked: *Search summary only*  
<https://gnews.apps.go.th/news?news=42925>

**G21. The Structure**  
E-waste import ban list timeline  
Checked: *Search summary only*  
<https://thestructure.live/fact-check-30-years-thai-industrial-e-waste-policy-timeline-law-2026-11-18/>

**G22. Thaiger Thai**  
DSI special case in Rayong  
Checked: *Search summary only*  
<https://thethaiger.com/th/news/1635632>


### H. Further endpoints and conflicting figures

**H01. PCD disposal-site package and Prachin Buri datastore query**  
JSON; Open Data Common; the datastore query reads the 2023 resource  
Checked: *Tested live*  
Package: <https://pcd.gdcatalog.go.th/api/3/action/package_show?id=cd31be87-632b-4940-bcd8-6ebd00e76c7c>  
Query: <https://pcd.gdcatalog.go.th/api/3/action/datastore_search?resource_id=29e890ac-42d8-4cbd-bb02-3164093737df&limit=3&q=%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5>  
PCD dataset list: <https://pcd.gdcatalog.go.th/api/3/action/package_search?rows=60>

**H02. Prachin Buri local governments with and without collection (direct files)**  
CSV; 2022-2024; Open Data Common  
Checked: *Opened*  
With: <https://prachinburi.gdcatalog.go.th/dataset/dd89719b-2aa6-4dbc-9a0a-3a00f6e6d4a8/resource/a961d443-b406-4125-a0ba-534b883f5615/download/untitled.csv>  
Without: <https://prachinburi.gdcatalog.go.th/dataset/c42556c8-7e3a-4cfa-a947-ff163fd44452/resource/71cff1e7-da78-4e36-ac6e-fb5cda9a40cc/download/untitled.csv>

**H03. Earth Search search endpoint**  
POST requests; same terms as D01  
Checked: *Tested live*  
<https://earth-search.aws.element84.com/v1/search>

**H04. ThaiWater national summary**  
JSON, about 11 MB; do not call from a browser  
Checked: *Tested live*  
<https://api-v3.thaiwater.net/api/v1/thaiwater30/public/thailand_main>

**H05. Traffy Exchange API base address**  
Credentials needed; how to obtain them not found  
Checked: *Listed or link only, content not read*  
<https://publicapi.traffy.in.th/exchange-api>

**H06. Traffy GeoJSON statistics address**  
HTTP 404; do not rely on it  
Checked: *Failed or refused*  
<https://publicapi.traffy.in.th/teamchadchart-stat-api/geojson/v1>

**H07. gdcatalog search for sub-district boundaries**  
Only 4 results; the boundary files seen covered Uttaradit  
Checked: *Tested live*  
<https://gdcatalog.go.th/api/3/action/package_search?q=%E0%B8%82%E0%B8%AD%E0%B8%9A%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9B%E0%B8%81%E0%B8%84%E0%B8%A3%E0%B8%AD%E0%B8%87+%E0%B8%95%E0%B8%B3%E0%B8%9A%E0%B8%A5&rows=6>

**H08. Other figures for improperly disposed municipal waste**  
Reported as 4.73 million t for 2024 and 5.47 million t for 2023, against 6.27 and 7.47 in PCD province files; probably a different definition, not verified  
Checked: *Search summary only*  
2024: <https://falame.go.th/files/com_networknews/2025-11_ea11a0347a9624e.pdf>  
2023, Bank of Thailand taxonomy paper: <https://www.bot.or.th/content/dam/bot/financial-innovation/sustainable-finance/green/taxonomy/06_EN_Thailand_Taxonomy-Waste_Management_Sector.pdf>

**H09. Page that calls the 10.62 million t "recycled"**  
PCD's term is "utilized"  
Checked: *Search summary only*  
<https://www.greenenergythailand.com/posts/municipal-solid-waste-incineration-thailand-bangkok-beyond/>

### I. Sources already used in earlier project work

These were collected for the project before this search (25-28 November 2026) and were not re-checked here.

**I01. Land use 2025, Prachin Buri (Land Development Department)**  
Shapefile ZIP; garbage dumps, old pits and soil pits; CC BY-NC-ND, internal use until the department agrees  
<https://tswc.ldd.go.th/DownloadGIS/web_LU/DataLu/E/Landuse_pri.zip>

**I02. Waste dumping and landfill sites, surveyed 2013 (Open Development Mekong)**  
WFS; 25 Prachin Buri municipal dumps; use the northing and easting properties, the map geometry is offset about 600 m  
Dataset page: <https://data.opendevelopmentmekong.net/en/dataset/waste-dumping-sites>  
Query: <https://data.opendevelopmentmekong.net/geoserver/ODMekong/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=ODMekong%3ALandfill_sites&outputFormat=application%2Fjson&CQL_FILTER=provname%20LIKE%20%27%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%88%E0%B8%B5%E0%B8%99%25%27>

**I03. Population grid 2026, 100 m (WorldPop)**  
GeoTIFF  
<https://data.worldpop.org/GIS/Population/Global_2015_2030/R2024B/2026/THA/v1/100m/constrained/>

**I04. DIW licence types 101/105/106, national catalogue copy**  
<https://gdcatalog.go.th/dataset/gdpublish-diw-d01-01>

**I05. Factory coordinates by region, national catalogue copy**  
<https://gdcatalog.go.th/dataset/gdpublish-ops-13-041>

**I06. PCD municipal site search list and map**  
The site footer says All Rights Reserved  
List (set address_province_id): <https://thaimsw.pcd.go.th/search.php?address_province_id=1&year=2568>  
Map: <https://thaimsw.pcd.go.th/report_map.php>

