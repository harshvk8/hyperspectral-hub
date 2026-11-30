# Grouping and telling apart EMIT scenes in search results

Research date: 2026-11-29. Sources dated before 2025 are flagged **[pre-2025]**. Items that are likely out of date are flagged **[possibly outdated]**. Repository files are linked relative to this notes file.

**How I worked**
- **Search point:** I treated Cuprite, Nevada, as the point 37.53° N, 117.22° W.
- **Records:** I fetched public CMR records for EMITL2ARFL v002 and v001 at 10 km and 100 km, and merged them the way [emit.py](../../backend/app/emit.py) does: one record per start time, v002 first, the newest 100 kept.
- **Previews:** I downloaded the 51 public preview PNGs for the 10 km search, shrank them with macOS `sips` and measured them with standard-library Python. My scripts and downloads are in `/private/tmp/claude-501/-Users-harshvardhan-Desktop-Projects-hyperspectral-hub/99ca715e-b47d-40b6-8912-6a0e1dee47ad/scratchpad/grouping/`.
- **Request hygiene:** every request used User-Agent `research-check/1.0` and, for CMR, `Client-Id: research-check`. I sent no credentials, opened no .env file and changed no repository file except this one.
- **Check against the owner's count:** my 10 km merge gives 51 scenes, the same number the owner saw. This suggests the analysis reproduces what the site shows.

CMR queries used ("CMR query" below means these):
- [v002, 10 km](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&sort_key=-start_date&page_size=100&circle=-117.22,37.53,10000) (25 hits)
- [v001, 10 km](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=001&provider=LPCLOUD&sort_key=-start_date&page_size=100&circle=-117.22,37.53,10000) (49 hits)
- [v002, 100 km](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&sort_key=-start_date&page_size=100&circle=-117.22,37.53,100000) (180 hits)
- [v001, 100 km](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=001&provider=LPCLOUD&sort_key=-start_date&page_size=100&circle=-117.22,37.53,100000) (302 hits)

All four were checked on 2026-11-29.

## 1. Grouping by metadata: what each grouping needs, what it does to the Cuprite results, and how portals do it

### Takeaway
**Grouping by acquisition pass is the clear winner.** The key is `ORBIT` + `ORBIT_SEGMENT`, which every v002 and v001 record carries. It turns 51 scenes into 34 groups at 10 km and 100 scenes into 34 groups at 100 km, and it matched a "scenes ≤ 60 s apart" rule exactly.

**The other groupings, in order of usefulness:**
- **Version:** already deduplicated in the backend, but silently. 23 of the 51 scenes exist in both versions.
- **Date, year and season:** cheap and needs no new data.
- **Cloud cover:** a filter or chip. The value is unreliable (see below).
- **Share of the search area covered:** useful for small radii.
- **Sensor or archive:** trivial today, needed later.
- **Same place:** works poorly, because EMIT on the ISS has no repeating path/row grid.

**A warning about `CloudCover`.** For the same scene, v001 and v002 report very different values: a mean difference of 29.5 points over 26 scenes, and Spearman 0.58. In one case a scene that looks clear is marked 91% in v002 and 21% in v001.

### Cited Findings

#### What the records carry (checked 2026-11-29)
- **Fields in every record.** Every v002 and v001 granule in the four CMR queries has these `AdditionalAttributes`: `ORBIT`, `ORBIT_SEGMENT`, `SCENE`, `SOLAR_ZENITH`, `SOLAR_AZIMUTH`, `SOFTWARE_BUILD_VERSION` and the product DOI. Each record also has a top-level `CloudCover`, `CollectionReference.Version` and the exact `BeginningDateTime`/`EndingDateTime`.
  - Example: v002 `EMIT_L2A_RFL_002_20261005T164917` has ORBIT 2627810, ORBIT_SEGMENT 1, SCENE 10, CloudCover 0 and SOLAR_ZENITH 57.16. — CMR query (v002, 10 km)
  - So v002 records carry orbit and scene as attributes even though v002 IDs no longer contain them.
- **What the `ORBIT` value encodes.** It is not a running orbit count. In all 212 unique scenes fetched, its first five digits are the two-digit year and day of year of the scene's start time. For example, 2627810 falls on 2026-10-05, which is day 278. The last two digits (10–15 here) appear to number the orbit within the day. — my check on the CMR query results
  - I found no documentation of this encoding, so the last two digits are an inference.
  - `ORBIT_SEGMENT` takes the values 0, 1 and 2 in these records.
