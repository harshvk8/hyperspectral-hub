# Architecture options for a cross-agency hyperspectral scene search (as of 2026-11-29)

Scope: how to get scene metadata from NASA (EMIT), USGS (Hyperion), DLR (EnMAP) and ASI (PRISMA) into one search that returns five common features (footprint, date, sensor, spatial resolution, spectral resolution). Out of scope: field-by-field mapping, credentials, licences in detail, grouping, previews, downloads, portal comparison, evaluation.

Method note: the facts marked "live test" come from small, anonymous requests that I sent on 2026-11-29 with the User-Agent `research-check/1.0`. I sent no credentials. The probe outputs are in `/private/tmp/claude-501/-Users-harshvardhan-Desktop-Projects-hyperspectral-hub/99ca715e-b47d-40b6-8912-6a0e1dee47ad/scratchpad/arch_probe/`. Timings are single samples from one laptop connection, so treat them as orders of magnitude.

Current code (read on 2026-11-29): `backend/app/emit.py` sends two parallel CMR `granules.umm_json` requests (v002 and v001), each with `sort_key=-start_date` and `page_size=100`. It de-duplicates by start time and keeps the 100 newest. `backend/app/search.py` then drops anything outside the radius or dates and sorts by "closest, then newest". It sends no `Client-Id` header (the earlier notes recommended one), and it does no paging and returns no total count.

---

## 1. The approaches: how each works, effort, running cost, freshness, rate limits, failure modes, ranking/counts/paging, licence

### Takeaway
Live federated search is the quickest to extend, but it cannot give a correct cross-archive ranking, total count or paging. It also inherits every archive's latency and outages. EnMAP gives no total counts, and PRISMA is reachable only through a broker. A harvested index (SQLite/SpatiaLite or DuckDB/GeoParquet) of about 1.3 million scenes solves ranking, counts and paging. It costs little to run, and data stays fresh to within a day. pgSTAC, OpenSearch and stac-fastapi suit a later, bigger stage. Earth Engine and the aggregators (CMR's non-NASA collections, FedEO, GEO DAB) are useful only as sources, not as the search engine.

### Cited Findings

