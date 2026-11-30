# Common features across hyperspectral missions: where they live, and what can and cannot be standardized

Research date: 2026-11-29. Most findings come from real public records fetched that day with a generic User-Agent, no login and no tokens: NASA CMR, DLR's EOC STAC API, Planet's open-data STAC and Google Earth Engine's public STAC. The rest come from mission documents. A record's own date is given where it matters. Anything older than 2025 is flagged **[pre-2025]**. Raw downloads are in `/private/tmp/claude-501/-Users-harshvardhan-Desktop-Projects-hyperspectral-hub/99ca715e-b47d-40b6-8912-6a0e1dee47ad/scratchpad/dl_common_features/`.

The site's contract is `frontend/src/types/observation.ts` and `backend/app/models.py`. It has these fields: `id`, `sensor`, `archive`, `place`, `collectedOn` (YYYY-MM-DD), `footprint` (a ring of [lon, lat] pairs that does not repeat the first point), `pixelSizeM`, `bands`, and `wavelengthNm` [min, max]. Today `backend/app/emit.py` hard-codes `PIXEL_SIZE_M = 60`, `BANDS = 285` and `WAVELENGTH_NM = (380, 2500)` for every EMIT scene. It takes the date from the UTC `BeginningDateTime`.

---

## 1. Where each of the five features lives in each mission's metadata, and how reliably

### Takeaway
Location, date and sensor are present in every searchable archive, with only small differences in encoding. Spatial and spectral resolution are not:
- No NASA UMM-G record that was checked carries a band count, a wavelength range or a pixel size.
- DLR and Planet STAC records carry per-band wavelengths (EnMAP, Tanager). DESIS's are in an XML file that needs a login.
- Hyperion, PRISMA and HISUI have no public scene-level API that was found.

So `bands`, `wavelengthNm` and `pixelSizeM` will mostly come from per-collection constants that the site writes and owns, not from per-scene metadata. The write-up should say this plainly.

### Cited Findings

#### Mapping table: the five features, by mission (real values, fetched 2026-11-29)

| Mission / product | Footprint | Collection date and time | Sensor / platform | Spatial resolution | Spectral resolution (bands, range) |
|---|---|---|---|---|---|
| **EMIT** `EMITL2ARFL` v002 (CMR UMM-G 1.6.7) | `SpatialExtent.HorizontalSpatialDomain.Geometry.GPolygons[0].Boundary.Points[]` `{Longitude, Latitude}`, closed ring of 5 points. Example: first point `-117.26474312626458, 37.862796768222225` | `TemporalExtent.RangeDateTime.BeginningDateTime` `"2024-03-25T22:33:52Z"`, End `"…22:34:03Z"` | `Platforms[0].ShortName "ISS"`, `Instruments[0].ShortName "EMIT Imaging Spectrometer"` | Not in the granule. Collection (UMM-C): `ResolutionAndCoordinateSystem.HorizontalDataResolution.GenericResolutions [{XDimension 60, YDimension 60, Unit "Meters"}]`. User guide: "60 m*", "*Nominal at equator" | Not in UMM-G or UMM-C. In the netCDF: group `/instrument_band_parameters`, variables `wavelengths` and `fwhm` (nm). User guide: "285 bands" |
| **EMIT** v001 | Same path. Coordinates are float32-rounded, e.g. `-117.7880859375, 36.84316635131836` | `"2024-04-02T19:22:19Z"` | Same | Same | Same |
| **AVIRIS-3** `AV3_L2A_RFL_2357` v1 (ORNL DAAC, CMR) | GPolygon, 5 points, e.g. `-119.14580822634068, 34.23746533280192` | `"2025-01-23T20:28:57Z"` to `"20:29:57Z"` | Granule has no Platforms. Collection: `Platforms[0] "B-200"`, Instruments `"AVIRIS-3"` | Not in the metadata. Varies with flight altitude (see Gaps) | Not in the metadata |
| **AVIRIS-NG** `AVIRIS-NG_L2_Reflectance_2110` v1 (ORNL DAAC) | GPolygon, 5 points, e.g. `-118.4766159, 34.2839127` | `"2022-09-17T21:17:23.000Z"` to `"21:27:23.000Z"` (exactly 10 minutes) | **Granule lists 4 aircraft**: `"NOAA Twin Otter"`, `"NASA ER-2"`, `"DHC-6"`, `"B-200"`, each with `AVIRIS-NG` | Not in the metadata | Not in the metadata |
| **EO-1 Hyperion** (USGS) | CMR collection `USGS_EDC_EO1_Hyperion` (provider `USGS_LTA`) has `GranuleSpatialRepresentation "NO_SPATIAL"`, and a granule search returns `hits: 0`. Scenes are only in EarthExplorer | Collection: `BeginningDateTime "2001-05-01T00:00:00.000Z"` | `Platforms[0].ShortName "EO-1"`, Instrument `"HYPERION"` | 30 m (USGS page, collection abstract) | USGS: "220 unique spectral channels ranging from 0.357 to 2.576 micrometers". GEE STAC: 198 `eo:bands`, `B008` (0.42682 µm) to `B224` (2.3955 µm) |
| **EnMAP** `ENMAP_HSI_L2A` (DLR STAC, STAC 1.0.0) | `geometry` GeoJSON Polygon, e.g. `[168.30831,-45.939329]…`, plus `bbox` | `datetime "2026-11-27T23:19:36.088319Z"`, `start_datetime …23:19:33.842703Z`, `end_datetime …23:19:38.333935Z` | `platform "enmap"`, `eo:instrument "HSI"` (non-standard: STAC core uses an `instruments` array) | **No `gsd`.** Only in `assets.image.proj:transform [30.0, …, -30.0, …]` and `proj:shape [1165, 1244]` | `assets.image.eo:bands` has 224 entries, `B001` `center_wavelength 0.418396` µm, `full_width_half_max 0.00699561` µm, to `B224` 2.44544 µm. Collection `properties: hsi:wavelength_min 420, hsi:wavelength_max 2450` |
| **DESIS** `DESIS_HSI_L2A` (DLR STAC) | Polygon, e.g. `[-8.578989,20.179764]…`, one "30x30km" tile | `datetime "2021-12-30T10:58:23.124164Z"`, start and end given | `platform "ISS"`, `mission "DESIS"`, no `instruments` | `gsd 30.0` | **Not in the STAC item** (no `eo:bands` on `image`). Collection text: binned 4×, "~10 nm over … 400 – 1000 nm". Full 2.55 nm data only on EOWEB. Band list is in the `METADATA.xml` asset, which redirects to a DLR login page |
| **Tanager** (Planet open STAC, item `20250224_145149_32_4001`) | Polygon, e.g. `[-63.75081503623055,-22.09475016065558]…` | `datetime "2025-02-24T14:51:49.321891Z"` (no start or end) | `constellation "Tanager"`, **`platform "Planet"`**, `instruments ["4001"]` | `gsd 32.94` (item). `raster:spatial_resolution` 32.94 on `basic_*` (swath) assets, 30 on `ortho_*` assets | Asset `bands[]` (STAC 1.1 style) on `ortho_sr_hdf5`: 426 spectral bands, `surface_reflectance_B000` `eo:center_wavelength 0.37644`, `eo:full_width_half_max 0.00539`, to `B425` 2.499 µm, **mixed in with non-spectral layers** |
| **PRISMA** (ASI) | No public catalogue API found. In the files: HDF-EOS5 `.he5`, geolocation arrays. L2D is "already georeferenced (usually in UTM)" | In the file attributes (exact names not confirmed, see Gaps) | PRISMA HYC (hyperspectral camera) and PAN camera | 30 m HYP, 5 m PAN | 66 VNIR (400–1010 nm) and 173 SWIR (920–2505 nm), "239 channels". File attributes `cw` and `fwhm`, plus per-column `KDP_AUX/Cw_Vnir_Matrix` and `Cw_Swir_Matrix` |
| **HISUI** (JAXA/METI, on ISS) | No public catalogue or API found | n/a | HISUI | 20 m cross-track × 30 m along-track | 185 bands, 0.4–2.5 µm |