- **Same values in both versions.** For all 26 scenes found in both versions, ORBIT, ORBIT_SEGMENT and SCENE are identical between v001 and v002. — my check on the CMR query results
- **CMR can filter on these attributes.** `attribute[]=int,ORBIT,2627810` returned 2 hits (one pass's two scenes at 10 km), and `cloud_cover=0,10` cut the v002 10 km hits from 25 to 14. The backend could therefore request a pass or a cloud range directly from CMR. — CMR queries with [`attribute[]`](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=0&circle=-117.22,37.53,10000&attribute[]=int,ORBIT,2627810) and [`cloud_cover`](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=0&circle=-117.22,37.53,10000&cloud_cover=0,10) (checked 2026-11-29)
- **What the site passes on today.** The backend model has only `id`, `sensor`, `archive`, `place`, `collected_on` (a date with no time), `footprint`, `pixel_size_m`, `bands` and `wavelength_nm`, plus `center` and `distance_km` in results. None of the grouping fields above reach the website. — [models.py](../../backend/app/models.py), [emit.py `to_observation`, lines 80–114](../../backend/app/emit.py), [observation.ts](../../frontend/src/types/observation.ts)

#### Measured on the Cuprite results (my analysis, 2026-11-29)

| Grouping | 10 km (51 scenes shown) | 100 km (100 scenes shown) |
|---|---|---|
| Pass = `ORBIT`+`ORBIT_SEGMENT` | **34 groups**: 17 × 1 scene, 17 × 2 | **34 groups**: 5 × 1, 5 × 2, 11 × 3, 13 × 4 |
| Scenes ≤ 60 s apart | same 34 groups; 0 groups mix two orbits | same 34; 0 groups mix |
| Gap between scenes within a pass | 12 s | 11–12 s, plus one 35 s gap where a scene is missing |
| UTC day | 34 groups (one pass per day here) | 34 groups |
| Year | 2023: 10, 2024: 12, 2025: 16, 2026: 13 | 2025: 24, 2026: 76 |
| Season (DJF/MAM/JJA/SON) | 6 / 13 / 21 / 11 | 5 / 23 / 43 / 29 |
| Version of the shown record | v002 25, v001 26; **23 also exist in the other version** | v002 14, v001 86; 0 duplicates among the shown scenes |
| CloudCover ≤ 10 / ≤ 30 / ≥ 80 % | 22 / 30 / 6 | 32 / 57 / 12 |
| Covers ≥ 99 % of the search circle | 19 (9 cover < 25 %) | 0 (one scene is about 21 % of a 100 km circle) |
| Contains the search point | 32 of 51 | 13 of 100 |
| "Same place" clusters (IoU ≥ 0.5 with a seed scene) | 14 clusters, largest 9 | 56 clusters, largest 5 |
| Solar zenith | 6.0–61.1° | 13.8–60.5° |
| Start hour (UTC) | 16:00–00:59 | 16:00–22:59 |

- **The 100-result cap.** At 100 km the 100 newest scenes reach back only to 2025-08-11, out of 200 unique scenes from the two first pages. The cap keeps only about 14 months of history there. — my analysis; `MAX_RESULTS = 100` in [search.py line 18](../../backend/app/search.py)
- **Version duplicates are already handled.** [emit.py lines 46–53](../../backend/app/emit.py) keeps one scene per start time, v002 first, "A scene has the same start time in both versions". The user is never told that a v001 copy exists.

#### CloudCover reliability (my analysis, 2026-11-29)
- **The two versions disagree.** For the 26 scenes present in both versions, `CloudCover` differs for **all 26**:
  - Pearson 0.31, Spearman 0.58, mean absolute difference 29.5 points.
  - Examples (v002 vs v001): 2023-04-27T17:32:57 91 vs 21; 2023-10-23T18:39:05 19 vs 74; 2024-03-29T20:58:32 100 vs 36; 2025-01-29T19:49:25 1 vs 43.
  - Only 7 of the 26 are ≤ 10 % in both versions. 6 are ≤ 10 % only in v002, and 1 only in v001.

  — CMR queries
- **What the previews show.** I looked at the previews myself:
  - `EMIT_L2A_RFL_002_20230427T173257` (v002 CloudCover 91) shows clear desert with a little snow on the peaks.
  - `EMIT_L2A_RFL_002_20240329T205844` (91) is partly cloudy, with scattered cumulus and haze on one side.
  - `EMIT_L2A_RFL_002_20261005T164917` (0) is clear.

  — [preview 20230427T173257](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20230427T173257/EMIT_L2A_RFL_002_20230427T173257.png), [preview 20240329T205844](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240329T205844/EMIT_L2A_RFL_002_20240329T205844.png), [preview 20261005T164917](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20261005T164917/EMIT_L2A_RFL_002_20261005T164917.png)
- **What the algorithm documentation says.** The L2A ATBD describes the cloud flag only as "Identified clouds, with buffers, using multiple methods". It points to separate mask documentation and does not say how the granule's CloudCover percentage is computed. Its header says "Version 2.0 August 2026", but its change log says September 2026. — [EMIT L2A ATBD](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md) (fetched 2026-11-29)
- **The research cloud model and the older baseline.** SpecTf, a research cloud model from the EMIT team, describes the baseline EMIT mask as "a trivariate band threshold for opaque clouds and a single band threshold for cirrus clouds". On their test set the baseline scored TPR 0.224, FPR 0.012 and F1 0.363. SpecTf "did significantly reduce the number of false positive detections in high-altitude snow regions". The paper does not say SpecTf became operational. — [Lee, Kiper, Thompson, Brodrick, arXiv:2501.04916](https://arxiv.org/html/2501.04916v1) (2025-01-09)
- **The separate mask product.** EMIT L2A Masks Version 2 was announced on 2026-01-05. The alert does not describe a change in method. — [Earthdata alert](https://www.earthdata.nasa.gov/data/alerts-outages/emit-l2a-masks-version-2-data-product-released) (updated 2026-01-06)

#### How portals group by these properties
- **Pass or strip.** Planet Explorer presents results as groups: expanding one shows "all images from that date, organized by satellite", and a strip has its own actions, such as adding the whole strip to an order. — [Planet Explorer how-to, via a search excerpt; the page now redirects, and the new page (updated 2025-05-20) does not describe grouping](https://docs.planet.com/platform/get-started/access-data/search-and-preview/) **[possibly outdated]**
- **Copernicus Browser.**
  - Its docs say only that "you will see data from one or more orbits (stripes of images on the map)".
  - For Sentinel-1 it filters by "satellite platform, orbit direction, relative orbit number".
  - It lists 50 results at a time, with "Load more".

  — [Copernicus Browser docs](https://documentation.dataspace.copernicus.eu/Applications/Browser.html) (undated; examples from 2023) **[possibly outdated]**
- **Same place.**
  - EarthExplorer's Additional Criteria include land cloud cover, cloud cover, day/night and WRS path/row. — [USGS FAQ on night scenes](https://www.usgs.gov/faqs/how-do-i-search-and-download-ascending-nighttime-landsat-scenes) and the [Landsat Higher-Level Albers data dictionary](https://www.usgs.gov/centers/eros/science/landsat-higher-level-albers-data-dictionary), via search excerpts (undated)
  - ASF Vertex builds "stacks" of Sentinel-1 scenes over one path/frame for InSAR baselines; its `frameCoverage` keyword gives "a near-perfect frame-aligned stack". — [ASF Vertex baseline docs](https://docs.asf.alaska.edu/vertex/baseline/), via a search excerpt (undated)
- **Cloud cover.** Earthdata Search's granule filters include Cloud Cover (min/max) and Day/Night, each shown only when the collection supports it (see section 4). — [Earthdata Search source, GranuleFiltersForm.jsx](https://github.com/nasa/earthdata-search/blob/main/static/src/js/components/GranuleFilters/GranuleFiltersForm.jsx) (last commit 2026-10-20)
- **Sensor or archive.** Earthdata Search's collection filters include "Platform", "Instrument", "Processing level", "Data format", "Tiling system", "Horizontal resolution" and "Latency". — [Earthdata Search page](https://www.earthdata.nasa.gov/learn/earthdata-search) (site updated 2026-11-25)

### Inferences

**Pass (best value, low effort)**
- **Key:** `${ORBIT}-${ORBIT_SEGMENT}`. Within a pass, sort by `SCENE` or start time. At Cuprite this reduces the list by a third at 10 km and by two thirds at 100 km.
- **Why it suits EMIT:** consecutive scenes 11–12 s apart share the date, the illumination and largely the atmosphere. Researchers usually take a whole pass or none of it, as the Planet strip pattern suggests.
- **Gaps in a pass:** split into runs of consecutive `SCENE` numbers when drawing outlines (see section 2), or show "scenes 8, 9, 11".

**Version (low effort)**
- Keep the current deduplication.
- Add a "v002" or "v001" badge, and "also in v001" when both exist. This tells users which processing they get, and that v002 reprocessing is incomplete for 2025–2026 (the [emit.py docstring](../../backend/app/emit.py) says v002 "lacked most of 2025 and January to July 2026").

**Date, year and season (very low effort, frontend only)**
- `collectedOn` is already in the response.
- **Grouping headers:** "2026 (13)", "2025 (16)" and so on, or month headers.
- **A season or month facet:** useful for vegetation, snow and sun-angle questions.
- **Day vs pass:** for one location, "UTC day" equalled "pass" here, but `ORBIT` includes an orbit-of-day number, so two passes on one day are possible elsewhere. Use the pass key, not the date.

**Cloud cover (low effort, but present it carefully)**
- Useful as a sortable chip and a "max cloud" filter. CMR's `cloud_cover=min,max` means the backend can filter before the 100-result cap, which a frontend filter can't do.
- Because v001 and v002 disagree strongly for the same scene, label it "Cloud cover (NASA estimate, v002)" and keep the previews as the real check. Don't build hard "clear" vs "cloudy" groups on it.

**Coverage of the search area (medium-low effort)**
- **Small radii:** 19 of 51 scenes cover the whole 10 km circle, and 19 miss the search point. "Covers the point" vs "partly overlaps" is a meaningful split, and sorting by coverage helps.
- **Large radii:** a single 80 km scene can't fill a 100 km circle, so a pass-level (union) coverage or a "contains point" flag is better than a percentage.
- **Where to compute it:** the backend already has the footprint and the distance maths in [geo.py](../../backend/app/geo.py). Distance 0 already means "contains the point" (see the `distance_km` description in [models.py](../../backend/app/models.py)), so "contains point" is free today.

**Same place (medium effort, low value for EMIT)**
- The ISS orbit does not repeat a fixed grid, so outlines over one area do not line up. Greedy IoU clustering gave 14 clusters at 10 km, not one tidy stack.
- Grid-binning scene centres (for example a geohash or H3 cell) is cheaper, but its edges are arbitrary.
- It matters more for a global search with no point than for a radius search, which already selects one place.

**Sun angle and time of day (less obvious; low effort once SOLAR_ZENITH is passed on)**
- EMIT's overpass time drifts: 16–00 UTC and 6–61° solar zenith here. Grouping or sorting by "high sun (zenith < 30°)" vs "low sun" helps researchers who need comparable illumination or want to avoid long shadows.

**Sensor or archive (trivial now)**
- There is only one value today (EMIT, NASA Earthdata).
- Group headers or facet checkboxes are needed once a second archive is connected. The existing `sensors` filter in `SearchQuery` already covers this.

### Gaps
- **`ORBIT` and `ORBIT_SEGMENT`:** I found no official definition of either, including what segments 0, 1 and 2 mean.
- **CloudCover:**
  - how it is computed for v001 and v002 (mask version, thresholds, whether it is the land-only share)
  - why the versions differ so much
  - whether v002 CloudCover comes from EMITL2AMASK v002 or v003

  I did not open the mask ATBD or the user guides.
- **Planet's grouping:** the description comes from a search excerpt of a page that now redirects. I could not confirm Planet's current result grouping from a primary page.
- **ASF Vertex and EarthExplorer:** details come from search excerpts, not the live interfaces.
- **How far the 10 km and 100 km samples generalise:** all figures come from one site, Cuprite, in desert with few clouds. Pass sizes, cloud distributions and the share of version duplicates will differ elsewhere.

## 2. Decluttering the map

### Takeaway
Overlapping polygons are the problem, and marker clustering does not cluster polygons, so clustering alone won't fix it. The most effective options are cheap and need no library:

1. **Draw one outline per pass**, using the convex hull of its scenes. It matches the union closely: the hull's area is a median 0.94 of the summed scene areas.
2. **Highlight or show scene outlines only on hover or selection.** For example, draw passes faintly and draw the selected or hovered pass's scenes in full.
3. **Add a date filter.** A year or month slider or histogram shows one period at a time.

Marker clustering (`leaflet.markercluster` 2.0.0 with `react-leaflet-cluster`, or `supercluster`) and heat maps help mainly for large-radius or global searches, where the question is "where is there data?" rather than "which scene?".

### Cited Findings
- **What the map does now.** [ObservationMap.tsx](../../frontend/src/components/ObservationMap.tsx) draws a `Polygon` (fill opacity 0.12, or 0.3 when selected) plus a centre `CircleMarker` for every result (lines 90–122). Only the selected one is emphasised, and there is no hover link with the list.
- **Leaflet.markercluster.** Clustering is for markers. Layers that aren't points, such as polylines, "are shown as they are, without clustering". `showCoverageOnHover` shows "the area covered by a cluster's markers on hover or keyboard focus". Other options:
  - `spiderfyOnMaxZoom`
  - `zoomToBoundsOnClick`
  - `maxClusterRadius`, default 80 px
  - `disableClusteringAtZoom`
  - `chunkedLoading`

  It is "ready for hundreds of thousands of markers". "Version 2.0 works with Leaflet 1.9 and 2.0", but with Leaflet 1.9 you should keep using `@types/leaflet.markercluster`. The repository has about 4.2k stars. — [Leaflet.markercluster README](https://github.com/Leaflet/Leaflet.markercluster) (fetched 2026-11-29)
- **npm metadata** (checked 2026-11-29), from the [npm registry](https://registry.npmjs.org/) and [bundlephobia](https://bundlephobia.com/). Sizes are minified / gzipped.

  | Package | Latest | Published | Licence | Peer / dependencies | Size |
  |---|---|---|---|---|---|
  | leaflet.markercluster | 2.0.0 (ESM, `"type": "module"`) | 2026-11-25 | MIT | leaflet `^1.9.0 \|\| ^2.0.0-beta.1` | 37.0 / 10.3 kB (1.5.3: 34.1 / 8.7 kB) |
  | react-leaflet-cluster | 4.1.3 | 2026-03-31 | MIT (per its LICENSE file) | `react-leaflet ^5.0.0`, `@react-leaflet/core ^3.0.0`, `leaflet ^1.9.0`, React 19; depends on leaflet.markercluster | 35.7 / 9.3 kB |
  | supercluster | 9.1.0 | 2026-09-03 | ISC | kdbush | 9.7 / 4.0 kB |
  | leaflet.heat | 1.0.1 | 2026-11-13 | BSD-2-Clause | simpleheat | 5.2 / 2.2 kB |
  | @turf/union | 7.4.0 | 2026-08-03 | MIT | polyclip-ts | 48.1 / 16.4 kB |
  | leaflet-timedimension | 1.2.0 | 2026-11-12 | MIT | leaflet, iso8601-js-period | not measured |
  | @changey/react-leaflet-markercluster | 4.0.0-rc1 | 2022-06-20 | MIT | react-leaflet ^4 | not measured; **[pre-2025]**, does not fit react-leaflet 5 |

- **Measured pass hull (my analysis on the 100 km results, 2026-11-29).** For the 29 passes with two or more scenes, hull area ÷ summed scene areas came out as:
  - min 0.86, median 0.94: neighbouring scenes overlap slightly, so the hull is close to the union
  - max **1.88**, for the pass with a missing scene (35 s gap), where the hull spans the gap
- **What other portals do.**
  - Earthdata Search highlights a granule's footprint when its row is hovered or clicked, and has a timeline showing how granules fall in time. — [Data Tool in Focus: Earthdata Search](https://www.earthdata.nasa.gov/news/feature-articles/data-tool-focus-earthdata-search) (2024-01-31, updated 2024-10-21) **[pre-2025]**
  - JPL's EMIT portal uses a coverage layer with a time slider. — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/) (undated; cited in [showing_scenes.md](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md))
  - Copernicus Browser's time-lapse offers "1 image per: month", a months filter, a minimum tile coverage and a maximum cloud coverage. — [Copernicus Browser docs](https://documentation.dataspace.copernicus.eu/Applications/Browser.html) **[possibly outdated]**

### Inferences

**Options ranked by benefit for effort in this code:**

1. **One outline per pass** (low effort, no library)
   - Build the hull of each run of consecutive `SCENE` numbers with a 20-line monotone-chain function, so a missing scene doesn't create a false bridge.
   - At Cuprite this draws 34 shapes instead of 51 or 100.
   - `@turf/union` gives exact unions but adds about 16 kB gzipped, which isn't needed for these near-straight strips.
2. **Hover and selection emphasis** (low effort)
   - Pass a `hoveredId` (or `hoveredPassId`) from `ResultsList` to `ObservationMap`.
   - Draw idle outlines at low opacity with no fill, and the hovered or selected pass's scenes in full.
   - **Optional "selected only" mode:** draw only the hovered or selected outlines, plus the centre dots, so the map stays clickable.
3. **Date filter or slider** (low to medium effort)
   - A native `<input type="range">` over years or months, or a small bar histogram of scenes per month above the list (as in Earthdata Search's timeline), that filters both the list and the map.
   - `leaflet-timedimension` is designed for time-enabled WMS layers. It is heavier than needed here (an inference from its dependencies; I didn't read its docs).
4. **Cluster the centre dots** (medium effort)
   - `react-leaflet-cluster` fits the site's React 19 and react-leaflet 5.
   - It must use `Marker`s rather than the current `CircleMarker`s. I didn't verify whether markercluster accepts CircleMarker.
   - Footprints would still need hiding until a cluster is opened, or showing on hover via `showCoverageOnHover`, which draws the hull of the cluster's centres, not the scene outlines.
   - Most useful for "no location" searches, which return the 100 newest scenes worldwide.
   - `supercluster` (4 kB) is the lighter, framework-free option, but needs hand-written rendering.
5. **Coverage heat map** (medium effort)
   - `leaflet.heat` makes a heat map from points (scene centres), which misstates 80 km footprints.
   - A truer "number of scenes covering each place" layer means drawing the polygons onto a grid in a canvas.
   - It answers "where is data dense", not "which scene", so it suits a zoomed-out or global view, not the Cuprite case.

**Keyboard access:** the list stays the keyboard route to every scene (see section 5 of [showing_scenes.md](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)). Pass groups in the list must therefore be real buttons with `aria-expanded`.

### Gaps
- I did not test any plugin in a browser (no installs allowed).
- **leaflet.markercluster 2.0.0** came out four days before this check. Its ESM-only package, used with Leaflet 1.9.4's global `L`, is untested here. I didn't check which markercluster version `react-leaflet-cluster` 4.1.3 pins.
- I did not read the `leaflet-timedimension` docs.
- I found no user study comparing these decluttering methods for satellite footprints.

## 3. Grouping by image content

### Takeaway
For a small prototype, image-content grouping is **not worth building yet**. On the Cuprite previews:
- a brightness-based cloud estimate agreed poorly with `CloudCover` (Spearman 0.37)
- colour-histogram clusters didn't separate cloudy from clear scenes
- crude land-cover rules found almost nothing in desert

Embedding-based similarity is feasible but costly:
- 51 previews came to **104 MB**
- the PNGs have no CORS headers, so pixels can't be read in the browser without a backend proxy
- a model of at least 43 MB, or a Python ML stack, would be needed

Spectral grouping needs the protected 1.88 GB files and a login. Showing the preview itself, so users can tell scenes apart by eye, is the realistic "image" step; another researcher covers it.

### Cited Findings

#### Measured on the 51 Cuprite previews (my analysis, 2026-11-29)
- **Size and shape:**
  - 47 of 51 previews are 1242 × 1280 px. Four are taller: 1242 × 1504, 1920, 2208 and 2240 (`EMIT_L2A_RFL_002_20240127T213427`, `..._002_20240521T001748`, `..._001_20231201T201110_2333513_007`, `..._001_20260616T194859_2616713_011`).
  - So not every scene is 1280 lines. The earlier notes assumed a fixed 1242 × 1280 size, which needs correcting.
  - All are 8-bit RGB.
  - Together they total 104 MB (about 2 MB each).
- **Cloud from brightness.** I counted "bright, low-saturation" pixels (min RGB > 170, spread < 40). Against CMR CloudCover this gave Pearson 0.36 and Spearman 0.37. As a clear/cloudy split (CloudCover ≤ 10 vs bright ≤ 5 %), it agreed on 28 of 51 scenes, about chance. Bright playas, salt pans and snow confuse it, and so does CloudCover's own unreliability (section 1).
- **Land cover from colour.** A "greener than red" pixel share was 0–0.3 % in every scene, and a "dark blue water" share was 0–29 %, with only one scene above 7 %. At this desert site, colour rules give nearly no land-cover signal.
- **Colour-histogram clusters.** k-means with k = 3 and 4 on 64-bin colour histograms (Hellinger distance) gave clusters whose CloudCover ranged across 0–91 or 0–99. The clusters seem to follow overall brightness and illumination, not cloudiness.
- **Mean colour:** it varied between scenes, from about RGB (60, 53, 46) to (152, 152, 153). This reflects sun angle, season and haze.

#### Literature and tools
- **Embedding explorers.** EarthEmbeddingExplorer (ICLR 2026 ML4RS workshop tutorial) is a web app over precomputed satellite embeddings, using:
  - FarSLIP and SigLIP for text-to-image search
  - DINOv2 for image-to-image search
  - SatCLIP for location-to-image search

  — [arXiv:2603.29441](https://arxiv.org/html/2603.29441v1) (2026), via a search excerpt; not opened
- **General CLIP clusters poorly here.** For k-means on overhead imagery, CLIP embeddings "tend to collapse to only a few concepts" as the number of clusters grows. — [Sat2Cap, arXiv:2307.15904](https://arxiv.org/pdf/2307.15904), via a search excerpt **[pre-2025]**
- **Domain gap.** VLM2GeoVec argues that general CLIP-style models suffer a domain gap on remote-sensing images. — [arXiv:2512.11490](https://arxiv.org/html/2512.11490v1) (Dec 2025), via a search excerpt
- **Search at scale.** CloudFerro and partners describe global EO embedding datasets in the Copernicus Data Space Ecosystem, with FAISS similarity search over tens of millions of embeddings. — [EGU26-14376](https://meetingorganizer.copernicus.org/EGU26/EGU26-14376.html) (2026), via a search excerpt
- **Compressing embeddings.** Binary hash codes from geospatial foundation-model embeddings keep accuracy close to floating-point embeddings at 32× compression. — [arXiv:2403.02059](https://arxiv.org/html/2403.02059v2) **[pre-2025]**, via a search excerpt
- **In the browser.** MobileCLIP2 S0's vision model is 43 MB in ONNX for Transformers.js, with 512-d embeddings and 256 × 256 input ([model card](https://huggingface.co/plhery/mobileclip2-onnx)). Transformers.js runs on WebGPU with `device: 'webgpu'` ([Transformers.js WebGPU guide](https://huggingface.co/docs/transformers.js/guides/webgpu)). Both via search excerpts, undated.
- **CORS blocks pixel reading.** Preview URLs redirect (303) to signed CloudFront URLs without `Access-Control-Allow-Origin`, so reading their pixels in a canvas or WebGL needs a backend proxy. — [showing_scenes.md, section 2](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md) (checked 2026-11-24)
- **Spectral data size.** A v002 RFL data file is about 1.88 GB per scene, and downloading it needs Earthdata Login. — [showing_scenes.md, section 4](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)
- **Scale of the archive.** A search with no place "matches a quarter of a million" scenes. — [search.py comment, lines 16–17](../../backend/app/search.py)

### Inferences

| Method | What it needs | Effort | Cost | Verdict for this prototype |
|---|---|---|---|---|
| Cloudy vs clear from `CloudCover` | Pass on one field | Very low | None | Use as a chip or filter with a caveat; not as hard groups |
| Cloudy vs clear from preview pixels | Backend download + decode of every preview; thresholds | Medium | ~2 MB × 100 per search ≈ 200 MB | Not worth it: it failed at Cuprite, and bright ground confuses it |
| Cloud from the EMIT mask files | Separate EMITL2AMASK granules (tens of MB each, login) | High | Login, large downloads | Out of scope for now |
| Land cover from preview colour | Same as above | Medium | Same | Uninformative in desert; RGB can't tell many classes apart |
| Land cover from an external map (for example ESA WorldCover) by footprint | A land-cover dataset, polygon statistics on the backend | Medium–high | Data storage or a service | Possible later; not researched here |
| Visual similarity (embeddings + clustering) | Backend proxy, model (≥ 43 MB browser model or Python torch), k-means/HDBSCAN | High | Bandwidth per search; precomputing for ~250k scenes at ~2 MB each ≈ 0.5 TB of downloads (estimate) | Research feature, not a first step; RS-specific models do better than plain CLIP |
| Spectral grouping (k-means or spectral-angle on reflectance) | Earthdata Login, 1.88 GB per scene, server compute | Very high | Large | Not realistic for browsing; belongs in analysis tools |

- **Grouping inside a pass:** scenes in one pass are 12 s apart and look alike, so image grouping adds little there. Where it might help is across passes, for example "find other scenes that look like this one".
- **The cheapest image-based help:** a thumbnail on each pass group, such as the first scene's preview, loaded lazily. Users can then judge cloud and content themselves.

### Gaps
- **How general the measurements are:** I tested simple colour features only, at one desert site. A trained cloud classifier or an RS-specific embedding model might do much better. I ran none (no installs allowed).
- **Literature on previews:** I found no study that clusters EMIT (or other hyperspectral) quick-looks for browsing, so the embedding literature above is about multispectral or RGB tiles in general.
- **Model sizes and speed:** I did not verify the download size of the CLIP ViT-B/16 ONNX weights or measured browser speeds.
- **External land cover:** I did not research ESA WorldCover or other land-cover services.

## 4. Groupings and facets researchers use in Earth-observation portals

### Takeaway
Across the portals, the standard facets and filters are much the same:
- sensor, platform or instrument
- product or processing level
- date range
- cloud cover
- day/night
- orbit, path/row or tile, and orbit direction
- browse available, online availability

Pass-level grouping appears in commercial portals (Planet's strips). Path/frame "stacks" appear in SAR (ASF Vertex). Earthdata Search offers an Orbit Number filter only for collections with orbit metadata, which EMIT records don't have.

The research literature finds that most portals offer text search plus a few facets (such as tags and format) and show results as plain text lists, and that this is a usability limit. A usability study names "inefficient presentation of search results" and "inefficient map interactions" as key problems.

### Cited Findings
- **Earthdata Search collection filters:** "Temporal range", "Science keyword", "Platform", "Instrument", "Processing level", "Data format", "Tiling system", "Horizontal resolution", "Latency", "Whether or not data are cloud-based", "Whether or not data are map imagery", "Ability to customize data". — [Earthdata Search page](https://www.earthdata.nasa.gov/learn/earthdata-search) (site updated 2026-11-25)
- **Earthdata Search granule filters.** The section headings in the current source are:
  - Filtered Granules
  - Granule Search (name, with wildcards)
  - Grid Coordinates (tiling systems)
  - Temporal
  - Day/Night
  - Data Access ("Find only granules that have browse images", "Find only granules that are available online")
  - Cloud Cover (min/max)
  - Orbit Number (min/max)
  - Equatorial Crossing Longitude
  - Equatorial Crossing Date

  Day/Night, Cloud Cover and Orbit Number appear only when the collection supports them (`capabilities.day_night_flag`, `capabilities.cloud_cover`, `capabilities.orbit_calculated_spatial_domains`). — [GranuleFiltersForm.jsx](https://github.com/nasa/earthdata-search/blob/main/static/src/js/components/GranuleFilters/GranuleFiltersForm.jsx) (last commit 2026-10-20)
- **EMIT has no orbit-calculated spatial domains.** None of the EMIT granule records I checked contain `OrbitCalculatedSpatialDomains`: the two fixtures and the four CMR queries. EMIT's orbit is in `AdditionalAttributes` instead. — [fixtures](../../backend/tests/fixtures/cmr_emitl2arfl_002.json), CMR queries
- **Copernicus Browser:**
  - Search by data source checkboxes and a from/to date.
  - A Filter button; for Sentinel-1: "satellite platform, orbit direction, relative orbit number", acquisition mode, beam and polarisation.
  - The first 50 results, then "Load more".
  - In Visualize, "a maximum cloud coverage of 30%" is preselected, and "Show latest date" shows the latest data below 30 % cloud.
  - Time-lapse settings include minimum tile coverage and maximum cloud coverage.

  — [Copernicus Browser docs](https://documentation.dataspace.copernicus.eu/Applications/Browser.html) (undated; examples from 2023) **[possibly outdated]**
- **EarthExplorer:**
  - The Additional Criteria tab narrows by land cloud cover, cloud cover, day/night and WRS path/row, and its options "vary between data sets".
  - Land Cloud Cover is "the percentage of land image data that is obscured by clouds".
  - Results show 10 records per data set at a time.

  — [USGS night-scene FAQ](https://www.usgs.gov/faqs/how-do-i-search-and-download-ascending-nighttime-landsat-scenes) and [Landsat Higher-Level Albers data dictionary](https://www.usgs.gov/centers/eros/science/landsat-higher-level-albers-data-dictionary), via search excerpts; [EarthExplorer Help Index](https://www.usgs.gov/centers/eros/science/earthexplorer-help-index) (2024-05-15) **[pre-2025]**
- **STAC Browser:**
  - A catalogue's `extent` "will for example restrict the bounding box and temporal extent selection in Collection Search and Global Item Search".
  - Catalogues can set `defaultCollectionSort` and `defaultItemSort`.
  - A `cardViewMode` option exists.
  - Version 5.1.x "preserves search filters".
  - 6.x is "Planned... Target: 2027".
  - The README does not list item-property filters such as `eo:cloud_cover`.

  — [STAC Browser README](https://github.com/radiantearth/stac-browser) (fetched 2026-11-29)
- **Planet Explorer** groups results so that expanding one shows images from that date "organized by satellite", with actions for the whole strip. — via a search excerpt (see section 1) **[possibly outdated]**
- **ASF Vertex:** baseline and SBAS "stacks" start from a reference scene. Sentinel-1 burst `frameCoverage` gives a "frame-aligned stack". — [ASF Vertex baseline docs](https://docs.asf.alaska.edu/vertex/baseline/), via a search excerpt
- **Hervey, Lafia and Kuhn, "Search Facets and Ranking in Geospatial Dataset Search":**
  - Users typically start with a text box plus "several pre-created facets (such as a filter for tags or format)".
  - Some portals offer "a map-view of data or topic explorers".
  - Results are mostly plain text lists, which the authors call a usability constraint.
  - "ranking is rarely extended beyond syntactic comparison of keyword similarity".

  — [GIScience 2021, LIPIcs vol. 177](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.GIScience.2021.I.5) (2020) **[pre-2025]**
- **Geoportal usability study (Germany and Namibia):** key problems were "inefficient search mechanisms, inefficient presentation of search results, lack of user guidance, inefficient map interactions, and inefficient metadata descriptions". — [MDPI IJGI 15(2):82](https://www.mdpi.com/2220-9964/15/2/82). This session's search excerpt called it "Ankama et al., IJGI 2023", while the URL and the earlier notes give volume 15 (2026). The date is unresolved.
- **Faceted search on a map (Mauro et al., OnToMap):** a faceted model for exploring maps "outperforms simple category-based map projection and traditional faceted search tools, such as checkboxes" in user performance and satisfaction when maps hold several data categories. — [PATCH 2020 author copy](https://iris.unito.it/bitstream/2318/1738440/1/PATCH2020_ONTOMAP-AuthorCopy.pdf), via a search excerpt **[pre-2025]**
- **UK government research:** users emphasised easy navigation and "the ability to visualise the data" before going on. — [Finding geospatial data (gov.uk)](https://www.gov.uk/government/publications/finding-geospatial-data/finding-geospatial-data), via a search excerpt (undated)

### Inferences
- **What fits EMIT.** Researchers expect a date range, a cloud-cover range and a browse image as basic tools. The site has the date range and lacks the other two.
- **Pass grouping is the EMIT counterpart of path/row or strip grouping.** It fills a gap that Earthdata Search leaves for EMIT, since EMIT records lack the orbit metadata that its Orbit Number filter needs.
- **A small facet set fits this site's narrow results column:**
  - pass grouping (on/off)
  - year or month
  - max cloud
  - version
  - later, sensor and sun angle

  This follows Hervey et al.'s observation that portals rely on a few pre-made facets, and the IJGI study's complaint about result presentation.

### Gaps
- **Primary sources:** EarthExplorer, Planet and ASF details come from search excerpts; I did not use those interfaces.
- **Live Earthdata Search for EMIT:** I did not open it to confirm which granule filters it shows (inferred from source plus records).
- **Studies:** I found no user study specific to hyperspectral or EMIT users' preferred groupings, and no study measuring the benefit of pass or strip grouping.
- **The IJGI study's year:** unresolved (see above).

## 5. Recommendation: what to build first, the files that change and the data the backend must add

### Takeaway
**Build first: group results by acquisition pass, in the list and on the map.** The backend passes on `orbit`, `orbitSegment`, `scene`, `startTime`, `cloudCoverPct` and `productVersion`. The list shows one collapsible card per pass, and the map draws one faint outline per pass, with full scene outlines on hover or selection.

**Second: a cloud-cover chip and a "max cloud" filter, plus version badges.** Make the cloud filter server-side through CMR `cloud_cover`, so it applies before the 100-result cap, and label it as NASA's estimate.

Both use data already in the CMR records and need no new library or image processing. Image-content grouping should wait.

### Cited Findings
- Pass grouping turns 51 → 34 groups (10 km) and 100 → 34 (100 km) at Cuprite, and every record has the needed fields (section 1, my analysis).
- CMR accepts `cloud_cover=min,max` (25 → 14 hits at ≤ 10 %) and `attribute[]=int,ORBIT,<value>` (section 1).
- **Where the code changes:**
  - The model and its frontend mirror must change together: "If you change one side, change the other." — [models.py lines 1–6](../../backend/app/models.py)
  - `to_observation` reads only GranuleUR, BeginningDateTime and the polygon. — [emit.py lines 80–114](../../backend/app/emit.py)
  - Results are sorted closest-then-newest. — [search.py lines 51–69](../../backend/app/search.py)
  - The list renders one `ObservationCard` per result. — [ResultsList.tsx lines 74–83](../../frontend/src/components/ResultsList.tsx)
  - The map draws one Polygon + CircleMarker per result. — [ObservationMap.tsx lines 90–122](../../frontend/src/components/ObservationMap.tsx)
  - The card's chips "60 m pixels" and "285 bands" are constants for every EMIT scene. — [ObservationCard.tsx lines 44–49](../../frontend/src/components/ObservationCard.tsx), [emit.py lines 27–31](../../backend/app/emit.py)

### Inferences

#### Step 1: pass grouping (smallest useful change)

**Backend** ([models.py](../../backend/app/models.py), [emit.py](../../backend/app/emit.py), [tests/test_emit.py](../../backend/tests/test_emit.py)):
- Add these fields to `Observation`, all read in `to_observation` from `AdditionalAttributes`, `CloudCover` and `CollectionReference`:
  - `start_time: datetime` (keep `collected_on`)
  - `orbit: str | None`
  - `orbit_segment: int | None`
  - `scene: int | None`
  - `cloud_cover_pct: float | None`
  - `product_version: str` ("002"/"001")
  - optionally `also_in_versions: list[str]`
- Make all of them optional, so other archives can leave them empty later.
- **Where to set `also_in_versions`:** in `find_scenes`, when a v001 record's start time already exists.
- **`pass_id`:** a derived `pass_id` (`f"{orbit}-{orbit_segment}"`) could be computed in the backend to keep the frontend simple, but grouping in the frontend is equally easy.
- **Tests:** the fixtures already contain these attributes.

**Frontend types** ([observation.ts](../../frontend/src/types/observation.ts)): add the same fields in camelCase.

**List** ([ResultsList.tsx](../../frontend/src/components/ResultsList.tsx)):
- Group `results` by pass, keeping the backend's order by using each group's best (closest, then newest) member.
- Render a new `PassGroup` component, a collapsible `<button aria-expanded>`, which:
  - shows the date and UTC time, "N scenes", the cloud range and a version badge
  - lists `ObservationCard`s for its scenes when expanded
- A one-scene pass can render the plain card.
- Update the summary line to something like "51 scenes in 34 passes".

**Card** ([ObservationCard.tsx](../../frontend/src/components/ObservationCard.tsx)):
- Replace the constant "60 m pixels" and "285 bands" chips with per-scene chips: time UTC, "Cloud 17 %", "v002".
- Keep pixel size and bands in `Details`.

**Map** ([ObservationMap.tsx](../../frontend/src/components/ObservationMap.tsx)):
- Draw one hull per run of consecutive scenes in a pass, faint with no fill.
- Draw the scene polygons of the selected or hovered pass in full.
- Lift a `hoveredId` state into [HomePage.tsx](../../frontend/src/pages/HomePage.tsx) so list hover highlights the map.
- Add a small hull helper in [utils/geo.ts](../../frontend/src/utils/geo.ts).

**Effort and dependencies:** roughly a day for a person familiar with the code; no new dependency.

#### Step 2: cloud and version facets

**Backend:**
- Add `max_cloud_cover_pct: float | None` to `SearchQuery` ([models.py](../../backend/app/models.py)).
- Send `cloud_cover=0,<max>` in `cmr_params` ([emit.py](../../backend/app/emit.py)).

**Frontend:**
- Add a "Max cloud cover" control in [SearchPanel.tsx](../../frontend/src/components/SearchPanel.tsx) and [useSearchForm.ts](../../frontend/src/hooks/useSearchForm.ts).
- Add a "Sort by: closest / newest / least cloud" control, which is frontend only.
- **Label and tooltip:** "NASA's estimate; it differs between v001 and v002 and can be wrong over bright ground".

#### Later candidates
- **A year/month histogram filter** above the list: frontend only, uses `collectedOn`.
- **A "covers the search point" chip:** `distanceKm === 0` already exists.
- **Sun-angle facet:** add `solarZenithDeg`.
- **Preview thumbnail per pass group:** needs `previewUrl`; the details are covered by the previews researcher.
- **Marker clustering for no-location searches:** `react-leaflet-cluster`.
- **Image embeddings:** only if a research question needs "find similar scenes".

**What not to do first:**
- Leaflet.markercluster by itself, because it doesn't cluster polygons.
- Heat maps.
- "Same place" clustering.
- Any preview-pixel or embedding analysis.

**Watch the 100-result cap.** With grouping, a 100-scene page is only 34 passes at 100 km and covers about 14 months. A later change could raise the cap or page by pass, but that is outside this step.

### Gaps
- **Effort estimate:** "roughly a day" is my estimate, not a measurement.
- **Global behaviour:** I did not check pass grouping on a no-location search, or at sites with descending or crossing passes. I also did not check whether `ORBIT_SEGMENT` changes within what users would see as one pass.
- **Tests:** I did not check which existing backend tests would need updating, beyond noting that the fixtures contain the attributes.