**Federated (live) search, as now**
- CMR returns `CMR-Hits` (total count) and `CMR-Search-After` (a harvesting cursor) on every search. The live test gave EMITL2ARFL v002 = 166,690 and v001 = 249,563 granules, `CMR-Took` 17 ms. — [CMR query, live test 2026-11-29](https://cmr.earthdata.nasa.gov/search/granules.json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=0)
  - The v002 count (166,690) is higher than the ~155,000 in the project memory and the 161,100 measured on 2026-11-24 ([earlier notes, access_routes.md §1](../EMIT%20data%20access%20display%20and%20storage/access_routes.md)). Reprocessing is still adding about 1,800 scenes a day (see the harvesting findings).
- CMR rules, from the earlier notes, quoting the [CMR Search API docs](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html):
  - `page_size` max 2000, and Search After is "primarily intended to support harvesting"
  - throttling answers with 429 plus `Retry-After`, and no numeric limits are published
  - a 170 s internal timeout returns partial results with `CMR-Timed-Out`
  - granule queries that do not target collections can page only to the 10,000th item
- USGS STAC server (Hyperion) returns `numberMatched` (82,576 for `eo-1-hyperion-l1gst`) and supports sort, fields, CQL2 filter and an `aggregation` extension (`total_count` = 120,056 across both Hyperion collections). — [USGS STAC search, live test](https://landsatlook.usgs.gov/stac-server/search?collections=eo-1-hyperion-l1gst&limit=1); [aggregate, live test](https://landsatlook.usgs.gov/stac-server/aggregate?collections=eo-1-hyperion-l1gst,eo-1-hyperion-l1t&aggregations=total_count)
- USGS STAC failure mode: a `limit=100` page without `fields` returned **HTTP 502 `{"message": "Internal server error"}`**. Each Hyperion item is about 186 KB because it lists 242 band assets. With `fields=-assets,-links` the same 100 items came back in 0.49 s and 49.8 KB. The response headers show AWS (`x-amzn-*`). — [USGS STAC, live test](https://landsatlook.usgs.gov/stac-server/search?collections=eo-1-hyperion-l1gst&limit=100&fields=-assets,-links)
- USGS STAC CORS: `access-control-allow-origin: https://landsatlook.usgs.gov/stac-server`. Browsers on other sites cannot call it, so a back end has to. — live test, same URL
- DLR EOC STAC (EnMAP) returns **no `numberMatched` and no `context`**. It pages with `startIndex` and caps pages at 500 items (`limit=1000` returned 500). Each search took about 1.2–1.7 s. — [DLR STAC items, live test](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=1); [DLR STAC search with bbox+datetime, live test](https://geoservice.dlr.de/eoc/ogc/stac/v1/search?collections=ENMAP_HSI_L2A&bbox=11,47,12,48&datetime=2024-01-01T00:00:00Z/2025-12-31T23:59:59Z&limit=5)
- DLR's conformance list includes STAC item-search with filter, sort and fields, plus CQL2 basic/advanced/spatial. — [DLR STAC root](https://geoservice.dlr.de/eoc/ogc/stac/v1/)
  - In practice `fields=id,geometry,properties.datetime` was ignored: full items came back at ~51 KB each. — live test
- FedEO's re-publication of DLR's EnMAP collections fails with **HTTP 500 `JSONObject["numberMatched"] is not an int`**, which is a knock-on effect of DLR's missing count. — [FedEO EnMAP items, live test](https://fedeo.ceos.org/collections/ENMAP_HSI_L2A/items?httpAccept=application/geo%2Bjson&limit=2)
- PRISMA has no documented public scene-search API from ASI.
  - ASI's catalogue is web-only (CNM Access System) and needs registration. — [eoPortal PRISMA](https://www.eoportal.org/satellite-missions/prisma-hyperspectral)
  - A community tool logs in through a headless browser to a WSO2 identity server and caches cookies. — [prisma-sat (community, unofficial)](https://github.com/lokeshsk/prisma-sat)
  - The open route is the GEO DAB (see §2). It answered in 0.1–0.4 s with total counts (`resultSet.size`), `si`/`ct` paging and bbox/time filters. — live tests below

**Ranking, counts and paging across archives (the 100-result cap)**
- Archives sort by date or id, not by distance from a point. CMR uses `sort_key`, and STAC uses `sortby` (USGS and DLR both list the sort conformance). — sources above
- Total counts are available from CMR, USGS and GEO DAB, but not from DLR. — live tests above

**Harvested index (own database, refreshed on a schedule)**
- pgSTAC:
  - requires "PostgreSQL>=13, PostGIS>=3 and btree_gist", with best performance on PostGIS>=3.1
  - partitions by collection, optionally by month or year; partitions should stay under "a few hundred thousand rows"
  - context (total count) is **off by default**, because an exact count "can be very expensive"; `auto` estimates from statistics, but "estimates can be well off"
  - is optimised for time-sorted searches returning fewer than 10,000 records
  - Source: [pgSTAC docs](https://stac-utils.github.io/pgstac/pgstac/) (no page date)
- stac-geoparquet + DuckDB/rustac:
  - Development Seed (2025-05-07): "GeoParquet works well for serverless and low-infrastructure environments", and "A system based on stac-geoparquet will likely be lower-maintenance than one based on a database"
  - For catalogs under roughly 100,000 items, stac-fastapi-geoparquet beat pgstac on broad paginated queries. pgstac stays faster for single-item lookups by ID.
  - rustac queries GeoParquet in memory with DuckDB, so "you can filter and fetch metadata with no backend at all"
  - Source: [Development Seed blog, 2025-05-07](https://developmentseed.org/blog/2025-05-07-stac-geoparquet)
- Tooling:
  - A DuckDB community `stac` extension reads static STAC catalogs and calls STAC API search from SQL. — [DuckDB community extension: stac](https://duckdb.org/community_extensions/extensions/stac.html)
  - stac-fastapi-indexed serves STAC from static files with no other datastore, "in a serverless environment". — [sparkgeo/stac-fastapi-indexed](https://github.com/sparkgeo/stac-fastapi-indexed)
- OpenSearch/Elasticsearch: stac-fastapi-elasticsearch-opensearch (SFEOS) is a full STAC API backend on either engine. — [stac-fastapi-opensearch on PyPI (6.5.0)](https://pypi.org/project/stac-fastapi-opensearch/6.5.0/); [SFEOS release notes](https://stac-utils.github.io/stac-fastapi-elasticsearch-opensearch/release-notes)
- SQLAlchemy backend for stac-fastapi needs PostGIS>=3. — [stac-fastapi-sqlalchemy](https://www.github.com/SDFIdk/stac-fastapi-sqlalchemy)
- I found no first-party stac-fastapi backend for SQLite or SpatiaLite.

**Own STAC API and pystac-client**
- stac-fastapi-pgstac "validates requests and data sent to a PgSTAC backend, and adds links to the returned data". — [stac-fastapi-pgstac](https://github.com/stac-utils/stac-fastapi-pgstac)
- Two of the four archives already speak STAC API:
  - USGS: STAC API 1.1.0, with item-search, sort, fields, query, filter and aggregation
  - DLR: STAC 1.0.0 item-search, filter, sort and fields
  - CMR also publishes STAC (CMR-STAC). An EMIT search there returned `context.matched` = 241 and a `cursor` next link in 0.52 s.
  - Sources: [USGS STAC root](https://landsatlook.usgs.gov/stac-server/); [DLR STAC root](https://geoservice.dlr.de/eoc/ogc/stac/v1/); [CMR-STAC EMIT search, live test](https://cmr.earthdata.nasa.gov/stac/LPCLOUD/search?collections=EMITL2ARFL_002&limit=2&bbox=-120,34,-118,36)
  - So one generic STAC client (pystac-client) can harvest three of the four archives. PRISMA is the exception.

**Existing aggregators**
- CMR's non-NASA content: the FEDEO provider in CMR holds 346 collections. — [CMR collections provider=FEDEO, live test](https://cmr.earthdata.nasa.gov/search/collections.json?provider=FEDEO&page_size=0)
  - EnMAP (`C3326864967-FEDEO`) and Hyperion (`C1220567951-USGS_LTA`) exist there only as collection records with **0 granules**. — [CMR granules for both, live test](https://cmr.earthdata.nasa.gov/search/granules.json?collection_concept_id=C3326864967-FEDEO&page_size=0)
  - The Hyperion collection record was last revised 2022-12-28 and points to EarthExplorer. — [CMR collection, live test](https://cmr.earthdata.nasa.gov/search/collections.umm_json?concept_id=C1220567951-USGS_LTA) **[record pre-2025]**
  - PRISMA returned no CMR collections. — live test
- CEOS FedEO:
  - The collection search lists EnMAP (L0_QL, L1B, L1C, L2A), DESIS and Hyperion (`eo-1-hyperion-l1t`, `eo-1-hyperion-l1gst`), plus other hyperspectral series (Resurs-P, IPERLITE, Copernicus Contributing Missions). PRISMA returned **0 collections**.
  - For Hyperion, FedEO is a façade over the USGS STAC server: the canonical link is `https://landsatlook.usgs.gov/stac-server/collections/eo-1-hyperion-l1t`. It returned 37,480 (L1T) and 82,576 (L1GST) scenes in 2.1–2.4 s.
  - Sources: [FedEO collection search, live test](https://fedeo.ceos.org/opensearch/request/?query=hyperspectral&httpAccept=application/geo%2Bjson&maximumRecords=50); [FedEO Hyperion items, live test](https://fedeo.ceos.org/collections/eo-1-hyperion-l1gst/items?httpAccept=application/geo%2Bjson&limit=2)
- CEOS OpenSearch: an OpenSearch Descriptor Document "defines a discovery service through an HTTP GET query URL" with keyword/value parameters. — [CEOS OpenSearch Developer Guide v2.0 draft](https://www.earthdata.nasa.gov/sites/default/files/imported/CEOS_Open_Search_Developer_Guide_v2.0D3.pdf) **[undated, likely pre-2025]**
- The wider trend is away from OpenSearch:
  - Terrascope's OpenSearch catalogue "will be phased out in January 2026" in favour of STAC. — [Terrascope OpenSearch docs](https://docs.terrascope.be/Developers/WebServices/TerraCatalogue/OpenSearch.html)
  - Copernicus Data Space is also moving users to STAC. — [CDSE OpenSearch-to-STAC migration guide](https://documentation.dataspace.copernicus.eu/notebook-samples/geo/migration_of_opensearch_to_stac_guide.html)
- GEO DAB (behind the GEOSS portal) is the only open route to PRISMA scene records. — §2

**Google Earth Engine**
- The Earth Engine catalog lists EMIT (L2A reflectance and L1B radiance, 60 m) and "EO-1 Hyperion Hyperspectral Imager" (220 channels, 0.357–2.576 µm). — [Earth Engine catalog, satellite-imagery tag](https://developers.google.com/earth-engine/datasets/tags/satellite-imagery) (via search excerpts)
- Neither EnMAP nor PRISMA appeared in the results. — same search

**Licence signals for the metadata itself** (details are out of scope)
- The USGS STAC/FedEO Hyperion collections cite the Landsat Data Policy as their licence. — [FedEO Hyperion collection, live test](https://fedeo.ceos.org/opensearch/request/?query=Hyperion&httpAccept=application/geo%2Bjson)
- The EnMAP CMR/FedEO record's UseConstraints points to the EnMAP Data License PDF. — [CMR FEDEO EnMAP record, live test](https://cmr.earthdata.nasa.gov/search/collections.umm_json?concept_id=C3326864967-FEDEO)
- PRISMA GEO DAB records carry `rights: ["other", "geossdatacore"]`. — [GEO DAB PRISMA query, live test](https://gs-service-production.geodab.eu/gs-service/services/essi/opensearch/query?si=1&ct=3&sources=ASI_PRISMA&parents=ASI_PRISMA&outputFormat=application/json)

### Inferences

**Federated search**
- **Effort:** low per archive (about one adapter of 100–150 lines, like `emit.py`).
- **Running cost:** about zero, and no storage.
- **Freshness:** the best possible, the same moment the archive updates.
- **Reliability:** the product of four external services. EnMAP takes about 1.5 s, and PRISMA depends on a third-party broker, so any archive that is down or slow drags down every search.
- **Ranking:** this is the big flaw. Archives can only return the N newest matches. "Closest then newest" is therefore computed on a window of the newest 100 from each archive, not on all matches. Around a busy place, today's code shows the closest of the 100 newest scenes, not the 100 closest scenes. A close but older EMIT scene can be missing.
- **Counts:** a "N of M" total needs counts from every archive, and DLR gives none.
- **Paging:** going to a second page needs one cursor per archive (CMR Search-After, a STAC `next` link, DLR `startIndex`, DAB `si`), merged by a global sort key. It is doable for date order, but not for distance order.
- **Licence:** least exposure, because nothing is copied; results are passed through.

**Harvested index**
- **Effort:** medium. Write one harvester per archive, one schema, and one search query.
- **Running cost:** about zero to a few dollars a month (§3).
- **Freshness:** hours to one day behind. That matters little for archives whose newest scenes are days old and whose products (EnMAP L1B–L2A) are processed on order.
- **Reliability:** high, because search never waits on an archive. Only the nightly update can fail, and the failure is visible.
- **Ranking, counts, paging:** exact, using the site's own rules: SQL `ORDER BY distance, date`, `COUNT(*)`, `LIMIT/OFFSET` or keyset paging across all archives at once.
- **Licence:** copying and re-serving metadata is redistribution, which needs a check of each archive's terms. Those terms are out of scope here, but the licence signals above differ by archive.

**Which store**
- **SQLite with R*Tree, or SpatiaLite:** one file, no server, and fast bounding-box prefilter at about 1.3 million rows. Antimeridian and polygon distance can stay in Python (`geo.py` already does distance-to-footprint).
- **DuckDB + GeoParquet:** the same benefits, columnar, and it can even be queried from the browser or object storage. It is less suited to many small daily upserts; the fix is to rewrite one Parquet file per archive or month.
- **PostgreSQL + PostGIS / pgSTAC:** the strongest at scale, but free managed Postgres tiers are 0.5–1 GB and expire or pause (§3). pgSTAC's counts are costly or estimated.
- **OpenSearch:** has the most RAM and operations cost. It only pays off for free-text and faceted search across millions of records.

**STAC as the internal model**
- Harvesting with pystac-client from USGS, DLR and CMR-STAC gives near-uniform input.
- The site's own STAC API (stac-fastapi) is only worth it if outside users or tools should query the index. It does not help the website itself. Keep it as a growth step.

**Aggregators**
- None of CMR, FedEO or GEO DAB covers all four sensors at scene level:
  - CMR has EMIT only.
  - FedEO has Hyperion, and EnMAP is broken.
  - GEO DAB has PRISMA, and I did not test it for the others.
- So they can only be sources, not the single back end.

**Earth Engine**
- It covers EMIT and Hyperion, and apparently not EnMAP or PRISMA.
- Every query needs a Google Cloud project and authenticated calls, so it adds a dependency and quotas without solving coverage.
- It is useful for analysis, not for this search.

### Gaps
- No published rate limits were found for the DLR STAC, USGS STAC or GEO DAB endpoints.
- The cause of the USGS 502 (perhaps a gateway response-size limit) is inferred from the AWS headers, not documented.
- Earth Engine's noncommercial quota tiers and current registration rules were not checked.
- I did not check whether CWIC (CEOS's earlier granule bridge for CMR) still exists. It is likely retired, but that is unverified.
- No first-party SQLite backend for stac-fastapi was found; this is absence of evidence only.

---

## 2. Archive interfaces: what each offers, bulk-harvest feasibility, size, first-harvest and daily-update time

### Takeaway
Three of the four archives can be harvested anonymously:
- **EMIT** through CMR: about 416,000 scenes in 2.1 GB, a few minutes.
- **Hyperion** through the USGS STAC server: about 120,000 items in 50 MB with `fields`, a few minutes. It is a closed archive, so one harvest is enough.
- **EnMAP** through the DLR STAC: about 253,000 L2A tiles. That is 1–2 hours and 2–14 GB depending on the collection, because DLR ignores `fields`.

**PRISMA** (about 535,000 records) is reachable without login only through the GEO DAB OpenSearch, and with **bounding boxes, not footprints**.

Daily updates are small for all four: hundreds to about 2,000 changed records a day, which takes seconds to minutes.

### Cited Findings

**NASA EMIT (CMR, CMR-STAC; already in use)**
- **Size:** v002 = 166,690 and v001 = 249,563 granules (live test above).
- **Download speed:** one `umm_json` page of 2000 v002 granules was 10.29 MB and took 1.71 s, so about 5.1 KB per record. — [CMR page_size=2000, live test](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=2000)
- **Incremental updates:** `updated_since=2026-11-22T00:00:00Z` matched **12,744** v002 granules and **0** v001 granules. v001 is frozen, and v002 is still being backfilled at about 1,800 a day. — [CMR updated_since, live test](https://cmr.earthdata.nasa.gov/search/granules.json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&updated_since=2026-11-22T00:00:00Z&page_size=0)
- **Deletions:** CMR also has a deleted-granules route, which I did not test. — [CMR Search API docs](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)

**USGS EO-1 Hyperion**
- **USGS STAC server:** collections `eo-1-hyperion-l1t` (37,480) and `eo-1-hyperion-l1gst` (82,576), 120,056 in total. Items carry a Polygon footprint, `datetime`, `platform: EARTH_OBSERVING_1` and `instruments: [HYPERION]`. — [USGS STAC collections, live test](https://landsatlook.usgs.gov/stac-server/collections); [FedEO item sample, live test](https://fedeo.ceos.org/collections/eo-1-hyperion-l1t/items?httpAccept=application/geo%2Bjson&limit=2)
- **Archive span:** the newest Hyperion items are dated 2017-03-28, which matches the end of the EO-1 mission. — same sample
- **Harvest speed:** with `fields=-assets,-links`, 100 items took 0.49 s and 49.8 KB (live test). The `next` link carries the fields setting along.
- **USGS M2M API:** login-token authentication; you "must specifically request access" for M2M even with an account. USGS published an "Everything Scene-Search with M2M" tutorial on 2026-01-19. — [USGS M2M application token documentation](https://www.usgs.gov/media/files/m2m-application-token-documentation); [USGS scene-search tutorial](https://www.usgs.gov/software/everything-scene-search-machine-machine); [usgsxplore on PyPI (third party)](https://pypi.org/project/usgsxplore/1.1.2/)
  - The token docs say the old `login` endpoint "will be deprecated February 26, 2025". **[possibly outdated]**
- **CMR** holds only a collection-level Hyperion record (0 granules), above.

**DLR EnMAP**
- **DLR EOC STAC API:** `https://geoservice.dlr.de/eoc/ogc/stac/v1/`, anonymous. Collections are ENMAP_HSI_L0_QL, ENMAP_HSI_L1B, ENMAP_HSI_L1C and ENMAP_HSI_L2A.
  - L2A items are tiles (`enmap:tileID`, `enmap:datatakeID`) carrying cloud and quality fields and `processing:level`.
  - The newest L2A item was acquired 2026-11-27, and its record was created 2026-11-29T00:10Z.
  - The oldest item's id starts `DT0000000001_20220427`.
  - Source: [DLR STAC L2A items, live test](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=1); [oldest by sortby=+datetime, live test](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=1&sortby=%2Bdatetime)
- **Sizes:** I estimated them by binary-searching `startIndex`, because there is no count, so they are approximate. L2A ≈ 253,106; L1B ≈ 253,997; L1C ≈ 254,026; L0_QL ≈ 237,670. — live test with a small script against the same endpoint
- **Speed:** one page of 500 items took about 13.8 s for L2A (25.6 MB, ~55.6 KB per item) and about 7.6 s for L0_QL (4.1 MB, ~8.6 KB per item). — [L2A monthly window, live test](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=1000&datetime=2025-06-01T00:00:00Z/2025-06-30T23:59:59Z)
- **Incremental filter:** a CQL2-text filter on `updated` works (`filter=updated>'2026-11-28T00:00:00Z'` returned items updated on 2026-11-29). — [DLR updated filter, live test](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=3&filter=updated%3E%272026-11-28T00:00:00Z%27&filter-lang=cql2-text)
- **Other interfaces:** CEOS FedEO republishes these collections, but item search fails (above). DLR's EOWEB GeoPortal is the ordering UI. — [earlier notes, showing_scenes.md](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md) **[EGP docs pre-2025]**

**ASI PRISMA**
- ASI (2023-08-31): "the full PRISMA acquisition catalogue" is on the GEOSS portal and "can be queried with no registration". It holds "only geographic and temporal coverage information" and "is refreshed daily". Downloads need free registration. The portal link uses `f:sources=ASI_PRISMA` and `dataSource=dab`. — [ASI news, 2023-08-31](https://www.asi.it/en/2023/08/the-catalogue-of-prisma-acquisitions-is-now-freely-available-on-geoss-portal/) **[pre-2025]**
- **GEO DAB OpenSearch** (`gs-service-production.geodab.eu/.../opensearch/query`), with `sources=ASI_PRISMA&parents=ASI_PRISMA`:
  - **534,918** records (`resultSet.size`), answering in 0.37 s.
  - A record carries an id, a `when` from/to, and a `where` of **east/west/north/south only**, a bounding box rather than a footprint polygon.
  - Its product levels are L1, L2B, L2C and L2D, and `overview` says "Available only for registered users".
  - The series description gives 30 m (5 m PAN), 240 bands (66 VNIR at 400–1010 nm, 174 SWIR at 920–2505 nm) and the date range 2019-03-22 to 2026-11-29.
  - `ts`/`te` time filters work (2024: 50,194 records). `bbox` needs `rel=bbox_overlaps` for intersects (193 vs 3 for the default relation, for 11–12°E, 45–46°N).
  - Source: [GEO DAB PRISMA query, live test](https://gs-service-production.geodab.eu/gs-service/services/essi/opensearch/query?si=1&ct=3&sources=ASI_PRISMA&parents=ASI_PRISMA&outputFormat=application/json); [GEO DAB description document](https://gs-service-production.geodab.eu/gs-service/services/essi/opensearch/description)
- **ASI's own route:** catalogue and orders through the CNM Access System, after registration. — [eoPortal](https://www.eoportal.org/satellite-missions/prisma-hyperspectral). A community CLI automates the login. — [prisma-sat](https://github.com/lokeshsk/prisma-sat) (unofficial)
- PRISMA is not in CMR or FedEO (live tests above).

### Inferences

**First-harvest estimates** (sequential, single connection, from the timings above)

| Archive | Pages | Time | Download |
|---|---|---|---|
| EMIT v002 + v001 | 209 pages of 2000 | ~6 min | ~2.1 GB |
| Hyperion L1GST + L1T | ~1,200 pages of 100 | ~10 min | ~60 MB |
| EnMAP L2A | ~507 pages | ~2 h | ~14 GB |
| EnMAP L0_QL | ~476 pages | ~1 h | ~2 GB |
| PRISMA via DAB | unknown page cap | not measured | small (bbox-only records) |

- **EMIT:** the record size could be cut with CMR's lighter formats.
- **Hyperion:** a one-off job, because the archive is closed.
- **EnMAP:** harvest in monthly `datetime` windows rather than deep `startIndex` offsets.
- **EnMAP, which collection:** the L1B, L1C and L2A collections describe the same tiles at different levels, so harvest only one, either L2A or the smaller L0_QL. Which one represents what users can order is a mapping question (out of scope).
- **PRISMA:** at 535,000 records and 100–1,000 per page, it is likely tens of minutes if the DAB allows large pages.

**Daily updates**
- EMIT: about 2,000 records a day (`updated_since`).
- EnMAP: an `updated>` CQL2 filter, likely hundreds a day.
- PRISMA: up to about 200 images a day, per ASI's stated capacity. Without an `updated` filter, re-query the last N days by acquisition time using `ts`/`te`.
- Each takes seconds to a few minutes.
- **Deletions:** CMR has a deleted-granules route. DLR and DAB do not appear to, so run a periodic full reconciliation (for example monthly) to catch removed records.

**Index size**
- About 1.29 million scenes in total (416k + 120k + 253k + 535k). At about 300–600 bytes per row (id, sensor, dates, a simplified footprint of 4–10 points, and a few numbers), the index is about 0.4–0.8 GB with indexes.
- That is too big for most free managed Postgres tiers, but trivial for a SQLite or Parquet file.
- Hyperion L1T and L1GST are mostly the same acquisitions, so keep one row per acquisition.

**PRISMA caveats**
- A bbox is a weaker footprint, which other researchers will need to handle.
- The GEO DAB is a third party: a 2023 announcement, and no SLA was found.

### Gaps
- The GEO DAB maximum page size (`ct`), its rate limits and its terms of use were not found.
- PRISMA record update or deletion signals in the DAB were not found.
- ASI CNM portal API documentation was not found.
- DLR STAC rate limits are unpublished, and no `numberMatched` means no exact EnMAP total.
- The EnMAP counts come from deep-offset binary search and may be off if the archive changed during probing.
- The USGS M2M Hyperion dataset names and limits were not checked, because M2M needs login.

---

## 3. Hosting with no or little budget

### Takeaway
The best fit is the existing Google setup:
- the front end on Firebase Hosting
- FastAPI on **Cloud Run**, inside its Always Free allowance
- the nightly harvest as a **Cloud Run job** or a **GitHub Action**
- the index as a SQLite/Parquet file baked into the container image or pulled from object storage

A university VM or the Oracle Always Free tier is the next best option if a persistent disk and a long-running harvester are wanted. Render's free tier, Fly.io and free managed Postgres all have limits (spin-down, ephemeral disk, 30-day expiry, trial-only) that clash with a 0.4–0.8 GB index.

### Cited Findings
- **Cloud Run Always Free:** "2 million requests per month", "360,000 GB-seconds of memory, 180,000 vCPU-seconds of compute time", "1 GB of outbound data transfer from North America per month". — [Google Cloud Free Tier](https://docs.cloud.google.com/free/docs/free-cloud-features) (no page date)
  - A Google Cloud page snippet gives 240,000 vCPU-s / 450,000 GiB-s for instance-based billing. That conflicts with the figures above, and the pricing page itself did not render. — [Cloud Run pricing (search snippet)](https://cloud.google.com/run/pricing)
- **Other Google free tiers:**
  - Compute Engine: "1 non-preemptible e2-micro VM instance per month" in listed US regions, plus 30 GB-months of standard disk and 1 GB egress.
  - Cloud Storage: 5 GB-months of regional storage in US regions, 5,000 Class A and 50,000 Class B operations, 100 GB egress.
  - Firestore: 1 GiB, with 50k reads and 20k writes a day.
  - BigQuery: 1 TiB of queries and 10 GiB of storage a month.
  - Source: [Google Cloud Free Tier](https://docs.cloud.google.com/free/docs/free-cloud-features)
- **Cloud Run limits** (from the earlier notes): 60-minute requests, up to 32 GiB memory, an in-memory disk, and 7-day job tasks. — [earlier notes, download_storage.md §3](../EMIT%20data%20access%20display%20and%20storage/download_storage.md), citing [Cloud Run quotas](https://docs.cloud.google.com/run/quotas)
- **Firebase:** Cloud Storage for Firebase needs the Blaze plan since 2026-02-03. Firebase Authentication is free up to 50k MAU. — [earlier notes, download_storage.md §1–2](../EMIT%20data%20access%20display%20and%20storage/download_storage.md), citing [Firebase FAQ](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024) and [Firebase pricing](https://firebase.google.com/pricing)
- **Render free tier:**
  - 750 free instance hours per workspace per month
  - web services spin down after "15 minutes without receiving any inbound traffic", and spin-up "takes about one minute"
  - 0.1 CPU / 512 MB RAM
  - an ephemeral filesystem with no persistent disks, so local SQLite is lost on restart
  - free Postgres has 1 GB, expires "30 days after creation" with a 14-day grace period, and has no backups
  - Source: [Render: Deploy for Free](https://render.com/docs/free) (no page date)
- **Fly.io:** no free allowance for new organisations, only a trial. Third-party summaries say "2 hours of Machine runtime or 7 days". There is a legacy allowance for old organisations. — [Fly.io free trial](https://fly.io/docs/about/free-trial/); [Fly.io discontinued plans](https://fly.io/docs/about/discontinued-plans/); third-party: [SaaS Price Pulse](https://www.saaspricepulse.com/blog/flyio-pricing-history) (exact wording unconfirmed)
- **Neon free plan:** 1 GB of storage per project (up from 0.5 GB), 100 CU-hours per project, and scale-to-zero after 5 minutes. Writes that would exceed storage fail. — [Neon free plan FAQ](https://neon.com/faqs/free-plan-limits-and-quotas); [Neon blog](https://neon.com/blog/neon-free-plan-1-gb-per-project)
  - Some older Neon pages still say 0.5 GB.
- **Supabase free plan:** projects pause after a week of low activity, there is a 2-project cap, and the database limit is about 500 MB (third-party figure). — [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- **GitHub Actions:** in public repositories, scheduled workflows are "automatically disabled when no repository activity has occurred in 60 days". — [GitHub docs: disable and enable workflows](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)
- **Oracle Always Free:** Oracle may reclaim idle instances, meaning 95th-percentile CPU below 20% over 7 days. — [Oracle Always Free Resources](https://docs.oracle.com/iaas/Content/FreeTier/resourceref.htm)
  - Forum posts claim the A1 allowance was cut to 2 OCPU / 12 GB around 2026-08-18. **Unverified** user reports. — [Oracle community thread](https://community.oracle.com/CustomerConnect/discussion/680560/oci-wants-to-reclaim-my-idle-always-free-instances-but-they-are-not-idle)

### Inferences
- **Cloud Run (API)**
  - Each search on a local SQLite file takes tens of milliseconds of CPU, so 180,000 vCPU-s a month covers hundreds of thousands of searches.
  - Cold starts are seconds, much better than Render's minute.
  - Ship the 0.4–0.8 GB index inside the image, rebuilt nightly, or download it at start-up from Cloud Storage. Five free GB-months fit it, but the free tier needs a billing account; see Gaps.
  - The in-memory disk means the instance needs about 1–2 GiB of memory.
- **Cloud Run job (harvester):** suits the nightly update. The first EnMAP harvest (about 2 h) fits a 7-day job task.
- **GitHub Actions (harvester):** also works, writing the index as a release asset. Needs a keep-alive commit every 60 days in public repos.
- **University server / VM:** best when a persistent disk, Postgres/PostGIS or long harvests are wanted. Costs are uptime, patching and network rules. It is usually free for a funded group.
- **e2-micro / Oracle:** workable for SQLite plus FastAPI, but tight (e2-micro has about 1 GB RAM). Oracle has reclamation risk.
- **Firebase Hosting:** the front end already goes there. It can rewrite `/api/**` to a Cloud Run service on the same origin, which avoids CORS. This comes from memory of the Firebase docs and is not re-verified here.

### Gaps
- Firebase Hosting's free (Spark) storage and transfer numbers and the Cloud Run rewrite feature were not re-verified today.
- Railway's current free or trial terms were not checked.
- Cloud Run's per-second prices beyond the free tier were not verified, because the pricing page did not render.
- Whether a billing account must be linked to use Cloud Run's free tier was not confirmed. It most likely must.
- University hosting options are institution-specific and were not researched.

---

## 4. Recommendation: best approach now, first steps, risks, and what would change the choice

### Takeaway
**Recommended: a harvested index in one SQLite file (R*Tree prefilter, Python distance check), refreshed nightly by per-archive harvesters, and served by the existing FastAPI on Cloud Run.**
- **Feeds:** CMR for EMIT, the USGS STAC server for Hyperion, DLR STAC for EnMAP, and GEO DAB for PRISMA.
- **Optional live check:** keep a live CMR call for "anything newer than the last harvest" only if same-day freshness matters.
- **What it buys:** exact cross-archive ranking, total counts and paging for the 100-result cap, at about zero cost.
- **Growth path:** from SQLite to DuckDB/GeoParquet or PostGIS/pgSTAC, and later to the site's own STAC API with stac-fastapi.

### Cited Findings
- Ranking, counts and paging limits of live sources: DLR has no `numberMatched`, there are per-archive sort keys only, and USGS has a 502 on large pages. — §1 live tests
- The small, mostly static archives: Hyperion's newest item is from 2017. EMIT v001 had 0 updates in 7 days, while v002 had 12,744. — §2 live tests
- File-based indexes are "lower-maintenance than one based on a database" and suit serverless hosting. — [Development Seed, 2025-05-07](https://developmentseed.org/blog/2025-05-07-stac-geoparquet)
- pgSTAC counts are expensive or estimated, and it needs PostgreSQL ≥13 and PostGIS ≥3. — [pgSTAC docs](https://stac-utils.github.io/pgstac/pgstac/)
- Free managed Postgres is 0.5–1 GB and expires or pauses. — [Render](https://render.com/docs/free); [Neon](https://neon.com/faqs/free-plan-limits-and-quotas); [Supabase](https://supabase.com/docs/guides/platform/free-project-pausing)

### Inferences

**Comparison** (effort / running cost / reliability / freshness / ranking-counts-paging / licence exposure)

| Approach | Effort | Running cost | Reliability | Freshness | Ranking, counts, paging | Licence exposure |
|---|---|---|---|---|---|---|
| Live federated (4 adapters) | low | ~0 | low (4 dependencies) | real-time | poor: window-only ranking, no EnMAP count, multi-cursor paging | lowest |
| Harvest → SQLite/SpatiaLite | medium | ~0 | high | ≤1 day | exact | re-hosting metadata |
| Harvest → DuckDB/GeoParquet | medium | ~0, can be static | high | ≤1 day | exact | same |
| Harvest → PostGIS / pgSTAC + stac-fastapi | medium-high | VM or paid DB | high | ≤1 day | exact; counts costly in pgSTAC | same, plus a public STAC re-publication |
| Harvest → OpenSearch (SFEOS) | high | highest (RAM) | high | ≤1 day | exact, with facets | same |
| Aggregator only (CMR / FedEO / DAB) | low | ~0 | medium | archive-dependent | none covers all 4 sensors | low |
| Earth Engine | medium | free noncommercial, needs a Google Cloud project | high | GEE ingest lag | covers EMIT and Hyperion only | Google terms |
| Hybrid: index + live top-up | medium-high | ~0 | high | real-time for newest | exact for indexed; top-up merge is approximate | mixed |

**First concrete steps** (small and staged, matching the owner's preference)
1. Define one `scenes` table (id, sensor, archive, start/end time, footprint as GeoJSON, bbox columns, pixel size, bands, wavelength range, source URL, `updated_at`) plus an R*Tree on the bbox. The `Observation` model already maps onto it.
2. Write an EMIT harvester: CMR `search_after` over v002 then v001, then nightly `updated_since`. Send a `Client-Id` and honour `Retry-After`. Then switch `search.py` to query the file. This alone fixes the "closest of the newest 100" ranking problem and gives real totals and paging.
3. Add Hyperion as a one-off harvest from the USGS STAC server with `fields=-assets,-links` and `limit≤100`, for example with pystac-client.
4. Add EnMAP from DLR STAC: one collection, monthly datetime windows, then a nightly `updated>` filter.
5. Add PRISMA from GEO DAB: `sources=ASI_PRISMA&parents=ASI_PRISMA`, by year or month with `ts`/`te`, `rel=bbox_overlaps` for queries. Mark its footprints as bounding boxes.
6. Run the harvester as a Cloud Run job (or a GitHub Action) that publishes the new file. Redeploy or reload the API.

**Risks**
- PRISMA depends on a third-party broker found through a 2023 announcement, with no documented SLA or page limits. The owner's ASI keys may open a better official route.
- The DLR STAC has no counts and large items, which makes the first harvest about 2 hours and 14 GB for L2A.
- USGS returns a 502 on large pages.
- CMR throttling is unpublished.
- The licence for re-hosting each agency's metadata still needs checking.
- The index file (0.4–0.8 GB) sets Cloud Run's memory and image size.
- Bounding-box versus polygon footprints affect fair cross-archive distance ranking.

**What would change the choice**
- **Live federation would be enough** if every source returned counts and supported server-side distance sort, or if results were always date-ordered within small areas.
- **PostGIS/pgSTAC with stac-fastapi** becomes the better choice if:
  - a university VM with Postgres becomes available, or
  - the catalogue grows past a few million rows, or
  - outside users need a standard STAC API, or
  - many concurrent writers or per-user data are needed.
- **OpenSearch** becomes the better choice if free-text and faceted search become central.
- **A static GeoParquet and DuckDB-WASM front-end-only design** becomes the better choice if the goal is zero back-end hosting.
- **A small live top-up** becomes worth adding if same-day freshness is a research requirement.

### Gaps
- Real query latency and memory for 1.3 million rows in SQLite on Cloud Run were not benchmarked.
- The exact on-disk index size depends on footprint simplification, which was not measured.
- The PRISMA route through the owner's ASI access keys is unknown, and checking it is out of scope (credentials).