Sources for the table:
- EMIT v002 and v001 granules: `backend/tests/fixtures/cmr_emitl2arfl_002.json` and `cmr_emitl2arfl_001.json`, as returned by [CMR granules](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD)
- EMIT collection: [CMR EMITL2ARFL v002 collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002)
- EMIT bands, resolution and netCDF layout: [EMIT L2A User Guide V1.0, 11/18/2022](https://lpdaac.usgs.gov/documents/1569/EMITL2ARFL_User_Guide_v1.pdf) **[pre-2025; a v002 guide may differ]**
- AVIRIS-3: [CMR AV3_L2A_RFL_2357 granule](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=AV3_L2A_RFL_2357&page_size=1&sort_key=-start_date), [collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=AV3_L2A_RFL_2357)
- AVIRIS-NG: [CMR AVIRIS-NG_L2_Reflectance_2110 granule](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=AVIRIS-NG_L2_Reflectance_2110&page_size=1&sort_key=-start_date) (record inserted 2023-09-21) **[pre-2025 record]**
- Hyperion: [CMR collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=USGS_EDC_EO1_Hyperion), [CMR granule search (0 hits)](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=USGS_EDC_EO1_Hyperion&page_size=1), [USGS EO-1 Hyperion page, dated 2019-04-17](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-earth-observing-one-eo-1-hyperion) **[pre-2025]**, [GEE STAC EO1/HYPERION](https://storage.googleapis.com/earthengine-stac/catalog/EO1/EO1_HYPERION.json)
- EnMAP: [DLR STAC ENMAP_HSI_L2A items](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=2), [collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A)
- DESIS: [DLR STAC DESIS_HSI_L2A items](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A/items?limit=2), [collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A)
- Tanager: [Planet Tanager STAC item](https://www.planet.com/data/stac/tanager-core-imagery/agriculture/20250224_145149_32_4001/20250224_145149_32_4001.json)
- PRISMA: [eoPortal PRISMA, updated 2023-07-31](https://www.eoportal.org/satellite-missions/prisma-hyperspectral) **[pre-2025]**, [prismaread vignette](https://rdrr.io/github/lbusett/prismaread/f/vignettes/prismaread_vignette.Rmd)
- HISUI: [Japan Space Systems HISUI page, ©2021](https://jspacesystems.or.jp/jss/?page_id=77) **[pre-2025, likely outdated]**

#### EMIT (CMR UMM-G) details
- Collection, version and processor:
  - v002 granule: `CollectionReference {ShortName "EMITL2ARFL", Version "002"}`, `PGEVersionClass {PGEName "emit-sds-l2a", PGEVersion "v2.0.3"}`.
  - v001: `PGEVersion "v1.3.3"`.
  - Source: repo fixtures (from [CMR](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD)).
- Fields beyond the five:
  - `CloudCover 94` (v002 example) and `35` (v001 example).
  - `AdditionalAttributes` include `SOLAR_ZENITH "51.33"`, `SOLAR_AZIMUTH "236.17"`, `ORBIT "2408515"`, `SCENE "5"` and `Identifier_product_doi "10.5067/EMIT/EMITL2ARFL.002"`. All values are strings.
  - Source: repo fixtures.
- Granule IDs differ by version:
  - v001: `EMIT_L2A_RFL_001_20240402T192219_2409313_009`, with orbit and scene.
  - v002: `EMIT_L2A_RFL_002_20240325T223352`, with no orbit or scene.
  - Source: repo fixtures.
- v002 granules list only the RFL and RFLUNCERT `.nc` files and a `.png`. v001 granules also list `EMIT_L2A_MASK_001_…nc`. The v2 release says the mask became a separate "Version 3" product. Sources: repo fixtures; [Earthdata alert on the EMIT V2 release](https://www.earthdata.nasa.gov/data/alerts-outages/emit-version-2-level-1b-level-2a-version-3-level-2a-data-products-released) (seen as a search snippet only).
- v002 is "spatially raw, non-orthocorrected". v001's guide describes the data as "Non-orthocorrected, latitude and longitude tagged (WGS-84)", with a geometry lookup table (GLT) for orthocorrection. Sources: [CMR v002 collection abstract](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002); [EMIT L2A User Guide V1.0](https://lpdaac.usgs.gov/documents/1569/EMITL2ARFL_User_Guide_v1.pdf).
- **Collection-level metadata errors in CMR**, as of 2026-11-29:
  - The v002 UMM-C record's `identifier_product_doi` AdditionalAttribute has `"Value": "10.5067/EMIT/EMITL2ARFL.001"`, the v001 DOI. The granule has the correct `.002`.
  - Its `ProcessingLevel.ProcessingLevelDescription` reads "…ground elevation, highest and lowest surface return elevations, energy quantile heights, and other waveform-derived metrics…". That is lidar (GEDI-style) text, not an EMIT description.
  - Source: [CMR EMITL2ARFL v002 collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002).

#### AVIRIS-3, AVIRIS-NG and AVIRIS-5 (ORNL DAAC via CMR)
- Hit counts on 2026-11-29: `AV3_L2A_RFL_2357` had 511 granules and `AVIRIS-NG_L2_Reflectance_2110` had 10,712. Source: CMR granule queries above.
- AVIRIS-3 granule:
  - `GranuleUR "AV320250123t202605_005_L2A_RFL_1"`.
  - `AdditionalAttributes`: `FLIGHTLINE "AV320250123t202605"`, `SCENE "005"`, `Campaign "2025 LA Fires"`, `SOLAR_ZENITH "53.65"`, `SOLAR_AZIMUTH "186.19"`.
  - `PGEVersionClass {PGEName "L2A_OE", PGEVersion "v1.2.0"}`.
  - File name `AV320250123t202605_005_L2A_OE_f576f24d_RFL_ORT.nc` (ORT = orthocorrected).
  - The collection defines `PARAMETER_HASH`: "a truncated 8-character SHA-256 hash generated using the parameters and versions of the current processing PGE and all previous PGEs".
  - No `CloudCover`.
  - Source: [CMR AV3 granule](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=AV3_L2A_RFL_2357&page_size=1&sort_key=-start_date), [collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=AV3_L2A_RFL_2357).
- AVIRIS-NG granule:
  - `GranuleUR "AVIRIS-NG_L2_Reflectance.ang20220917t211723_rfl_v2aa1a_img.bin"`.
  - `DayNightFlag "Both"`.
  - `ArchiveAndDistributionInformation[0].Name "Not provided"`.
  - `Projects [{ShortName "Not provided", Campaigns ["AVIRIS"]}]`.
  - `MeasuredParameters` lists `"ABSORPTION"` twice.
  - No sun angles, no `CloudCover`, no PGE version.
  - Source: [CMR AVIRIS-NG granule](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=AVIRIS-NG_L2_Reflectance_2110&page_size=1&sort_key=-start_date) **[record from 2023]**.
- CMR also has AVIRIS-5 collections from 2025-04-29: `AV5_L1B_RDN_2483`, `AV5_L2A_RFL_2484` ("Orthocorrected Surface Reflectance") and `AV5_L2B_GHG_2485`. It also has many campaign-specific AVIRIS-NG collections, for example `SHIFT_AVIRISNG_L2A_refl_2376` ("Unrectified") and `SHIFT_AVNG_L2A_RFL_V2_2431` ("Orthorectified", V2). Source: [CMR collection keyword search AVIRIS*](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=AVIRIS*&page_size=50).

#### EO-1 Hyperion
- The CMR collection's `ProcessingLevel.Id` is `"1"`. Its description says "All Hyperion data in the archive are processed to the Level 1Gst level of correction", and notes that EO-1 was decommissioned in March 2017. Source: [CMR Hyperion collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=USGS_EDC_EO1_Hyperion).
- The USGS page lists products L1Gst (terrain corrected) and L1T (precision terrain corrected using GLS2005 control points), as GeoTIFF in UTM/WGS84, north-up. Scene width is 7.7 km and scene length is 42 km (185 km optional). Data is free through EarthExplorer or GloVis. Source: [USGS EO-1 Hyperion page (2019)](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-earth-observing-one-eo-1-hyperion) **[pre-2025]**.
- Three sources give three band counts:
  - USGS: "220 unique spectral channels".
  - GEE STAC summary: 198 `eo:bands`, which skips B001–B007 and other uncalibrated bands. Each band carries `gee:wavelength` text such as "426.8200nm, FWHM: 11.3871nm".
  - GEE's `license` field is `"proprietary"`.
  - Sources: [USGS](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-earth-observing-one-eo-1-hyperion); [GEE STAC EO1/HYPERION](https://storage.googleapis.com/earthengine-stac/catalog/EO1/EO1_HYPERION.json).

#### EnMAP (DLR STAC)
- Item `ENMAP01-____L2A-DT0000227390_20261127T231933Z_003_V010601_20261128T201504Z` declares `stac_extensions` eo v1.1.0, projection v1.0.0, scientific, view v1.1.0, processing v1.2.0, sat v1.1.0 and raster v1.1.0. Source: [DLR STAC ENMAP_HSI_L2A items](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=2).
- Fields beyond the five:
  - Processing: `processing:level "L2A"`, `processing:facility "NZ"`, `version "01.06.01"`.
  - Cover: `eo:cloud_cover 16`, `eo:snow_cover 0`, `enmap:cirrus_cover 1`, `enmap:haze_cover 4`, `enmap:cloud_shadow 1`, `enmap:water_cover 0`.
  - Geometry: `view:sun_azimuth 37.622691`, `view:sun_elevation 60.900777`, `enmap:acrossOffNadirAngle -11.1200755996`, `enmap:alongOffNadirAngle -0.386008531573`, `sat:orbit_state "DESCENDING"`, `sat:relative_orbit "25078"` (a string).
  - Quality: `enmap:overallQuality 0`, `enmap:productScreeningResultStatus "WARNING"`, `enmap:productScreeningFailedGroups "TEMPERATURE"`, `enmap:defectivePixelsSWIR 12`.
  - Atmosphere: `enmap:sceneAOT 107`, `enmap:sceneWV 1836`.
  - CEOS-ARD: `card4l:specification "SR"`, `card4l:specification_version "5.0"`, `card4l:geometric_accuracy_radial_rmse 2.0`.
  - Citation: `sci:citation "DLR (2026): EnMAP L0 Product … doi: 10.15489/rlyibn8gjc58 Processed to level 2A (version: 010601, parameters: U0BLNNTS330G)"`.
  - Source: same item.
- Quality assets: `quality_cloud`, `quality_cloud_shadow`, `quality_haze`, `quality_cirrus`, `quality_snow`, `quality_classes`, `quality_testflags` and `defective_pixel_mask`, all COGs. Source: same item.
- The collection has `license "proprietary"` with a link to the "EnMAP Data License" PDF. Its description says it holds "'nominal quality', 'reduced quality' and 'low quality'" products, told apart by `enmap:overallQuality` 0/1/2. Source: [DLR ENMAP_HSI_L2A collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A).
- EnMAP and DESIS also appear in CMR as FEDEO collection entries, for example "EnMAP HSI - Level 0 / Quicklook Images - Global" and "DESIS - Hyperspectral Images - Global" from provider `FEDEO`. Source: [CMR keyword EnMAP](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=EnMAP&page_size=20), [CMR keyword DESIS](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=DESIS&page_size=20).

#### DESIS (DLR STAC)
- Item `DESIS-HSI-L2A-DT0671952392_039-20211230T105410-V0220`:
  - Processing: `processing:level "L2A"`, `processing:version "02.20"`, `processing:datetime "2025-02-25T08:38:52.211372Z"`, `created "2025-03-12…"`. A 2021 acquisition was reprocessed in 2025.
  - CEOS-ARD: `ceosard:specification "SR"`, `ceosard:specification_version "5.0.1"`, `ceosard:type "optical"`.
  - Cover: `eo:cloud_cover 0.0`, `statistic.haze_cover 34.3049020183`.
  - Geometry: `desis:sceneIncidenceAngle 1.84`, `desis:sceneAzimuthAngle 35.75`, `view:sun_elevation 39.884665`.
  - Accuracy: `desis:eastern_geometric_accuracy 27.133647`.
  - `proj:epsg null` alongside `proj:code "EPSG:32629"`.
  - `sci:doi "10.15489/hxom21uqeo90"`.
  - Source: [DLR STAC DESIS_HSI_L2A items](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A/items?limit=2).
- The collection's licence link is the "DESIS License Agreement for Scientific Use 1.0" PDF. Its spatial extent runs from latitude -52 to 55, and its temporal extent starts 2019-01-01. Source: [DLR DESIS_HSI_L2A collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A).
- The `metadata` asset (`…-METADATA.xml`), which the collection says holds "information about the spectral response function, center wavelength", returned the DLR "EOC UMS: Geoservice Login" HTML page to an anonymous request on 2026-11-29. Source: [DESIS metadata asset](https://download.geoservice.dlr.de/DESIS/files/L2A/2021/12/30/DT0671952392/039/DESIS-HSI-L2A-DT0671952392_039-20211230T105410-V0220-METADATA.xml).

#### Tanager (Planet open-data STAC)
- Root catalogue "Planet Tanager Sample Products" (`tanager-core-imagery`) has thematic child collections: GHG-plumes, energy-mining, natural-lands, agriculture (44 items), coastal-water-bodies, urban, snow-ice, fire and ROCX2025. Collection `license "CC-BY-4.0"`, `summaries {constellation ["Tanager"], platform ["Planet"]}`. Sources: [Tanager catalog](https://www.planet.com/data/stac/tanager-core-imagery/catalog.json), [agriculture collection](https://www.planet.com/data/stac/tanager-core-imagery/agriculture/collection.json).
- The item declares `stac_version "1.0.0"` and view v1.0.0, projection v2.0.0, eo v1.1.0 and raster v1.1.0. Yet its assets use the STAC 1.1 `bands` array with `eo:center_wavelength`. Source: [Tanager item](https://www.planet.com/data/stac/tanager-core-imagery/agriculture/20250224_145149_32_4001/20250224_145149_32_4001.json).
- Fields beyond the five:
  - Cover: `cloud_percent 0` and `light_haze_percent 0` (Planet fields, not `eo:cloud_cover`).
  - Quality and mode: `quality_category "standard"`, `collection_mode "standard_sensitivity"`.
  - Geometry: `view:off_nadir 9.3`, `view:azimuth 113.5`, `view:sun_azimuth 64.4`, `view:sun_elevation 63.6`.
  - Place: `location_description "El Algarrobal, Municipio de Profesor Salvador Mazza, General San Martín, Salta, Argentina"` (the only archive checked with a place name).
  - Licence on the item: `license "CC-BY-4.0"`.
  - Source: same item.
- Assets:
  - `basic_radiance_hdf5` and `basic_sr_hdf5` (swath, with `Latitude` and `Longitude` layers).
  - `ortho_radiance_hdf5` and `ortho_sr_hdf5`.
  - `ortho_visual`, plus `basic_beta_udm` and `ortho_beta_udm` (cloud masks).
  - `geolocation_array`.
  - Source: same item.
- The `ortho_sr_hdf5` `bands` array has 863 entries: 426 spectral bands plus `aerosol_optical_depth`, `column_water_vapour`, `beta_cloud_mask`, `beta_cirrus_mask`, `sensor_zenith`, `sun_zenith`, `time`, and 426 `surface_reflectance_uncertainty_Bxxx` layers. Counting the array gives 863. Counting entries that have `eo:center_wavelength` gives 426. Source: same item.
- Attribution: Planet asks for the line "Tanager STAC Data, available at www.planet.com/data/stac © [YEAR] Planet Labs PBC" (seen as a search snippet only). Source: [GEE community catalog: Tanager](https://gee-community-catalog.org/projects/tanager/).

#### PRISMA and HISUI
- PRISMA: ASI gives free access to registered users through the CNM Access System (CAS). Launched 22 March 2019. L1 is top-of-atmosphere radiance. L2 is "geolocated and geocoded, atmospherically corrected". Source: [eoPortal PRISMA (2023-07-31)](https://www.eoportal.org/satellite-missions/prisma-hyperspectral) **[pre-2025]**.
- PRISMA levels and file contents, from the prismaread vignette:
  - L1: radiance, "does not contain information concerning acquisition angles".
  - L2B: radiance.
  - L2C: reflectance.
  - L2D: reflectance, "already georeferenced (usually in UTM projection)".
  - Nominal wavelengths come from the `.he5` `cw` and `fwhm` attributes. Per-column wavelengths are in `KDP_AUX/Cw_Vnir_Matrix` and `KDP_AUX/Cw_Swir_Matrix`, which allow "compensating 'smile' effects".
  - Source: [prismaread vignette](https://rdrr.io/github/lbusett/prismaread/f/vignettes/prismaread_vignette.Rmd).
- PRISMA's official product specification on `prisma.asi.it` returned HTTP 403 to an anonymous request. Source: attempted [PRISMA Product Specifications Is2_3](https://prisma.asi.it/missionselect/docs/PRISMA%20Product%20Specifications_Is2_3.pdf).
- HISUI product levels:
  - L1A: DN plus calibration coefficients.
  - L1R: top-of-atmosphere radiance, not resampled.
  - L1G: orthorectified top-of-atmosphere radiance, with parallax and keystone handled.
  - L2G: surface reflectance with QA, "Science Product for research purpose and not validated".
  - Source: [JSS HISUI page (©2021)](https://jspacesystems.or.jp/jss/?page_id=77) **[pre-2025, likely outdated]**.
- CMR keyword searches for "HISUI" and "PRISMA" returned no matching collections on 2026-11-29. Source: [CMR keyword HISUI](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=HISUI&page_size=20).

### Inferences
- **How reliable each feature is, by mission:**
  - *Footprint.* Present and machine-readable in every searchable archive: EMIT, AVIRIS-3, AVIRIS-NG, EnMAP, DESIS and Tanager. All give 4–5 corner rings, which suit the contract's ring. Hyperion has no footprint in CMR. PRISMA and HISUI could not be checked publicly.
  - *Date.* Always an ISO 8601 UTC timestamp, so it is reliable. But AVIRIS-NG's exact 10-minute range suggests the end time is a placeholder, not a measurement.
  - *Sensor.* Reliable if the site keeps its own collection-to-sensor table, and unreliable if read from the records. Examples: Tanager's `platform "Planet"` with instrument `"4001"`, EnMAP's `"enmap"`/`"HSI"`, DESIS's `"ISS"`/`mission "DESIS"`, AVIRIS-NG listing four aircraft, and EMIT's "EMIT Imaging Spectrometer".
  - *Spatial and spectral resolution.* Per-scene values are only available from STAC archives (EnMAP and Tanager fully, DESIS partly). The contract's per-collection constants are the right default, but they should be labelled "nominal".
- The current EMIT constants `(380, 2500)` and 285 bands are nominal values that the site authored. They should be traceable to a source, such as the user guide or the netCDF `wavelengths` variable, and shown as "nominal".
- The contract's `place` matches only Tanager's `location_description`. For every other archive it has to come from the site, as `emit.py` already does with coordinates, or from reverse geocoding.
- The Sensor list in `models.py` (`EMIT`, `AVIRIS-NG`, `Hyperion`, `EnMAP`, `PRISMA`) lacks AVIRIS-3, AVIRIS-5, DESIS, Tanager and HISUI. It also mixes instruments (EMIT, Hyperion) with missions (EnMAP, PRISMA). Splitting it into `mission` / `platform` / `instrument` would follow STAC (`constellation`/`platform`/`instruments`).

### Gaps
- PRISMA's exact HDF5 global attribute names for time, footprint corners, cloud percentage and angles (for example `Product_StartTime`) were not confirmed: the ASI specification PDF returned 403 and no public sample file was opened.
- HISUI: no current (2025–2026) distribution portal, metadata format or public catalogue was found. The JSS page is from about 2021. JAXA G-Portal results returned only EarthCARE.
- Hyperion scene metadata fields (Entity ID, cloud cover, sun angles, look angle) were not confirmed, because EarthExplorer and its M2M API were not queried (no login allowed).
- AVIRIS-3 and AVIRIS-NG per-scene pixel size: the UMM-G records have no resolution field. The pixel size depends on flight altitude, but no source giving its range was fetched in this session.
- DESIS band count and wavelengths at full and binned resolution: the metadata XML needs a DLR login. A count of about 235 bands at 2.55 nm is implied by "2.55 nm" over 400–1000 nm but is not confirmed.
- No v002 EMIT user guide was fetched, so whether v002's band count or wavelength grid changed from v001 was not checked.

---

## 2. Which standards already define these features, and which the contract should follow or export to

### Takeaway
STAC is what the archives actually use: DLR runs a STAC API for EnMAP and DESIS, Planet publishes static STAC for Tanager, and GEE publishes STAC for Hyperion. Its 1.1 `bands` array with `eo:center_wavelength` and `eo:full_width_half_max` is the de facto encoding for per-band spectra.

The site's contract should:
- use STAC field names and semantics internally;
- export each scene as a STAC Item;
- keep NASA UMM-G as an input format only.

OGC EO GeoJSON (17-003r2) and ISO 19115-2 are useful mainly as crosswalk targets. The STAC hyperspectral extension is an unreleased proposal. CEOS-ARD SR is a product-quality claim to report, not a schema to adopt.

### Cited Findings

#### Crosswalk: the contract's features against each standard

| Contract field | STAC core and extensions | OGC EO GeoJSON 17-003r2 | ISO 19115 / 19115-2 | NASA UMM-G |
|---|---|---|---|---|
| `footprint` | `geometry` (GeoJSON) and `bbox` | GeoJSON `geometry` | `EX_GeographicBoundingBox` / `EX_BoundingPolygon` | `SpatialExtent.HorizontalSpatialDomain.Geometry.GPolygons` / `BoundingRectangles` |
| `collectedOn` | `datetime`, `start_datetime`, `end_datetime` (RFC 3339 UTC) | `acquisitionInformation…`, `beginningDateTime` | `EX_TemporalExtent` | `TemporalExtent.RangeDateTime` |
| `sensor` | `constellation`, `platform`, `instruments` | `Platform`, `Instrument.instrumentShortName`, `sensorType` enum `OPTICAL`… | `MI_Platform`, `MI_Instrument` | `Platforms[].Instruments[]` |
| `pixelSizeM` | `gsd`; `raster:spatial_resolution` (per band); `proj:transform` | `AcquisitionParameters.resolution` | `MD_Resolution`; `nominalSpatialResolution` on bands | No granule field. UMM-C `GenericResolutions` |
| `bands`, `wavelengthNm` | `bands[]` with `eo:center_wavelength`, `eo:full_width_half_max` (µm). Proposal: `hsi:wavelength_min/max` (µm) | `waveLengths[]` → `WavelengthInformation {startWavelength, endWavelength, discreteWavelengths, wavelengthResolution, spectralRange}` | `MD_Band` / `MI_Band`, `bandBoundaryDefinition` code list incl. `halfMaximum` | None found in granules |
| processing level | `processing:level`, `processing:version` | `ProcessingInformation.processingLevel` enum `"1A","1B","1C","2","3"`, `processorVersion` | `MD_ProcessStep`, `LE_Processing` | `CollectionReference.Version`, `PGEVersionClass`; UMM-C `ProcessingLevel.Id` |
| cloud cover | `eo:cloud_cover` (%) | `cloudCover` | `MD_ImageDescription.cloudCoverPercentage` | `CloudCover` |
| angles | `view:sun_elevation`, `view:sun_azimuth`, `view:off_nadir`, `view:incidence_angle`, `view:azimuth` | `AcquisitionAngles`: `illuminationAzimuthAngle`, `illuminationElevationAngle`, `instrumentZenithAngle`, `acrossTrackIncidenceAngle` | `MI_AcquisitionInformation` / `MD_ImageDescription.illuminationElevationAngle` | Only via `AdditionalAttributes` (e.g. EMIT `SOLAR_ZENITH`) |
| licence | `license` (SPDX) and `rel: license` link | Links | `MD_Constraints` / `MD_LegalConstraints` | UMM-C `UseConstraints.LicenseURL` |

Sources for the crosswalk:
- STAC 1.1 `bands` and EO/Raster v2.0: [STAC 1.1.0 release post (Sept 2024)](https://cloudnativegeo.org/blog/2024/09/stac-1.1.0-released/) **[pre-2025]**, [stac-extensions/eo](https://www.github.com/stac-extensions/eo)
- OGC field names: [OGC EO GeoJSON schema](https://schemas.opengis.net/eo-geojson/1.0/eo-geojson-schema-standalone.json) (definitions `AcquisitionParameters`, `WavelengthInformation`, `ProcessingInformation`, `QualityInformation`, `AcquisitionAngles`), [OGC 17-003r2](https://docs.ogc.org/is/17-003r2/17-003r2.html)
- ISO: [ISO 19115-2 contentInformationImagery.xsd](https://schemas.isotc211.org/19115/-2/mrc/2.2.0/contentInformationImagery.xsd) (elements found: `bandBoundaryDefinition`, `nominalSpatialResolution`, `transferFunctionType`, `rangeElement`…), [MI_BandDefinition codelist](https://schemas.isotc211.org/resources/codelists/ISO19115-2.2.mrc.MI-BandDefinition/)
- UMM-G: repo fixtures (UMM-G 1.6.7)
- Unverified names in the crosswalk: the ISO `MD_Band.boundMin/boundMax` names come only from a [GeoAPI Band](https://geoapi.org/snapshot/javadoc/org.opengis.geoapi/org/opengis/metadata/content/Band.html) search snippet. `cloudCoverPercentage` and `illuminationElevationAngle` in ISO are from prior knowledge and were not fetched here.

#### STAC extensions in use, and their maturity
- **STAC 1.1.0** was released in September 2024. Its main change is a common `bands` array that merges `eo:bands` and `raster:bands`. With it, EO moved to v2.0.0 (`center_wavelength` was renamed `eo:center_wavelength`, and `eo:bands` was deprecated in favour of `bands`), and Raster moved to v2.0.0. Sources: [cloudnativegeo STAC 1.1.0](https://cloudnativegeo.org/blog/2024/09/stac-1.1.0-released/); [stac-extensions/eo](https://www.github.com/stac-extensions/eo).
- **Hyperspectral (hsi) extension**:
  - Identifier `https://stac-extensions.github.io/hsi/v1.0.0/schema.json`, prefix `hsi`, maturity **"Proposal"**, owner @pomadchin.
  - Defines only `hsi:wavelength_min` and `hsi:wavelength_max`, "**REQUIRED**. Min/Max center wavelength of the item, in micrometers (μm)".
  - Recommends media types including `application/x-hdf5`, `application/netcdf` and `application/vnd.nv5.envi-data`.
  - The stac-extensions index lists it as "WIP | Unreleased".
  - Sources: [hsi README](https://github.com/stac-extensions/hsi); [stac-extensions index](https://stac-extensions.github.io).
- **DLR uses hsi with the wrong unit.** The ENMAP_HSI_L2A collection gives `hsi:wavelength_min 420` and `hsi:wavelength_max 2450` (nm), but the extension specifies µm. Its items' `eo:bands` use µm (`0.418396`). Sources: [DLR ENMAP_HSI_L2A collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A); [hsi README](https://github.com/stac-extensions/hsi).
- **CEOS-ARD STAC extension**:
  - `ceosard:type` (optical/radar), `ceosard:specification` (e.g. `SR`), `ceosard:specification_version`.
  - Schema v0.2.0, maturity "Proposal". It "supersedes the STAC CARD4L extension".
  - A CEOS deliverable notes it is "quite limited, just covering the type of data and the PFS and its version".
  - Sources: [stac-extensions/ceos-ard](https://www.github.com/stac-extensions/ceos-ard); [CEOS deliverable 836](https://deliverables.ceos.org/task_manager/deliverables/836/) (search snippet).
- Within DLR, EnMAP still uses the older `card4l:specification "SR"`, version `"5.0"`, while DESIS uses the newer `ceosard:specification "SR"`, version `"5.0.1"`. Sources: DLR EnMAP and DESIS items above.
- **sat, view and processing are used inconsistently:**
  - EnMAP uses `sat:orbit_state`, `sat:relative_orbit` (as a string), `view:sun_*` and `processing:level`.
  - DESIS uses `view:sun_*` and `processing:level/version/datetime`, but puts incidence in `desis:sceneIncidenceAngle`.
  - Tanager uses `view:off_nadir` and `view:azimuth`, with no `processing:*`.
  - Sources: DLR and Planet items above.

#### CEOS-ARD Optical Surface Reflectance (SR)
- The current online document is "CEOS-ARD - Optical - Surface Reflectance - Version 5.0.2-draft". Its history lists "Version 5.0.2 (2026-05-27)". It "Applies to: Data collected with multispectral optical sensors operating in the VIS/NIR/SWIR wavelengths at all ground sample distances and resolutions". The word "hyperspectral" does not appear in the page text. Source: [CEOS-ARD SR (latest)](https://ceos-org.github.io/ceos-ard/latest/SR.html).
- Its requirement structure:
  - General Metadata, including 1.3 Data Collection Time, 1.4 Geographical Area, 1.9 Instrument, 1.10 Spectral Bands, 1.15 Processing Chain Provenance and 1.17 Overall Data Quality.
  - Per-Pixel Metadata, including 2.2 No Data, 2.4 Saturation, 2.5 Cloud, 2.6 Cloud Shadow, 2.8 Snow/Ice Mask and 2.11 Solar and Viewing Geometry.
  - Radiometric and Atmospheric Corrections, including 3.2 Measurement Uncertainty and 3.5 Water Vapour Corrections.
  - Geometric Corrections.
  - Source: [CEOS-ARD SR](https://ceos-org.github.io/ceos-ard/latest/SR.html).
- Requirement grades: "Threshold (Minimum) requirements are the minimum that is needed for the data to be analysis ready… Goal (Desired) requirements (previously referred to as 'Target') are the ideal". Source: [CEOS-ARD SR](https://ceos-org.github.io/ceos-ard/latest/SR.html).

#### OGC EO metadata profile
- OGC 17-003r2 (EO Dataset Metadata GeoJSON(-LD), v1.0) defines a GeoJSON/JSON-LD encoding of EO metadata for granules. Its schema has:
  - `AcquisitionParameters`: `resolution`, `waveLengths`, `acquisitionAngles`, `swathIdentifier`, `relativeOrbitNumber`, `tileId`.
  - `WavelengthInformation`: `startWavelength`, `endWavelength`, `discreteWavelengths`, `wavelengthResolution`, `spectralRange` enum `"INFRARED","NIR","SWIR",…,"VISIBLE"`.
  - `ProcessingInformation.processingLevel` enum `["1A","1B","1C","2","3"]`.
  - `QualityInformation.qualityStatus` enum `["NOMINAL","DEGRADED"]`.
  - `Instrument.sensorType` enum `["OPTICAL","RADAR","ATMOSPHERIC","ALTIMETRIC","LIMB"]`.
  - Sources: [OGC EO GeoJSON schema](https://schemas.opengis.net/eo-geojson/1.0/eo-geojson-schema-standalone.json); [OGC 17-003r2](https://docs.ogc.org/is/17-003r2/17-003r2.html).
- EnMAP's DLR item carries an OGC-EOP-style field, `eop:sensorType "OPTICAL"`. Source: DLR EnMAP item above.

### Inferences
- **Recommended contract alignment**:
  1. Rename or alias the internal fields to STAC semantics: `geometry`, `datetime` plus `start_datetime`/`end_datetime` (keep full UTC timestamps, not only a date), `constellation`/`platform`/`instruments`, `gsd`, and `processing:level`.
  2. Keep a site-specific summary of the spectrum, `wavelengthNm [min, max]` and `bands`. It is easy to filter on, and it is what `hsi:wavelength_min/max` tries to be, but in nm. On export, convert to µm (`hsi:*`) and say so.
  3. Add an optional per-collection reference to the full band table (STAC `bands[]`), not per-scene copies.
  4. Export STAC Items, since the site's other sources already use STAC. Offer OGC EO GeoJSON only if FEDEO or OpenSearch interoperability matters.
  5. Treat ISO 19115-2 as the archival crosswalk, not a runtime format.
- The OGC `processingLevel` enum (`1A/1B/1C/2/3`) cannot express `L2A`, `L2D`, `L1Gst` or `L2G` exactly. That is evidence that processing levels need a site-defined vocabulary that maps to an OGC level.
- CEOS-ARD's statement that it covers "multispectral" sensors, while EnMAP and DESIS claim SR 5.0 and 5.0.1 compliance, suggests the site should show a "CEOS-ARD SR (claimed by provider)" badge without implying the ARD process formally covers hyperspectral data.

### Gaps
- The individual CEOS-ARD SR requirement texts (for example, exactly what 1.10 Spectral Bands demands) could not be extracted from the HTML. Only the requirement titles and structure were confirmed.
- No dedicated hyperspectral or "spectral" STAC extension beyond `hsi` was found. Whether STAC's `bands` will gain a spectral response function field is unknown.
- Whether CMR's STAC proxy (CMR-STAC) exposes EMIT band information was not tested.

---

## 3. What does not standardize cleanly, and how the site should handle each

### Takeaway
Of the nine hard areas:
- **Partly standardizable:** time (with a rule) and licences (as labels, not legal equivalence).
- **Not standardizable:** cloud cover, processing level and atmospheric correction, and swath versus ortho geometry. Each needs a site vocabulary plus "as reported by provider" labels.
- **Should not be squeezed into the five features:** per-band wavelengths and FWHM, resolution that varies across a scene, and versions. The site should link to them, not flatten them.
- **Engineering rules the site must implement:** antimeridian and pole handling, and version de-duplication. Real EMIT scenes already cross the antimeridian, and the current code assumes they don't.

### Cited Findings

#### a. Per-band wavelengths and FWHM
- How each mission stores them:
  - EMIT: a per-band `wavelengths` and `fwhm` (nm) in the netCDF `/instrument_band_parameters` group, not in CMR. Source: [EMIT L2A UG V1.0](https://lpdaac.usgs.gov/documents/1569/EMITL2ARFL_User_Guide_v1.pdf).
  - EnMAP: 224 `eo:bands` in µm in STAC. Source: [DLR EnMAP item](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=2).
  - Tanager: 426 spectral entries mixed with non-spectral layers in `bands`. Source: [Tanager item](https://www.planet.com/data/stac/tanager-core-imagery/agriculture/20250224_145149_32_4001/20250224_145149_32_4001.json).
  - DESIS: behind a login in XML. Source: [DESIS metadata asset](https://download.geoservice.dlr.de/DESIS/files/L2A/2021/12/30/DT0671952392/039/DESIS-HSI-L2A-DT0671952392_039-20211230T105410-V0220-METADATA.xml).
  - PRISMA: varies per detector column (smile matrices `Cw_Vnir_Matrix`). Source: [prismaread](https://rdrr.io/github/lbusett/prismaread/f/vignettes/prismaread_vignette.Rmd).
- "Number of bands" is not one number. Hyperion is "220 unique" per USGS, 198 in GEE, and the files have more. DESIS L2A in STAC is "binned (4x)" to ~10 nm, while the full 2.55 nm product is elsewhere. Sources: [USGS](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-earth-observing-one-eo-1-hyperion); [GEE STAC](https://storage.googleapis.com/earthengine-stac/catalog/EO1/EO1_HYPERION.json); [DLR DESIS collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A).
- Units differ: STAC eo uses µm, EMIT and PRISMA use nm, DLR's hsi values are nm despite a µm spec, and DESIS declares `desis:si_wavelength_unit "Nanometer"`. Sources: items above; [hsi README](https://github.com/stac-extensions/hsi).

#### b. Processing levels and atmospheric correction
- The level names used by each mission:
  - EMIT: `L2A` RFL, with UMM-C `ProcessingLevel.Id "2A"`.
  - AVIRIS-3 and AVIRIS-NG: collection `ProcessingLevel.Id "2"`, though product names say L2A. The AVIRIS-3 algorithm is `L2A_OE`.
  - Hyperion: L1Gst / L1T only (no surface reflectance from USGS).
  - EnMAP and DESIS: `processing:level "L2A"`, CEOS-ARD SR claimed.
  - PRISMA: L1, L2B (radiance), L2C (reflectance) and L2D (geocoded reflectance).
  - HISUI: L1R / L1G / L2G ("not validated").
  - Tanager: assets labelled radiance versus surface reflectance (`basic_sr_hdf5`, `ortho_sr_hdf5`), with no level field.
  - Sources: CMR records; [USGS](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-earth-observing-one-eo-1-hyperion); DLR items; [prismaread](https://rdrr.io/github/lbusett/prismaread/f/vignettes/prismaread_vignette.Rmd); [JSS HISUI](https://jspacesystems.or.jp/jss/?page_id=77); [Tanager item](https://www.planet.com/data/stac/tanager-core-imagery/agriculture/20250224_145149_32_4001/20250224_145149_32_4001.json).
- Atmospheric-correction processor identity is recorded differently:
  - EMIT: `PGEName "emit-sds-l2a"`.
  - AVIRIS-3: `"L2A_OE"` (optimal estimation) with a `PARAMETER_HASH`.
  - EnMAP: `sci:citation "…parameters: U0BLNNTS330G"`.
  - DESIS: `"parameters: U0BLNNXXS330G4"`.
  - Sources: records above.

#### c. Cloud-cover definitions
- Values seen: EMIT `CloudCover 94`, an integer percentage with no definition in the record. EnMAP: `eo:cloud_cover 16` plus separate cirrus, haze and shadow percentages. DESIS: `eo:cloud_cover 0.0` but `statistic.haze_cover 34.30`. Tanager: `cloud_percent 0`, `light_haze_percent 0`, from a "Beta Cloud Mask". AVIRIS-3 and AVIRIS-NG: no cloud field. Sources: records above.
- EMIT's mask product separates Cloud Flag, Cirrus Flag, Water Flag, Spacecraft Flag and Dilated Cloud Flag ("Cloud coverage + buffer"), so "cloud %" depends on which flags are counted. Source: [EMIT L2A UG V1.0, Table 3-4](https://lpdaac.usgs.gov/documents/1569/EMITL2ARFL_User_Guide_v1.pdf).

#### d. Swath geometry versus orthorectified grids
- Each archive's geometry:
  - EMIT v001 and v002 reflectance is non-orthocorrected swath with a GLT.
  - AVIRIS-3, AVIRIS-5 and some AVIRIS-NG campaign collections are orthocorrected ("ORT"), while others are "Unrectified".
  - Tanager ships both `basic_*` (swath, lat/lon arrays, 32.94 m) and `ortho_*` (30 m).
  - EnMAP and DESIS L2A are in UTM (`proj:epsg 32759`, `proj:code EPSG:32629`).
  - PRISMA L2D is georeferenced, and earlier levels need the GLT.
  - Sources: [CMR EMIT v002](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002); [CMR AVIRIS collections](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=AVIRIS*&page_size=50); [Tanager item](https://www.planet.com/data/stac/tanager-core-imagery/agriculture/20250224_145149_32_4001/20250224_145149_32_4001.json); DLR items; [prismaread](https://rdrr.io/github/lbusett/prismaread/f/vignettes/prismaread_vignette.Rmd).

#### e. Resolution that varies across a scene
- EMIT's "60 m" is "Nominal at equator". HISUI pixels are not square (20 m × 30 m). Tanager's item `gsd` (32.94) differs from its ortho grid (30). Sources: [EMIT UG](https://lpdaac.usgs.gov/documents/1569/EMITL2ARFL_User_Guide_v1.pdf); [JSS HISUI](https://jspacesystems.or.jp/jss/?page_id=77); [Tanager item](https://www.planet.com/data/stac/tanager-core-imagery/agriculture/20250224_145149_32_4001/20250224_145149_32_4001.json).

#### f. Time standards
- Every record checked uses UTC ISO 8601 (`Z`), at different precisions: EMIT to the second, EnMAP and DESIS to the microsecond. Source: records above.
- **UTC date differs from local date.** EnMAP item `datetime "2026-11-27T23:19:36Z"` is over New Zealand (lon ≈168.3, lat ≈-46). There it is about 12:19 on 28 November local time (NZDT, UTC+13), but `emit.py`'s rule, applied to it, would give `collectedOn 2026-11-27`. Source: [DLR EnMAP item](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=2). The local-time conversion is an inference.
- The EMIT v002 granule in the fixture runs from `"2024-03-25T22:33:52Z"` to `"22:34:03Z"`, about 11 s. The AVIRIS-NG flight line spans exactly 10 min. Source: fixtures; [CMR AVIRIS-NG granule](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=AVIRIS-NG_L2_Reflectance_2110&page_size=1&sort_key=-start_date).

#### g. Footprints that cross the antimeridian or poles
- A CMR query on 2026-11-29 for EMIT v002 scenes in a box at longitude 179–180 returned 155 hits. One of them, `EMIT_L2A_RFL_002_20240102T001521`, has the GPolygon points `179.83843084897566,-40.37665504929181`, `-179.63851357334784,-39.7370464130647` and `178.9676108245109,-38.890073778997106`. It crosses ±180°. Source: [CMR EMIT antimeridian query](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&bounding_box=179,-60,180,60&page_size=3).
- `backend/app/geo.py` `center_of` is documented as "Assumes it does not cross the antimeridian". `distance_to_footprint_km` does wrap longitude differences (`(lon - point.lon + 540) % 360 - 180`). Source: repo file (read-only).
- Latitude limits:
  - EMIT's collection extent is ±54° and DESIS's is -52° to 55° (ISS orbits), so neither reaches the poles.
  - The EnMAP collection extent is -90 to 90 and the Hyperion CMR collection's is -83.57 to 83.15.
  - AVIRIS-NG's collection box reaches 84.356° N.
  - Sources: [CMR EMIT collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002); [DLR DESIS collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A); [DLR EnMAP collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A); [CMR Hyperion](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=USGS_EDC_EO1_Hyperion); [CMR AVIRIS-NG collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=AVIRIS-NG_L2_Reflectance_2110).

#### h. Versions and reprocessing
- EMIT v001 and v002 of the same scene differ in four ways:
  - GranuleUR pattern (orbit and scene suffix dropped in v002).
  - PGE version (v1.3.3 → v2.0.3).
  - Files (no mask file in v002).
  - Footprint precision.
  - The v002 record has `ProviderDates Update "2026-10-24T06:43:43Z"` for a 2024 acquisition.
  - Source: repo fixtures.
- v001 reflectance processed after 4 December 2024 "may show discrepancies in reflectance of up to 0.8% in extreme cases" (seen as a search snippet). Source: [CMR/Earthdata EMITL2ARFL v001 catalog page](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-001).
- Version fields elsewhere:
  - EnMAP: processor version in the ID (`V010601`) and in `version "01.06.01"`.
  - DESIS: `processing:version "02.20"`, reprocessed in 2025 for a 2021 scene.
  - AVIRIS-NG: version only inside the file name (`rfl_v2aa1a`).
  - Campaign collections carry versions in their short names (`SHIFT_AVNG_L2A_RFL_V2_2431`, `ABoVE_Airborne_AVIRIS_NG_V3_2362`).
  - Sources: DLR items; CMR records.

#### i. Licences (detailed legal comparison is out of scope)
- Machine-readable licence fields:
  - Tanager: `license "CC-BY-4.0"` on both item and collection.
  - EnMAP and DESIS: `license "proprietary"` plus PDF licence links (EnMAP Data License v1.1; DESIS License Agreement for Scientific Use 1.0).
  - AVIRIS-3 and AVIRIS-NG: UMM-C `UseConstraints.LicenseURL` → NASA "Data Use Policy".
  - EMIT v002 UMM-C: `UseConstraints: null`.
  - GEE Hyperion: `"proprietary"`.
  - Sources: records above.

### Inferences (proposed handling, item by item)
- **a. Per-band wavelengths and FWHM.** *Not standardizable inside the five features.*
  - Keep `bands` and `wavelengthNm` as a nominal summary.
  - Store a per-collection band table (STAC `bands[]`: name, `eo:center_wavelength`, `eo:full_width_half_max`, in µm on export) as a site-owned file per product version.
  - Count only entries that have a centre wavelength. That gives 426 for Tanager, not 863.
  - Say in the UI: "Nominal band centres. Actual centres vary by detector column (smile) and are in the files."
- **b. Processing level.** *Partly standardizable.*
  - Add a field `processingLevel` with a small site vocabulary: `L1-radiance-swath`, `L1-radiance-ortho`, `L2-reflectance-swath`, `L2-reflectance-ortho`.
  - Keep the provider's own label (`L2A`, `L2D`, `L1Gst`, `L2G`) next to it, along with the atmospheric-correction processor name and version.
  - Do not claim that two "L2A" products are comparable: EnMAP and DESIS use DLR's processor, and EMIT and AVIRIS use optimal estimation.
- **c. Cloud cover.** *Not standardizable as one value.*
  - Show "cloud % as reported by provider" with a tooltip on its definition, and treat missing values as unknown, not 0.
  - Allow filtering, but warn that the values are not comparable: EnMAP's 16% excludes haze, and DESIS's 0% sits beside 34% haze.
- **d. Swath versus ortho.** *Not standardizable, but can be labelled.*
  - Add `geometry: "swath" | "orthorectified"`. The footprint is comparable either way, but the pixel grid is not.
  - For EMIT, say: "raw instrument geometry; a lookup table to orthorectify is included".
- **e. Varying resolution.** *Partly standardizable.*
  - Keep `pixelSizeM` as "nominal GSD", and optionally store `[x, y]` (HISUI 20 × 30).
  - For airborne data, compute it per flight line if it can be found.
  - Say: "nominal; varies with view angle, latitude (EMIT: at equator) and flight altitude".
- **f. Time.** *Standardizable with a rule.*
  - Store full `start` and `end` timestamps in UTC (RFC 3339).
  - Derive `collectedOn` as the UTC date and say so ("dates are UTC"). Optionally show the local solar date as well.
  - Date-range searches should be documented as UTC.
- **g. Antimeridian and poles.** *Standardizable as an engineering rule.*
  - Follow GeoJSON RFC 7946 §3.1.9 and split crossing polygons into a MultiPolygon, or normalize longitudes for centre and distance computations. The RFC is from prior knowledge, not fetched here.
  - Fix `center_of`. Test with `EMIT_L2A_RFL_002_20240102T001521`.
  - Polar footprints matter for EnMAP, Hyperion and AVIRIS-NG (Arctic campaigns), but not for ISS sensors.
- **h. Versions.** *Not standardizable across archives, but should be modelled.*
  - Add `productVersion` (the provider's string) and treat "the same acquisition in two versions" as one scene, with the newest version preferred. That is the current `emit.py` approach, keyed on start time.
  - Say: "showing version 002 where available; version 001 otherwise".
  - Version strings cannot be compared across providers: `002`, `01.06.01`, `02.20` and `v2aa1a` mean different things.
- **i. Licences.** *Standardizable as a label only.*
  - Store an SPDX ID where one exists (`CC-BY-4.0`), otherwise `"proprietary"` plus a URL. Show "Open", "Free with registration" or "Licence agreement", and link out.

### Gaps
- How each provider computes its cloud percentage (which flags, what threshold, land only or not) was not documented in any record. The EMIT ATBD and the EnMAP and DESIS product specifications were not fetched.
- A full v001 → v002 EMIT change log was not found. The NASA alert pointed to dataset pages that were not readable.
- Whether CMR stores antimeridian-crossing GPolygons as one ring (as observed) on purpose, and how CMR's spatial search treats them, was not checked against CMR documentation.

---

## 4. Extra features researchers want, and whether missions provide them

### Takeaway
Sun angles, cloud percentage and quality masks are available for most archives: EMIT, AVIRIS-3 (sun angles only), EnMAP, DESIS and Tanager. Viewing angles are available only in STAC archives (EnMAP, DESIS, Tanager). Signal-to-noise is in no search record. Per-pixel uncertainty is the hyperspectral-specific feature that EMIT, AVIRIS-3 and Tanager provide as files. So the best next features are processing level, cloud percentage (as reported), sun elevation and zenith, off-nadir angle, and an "uncertainty or quality masks included" flag.

### Cited Findings

| Extra feature | EMIT | AVIRIS-3 | AVIRIS-NG | Hyperion | EnMAP | DESIS | Tanager | PRISMA |
|---|---|---|---|---|---|---|---|---|
| Processing level | Collection `ProcessingLevel.Id "2A"` | `"2"` (name L2A) | `"2"` | `"1"` (L1Gst) | `processing:level "L2A"` | `"L2A"` | asset names only | L1/L2B/L2C/L2D (file) |
| Cloud cover | `CloudCover` | none | none | not checked | `eo:cloud_cover` + cirrus/haze/shadow | `eo:cloud_cover`, `statistic.haze_cover` | `cloud_percent`, `light_haze_percent` | not checked |
| Sun angles | `SOLAR_ZENITH`, `SOLAR_AZIMUTH` | `SOLAR_ZENITH`, `SOLAR_AZIMUTH` | none | not checked | `view:sun_elevation/azimuth` | `view:sun_elevation/azimuth` | `view:sun_elevation/azimuth` | not in L1 file |
| View angles | none in CMR | none | none | not checked | `enmap:acrossOffNadirAngle` | `desis:sceneIncidenceAngle` | `view:off_nadir`, `view:azimuth` | not in L1 file |
| Quality masks | MASK product (v001 in granule; v002 separate) | not in metadata | none | not checked | 8 quality COG assets, `enmap:overallQuality` | `quality`, `quality2` assets | `*_beta_udm` masks | cloud layers (file) |
| Per-pixel uncertainty | `RFLUNCERT` file | `UNC_ORT` file | not seen | no | no | no | `surface_reflectance_uncertainty_Bxxx` | no |
| SNR | not in metadata | not in metadata | not in metadata | not in metadata | not in metadata | not in metadata | not in metadata | not in metadata |
| Atmospheric state | AOD and H2O in mask file | not seen | not seen | no | `enmap:sceneAOT`, `enmap:sceneWV` | not seen | `aerosol_optical_depth`, `column_water_vapour` layers | yes (L2 maps) |

Sources for the table:
- EMIT: repo fixtures; [EMIT UG Table 3-4](https://lpdaac.usgs.gov/documents/1569/EMITL2ARFL_User_Guide_v1.pdf)
- AVIRIS-3: [CMR AV3 granule](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=AV3_L2A_RFL_2357&page_size=1&sort_key=-start_date)
- AVIRIS-NG: [CMR AVIRIS-NG granule](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=AVIRIS-NG_L2_Reflectance_2110&page_size=1&sort_key=-start_date)
- Hyperion: [CMR Hyperion](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=USGS_EDC_EO1_Hyperion)
- EnMAP: [DLR EnMAP item](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=2)
- DESIS: [DLR DESIS item](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A/items?limit=2)
- Tanager: [Tanager item](https://www.planet.com/data/stac/tanager-core-imagery/agriculture/20250224_145149_32_4001/20250224_145149_32_4001.json)
- PRISMA: [prismaread](https://rdrr.io/github/lbusett/prismaread/f/vignettes/prismaread_vignette.Rmd); [eoPortal PRISMA](https://www.eoportal.org/satellite-missions/prisma-hyperspectral) **[pre-2025]**

Related findings:
- CEOS-ARD SR lists among its per-pixel metadata requirements: Cloud, Cloud Shadow, Snow/Ice Mask, Solar and Viewing Geometry, and Measurement Uncertainty (3.2). These are the community's agreed list of "extra features" for reflectance products. Source: [CEOS-ARD SR 5.0.2-draft](https://ceos-org.github.io/ceos-ard/latest/SR.html).
- The OGC EO schema has `AcquisitionAngles` (illumination and instrument angles), `cloudCover`, `snowCover`, `QualityInformation.qualityStatus` (`NOMINAL`/`DEGRADED`) and `processingLevel`. It has no SNR field. Source: [OGC EO GeoJSON schema](https://schemas.opengis.net/eo-geojson/1.0/eo-geojson-schema-standalone.json).

### Inferences
- **Priority extra features** (order inferred from availability and CEOS-ARD's list):
  1. `processingLevel`, with the site vocabulary plus the provider's label.
  2. `cloudCoverPct`, as reported, nullable.
  3. `sunElevationDeg`. Convert from `SOLAR_ZENITH` with 90 − zenith. EMIT's `51.33` becomes 38.67°.
  4. `offNadirDeg`, nullable, mostly STAC archives.
  5. `hasUncertainty` / `hasQualityMasks` booleans.
  6. `productVersion`.
  7. `licence`.
- SNR should not be a per-scene field. It is an instrument characteristic in mission documents, and it varies with wavelength and illumination. Show it on a per-sensor "about" panel, if at all.
- Every extra feature needs to be nullable, with "not reported by provider" shown distinctly from zero.
- The table shows that STAC archives (DLR, Planet) give 4–6 of these per scene with no extra work, while UMM-G (NASA) gives 2–3 through untyped `AdditionalAttributes` strings. So the work of mapping to standard fields is mostly on the NASA side.

### Gaps
- No survey or paper on what hyperspectral researchers most want in discovery metadata was found in this session. The priority list above is inferred from CEOS-ARD requirements and from what the archives offer, not from user research.
- SNR values per mission were not collected; they are in mission instrument papers, which were not fetched.
- Hyperion, PRISMA and HISUI per-scene extra fields could not be checked without logins or the official specifications.
