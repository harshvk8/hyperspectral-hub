# Existing ways to find hyperspectral Earth-observation scenes, and how a single cross-agency search compares (as of 2026-11-29)

Research date: 2026-11-29. "Checked 2026-11-29" means I queried the public endpoint or fetched the page myself on that day. Sources dated before 2025 are flagged **[pre-2025]**, and likely-stale items are flagged **[possibly outdated]**.

**How I worked.** I sent only small, unauthenticated requests to public endpoints, with the generic User-Agent `research-check/1.0`. I opened no .env file, sent no Authorization headers or cookies, and registered nowhere. Raw responses are in `/private/tmp/claude-501/-Users-harshvardhan-Desktop-Projects-hyperspectral-hub/99ca715e-b47d-40b6-8912-6a0e1dee47ad/scratchpad/portals_check/`. My live test area was a box over Rome (`12.0,41.5,13.0,42.3`).

**What this updates.** The owner's finding of 2026-11-18 was: "No public site was found that searches hyperspectral scenes across agencies and describes them with common features." These notes recheck that finding and correct three points in it:
- Google Earth Engine now has EMIT, not only Hyperion and NEON.
- The GEOSS portal route to the PRISMA catalogue appears to be down.
- A DLR static dataset published on 2026-11-18 harmonizes scene footprints from four missions.

---

## 1. Agency and company portals: which serve hyperspectral scenes today, and what each can do

### Takeaway
Every mission has its own portal.
- **NASA (Earthdata Search / CMR)** is the strongest single-agency option. It searches EMIT, the AVIRIS family, Hyperion-derived sets, HICO, PRISM and G-LiHT together. It offers map footprints, area and time filters, a horizontal-resolution facet and a public API, with no login needed to search.
- **DLR's EOC Geoservice STAC** is the only non-NASA agency catalogue I could search without logging in. It covers EnMAP and DESIS and is the richest per-scene record.
- **PRISMA and HISUI** have no openly searchable catalogue that I could confirm.
- **Planet (Tanager) and Wyvern** publish small open-data STAC catalogues as static files, with no search API. Their full archives, and Pixxel's, are commercial and need accounts.
- **Microsoft Planetary Computer** has no hyperspectral collections.
- **Earth Engine** has EMIT v001 only, which stops on 2026-08-31, plus Hyperion and NEON airborne data.
- **No portal filters by spectral resolution.**

### Cited Findings

#### NASA Earthdata Search / CMR (EMIT, AVIRIS-NG, AVIRIS-3, AVIRIS-5, others)
- **Filters:** temporal range, science keyword, platform, instrument, processing level, data format, tiling system, **horizontal resolution**, latency, cloud-based status, map-imagery status and customizability. No spectral-resolution filter is listed. — [Earthdata Search tool page](https://www.earthdata.nasa.gov/data/tools/earthdata-search) ("Site last Updated: Nov. 25, 2026")
- **Other features:** you "select locations on a map". Map visualizations come from GIBS, with thumbnails for GIBS-enabled collections. Datasets marked customizable can be subset. Projects can be saved and shared, results exported as CSV, and subscriptions notify users of new data. "An Earthdata Login is required to download data". The search runs on CMR. — [same page](https://www.earthdata.nasa.gov/data/tools/earthdata-search)
- **Map and granule behaviour:**
  - Footprints are outlined on the map, with highlight on hover and click, and a timeline. — [Data Tool in Focus: Earthdata Search](https://www.earthdata.nasa.gov/news/feature-articles/data-tool-focus-earthdata-search) (2024) **[pre-2025]**
  - The URL keys `sp` (point), `circle`, `sb` (box), `polygon` and `qt` (time) exist in the source code. — earlier project notes, [access_routes.md §5](../EMIT%20data%20access%20display%20and%20storage/access_routes.md)
- **Size of the NASA hyperspectral holdings (CMR keyword search):**
  - "hyperspectral", "imaging spectrometer" and "imaging spectroscopy" return **458 collections that have granules**. All come from NASA archives: ORNL_CLOUD 137, GES_DISC 96, LARC_CLOUD 56, LPCLOUD 48, OB_CLOUD 41 and others.
  - They include EMIT (L1B–L4), AVIRIS-Classic, AVIRIS-NG, AVIRIS-3, AVIRIS-5, HyTES, PRISM, HICO, G-LiHT and Hyperion-derived sets.
  - Source: [CMR collections, keyword=hyperspectral](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=hyperspectral&page_size=2000&has_granules=true) (checked 2026-11-29)
- **Granule counts** (from the `CMR-Hits` header, checked 2026-11-29):
  - EMITL2ARFL v002: 166,690
  - AVIRIS-NG L2 reflectance (`AVIRIS-NG_L2_Reflectance_2110`): 10,712
  - AVIRIS-3 L2A (`AV3_L2A_RFL_2357`): 511
  - AVIRIS-5 L2A (`AV5_L2A_RFL_2484`): 6,050
  - Source: [CMR granules](https://cmr.earthdata.nasa.gov/search/granules.json?short_name=AV3_L2A_RFL_2357&page_size=0)
- **EMIT versions in CMR:**
  - EMITL2ARFL v001 has an end date of 2026-08-31, and v002 is open-ended.
  - The masks (EMITL2AMASK) and CH4/CO2 enhancement products now also come in a **v003**. EMITL2ARFL has no v003 yet.
  - Source: [CMR EMITL2ARFL](https://cmr.earthdata.nasa.gov/search/collections.json?short_name=EMITL2ARFL&provider=LPCLOUD); [CMR EMITL2AMASK](https://cmr.earthdata.nasa.gov/search/collections.json?short_name=EMITL2AMASK&provider=LPCLOUD) (checked 2026-11-29)
- **An EMIT v002 granule record (UMM-G) contains:**
  - Platforms: ISS, instrument "EMIT Imaging Spectrometer"
  - `SpatialExtent`, `TemporalExtent` and `CloudCover`
  - ORBIT, SCENE and solar angles
  - No per-granule resolution or band fields
  - Source: [CMR UMM-G](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=1) (checked 2026-11-29)

#### JPL VISIONS / EMIT Open Data Portal
- **Coverage:** EMIT only. It is built on MMGIS. The page mentions no AVIRIS data.
- **Layers and tools:** a layer tool, an information tool, a time slider, coverage tracks, an RGB mosaic, a two-week forecast, and methane plume layers. "EMIT Mineralogy" is "Coming soon!".
- **Downloads:** clicking a tile gives a download link to LP DAAC.
- **Not offered:** spectra. No login is mentioned for viewing.
- **Products:** the download URLs name v001 products **[possibly outdated]**.
- Source: [JPL data portal](https://earth.jpl.nasa.gov/data/data-portal/) (undated; checked 2026-11-29); earlier notes in [showing_scenes.md §1](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)

#### USGS EarthExplorer: EO-1 Hyperion
- **Instrument:** 220 channels from 0.357 to 2.576 µm, 30 m pixels, scenes 7.7 km wide by 42 km long. It flew 2000–2017.
- **Products:** L1Gst and L1T, distributed through EarthExplorer or GloVis, with "Download (no charge)". The page recommends previewing browse images first.
- Source: [USGS EROS Hyperion page](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-earth-observing-one-eo-1-hyperion) (dated 2019-04-17) **[pre-2025]**
- **Through FedEO:** Hyperion L1T can also be searched at scene level. The bbox test returned 34 scenes, in STAC-like properties (`eo:cloud_cover`, `instruments`, `platform`, `wrs_path`). — [FedEO eo-1-hyperion-l1t items](https://fedeo.ceos.org/collections/eo-1-hyperion-l1t/items?httpAccept=application/geo%2Bjson&bbox=12.0,41.5,13.0,42.3&limit=3) (checked 2026-11-29)

#### DLR: EOWEB GeoPortal and the EOC Geoservice STAC (EnMAP, DESIS)
- **Collections:** the public STAC API lists `ENMAP_HSI_L0_QL`, `ENMAP_HSI_L1B`, `ENMAP_HSI_L1C`, `ENMAP_HSI_L2A` (from 2022-04-27) and `DESIS_HSI_L2A` (from 2019-01-01), among 72 collections. — [DLR EOC STAC collections](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections?f=application%2Fjson) (checked 2026-11-29)
- **Anonymous search works:** a `bbox` + `datetime` + `collections=ENMAP_HSI_L2A,DESIS_HSI_L2A` query returned EnMAP L2A scenes with paging. — [DLR STAC search](https://geoservice.dlr.de/eoc/ogc/stac/v1/search?f=application%2Fgeo%2Bjson&collections=ENMAP_HSI_L2A,DESIS_HSI_L2A&bbox=12.0,41.5,13.0,42.3&datetime=2024-01-01T00:00:00Z/2024-12-31T23:59:59Z&limit=5) (checked 2026-11-29)
- **What one EnMAP item holds:**
  - a footprint polygon and `datetime`
  - `platform: enmap` and `eo:cloud_cover`
  - about 50 `enmap:*` quality fields (overall quality, haze, cirrus, AOT, water vapour and others)
  - CARD4L accuracy fields
  - 224 bands with `center_wavelength` and `full_width_half_max`
  - a `thumbnail` asset
  - **no `gsd`**; the 30 m pixel appears only in `proj:transform`
  - Source: same search response (checked 2026-11-29)
- **Thumbnails and files need a login:** both the thumbnail PNG and the spectral-image COG answer `302` to `https://sso.eoc.dlr.de/eoc/auth/login?...`. — [DLR download host, thumbnail URL from the STAC item](https://download.geoservice.dlr.de/ENMAP/files/L2A/2024/12/23/DT0000107717/01/ENMAP01-____L2A-DT0000107717_20241223T104117Z_001_V010502_20241224T042042Z/ENMAP01-____L2A-DT0000107717_20241223T104117Z_001_V010502_20241224T042042Z-QL_VNIR_COG_thumbnail.png) (checked 2026-11-29)
- **Licence and quality:** the collection licence is "proprietary". The L2A collection mixes 'nominal', 'reduced' and 'low' quality, distinguished by `enmap:overallQuality`. — [ENMAP_HSI_L2A collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A?f=application%2Fjson) (checked 2026-11-29)
- **DESIS:** only two L2A items over the test box, both from 2021. — [DLR STAC DESIS items](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A/items?f=application%2Fgeo%2Bjson&bbox=12.0,41.5,13.0,42.3&limit=2) (checked 2026-11-29)
- **EOWEB GeoPortal access:**
  - Registration and proposals go through the EnMAP Instrument Planning Portal. The GeoPortal link appears only "after the requested role has been approved by the reviewer".
  - Orders are delivered by FTP after an e-mail.
  - Source: [EnMAP-Box data access docs](https://enmap-box.readthedocs.io/en/latest/usr_section/data_access.html) (2026)
- **One Geoservice account:** a May 2025 notice says all Geoservice downloads use a unified Geoservice account. — [EOWEB news feed](https://eoweb.dlr.de/egp/feed/announcementsNews/frame) (via search excerpt)
- **Institutional email:** the owner's 2026-11-18 check found that EnMAP registration needs an institutional email or an exemption. — owner's memory note (not re-verified today)
- **EOWEB result views:** a table, a quicklook view and a footprint view, all linked. — [EGP user guide](https://eoweb.dlr.de/egp/docs/user/explore_and_order.html) (2023) **[pre-2025]**

#### ASI PRISMA
- **Catalogue on GEOSS (2023):** on 2023-08-31 ASI put the "entire catalogue of the PRISMA acquisitions" on the GEOSS portal. It "can be queried with no registration" but is "limited to the geo/time coverage data". Getting data "still requires a (free) registration". — [ASI news](https://www.asi.it/en/?p=43260) (2023) **[pre-2025]**
- **That route is now down:**
  - `geoportal.org`, `www.geoportal.org` and `gpp.geoportal.org` did not resolve in DNS on 2026-11-29 (curl exit 6).
  - The GEO Knowledge Hub API returned only two review papers for "PRISMA".
  - Sources: [GEO Knowledge Hub API](https://gkhub.earthobservations.org/api/records?q=PRISMA&size=5) (checked 2026-11-29); geoportal.org DNS failure, observed directly
- **Portal entry points:** `prisma.asi.it` redirects to `/missionselect/`, and `prismauserregistration.asi.it` answers 200 (checked 2026-11-29). I did not log in, so I could not test whether browsing the catalogue needs an account. PRISMA's single web access point is called CAS (CNM Access System). — [eoPortal PRISMA](https://www.eoportal.org/satellite-missions/prisma-hyperspectral)
- **No PRISMA in the cross-agency catalogues:** no FedEO collection matches "PRISMA", and neither do CMR/IDN collections. — [FedEO query=PRISMA](https://fedeo.ceos.org/collections?httpAccept=application/geo%2Bjson&query=PRISMA&limit=50); [CMR keyword=PRISMA](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=PRISMA&page_size=100) (both checked 2026-11-29)
- **Commercial use:** allowed through registration since 2022-05-02. — [ASI data policy](https://www.asi.it/en/2022/04/the-prisma-hyperspectral-mission-opens-up-to-commercial-exploitation-of-products/) (2022) **[pre-2025]**

#### JAXA / METI HISUI
- **Operator:** HISUI is a METI instrument on the ISS, operated by Japan Space Systems (JSS).
- **Data path:** data are "recorded on the removable media… shipped from ISS to the Earth several times in a year".
- **Levels:** L0, L1A, L1R, L1G and L2G. L2G is a "Science Product for research purpose and not validated".
- **No catalogue:** the page names no portal, registration step or catalogue search.
- Source: [JSS HISUI page](https://jspacesystems.or.jp/jss/?page_id=77) (copyright 2021) **[pre-2025]**
- **Access policy:** a JSS presentation describes a proposal route ("Research Announcement"), and the eoPortal entry lists the mission as "Operational (extended)". — [ESA Hyperspectral 2022 presentation](https://hyperspectral2022.esa.int/iframe-agenda/files/presentation-148.pdf) **[pre-2025]**; [eoPortal HISUI](https://eoportal.org/satellite-missions/iss-hisui)
- **Not in the cross-agency catalogues:** neither FedEO nor CMR has a HISUI collection. — [FedEO query=HISUI](https://fedeo.ceos.org/collections?httpAccept=application/geo%2Bjson&query=HISUI&limit=50); [CMR keyword=HISUI](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=HISUI&page_size=100) (checked 2026-11-29)

#### Copernicus Browser / Data Space Ecosystem (CDSE)
- **Hyperspectral collections:** among the 428 CDSE STAC collections, the only ones are `ccm-hyperspectral-ref-hr` and `ccm-hyperspectral-ref-vhr` (Copernicus Contributing Missions). There is no EnMAP, PRISMA or EMIT collection. — [CDSE STAC collections](https://stac.dataspace.copernicus.eu/v1/collections?limit=500) (checked 2026-11-29)
- **Contents:**
  - `ccm-hyperspectral-ref-hr` holds **one** item: a Kuva Space Hyperfield-1B L2A scene from 2025-09-15 with "22 VIS-NIR bands at 25m ground sampling distance", `gsd: 25`, a thumbnail, and OIDC/S3 auth schemes.
  - `ccm-hyperspectral-ref-vhr` holds 0 items.
  - Source: [CDSE CCM hyperspectral items](https://stac.dataspace.copernicus.eu/v1/collections/ccm-hyperspectral-ref-hr/items?limit=1000) (checked 2026-11-29)
- **Access rules:** most CCM data require accepting the ESA user licence, and downloads need an approved registration. ESA says the portfolio is "gradually being expanded to include … hyperspectral". — [CDSE CCM five key questions](https://dataspace.copernicus.eu/node/2326); [CDSE emerging suppliers](https://dataspace.copernicus.eu/node/2166) (2025)
- **Spectral Explorer:** the Copernicus Browser tool draws a box-averaged spectrum, but "only available for Sentinel-2 imagery". — [Copernicus Browser docs](https://documentation.dataspace.copernicus.eu/Applications/Browser.html) **[possibly outdated]**

#### Planet: Tanager
- **Open data catalogue:**
  - A static STAC catalogue under CC BY 4.0 with 9 themed collections: GHG-plumes, energy-mining, natural-lands, agriculture, coastal-water-bodies, urban, snow-ice, fire and ROCX2025.
  - It has **276 item links** in total. Some scenes may appear in more than one theme, so the unique count may be lower.
  - It has no search endpoint.
  - Source: [Planet Tanager STAC catalogue](https://www.planet.com/data/stac/tanager-core-imagery/catalog.json) (checked 2026-11-29)
- **One item:** a footprint polygon, `datetime`, platform "Planet", instrument "4001", `gsd: 39.12` and a thumbnail. The listed assets carry only 3 bands' metadata, not the full band list. — a natural-lands item from that catalogue (checked 2026-11-29)
- **Instrument and commercial access:**
  - 424 bands over 400–2,500 nm at about 5 nm spacing, 30 m pixels, an 18 km swath.
  - Tasking and ordering go through Planet's APIs.
  - Tanager core imagery is only planned for the Planet Insights Platform sandbox.
  - Source: [Planet Pulse: Tanager open data](https://www.planet.com/pulse/unleash-the-power-of-hyperspectral-over-50-tanager-radiance-datasets-now-available-on-planet-s/); [Planet Tanager docs](https://docs.planet.com/data/imagery/tanager/) (via search excerpts)

#### Wyvern and Pixxel
- **Wyvern Open Data Program:** a static STAC catalogue listed on STAC Index (`isApi: False`, updated 2026-06-07). It has L2A items by year (2024: 43, 2025: 98, 2026: 13) and an L1B collection of 6.
  - **One item:** a footprint, datetime, platform "Dragonette-003", `gsd: 5.22`, and 31 bands with `center_wavelength` and `full_width_half_max`.
  - Source: [Wyvern ODP catalogue](https://wyvern-odp.com/catalog.json); [STAC Index API](https://stacindex.org/api/catalogs) (checked 2026-11-29)
- **Wyvern commercial archive:** sold through SkyWatch, at an indicative US$1.00/km² for archive and US$7.50/km² for tasking, and through UP42 (tasking). — [SkyWatch Wyvern](https://skywatch.com/?p=994246); [UP42 blog](https://up42.com/blog/easier-tasking-project-planning-hyperspectral-data-and-more) (via search excerpts)
- **Pixxel Firefly:** about 135 bands over 470–900 nm at 5.4 m. Its archive is searched in the Aurora GUI or Pixxel's STAC API, both needing an account, and it is commercial. It is also sold on UP42 (December 2025). — [Pixxel docs](https://docs.pixxel.space/documentation/explore/satellites); [UP42–Pixxel](https://up42.com/blog/pixxel-and-up42-announce-partnership) (via search excerpts)
- **NASA CSDA:** NASA has bought Pixxel and Wyvern data, which approved US-government-funded researchers find through the CSDA Satellite Data Explorer, under a EULA and with each request approved. — [CSDA Pixxel](https://science.nasa.gov/earth-science/csda/csda-vendor-pixxel/); [CSDA Wyvern](https://science.nasa.gov/earth-science/csda/vendor-wyvern/); [CSDA SDX](https://www.earthdata.nasa.gov/esds/csda/sdx) (via search excerpts)

#### Carbon Mapper
- **Scope:** a methane and CO2 plume portal fed by Tanager, EMIT, AVIRIS-NG, AVIRIS-3 and GAO. The API needs a free portal account. For non-methane/CO2 Tanager data, "contact Planet directly". — [Carbon Mapper data](https://carbonmapper.org/data); [new data portal](https://carbonmapper.org/articles/carbon-mapper-launches-new-data-portal) (via search excerpts)
- **Publication lag (unofficial):** a third-party client says L2B scenes lag plumes by "weeks-to-months" for Tanager. — [georeader docs](https://spaceml-org.github.io/georeader/carbonmapper/api_explore/) (unofficial)

#### Google Earth Engine
- **EMIT L2A:** the official catalogue page for `NASA/EMIT/L2A/RFL` gives availability "2022-08-09T00:00:00Z--2026-08-31T01:25:20Z", 60 m pixels and reflectance bands `reflectance_0`–`reflectance_284`. — [GEE NASA_EMIT_L2A_RFL](https://developers.google.com/earth-engine/datasets/catalog/NASA_EMIT_L2A_RFL) (checked 2026-11-29)
- **Other hyperspectral data:** a community list of GEE datasets also shows `EO1/HYPERION`, `NASA/EMIT/L1B/RAD`, EMIT CH4 products and NEON airborne hyperspectral reflectance. — [samapriya Earth-Engine-Datasets-List](https://raw.githubusercontent.com/samapriya/Earth-Engine-Datasets-List/master/gee_catalog.json) (third-party list; checked 2026-11-29)
- **Community catalogue:** Tanager and Wyvern open data appear in the GEE *community* catalogue, not in Google's official one. — [GEE community: Tanager](https://gee-community-catalog.org/projects/tanager/); [GEE community: Wyvern](https://gee-community-catalog.org/projects/wyvern/)

#### Microsoft Planetary Computer
- **No hyperspectral collections:** none of its 138 collections matches EMIT, EnMAP, PRISMA, DESIS, Hyperion, AVIRIS or "hyperspectral". The keyword matches were MODIS "emissivity" products. — [Planetary Computer STAC](https://planetarycomputer.microsoft.com/api/stac/v1/collections) (checked 2026-11-29; agrees with the owner's 2026-11-17 check)

### Inferences
- **Searchable without a login (5 routes):** NASA CMR/Earthdata Search, DLR's STAC, FedEO, CDSE STAC, and the static Planet and Wyvern catalogues. PRISMA's catalogue now appears to need a PRISMA account, because the no-login GEOSS route has gone. HISUI has no catalogue I could find.
- **Common features are uneven across these records** (fields measured on 2026-11-29):

  | Source | Footprint | Date | Sensor | Spatial resolution | Spectral info | Thumbnail without login |
  |---|---|---|---|---|---|---|
  | CMR EMIT | yes | yes | yes | not in granule record; collection title says 60 m | no | yes (per earlier notes) |
  | DLR EnMAP | yes | yes | yes | only through `proj:transform` | yes | no |
  | Tanager | yes | yes | yes | `gsd` present | 3 bands only in asset metadata | yes |
  | Wyvern | yes | yes | yes | `gsd` present | yes | no thumbnail asset |
  | Kuva (CDSE) | yes | yes | yes | `gsd` present | band names only | yes |

  So a prototype has to derive at least resolution and spectral resolution from collection-level knowledge for several sources.
- **Earthdata Search already gives a NASA-only cross-mission search** (EMIT + AVIRIS family + others) with a horizontal-resolution facet. Within NASA, the prototype's idea is not new.

### Gaps
- I could not test whether PRISMA's catalogue browsing at prisma.asi.it needs a login, because I am not allowed to register.
- I found no current (2025–2026) source on how HISUI archive data are distributed or searched.
- It is unconfirmed whether the GEOSS portal moved to another domain or was shut down. I saw only the DNS failure and GEO's integration plan.
- I could not open the Pixxel Aurora or EOWEB interfaces, because both need accounts.

---

## 2. Cross-agency search: which services search across agencies, and does any of them return hyperspectral scenes from several agencies together, described by common features?

### Takeaway
- **No live public service** returns hyperspectral *scenes* from NASA, DLR, ASI, JAXA and commercial missions in one query.
- **CEOS's two-level system** covers only part of the ground. The IDN in CMR is collection-level only. FedEO's broker lists EnMAP, DESIS and Hyperion collections, but its scene-level search for the DLR collections returned HTTP 500 errors today, and it has no PRISMA, EMIT, AVIRIS, HISUI or Tanager.
- **GEOSS**, the one place PRISMA's catalogue was federated, appears to be offline.
- **Commercial aggregators** (UP42, SkyWatch) span vendors (Wyvern, Pixxel) but not the agency missions, as far as I could find.
- **The closest thing to the prototype's idea** is a static DLR dataset published on 2026-11-18. It harmonizes EnMAP, PRISMA, EMIT and DESIS scene footprints for greenhouse-gas work. It is a 20 GB download, not a search website.

### Cited Findings
- **FedEO (CEOS/ESA OpenSearch broker):**
  - The description document advertises collection and granule templates with geo, time and EO parameters. — [FedEO OSDD](https://fedeo.ceos.org/opensearch/description.xml) (checked 2026-11-29)
  - A collection search for "hyperspectral" returned 17 collections: EnMAP L0 QL/L1B/L1C/L2A, DESIS L2A, the older DLR DESIS and EnMAP quicklook records, Resurs-P N1/N2 hyperspectral (ROSCOSMOS), Terrascope IPERLITE L1C/L2A, CCM hyperspectral HR/VHR, and some GHG-CCI and ADAM products. — [FedEO collections, query=hyperspectral](https://fedeo.ceos.org/collections?httpAccept=application/geo%2Bjson&query=hyperspectral&limit=50) (checked 2026-11-29)
  - Searches for "PRISMA", "HISUI", "AVIRIS" and "Tanager" returned **0** collections. "EMIT" returned only unrelated text matches (AMSR, OLR). — [FedEO query=PRISMA](https://fedeo.ceos.org/collections?httpAccept=application/geo%2Bjson&query=PRISMA&limit=50) (checked 2026-11-29)
  - Scene-level search on `ENMAP_HSI_L2A`, `DESIS_HSI_L2A` and `ENMAP_HSI_L0_QL` returned `{"code": 500, "message": "JSONObject[\"numberMatched\"] is not an int."}`. — [FedEO ENMAP_HSI_L2A items](https://fedeo.ceos.org/collections/ENMAP_HSI_L2A/items?httpAccept=application/geo%2Bjson&bbox=12.0,41.5,13.0,42.3&limit=3) (checked 2026-11-29)
  - Hyperion L1T scene search through FedEO worked (34 results). The CCM and IPERLITE collections returned 0 scenes for the test box. — [FedEO eo-1-hyperion-l1t items](https://fedeo.ceos.org/collections/eo-1-hyperion-l1t/items?httpAccept=application/geo%2Bjson&bbox=12.0,41.5,13.0,42.3&limit=3) (checked 2026-11-29)
  - FedEO scene search is addressed per collection (`/collections/{id}/items`), so it cannot search EnMAP, DESIS and Hyperion in one call. — inferred from the OSDD templates and the URLs used above
- **CEOS IDN, hosted in NASA CMR:**
  - A CMR keyword search for "EnMAP" returns one record: the FEDEO-provided "EnMAP HSI - Level 0 / Quicklook Images - Global", tagged consortiums `CEOS`, `FEDEO`. "DESIS" returns the FEDEO "DESIS - Hyperspectral Images - Global".
  - "PRISMA", "HISUI" and "Tanager" return 0.
  - "Hyperion" returns `USGS_LTA` "EO-1 Hyperion", tagged `CEOS`, `CWIC`.
  - None of the FEDEO records appear when the search is restricted to `has_granules=true`, so CMR holds no EnMAP or DESIS scenes.
  - Sources: [CMR keyword=EnMAP](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=EnMAP&page_size=100); [CMR keyword=Hyperion](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=Hyperion&page_size=100) (checked 2026-11-29)
- **GEOSS portal / GEO Knowledge Hub:**
  - The domain did not resolve on 2026-11-29 (see section 1).
  - GEO's implementation plan aims to "Fully integrate GEOSS Platform resources and GEO Knowledge Hub to eliminate fragmentation". A GEO expert advisory group considered "Discontinue investment in current GEOSS Platform".
  - The Knowledge Hub is a catalogue of curated knowledge packages, and its API returned no PRISMA catalogue for "PRISMA".
  - Sources: [GEO-21 Infrastructure Implementation Plan](https://earthobservations.org/storage/events/GEO-Symposium-2026/documents/GEO-21-4.2.1_GEO%20Infrastructure%20Implementation%20Plan.pdf) (2026, via search excerpt); [GPP slides](https://www.greekgeo.noa.gr/egw2022/images/2022/EGW_Pres/Friday/Eurogeo2022_GPPplus.pdf) (2022) **[pre-2025]**; [GKH API](https://gkhub.earthobservations.org/api/records?q=PRISMA&size=5) (checked 2026-11-29)
- **STAC Index / Radiant Earth:** of 152 listed catalogues, only "Wyvern Open Data" matches hyperspectral keywords. DLR's EOC STAC and Planet's Tanager catalogue are not listed. STAC Index is a directory of catalogues, not a search engine across them. — [STAC Index API](https://stacindex.org/api/catalogs) (checked 2026-11-29)
- **CDSE third-party and contributing missions:** CDSE has one hyperspectral scene (Kuva). EnMAP, PRISMA and EMIT are absent from its STAC. — section 1, [CDSE STAC](https://stac.dataspace.copernicus.eu/v1/collections?limit=500) (checked 2026-11-29)
- **Commercial aggregators:**
  - **UP42** offers Pixxel (December 2025) and Wyvern (tasking), and its API supports archive discovery.
  - **SkyWatch** sells Wyvern archive and tasking, and describes itself as a way to "search, preview, and buy" imagery from 700+ sensors.
  - These are paid marketplaces with accounts. I found no evidence that they index EnMAP, EMIT or PRISMA.
  - Sources: [UP42–Pixxel](https://up42.com/blog/pixxel-and-up42-announce-partnership); [SkyWatch Explore](https://skywatch.com/explore/); [SkyWatch Wyvern](https://skywatch.com/?p=994246) (via search excerpts)
  - **Planet (Sentinel Hub):** Sentinel Hub is now part of the Planet Insights Platform. Tanager core imagery is only *planned* for its sandbox. — [Planet Pulse](https://www.planet.com/pulse/unleash-the-power-of-hyperspectral-over-50-tanager-radiance-datasets-now-available-on-planet-s/) (via search excerpt)
- **The closest existing match, the DLR "GHG_Emitter_and_Hyperspectral_Scene_Catalogue_v1.0":**
  - **What it is:** published 2026-11-18 by DLR (J. Bettinelli, D. Efremenko) under CC BY 4.0. It is a "global, analysis-ready geospatial catalogue" linking greenhouse-gas emitter inventories with **hyperspectral scene footprints from EnMAP, PRISMA, EMIT and DESIS**, with "harmonized emitter and scene metadata", colocation attributes, scene-quality and prioritization scores, and mission-pair colocation.
  - **Form:** a 20.3 GB archive, a GeoPackage, a SQLite sidecar, and a Python software record (doi 10.5281/zenodo.24343807). It is a static, downloadable dataset with no search service or API and no stated update plan.
  - **Exclusions:** it "does not redistribute raw satellite imagery or restricted upstream catalogue mirrors".
  - Source: [Zenodo 10.5281/zenodo.24342150](https://zenodo.org/records/24342150) (checked 2026-11-29)
- **EnMAP-Box and Element 84:** the owner's 2026-11-18 check found that the EnMAP-Box only analyses local files, and that Element 84's hyperspectral demo is an explainer and launch tracker. — owner's memory note (not re-verified)

### Inferences
- **FedEO is the nearest live federated broker.** Even so, a researcher would need separate calls per collection, would get errors for EnMAP and DESIS today, and would still be missing PRISMA, NASA's missions, HISUI and commercial data.
- **Is the prototype's idea already done?**
  - *As a live, public, map-based search website across agencies:* I found nothing, which confirms the owner's 2026-11-18 finding.
  - *As harmonized cross-mission scene metadata:* partly yes, since the DLR Zenodo catalogue (same date) does it for four missions. It is static, GHG-oriented, large, and not a website.
  - The prototype should cite it, and should check whether its GeoPackage records spatial and spectral resolution and how it got PRISMA footprints. If it did so without logging in, that is a route the prototype could reuse.

### Gaps
- I did not download the 20.3 GB Zenodo archive, so I can't say which fields it harmonizes, its date range or its scene counts.
- I could not check whether SkyWatch's "700+ sensors" include any agency hyperspectral mission.
- I don't know whether the FedEO 500 errors on the DLR collections are temporary.
- I found no source confirming whether CWIC, the CEOS granule bridge behind the `USGS_LTA` Hyperion record, is still running.

---

## 3. Researcher effort: what it takes today to answer "which hyperspectral scenes exist for this place and period, from every mission?"

### Takeaway
A researcher who wants every public and commercial mission has to visit about **7 to 9 separate sites**. Searching alone needs about **1 to 4 accounts** (PRISMA, and Pixxel/UP42/SkyWatch for commercial archives). Downloading needs **4 or more** (Earthdata Login, DLR Geoservice/EnMAP, PRISMA, CDSE, plus any commercial account). Each site has its own place entry, date entry, result format and resolution vocabulary. Two missions cannot be searched online at all: HISUI has no catalogue, and DLR's own portal requires an approved role. Merging the answers is left to the researcher.

### Cited Findings
Each row comes from the sections above; the sources are cited there.

| Mission(s) | Where to search | Account to search? | Account to download? | Steps beyond place and date |
|---|---|---|---|---|
| EMIT, AVIRIS-NG/-3/-5, Hyperion-derived, HICO, PRISM | Earthdata Search / CMR | No | Earthdata Login | Choose each collection (more than 450 hyperspectral-related) |
| Hyperion (original L1) | EarthExplorer / GloVis, or FedEO | No (FedEO); not checked for EarthExplorer | EarthExplorer account (not verified here) | Choose the dataset |
| EnMAP, DESIS | DLR STAC (API only) or EOWEB GeoPortal (approved role) | No for STAC; yes for EOWEB | Yes: Geoservice or EnMAP account, possibly needing an institutional email | Map an internal quality field; resolution is not in the item |
| PRISMA | prisma.asi.it (CAS) | Probably yes, since GEOSS is down (unverified) | Free registration and licence | — |
| HISUI | No online catalogue found | — | Proposal through JSS (2021 information) | — |
| Kuva Hyperfield (CCM) | CDSE | No | CDSE account and ESA licence | — |
| Tanager (open subset) | Planet static STAC | No | No (CC BY) | Walk 9 theme collections by hand; there is no search |
| Tanager (full archive) | Planet APIs | Yes | Yes (commercial) | — |
| Wyvern (open subset) | wyvern-odp.com static STAC | No | No (CC BY) | Walk year collections; there is no search |
| Wyvern / Pixxel (commercial) | SkyWatch, UP42, Pixxel Aurora | Yes | Yes (paid) | — |

- Earthdata Search needs a login only "to download data". — [Earthdata Search](https://www.earthdata.nasa.gov/data/tools/earthdata-search)
- EOWEB access appears only after a reviewer approves the requested role. — [EnMAP-Box docs](https://enmap-box.readthedocs.io/en/latest/usr_section/data_access.html)

### Inferences
- **Minimum for free agency data with no commercial sources:**
  - **Sites:** Earthdata Search, the DLR STAC (an API, so in practice code or a STAC browser), PRISMA, CDSE, and two static STAC catalogues, which makes 6. Add EarthExplorer for original Hyperion scenes and the count is 7.
  - **Accounts:** about 1 to search (PRISMA) and about 4 to download.
  - **Steps:** at least 6 separate place-and-date entries and 6 result formats.
  - **Merging:** a researcher who wants one list must normalise the time format, the footprint format and resolution by hand. For EnMAP, that means reading the 30 m pixel size from `proj:transform`.
- **What the prototype collapses:** its intended single query turns this into 1 site, 0 accounts to search and 1 result format. That is a real saving, but only for the sources it actually connects. **Today it connects only EMIT**, so its effort score is the same as Earthdata Search, which covers more NASA missions.

### Gaps
- I timed nothing and ran no user study, so these counts are structural, not measured.
- I did not confirm whether EarthExplorer's Hyperion search needs a login in 2026.

---

## 4. The verdict: where the prototype would be better, equal or worse

### Takeaway
- **Better (in design, once several sources are connected):** it would be the only live, public, no-login website that searches hyperspectral scenes from NASA, DLR and open commercial catalogues together. It would also be the only one to show spatial *and* **spectral** resolution side by side and to filter by them.
- **Equal:** map footprints, place and date search, and result lists, which every portal already has.
- **Worse today:** it connects only EMIT, caps results at 100, and has no previews, downloads, spectra, cloud cover, quality or product-level choice. On every one of those points it loses to Earthdata Search and to DLR's STAC.
- **Does something already do the same thing?** Not as a live website, as far as I could find. A DLR static dataset from 2026-11-18 already harmonizes four missions' scene footprints, so the "common features" part is not unique and must be cited.

### Cited Findings
- **The prototype's state** (from the task brief, 2026-11-29):
  - one endpoint, `POST /api/search`, searching CMR for EMIT L2A and returning at most the 100 newest matching scenes
  - Firebase accounts
  - no previews or downloads
- **The site's own banner:** "Only NASA's EMIT scenes for now. A search shows at most the 100 newest." — [showing_scenes.md §1 inferences](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md), citing `frontend/src/components/ResultsList.tsx`
- **Earthdata Search** already has a horizontal-resolution facet, map footprints, GIBS thumbnails, CSV export, subscriptions and an API. — [Earthdata Search](https://www.earthdata.nasa.gov/data/tools/earthdata-search)
- **DLR STAC items** already carry 224 band centres and FWHMs, about 50 quality fields, cloud cover and thumbnails. — [DLR STAC search](https://geoservice.dlr.de/eoc/ogc/stac/v1/search?f=application%2Fgeo%2Bjson&collections=ENMAP_HSI_L2A&bbox=12.0,41.5,13.0,42.3&limit=5)
- **No spectral-resolution filter** appears in any portal I checked:
  - Earthdata Search's facet list has none ([Earthdata Search](https://www.earthdata.nasa.gov/data/tools/earthdata-search)).
  - None of the STAC catalogues returned summaries for it: the DLR collection `summaries` are empty ([ENMAP_HSI_L2A collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A?f=application%2Fjson)), and so are the CDSE CCM `summaries` ([CDSE collection](https://stac.dataspace.copernicus.eu/v1/collections/ccm-hyperspectral-ref-hr)) (checked 2026-11-29).
- **The DLR Zenodo catalogue** harmonizes EnMAP, PRISMA, EMIT and DESIS scene metadata, as a static dataset. — [Zenodo](https://zenodo.org/records/24342150)
- **Earth Engine's EMIT** stops on 2026-08-31. — [GEE NASA_EMIT_L2A_RFL](https://developers.google.com/earth-engine/datasets/catalog/NASA_EMIT_L2A_RFL)

### Inferences

| Capability | Prototype today | Prototype if DLR STAC + Planet/Wyvern STAC + more CMR collections are added | Best existing option |
|---|---|---|---|
| Missions in one search | **Worse**: EMIT only | **Better**: NASA + DLR + open commercial in one query | Earthdata Search (NASA only); FedEO (partial, errors today) |
| No login to search | Equal | Equal | Earthdata Search, DLR STAC, CDSE, FedEO |
| Footprints on a map, point and radius | Equal | Equal | All major portals |
| Common features (location, date, sensor, spatial and spectral resolution) per scene | Constants for EMIT only | **Better**: no live portal normalises these across agencies | DLR Zenodo dataset (static, GHG focus) |
| Filter or sort by spectral resolution | Absent | **Better**: unique if built | None found |
| Cloud cover and quality filters | **Worse** | Worse unless added | Earthdata Search, DLR STAC (rich quality) |
| Previews | **Worse**: none | Partly fixable: EMIT and Tanager thumbnails are public, EnMAP's need a login | EOWEB, Earthdata Search, Copernicus Browser |
| Spectra | **Worse**: none | Worse | None among agency portals for hyperspectral; HyperCoast (notebook) |
| Downloads and ordering | **Worse**: none | Worse; links out at best | Every agency portal |
| Result size | **Worse**: 100 newest | Worse unless paging is added | Unlimited paging everywhere |
| PRISMA, HISUI, commercial archives | Absent | Still absent without accounts or licences | PRISMA CAS; commercial marketplaces |

- **Candid summary:** today the prototype is a less capable front end to one NASA collection that Earthdata Search already serves better. Its value case rests entirely on connecting at least DLR's STAC and the open STACs, and on making spatial and spectral resolution first-class, comparable fields.
  - Those sources need no login to search, so this is technically reachable.
  - PRISMA and HISUI would stay out of reach, which caps any "every mission" claim. The prototype should say so plainly in the user interface.
- **Positioning:** the prototype should present itself as a *discovery index* that hands researchers off to each agency, not as a replacement for any portal. It should cite the DLR Zenodo catalogue as related work.
- **Side note for the owner (outside the research scope):** EMIT masks and enhancement products are now at v003 in CMR. Reflectance is still at v002. When reflectance moves to v003, the backend's version handling will need to follow.

### Gaps
- There is no user evidence that hyperspectral researchers want spectral resolution as a filter. The prototype's working hypothesis remains untested.
- Without opening the Zenodo files, I can't say how closely its harmonized fields match the prototype's five features.
