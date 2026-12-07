# EMIT scene previews, data and backend side: a checked build workflow

Research date: 2026-12-05. "Checked 2026-12-05" means I fetched or measured the item that day, between 05:02 and about 05:20 UTC. Repository files were read on branch `dev` at commit `c46a6f2` with a clean working tree. They are linked relative to this notes file.

This builds on [preview_plan.md](../Project%20value%20approach%20and%20workflows/preview_plan.md) (2026-11-29) and [showing_scenes.md](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md) (2026-11-24). It does not repeat their front-end details. It re-checks their data claims against live NASA data and corrects four of them (see "Corrections" below).

**How I worked**
- **CMR:** 7 public CMR requests, each sending only `User-Agent: research-check/1.0` and `Client-Id: research-check`, with no cookies, token or Authorization header:
  - 4 small granule pages of 10 records: v002 newest, v002 June 2023, v001 newest, v001 April 2025;
  - 1 page of 60 v002 scenes around Hawaii;
  - 2 collection-metadata requests;
  - 1 search for EMITL2AMASK granules matching two scenes.
- **Preview URLs:** 40 tiny range requests (`Range: bytes=0-32`, `Origin: http://localhost:5173`), one per sampled granule, each following the 303 by hand to record both hops.
- **Downloads:** 3 full v002 preview PNGs, 2 EMITL2AMASK preview PNGs, the EMITL2ARFL User Guide PDF and one EMIT pipeline source file. All are in `/private/tmp/claude-501/-Users-harshvardhan-Desktop-Projects-hyperspectral-hub/99ca715e-b47d-40b6-8912-6a0e1dee47ad/scratchpad/preview_check/`.
- **Decoding:** I opened the PNGs only as data, with a standard-library PNG decoder, `file` and `sips`. I warped them north-up and viewed the results with the Read tool.
- **Repository and secrets:** I did not open `backend/.env` and used no token. I changed nothing in the repository except this notes file.

**Corrections to earlier notes, found in this check**
1. **"Mostly 1242 × 1280" is right, but not always.** 33 of 40 sampled previews are 1242 × 1280. The other 7 are 1242 × 1440, 1664, 1952, 1984, 2112 or 2496 (the last scene of an orbit segment is longer). The front end must not hard-code `width={1242} height={1280}`, as preview_plan.md §2 proposes, without a box that tolerates other heights.
2. **"About 0.9 MB each" is too low.** The median of 40 live previews is 2.05 MB (v002 1.92 MB, v001 2.41 MB), with a range of 84 kB to 5.7 MB. The 0.87 MB figure is one fixture record.
3. **The v001 fixture records have 2 visualization entries, not 4** (one `https://` and one `s3://`), the same as v002. preview_plan.md §1 said v001 lists both twice.
4. **preview_plan.md's shape check for `previewCorners` would reject valid long scenes.** It requires both edges to be 70–95 km and the fourth-corner misfit to be under 2 km. Long v002 scenes have an along-track edge (P0–P3) of 125–134 km and a misfit of up to 2.19 km. The checks need widening (§4).

## 1. Where `previewUrl` is extracted, what the contract change looks like, and whether the fixtures need refreshing

### Takeaway
- **The field:** add one required-but-nullable field, Python `preview_url: str | None` on `Observation` in `models.py`, which gives JSON and TypeScript `previewUrl: string | null`.
- **Where it is filled:** a new helper `preview_url(umm)` in `emit.py`, called from `to_observation` (the only place an `Observation` is built). Nothing changes in `search.py` or `main.py`.
- **No fixture refresh is needed.** Each of the 9 saved records already holds exactly one `https://` preview link and its `s3://` twin. The edge cases can be built in the tests by deep-copying a record, as an existing test already does.

### Cited Findings
- **The only place an `Observation` is built** is `to_observation` in [emit.py lines 80–114](../../backend/app/emit.py):
  - Inside a `try`, it reads `umm["GranuleUR"]`, `TemporalExtent.RangeDateTime.BeginningDateTime` and `GPolygons[0].Boundary.Points`, and returns `None` on `KeyError`, `IndexError`, `TypeError` or `ValueError`.
  - It then calls `Observation(id=…, sensor="EMIT", archive=…, place=…, collected_on=…, footprint=…, pixel_size_m=…, bands=…, wavelength_nm=…)`.
  - `grep` finds no other `Observation(` call in `backend/app` or `backend/tests`. The only `SearchResult(` call is in [search.py line 44](../../backend/app/search.py), built from `**observation.model_dump()`, so a new `Observation` field passes through untouched.
- **The contract's style** ([models.py](../../backend/app/models.py)):
  - The `Model` base uses `alias_generator=to_camel`, so `preview_url` becomes `previewUrl` in JSON.
  - Other `Observation` fields have no defaults, and the nullable `distance_km` on `SearchResult` is required but `float | None`.
  - The module docstring says it "mirrors frontend/src/types/observation.ts ... If you change one side, change the other."
- **The TypeScript side:** `Observation` in [observation.ts](../../frontend/src/types/observation.ts) has `id`, `sensor`, `archive`, `place`, `collectedOn`, `footprint`, `pixelSizeM`, `bands` and `wavelengthNm`. `SearchResult` adds `distanceKm: number | null`, which sets the "required but nullable" pattern.
- **The API's return type:** [main.py](../../backend/app/main.py) `search(...) -> list[SearchResult]`, so FastAPI serializes with the camelCase aliases.
- **The test that pins the JSON keys:** `WEBSITE_FIELDS` in [test_api.py lines 12–24](../../backend/tests/test_api.py) lists exactly 11 keys, and `test_results_have_the_websites_shape` asserts `set(result) == WEBSITE_FIELDS`. It will fail until `"previewUrl"` is added.
- **The unit test to extend:** `test_a_scene_record_becomes_an_observation` uses `cmr_answer("002")["items"][-1]` (`EMIT_L2A_RFL_002_20240325T223328`). `test_records_without_a_time_or_an_outline_are_skipped` already shows the deep-copy pattern (`copy.deepcopy(record)`, then delete keys). — [test_emit.py](../../backend/tests/test_emit.py)
- **What the fixtures contain** (read 2026-12-05):
  - v002: 3 records ([cmr_emitl2arfl_002.json](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)); v001: 6 records ([cmr_emitl2arfl_001.json](../../backend/tests/fixtures/cmr_emitl2arfl_001.json)).
  - Every record has exactly 2 `GET RELATED VISUALIZATION` entries, neither with `Subtype` or `MimeType`:
    - `{"URL": "https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.png", "Description": "Download EMIT_L2A_RFL_002_20240325T223352.png", "Type": "GET RELATED VISUALIZATION"}`
    - its twin `s3://lp-prod-public/EMITL2ARFL.002/…png` with "This link provides direct download access via S3 to the granule".
  - v001 records also list `EMIT_L2A_MASK_001_…nc` as a `GET DATA` file and `.dmrpp` sidecars; v002 records don't.
  - Each record's `DataGranule.ArchiveAndDistributionInformation` lists the `.png` with `SizeInBytes` (870,856 for `…223352` v002; 2,585,240 for v001 `…192219_2409313_009`).
- **The fixture's preview URL** is the expected value for test (a) in §6: `EMIT_L2A_RFL_002_20240325T223328` (the last v002 fixture record) has `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223328/EMIT_L2A_RFL_002_20240325T223328.png`. — fixture, read 2026-12-05

### Inferences
- **Contract change, Python** ([models.py](../../backend/app/models.py), class `Observation`, after `wavelength_nm`):
  ```python
  preview_url: str | None = Field(
      description="Public quick-look image the browser can show in <img>; null when the archive has none."
  )
  ```
  - **No default.** This matches the existing style and forces every future archive mapper to decide. Only `emit.py` builds an `Observation` today, so nothing else breaks.
  - If the owner prefers `default=None`, the JSON still always carries the key, because `model_dump` includes defaults.
- **Contract change, TypeScript** ([observation.ts](../../frontend/src/types/observation.ts), interface `Observation`): `/** Public quick-look image the browser can show in <img>; null when the archive has none. */ previewUrl: string | null`. Use required and nullable, not `?:`, to match `distanceKm`.
- **The extraction helper**, in [emit.py](../../backend/app/emit.py) next to `to_observation`. It is defensive so that a bad link never drops a scene:
  ```python
  def preview_url(umm: dict[str, Any]) -> str | None:
      """The scene's public quick-look PNG: its first https 'GET RELATED VISUALIZATION' link."""
      links = umm.get("RelatedUrls")
      if not isinstance(links, list):
          return None
      for link in links:
          if isinstance(link, dict) and link.get("Type") == "GET RELATED VISUALIZATION":
              url = link.get("URL")
              if isinstance(url, str) and url.startswith("https://"):
                  return url
      return None
  ```
  - **Call it after the `try` block** (`preview_url=preview_url(umm)` in the `Observation(...)` call), not inside it. Then a malformed `RelatedUrls` can't send the record down the `return None` path.
  - **Use `.get`, not `[...]`,** so a link without `URL` or `Type` can't raise.
  - **Don't build the URL from `GranuleUR`, and don't allow-list the host.** Both would turn a harmless LP DAAC move into missing previews. preview_plan.md §1 gives the same reasoning.
  - **Optional:** preferring `.png`/`.jpg` endings (preview_plan.md §1) adds nothing for EMIT, where 40/40 live and 9/9 fixture links are `.png`. It can wait for a second archive.
- **Fixtures:** no refresh. Five edge cases can be built inline from a deep copy (§6): no preview link, only the `s3://` link, `RelatedUrls` missing, `RelatedUrls` not a list, and a link without `URL`. Refreshing the fixtures would also change scene IDs, distances and orders pinned in `CLOSEST_FIRST` and `NEWEST_FIRST`: churn with no benefit.

### Gaps
- I did not run the backend test suite. The proposed code is not in the repository, so its behaviour under pytest is inferred, not observed.

## 2. Live check of RelatedUrls and the preview files: 20 v002 and 20 v001 granules

### Takeaway
All 40 sampled granules (2023, 2025 and 2026; latitudes −47° to +52°) had:
- exactly one `https://` and one `s3://` `GET RELATED VISUALIZATION` link, and no other image link;
- an HTTPS link equal to `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.<ver>/<GranuleUR>/<GranuleUR>.png`.

Every one answered with:
- `303` to a signed `d1nklfio7vscoe.cloudfront.net` URL, with `cache-control: private, max-age=3540`;
- then `206` (to my range request) with `content-type: image/png`;
- a total size equal to the record's `SizeInBytes`;
- **no** `Access-Control-*` or `Cross-Origin-Resource-Policy` header on either hop.

No granule lacked a preview. The images are 1242 px wide RGB PNGs. 33 of 40 are 1280 tall; long end-of-segment scenes are up to 2496 tall.

### Cited Findings
- **The samples** (checked 2026-12-05):
  - [v002 newest 10](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD&page_size=10&version=002&sort_key=-start_date): `EMIT_L2A_RFL_002_20261203T184956` … `20261202T071237`
  - [v002 June 2023](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD&page_size=10&version=002&sort_key=start_date&temporal=2023-06-15T00:00:00Z,2023-06-30T00:00:00Z): `20230616T052929` … `20230616T053626`
  - [v001 newest 10](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD&page_size=10&version=001&sort_key=-start_date): `…20260831T012520_2624301_059` … `…20260831T011715_2624301_050`
  - [v001 April 2025](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD&page_size=10&version=001&sort_key=start_date&temporal=2025-04-10T00:00:00Z,2025-04-30T00:00:00Z): `…20250410T055209_2510004_002` … `…055356_2510004_011`
- **Collection totals** from those answers' `hits`: v002 **177,231** and v001 249,563. On 2026-11-29 preview_plan.md recorded v002 166,690, so v002 grew by about 10,500 in 6 days, while v001 is unchanged.
- **RelatedUrls types per granule, the same in all 40:**

  | Type (Subtype) | Scheme | Per granule |
  |---|---|---|
  | `GET DATA` | https | 2 (v002: RFL, RFLUNCERT) / 3 (v001: + MASK) |
  | `GET DATA VIA DIRECT ACCESS` | s3 | 2 / 3 |
  | **`GET RELATED VISUALIZATION`** | **https** | **1** |
  | `GET RELATED VISUALIZATION` | s3 | 1 |
  | `EXTENDED METADATA` | https + s3 | 1 + 1 (`.cmr.json`) |
  | `USE SERVICE API` (`OPENDAP DATA`) | https | 1 |
  | `VIEW RELATED INFORMATION` | https | 1 (`/s3credentials`) |

  No visualization entry had `Subtype` or `MimeType`. The live v001 records had no `.dmrpp` entries, unlike the fixture records saved 2026-11-23. — the four CMR pages above
- **Pattern match:** 40/40 HTTPS links equal `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.{Version}/{GranuleUR}/{GranuleUR}.png`. — my check against `CollectionReference.Version` and `GranuleUR`
- **HTTP behaviour** (40/40, checked 2026-12-05):

  | Hop | Host | Status | Headers seen |
  |---|---|---|---|
  | 1 | `data.lpdaac.earthdatacloud.nasa.gov` | 303 | `location` = signed CloudFront URL; `cache-control: private, max-age=3540`; no `access-control-*` |
  | 2 | `d1nklfio7vscoe.cloudfront.net` | 206 to `Range: bytes=0-32` | `content-type: image/png`; `content-range: bytes 0-32/<total>`; `x-cache: Miss from cloudfront`; `last-modified` present; no `cache-control`, `access-control-*` or `cross-origin-resource-policy` |

  `<total>` equalled `SizeInBytes` in the record for 40/40. — e.g. [EMIT_L2A_RFL_002_20261203T184944.png](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20261203T184944/EMIT_L2A_RFL_002_20261203T184944.png)
- **`last-modified` dates:**
  - v002 2023 scenes: 2026-10-05, so files are rewritten when reprocessed;
  - v002 2026-12-02/03 scenes: 2026-12-04, so a preview is online about 1 day after collection;
  - v001 2025-04-10 scenes: 2025-04-10;
  - v001 2026-08-31 scenes: 2026-09-02.
- **Image header (IHDR) for all 40:** width 1242, bit depth 8, colour type 2 (RGB). Heights:
  - v002: 1280 ×16, 1440, 1952, 1984 and 2112;
  - v001: 1280 ×17, 1440, 1664 and 2496.
- **Long images match long outlines** (my calculation, flat-Earth distances):
  - v002 `20230616T053242`: 1242 × 2112 (height/width 1.70); P0–P3 is 134.3 km and P0–P1 81.1 km (ratio 1.66).
  - `20261203T184956`: 1.57 vs 1.54. `20261202T084816`: 1.60 vs 1.57. `20230616T052953`: 1.16 vs 1.14.
  - So in v002 the image height runs along P0–P3 and the width along P0–P1.
- **NASA says the same about long scenes:** "Each granule is approximately 75 kilometers (km) by 75 km nominal at the equator with some at the end of an orbit segment reaching 150 km in length." — [EMITL2AMASK v002 collection abstract, CMR](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2AMASK&provider=LPCLOUD)
- **Sizes** (from `content-range` totals):
  - v002: median 1,922,361 B; range 702,852 – 3,817,296 B; 39.8 MB for 20.
  - v001: median 2,411,418 B; range 84,460 – 5,709,627 B; 46.5 MB for 20.
  - All 40: median 2.05 MB, mean 2.16 MB.
- **A nearly empty preview:** the smallest, `EMIT_L2A_RFL_001_20250410T055356_2510004_011` (84,460 B, 1242 × 1664), has `CloudCover` 100. This matches preview_plan.md's note on tiny, nearly empty v001 previews.
- **Transparency:** the 3 v002 PNGs I decoded each have a 6-byte `tRNS` chunk of all zeros, so pure black (0,0,0) is transparent. None had any fully black pixels, so there was no no-data gap in these three. — my decode of the downloaded files
- **Browse images need no login:** NASA lists "Access to browse imagery (including full-resolution browse) and other portrayals of data" among uses that should not require Earthdata Login. — [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance) (quoted in preview_plan.md; not re-fetched today)

### Inferences
- **The claim holds:** "the preview is the one `https://` `GET RELATED VISUALIZATION` link, it is public, and an `<img>` can show it without CORS."
  - `<img>` without `crossorigin` does not need `Access-Control-Allow-Origin` (MDN, cited in preview_plan.md §2).
  - The missing CORS header means the browser can't read the pixels (no `<canvas>` work, no `fetch()`), so any client-side image processing is out.
- **Nothing to strip:** every granule has exactly one https candidate, so "first https link" and "only https link" are the same rule today. The `s3://` twin must still be skipped.
- **The front end must not assume 1280 rows.** About 1 in 6 previews (7/40) is taller. For the card, a fixed CSS box (for example `max-h-72`, `object-contain`) works for any height. If `width`/`height` attributes are kept for lazy loading, they should only set the aspect ratio (1242/1280 is fine as a placeholder because `object-contain` letterboxes). For the map overlay, the layer must use the image's `naturalWidth`/`naturalHeight` after load, not constants.
- **A `previewSize` field is not needed now.** CMR gives the file size in bytes but not the pixel size. The backend could guess the height from the P0–P3 / P0–P1 ratio (within about 3%), but nothing needs it until the overlay.
- **Freshness:** a new scene's preview shows up about a day after collection, and reprocessing rewrites files in place at the same URL. So the URL is stable and the image may change, which is harmless for a quick-look.

### Gaps
- **Sample size:** 40 granules is a small sample. preview_plan.md's 17,005-record metadata sample covers how often the link appears; this check adds liveness and headers for 40.
- **What I didn't check:** I did not test `HEAD` (I used tiny range GETs instead) or a real browser's handling of the 303. I did not test a `Referer` header.
- **How the 303 handles ranges:** the `206` shows CloudFront honours `Range`; whether browsers send ranges for `<img>` doesn't matter here.

## 3. What the preview shows (true colour?), whether a cloud-mask preview exists, and which cloud or quality metadata the site could show

### Takeaway
- **The reflectance preview is a natural-colour (red-green-blue) quick-look,** not a calibrated true-colour image. EMIT's pipeline makes it with GDAL from reflectance bands 35, 23 and 11, about 634, 545 and 455 nm by my calculation. Each band is stretched automatically for each scene (`-scale` without fixed values) with a 0.6 exponent, so colours and brightness are not comparable between scenes.
- **A separate cloud-mask preview does exist** in EMITL2AMASK (v002 and v003). It is a small (18–51 kB), greyscale, binary 1/255 PNG in the same sensor geometry, and its white fraction equals the scene's `CloudCover`. Linking it needs a second CMR query per search, so it is not part of the first step.
- **`CloudCover`** (an integer percentage) is on every RFL record and is the one quality number worth showing. The other attributes are solar angles, orbit and scene numbers, and software versions. There is no `QAStats` or `MeasuredParameters`.

### Cited Findings
- **How EMIT makes the reflectance quick-look** (`emit-main` repository, `emit_main/workflow/l2a_tasks.py`, lines 159–166; the file's last commit was 2026-08-25, `bccb67af`):
  - It sets `hdr["data ignore value"] = -9999`, with the comment "ensure that the tmp_rfl_path has a nodata value set, before we make the quicklook".
  - Then it runs `browse_cmd = ["gdal_translate", tmp_rfl_path, tmp_rfl_png_path, "-b", "35", "-b", "23", "-b", "11", "-ot", "Byte", "-scale", "-exponent", "0.6", "-of", "PNG", "-co", "ZLEVEL=9"]`.
  - The file is later renamed `{rfl_granule_ur}.png` and delivered as type `"browse"` (lines 424–523).
  - — [emit-main l2a_tasks.py](https://github.com/emit-sds/emit-main/blob/develop/emit_main/workflow/l2a_tasks.py) (raw file fetched 2026-12-05; the `develop` and `main` branches were byte-identical)
- **How EMIT makes the mask quick-look** (same file, lines 704–708): `["gdal_translate", tmp_maskTf_path, tmp_maskTf_png_path, "-b", "6", "-ot", "Byte", "-scale", "0", "1", "1", "255", ...]`. That is mask band 6, with 0 → 1 and 1 → 255. — [emit-main l2a_tasks.py](https://github.com/emit-sds/emit-main/blob/develop/emit_main/workflow/l2a_tasks.py)
- **EMIT's bands:** "285 bands with a spectral range of 381-2493 nanometers (nm) at a spectral resolution of ~7.5 nm." — [EMITL2ARFL collection metadata, CMR](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD)
- **The User Guide** calls the PNG "a quick look PNG file (Browse)" named `EMIT_L2A_RFL_<VVV>_<YYYYMMDDTHHMMSS>_<OOOOOOO>_<SSS>.png`, with no description of bands or stretch. — [EMITL2ARFL User Guide v1, Table 1-1](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/documents/EMITL2ARFL_User_Guide_v1.pdf) (17 pages; fetched 2026-12-05)
- **The collection-level browse link** in RFL v001/v002 and MASK v002/v003 is `GET RELATED VISUALIZATION`, Subtype `Thumbnail Image`, "Browse image for Earthdata Search". So Earthdata Search itself uses these PNGs. — [EMITL2ARFL collections](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD), [EMITL2AMASK collections](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2AMASK&provider=LPCLOUD)
- **What the image looks like:** north-up warps of three v002 previews around Maui, Molokai, Lanai, Kahoolawe and Oahu show green and brown land, dark blue sea and white clouds, as expected for natural colour. — my viewing of the warped files (§4)
- **EMITL2AMASK versions and status:**
  - v002 (`C3882545269-LPCLOUD`): "forward processing ended on August 31, 2026"; users "are encouraged to use" v003.
  - v003 (`C4279547358-LPCLOUD`): "five binary flag bands and two data bands", identifying "clouds, dense cirrus clouds, and water bodies".
  - Each granule has "one ... netCDF-4 file ... along with a corresponding browse image".
  - CMR counts (2026-12-05): v002 249,577 granules, v003 175,231, against 177,231 for RFL v002.
  - — [EMITL2AMASK collections, CMR](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2AMASK&provider=LPCLOUD); counts from the `CMR-Hits` header of [v003](https://cmr.earthdata.nasa.gov/search/granules.json?short_name=EMITL2AMASK&version=003&provider=LPCLOUD&page_size=0) and [v002](https://cmr.earthdata.nasa.gov/search/granules.json?short_name=EMITL2AMASK&version=002&provider=LPCLOUD&page_size=0)
- **Matching mask granules for two RFL scenes** (checked 2026-12-05):
  - `EMIT_L2A_MASK_003_20261203T184944` (`CloudCover` 17; PNG 51,439 B)
  - `EMIT_L2A_MASK_003_20240608T181211` (`CloudCover` 2; PNG 19,545 B)
  - `EMIT_L2A_MASK_002_20240608T181211_2416012_002` (`CloudCover` 2; PNG 18,543 B)
  - The v003 names reuse the RFL v002 timestamp, and the v002 names follow the RFL v001 naming with orbit and scene numbers. Preview links are `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2AMASK.003/<GranuleUR>/<GranuleUR>.png`, plus an `s3://` twin.
  - — [mask granule search](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2AMASK&provider=LPCLOUD&readable_granule_name=*20261203T184944*&readable_granule_name=*20240608T181211*&options%5Breadable_granule_name%5D%5Bpattern%5D=true&page_size=10)
- **The mask PNGs** (my decode):
  - 1242 × 1280, 8-bit greyscale, with `tRNS` making 0 transparent.
  - Pixel values are only 1 and 255.
  - The share of 255 pixels is 1.93% for `…20240608T181211` (`CloudCover` 2) and 16.8% for `…20261203T184944` (`CloudCover` 17).
  - Like the RFL previews, they answered 303 → CloudFront 200 `image/png` with no `access-control-*` headers.
- **Metadata in the RFL records** (40 live + 9 fixture, the same keys in all):
  - UMM-G top-level keys: `AdditionalAttributes`, `CloudCover`, `CollectionReference`, `DataGranule`, `GranuleUR`, `MetadataSpecification`, `PGEVersionClass`, `Platforms`, `ProviderDates`, `RelatedUrls`, `SpatialExtent`, `TemporalExtent`.
  - `AdditionalAttributes` names: `SOFTWARE_BUILD_VERSION`, `SOFTWARE_DELIVERY_VERSION`, `Identifier_product_doi_authority`, `Identifier_product_doi`, `ORBIT`, `ORBIT_SEGMENT`, `SCENE`, `SOLAR_ZENITH`, `SOLAR_AZIMUTH`.
  - `CloudCover` is an integer from 0 to 100 (values seen: 0, 1, 2, 3, 5, 8, 11, 15, 17, 43, 58, 66, 87, 95, 99, 100, …).
  - `DataGranule.DayNightFlag` = `Day` in all 40.
  - — the four sample pages in §2

### Inferences
- **Calling it "true colour" would overstate it.** It is natural colour, roughly red, green and blue, from reflectance with a scene-by-scene stretch. A caption such as "Colour quick-look (red, green, blue bands); brightness is stretched per scene" is accurate.
  - The stretch explains why a cloudy or ocean scene can look washed out or very dark next to a desert scene.
  - My reading of GDAL is that `-scale` with no values takes the band's minimum and maximum. I did not re-read GDAL's documentation (see Gaps).
- **The 1:1 match of CloudCover and the mask's white share** (2 vs 1.93%, 17 vs 16.8%) strongly suggests the RFL `CloudCover` is computed from this mask band. So showing `CloudCover` as text gives the same information as the mask image, at no cost.
- **A mask preview is a later, separate step.** For each search it would need:
  - a third CMR query (EMITL2AMASK v003, plus v002 for scenes only in RFL v001), with matching by timestamp;
  - an extra field such as `maskPreviewUrl`;
  - and possibly no match: MASK v003 has about 2,000 fewer granules than RFL v002.

  Building the URL from the `GranuleUR` instead would be guesswork. That is not worth it while `CloudCover` is already in hand. Name it to the owner as a possible later addition.
- **`cloudCoverPct: number | null` would be the smallest useful companion field.** It comes from `umm.get("CloudCover")` and is null when missing or not a number. It is a separate addition (it was not asked for), so it should be named to the owner rather than folded into the preview step. Another researcher covers cloud physics; this note only shows the metadata is there.

### Gaps
- **The 634/545/455 nm figures** are my estimate from "381–2493 nm, 285 bands" (an even spacing of about 7.44 nm). I did not read the exact wavelength table (it is in the netCDF files, which need a login).
- **GDAL's documentation** for `gdal_translate -scale` without values was not re-fetched. That this means "per-band min/max" is from my knowledge of GDAL.
- **Which mask band is band 6** in v003 (cloud? the aggregate "SpecTf" cloud flag?) is not confirmed. I did not read the mask ATBD or User Guide.
- **I did not confirm that `CloudCover` is defined as this mask's share in documentation.** The match rests on two scenes.

## 4. The corner rule, re-checked on real v002 granules, and what the front end would need

### Takeaway
The rule held on three new v002 scenes (Hawaii, landmarks checked by eye):
- **If P0→P3 points east, the image corners are TL = P0, TR = P1, BL = P3; otherwise TL = P3, TR = P2, BL = P0.**
- **The scenes:** one "against" (P0→P3 west, 1242 × 1280), one "with" (P0→P3 east, 1242 × 1280) and one **long** "against" scene (1242 × 2112). In each, the opposite assignment put the islands in clearly wrong places.
- **All 20 v002 outlines** in §2 followed the "against" case, and 3 of 60 Hawaii outlines the "with" case.

The front end would need `previewCorners` (three positions) plus the image's natural size read at load time. That belongs in a later step. **The smallest first step is `previewUrl` alone**, shown as a card thumbnail in sensor orientation.

### Cited Findings
- **The three scenes** (outlines from [the Hawaii CMR page](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=60&sort_key=-start_date&circle=-157.0,20.8,60000), checked 2026-12-05; each PNG warped north-up at 200 m per pixel with an affine map from the three corners):

  | Scene | Image | P0→P3 | Rule result | What I saw |
  |---|---|---|---|---|
  | [EMIT_L2A_RFL_002_20261203T184944](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20261203T184944/EMIT_L2A_RFL_002_20261203T184944.png) (`CloudCover` 17) | 1242 × 1280 | (−156.221, 21.044) → (−156.716, 20.47): south-west | TL=P3, TR=P2, BL=P0 | **Right:** Molokai runs east–west at the top; Lanai is round, with the Lanai City marker on it; West Maui to the east with the Lahaina marker on its west coast. With TL=P0 instead, Molokai runs north–south: wrong. |
  | [EMIT_L2A_RFL_002_20240608T181211](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240608T181211/EMIT_L2A_RFL_002_20240608T181211.png) (`CloudCover` 2) | 1242 × 1280 | (−157.053, 20.449) → (−156.563, 21.027): north-east | TL=P0, TR=P1, BL=P3 | **Right:** Maui's isthmus with the Kahului marker on the north shore; Lahaina on West Maui's west coast; Kahoolawe with its marker on it; the Molokini marker between them. With TL=P3, the land lands in the sea and Kahoolawe is far from its marker: wrong. |
  | [EMIT_L2A_RFL_002_20250414T012934](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20250414T012934/EMIT_L2A_RFL_002_20250414T012934.png) (`CloudCover` 8) | **1242 × 2112** | (−157.46, 20.023) → (−158.272, 20.97): north-west | TL=P3, TR=P2, BL=P0 | **Right:** Oahu's south-east corner in the scene's north corner, with the Diamond Head and Makapuu markers on its coast. With TL=P0, Oahu appears at the opposite (south-east) corner: wrong. |

  The landmark coordinates are approximate values for well-known places (Lanai City −156.92, 20.83; Lahaina −156.68, 20.88; Kahului −156.47, 20.89; Kahoolawe −156.61, 20.55; Molokini −156.496, 20.633; Diamond Head −157.805, 21.262; Makapuu −157.65, 21.31), from general knowledge. — my warps, in `…/scratchpad/preview_check/out/`
- **Rule classes in the samples:**
  - all 20 v002 outlines in §2 are "against" (TL=P3);
  - in the Hawaii page, 57 of 60 are "against";
  - the "with" scenes are `20260920T002559/611/623` (one orbit) and `20240608T181159/211/223` (another orbit). The list shows 6 such entries in total: 2 orbits of 3.

  This fits preview_plan.md's "about 8% with". — [Hawaii CMR page](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=60&sort_key=-start_date&circle=-157.0,20.8,60000)
- **v002 outline geometry in the §2 sample** (my calculation):
  - P0–P1 (across track) 80.9–81.3 km for all 20.
  - P0–P3 (along track) 81.3–82.1 km for 16 normal scenes, and 92.3, 125.0, 127.0 and 134.3 km for the four long ones.
  - Fourth-corner misfit of a parallelogram fit: 0.14–2.19 km. The largest (2.19 km) is the 134 km scene `20230616T053242`, and the June 2023 scenes at 49–51° N all have 1.06–1.35 km.
- **v001 outlines in the same sample:**
  - misfit 0.00 km (exact parallelograms), and P0→P3 always points east;
  - but P0–P1 is the **long** edge (163.1 km) for the 1242 × 2496 scene `…20260831T011826_2624301_056`, while P0–P3 is the long edge for the 1242 × 1664 scene `…20250410T055356_2510004_011`.

  So v001's corner order isn't tied to the image axes. This supports preview_plan.md's "never place v001 previews on the map".
- **The current map and card don't use previews yet.** The card shows "Preview not available yet" in a slot ([ObservationCard.tsx line 79](../../frontend/src/components/ObservationCard.tsx)), and the `Details` doc comment says "a slot for the preview" (line 62).

### Inferences
- **The rule is re-confirmed** for both classes and, new here, for a long scene. The affine map from three corners scales correctly to any image height, as long as the overlay uses the image's real height.
- **Changes needed to preview_plan.md's `preview_corners` checks (step 5):**
  - Across-track edge P0–P1: about 70–95 km (seen: 80.9–81.3 km).
  - Along-track edge P0–P3: about 70–160 km, since NASA says up to 150 km and I saw 134 km.
  - Misfit: relative, for example under 3% of the longer edge (2.19 km of 134 km is 1.6%), or a fixed 3 km.
  - With the old 70–95 km and 2 km limits, the long scenes (about 4 of 20 here) would get `previewCorners = null` and no overlay, although they are placeable.
- **What the overlay step needs:**
  - `previewCorners: readonly [topLeft: Position, topRight: Position, bottomLeft: Position] | null` (computed by the backend; `null` for v001 and for odd shapes);
  - the image's `naturalWidth`/`naturalHeight` from the loaded `<img>`, not constants.

  It belongs in a **later** step: the thumbnail is useful without it, and the overlay needs the hand-written Leaflet layer (preview_plan.md §3).
- **The smallest first step:** backend `previewUrl` plus fixture-based tests, then the TypeScript field. Then (front end, outside this note) the expanded-card thumbnail, captioned "sensor orientation, not north-up".

### Gaps
- **Coverage of the eye checks:** only 3 new scenes, all near 20–21° N. The rule was re-checked by eye only for one "with" orbit; preview_plan.md covers −36° to +37°. No scene above 37° N or below −36° S has been checked against landmarks. The geometry for the 49–51° N June 2023 scenes is consistent, but I didn't check them by eye.
- **The extra misfit** (about 1.1–1.35 km) in the June 2023 high-latitude scenes is unexplained. It may be Earth-curvature error in my flat-Earth calculation over about 80 km at about 50°, or real. I did not check it.
- **The two mirrored-looking classes:** this check did not settle why they exist (preview_plan.md's explanation is unconfirmed).

## 5. Proxy and cache the previews in the backend, or let the browser load them from NASA?

### Takeaway
**Let the browser load them directly from NASA.**
- The backend should only copy the stable `https://data.lpdaac…png` URL out of CMR's JSON and never fetch it.
- `<img>` needs no CORS. The 1-hour signed CloudFront URL is fetched fresh by the browser on each load, so it never expires in the site's data.
- Previews load one at a time (on expand), at about 2 MB each, which is cheap for the user and costs the backend nothing.
- A proxy makes sense only for a later feature: small thumbnails on every card, pixel access (canvas), or hiding the user's IP from NASA and AWS.

### Cited Findings
- **The redirect:** 40/40 previews 303 to `d1nklfio7vscoe.cloudfront.net` with `cache-control: private, max-age=3540`. The CloudFront hop sends no `cache-control` and no CORS headers (§2). preview_plan.md (2026-11-29) found the signed URL's `Expires` = response `Date` + 3,600 s. — [example preview](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240608T181211/EMIT_L2A_RFL_002_20240608T181211.png)
- **Sizes:** median 2.05 MB, up to 5.7 MB (§2). For 100 results that is about 200–215 MB if all were loaded or proxied.
- **The backend today** makes only CMR requests, with one shared `httpx2.AsyncClient(headers={"Client-Id": CLIENT_ID}, timeout=20)`, `CLIENT_ID = "emit-search-backend"`. — [main.py lines 22, 30](../../backend/app/main.py)
- **Tests are offline:** `FakeCmr` serves the saved records through `httpx2.MockTransport`. — [fake_nasa.py](../../backend/tests/fake_nasa.py)
- **The card loads only when expanded:** it renders `Details` only when selected (preview_plan.md §2, citing [ObservationCard.tsx](../../frontend/src/components/ObservationCard.tsx)).
- **Rate limits:** I found no published LP DAAC limit for anonymous browse-image downloads.
  - An Earthdata Forum thread asking for LP DAAC rate-limit specifications got only "If you are experiencing any data access or download bottlenecks, please let us know" (LP DAAC, 2023-03-02). **[pre-2025]** — [Earthdata Forum, "Rate limit specifications for LP DAAC"](https://forum.earthdata.nasa.gov/viewtopic.php?p=13610)
  - A newer thread reports possible throttling under parallel HTTPS downloads of HLS files; I did not open it. — [Earthdata Forum](https://forum.earthdata.nasa.gov/viewtopic.php?p=24762)

### Inferences
**Comparison**

| | Direct `<img>` (recommended now) | Backend proxy with cache |
|---|---|---|
| Backend code | None beyond copying a string | New endpoint, streaming or resizing, cache storage, cache expiry, and probably Pillow for thumbnails |
| Bandwidth and storage on our side | 0 | About 2 MB per view; up to about 200 MB per 100-result search if prefetched |
| NASA load and rate limits | Spread across users' IPs; one image per expand | All users' traffic from one server IP, the pattern most likely to meet throttling (no published limit) |
| Signed URL expiry | No issue: the browser follows the 303 each time | The proxy must follow the 303 and must not cache the signed URL |
| Offline tests | Unaffected: no image requests | Need a fake for image downloads too |
| Privacy | The user's browser contacts NASA and CloudFront (IP, user agent, maybe Referer) | Hidden behind our server |
| Pixel access (canvas, re-stretch) | Impossible: no CORS | Possible |
| Small thumbnails on collapsed cards | Not practical: about 2 MB each × 100 | Possible: resize to about 256 px, roughly tens of kB |

- **Recommendation:**
  - Load directly.
  - Mention in the site's privacy text that opening a preview loads an image from NASA (and Amazon CloudFront).
  - Add a test that no `previewUrl` contains `cloudfront` or `Signature=`.
  - Revisit a proxy only if the owner wants collapsed-card thumbnails or client-side image processing; that would be a named addition.
- **Frontend caching:** the 303 is `private, max-age=3540` and CloudFront sends no `cache-control`. So re-opening the same card within an hour may reuse the redirect, but the image itself may be fetched again. That is acceptable for one image per expand.

### Gaps
- **Browser behaviour:** I watched no real browser's caching of the 303 and the CloudFront response.
- **Rate limits:** there is no official LP DAAC statement on rate or egress limits for third-party sites embedding browse images.

## 6. The build workflow: exact backend, contract, test and README changes, in order, with acceptance checks

### Takeaway
Four small steps for this "show the preview" stage on the data side:
- **(1)** backend field and extraction, with tests;
- **(2)** API-level test and docs;
- **(3)** the TypeScript mirror;
- **(4)** a live smoke check.

No fixture refresh and no new dependency. The front-end thumbnail follows (preview_plan.md §2), with one correction: don't assume 1280 rows.

`previewCorners`, a mask preview and `cloudCoverPct` are separate later steps, to be named to the owner.

### Cited Findings
- **Test layout:** `pytest` with `testpaths = tests`; run with `.venv/bin/python -m pytest` from `backend/`. — [backend/README.md](../../backend/README.md), [pytest.ini](../../backend/pytest.ini)
- **`backend/README.md` today:**
  - "The search" section lists the backend's behaviours (two versions, 100 scenes, exact radius, instrument properties, no place names, other sensors, 502).
  - The Structure section says "fixtures/ # real CMR answers, cut down to six scenes".
  - It says nothing about previews. — [backend/README.md](../../backend/README.md)
- **Root `README.md` today:**
  - "the preview slot on each result is a placeholder for now" (line 35);
  - "- [ ] Previews from the archives' browse images" (line 43);
  - "A later goal is simple previews…" (line 25). — [README.md](../../README.md)
- **`frontend/README.md` line 54** describes `searchObservations`, the `SearchResult[]` shape, and "change the two together". — [frontend/README.md](../../frontend/README.md)
- **Stale version note:** the `emit.py` docstring and backend README say v002 "lacked most of 2025 and January to July 2026" (November 2026). The Hawaii page on 2026-12-05 returned v002 scenes from February, March, April and May 2025 and from August–December 2026. — [emit.py lines 5–10](../../backend/app/emit.py), [Hawaii CMR page](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=60&sort_key=-start_date&circle=-157.0,20.8,60000)

### Inferences
**Step 1: backend field and extraction** (files: `backend/app/models.py`, `backend/app/emit.py`, `backend/tests/test_emit.py`)
1. `models.py`: add `preview_url: str | None = Field(description=…)` to `Observation` (§1).
2. `emit.py`:
   - add `preview_url(umm)` (§1);
   - in `to_observation`, pass `preview_url=preview_url(umm)` to `Observation(...)`, outside the `try`;
   - optionally add a docstring line: "The preview link is copied, never fetched".
3. `test_emit.py`:
   - (a) In `test_a_scene_record_becomes_an_observation`, add `assert observation.preview_url == "https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223328/EMIT_L2A_RFL_002_20240325T223328.png"`.
   - (b) New test: every fixture record in both versions (9) gives a preview URL that starts with `https://`, ends with `/<GranuleUR>.png` and contains `/EMITL2ARFL.<version>/`.
   - (c) New parametrized test on deep copies of `cmr_answer("002")["items"][0]`. Each case gives `preview_url is None`, and the record **still** becomes an Observation (`to_observation(...)` is not `None`). The cases:
     - every `GET RELATED VISUALIZATION` entry removed;
     - only the `s3://` entry kept;
     - `RelatedUrls` deleted;
     - `RelatedUrls = "not a list"`;
     - a visualization entry without `URL`;
     - a visualization URL starting with `http://`.
   - (d) Optional: if the `https` entry comes after the `s3` one, the `https` one is still chosen.
   - **Acceptance:** `.venv/bin/python -m pytest` passes. `test_api.py::test_results_have_the_websites_shape` fails until step 2, which is expected; doing steps 1 and 2 in one change avoids a red commit.

**Step 2: API test and backend docs** (files: `backend/tests/test_api.py`, `backend/README.md`)
1. Add `"previewUrl"` to `WEBSITE_FIELDS`.
2. In `test_results_have_the_websites_shape`, assert `result["previewUrl"] == "https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223340/EMIT_L2A_RFL_002_20240325T223340.png"`. That is the first result, scene `…223340`, which is in the v002 fixture.
3. New test: for `search(api_with, cmr, {})`, every result has a `previewUrl` string, none contains `"cloudfront"` or `"Signature="`, and every v001 result (`id` containing `_001_`) links under `EMITL2ARFL.001`.
4. New test: the fake CMR saw only CMR requests. `cmr.requests` all have `url.path == "/search/granules.umm_json"`. This proves the backend never fetches previews.
5. `backend/README.md`, in "The search", add one bullet: "**Previews.** Each result's `previewUrl` is the scene's public quick-look PNG, copied from the record's `GET RELATED VISUALIZATION` link (`null` if there is none). The backend never downloads it; the browser loads it straight from NASA, without a login."
6. **Acceptance:** the full pytest run is green. `curl -s -X POST localhost:8000/api/search -H 'content-type: application/json' -d '{"location":{"lat":37.52,"lon":-117.23},"radiusKm":50}'` shows a `previewUrl` on every result.

**Step 3: TypeScript mirror** (files: `frontend/src/types/observation.ts`, `frontend/README.md`)
1. Add `previewUrl: string | null` with the doc comment (§1).
2. `frontend/README.md` line 54: optionally add "Each result carries `previewUrl`, a public quick-look image the browser loads straight from NASA."
3. **Acceptance:** `npm run build` (`tsc -b` and `vite build`) and `npm run lint` pass. Nothing reads the field yet.

**Step 4: live smoke check** (no code)
1. Run the backend against live CMR, search Hawaii (`{"location":{"lat":20.8,"lon":-157.0},"radiusKm":60}`), and pick 3 `previewUrl`s.
2. `curl -sI -A generic/1.0 <url>` should give `303` to `cloudfront.net`; following it should give `200 image/png`.
3. **Acceptance:** all 3 answer; none of the API JSON contains `cloudfront`.

**Then, outside this note's scope, in order:**
- **(5) Card thumbnail** (preview_plan.md §2), changed so it doesn't assume the image height:
  - a fixed CSS box (`max-h-72`, `object-contain`, neutral background);
  - caption "Colour quick-look (red, green, blue bands), in sensor orientation, not north-up; brightness stretched per scene";
  - a `null` fallback and an `onError` fallback.
- **(6) `previewCorners`** with the widened checks (§4):
  - unit tests (a)–(f) from preview_plan.md §5;
  - (g) the long Oahu scene `EMIT_L2A_RFL_002_20250414T012934`, outline `[(-157.46, 20.023), (-156.905, 20.549), (-157.717, 21.499), (-158.272, 20.97)]`, gives `(P3, P2, P0) = ((-158.272, 20.97), (-157.717, 21.499), (-157.46, 20.023))` and not `None`;
  - (h) the "with" Maui scene `EMIT_L2A_RFL_002_20240608T181211`, outline `[(-157.053, 20.449), (-156.434, 20.0), (-155.944, 20.576), (-156.563, 21.027)]` (rounded to 3 decimals here), gives `(P0, P1, P3)`;
  - take the exact 4-decimal values from CMR when writing the test.
- **(7) Map overlay** using `naturalWidth`/`naturalHeight`.
- **Optional, to name to the owner:** `cloudCoverPct` from `CloudCover`; a mask preview from EMITL2AMASK v003 (an extra CMR query); a proxy for small thumbnails.

**Edge cases the steps cover, and how**

| Case | Seen live? | Handling |
|---|---|---|
| No visualization link | 0/40 live, 0/17,005 earlier | `previewUrl: null`, scene kept (test 1c) |
| Only an `s3://` link | not seen | `null` (test 1c) |
| Malformed `RelatedUrls` | not seen | `null`, scene kept (test 1c) |
| The signed CloudFront URL leaking into JSON | impossible by design | Test 2.3 |
| Long images (1440–2496 rows) | 7/40 | The front end doesn't hard-code the height; corner checks widened |
| Nearly empty previews (`CloudCover` 100, 84 kB) | 1/40 (v001) | Front end: neutral background; optionally show cloud cover |
| Black pixels transparent (`tRNS`) | 3/3 decoded | Front end: neutral background |
| Preview rewritten at the same URL on reprocessing | yes (`last-modified` 2026-10-05 on 2023 scenes) | Harmless; nothing cached on our side |
| v001 scene | 20/40 | URL shown in the card; no overlay later (`previewCorners: null`) |

### Gaps
- **Not run:** I did not run any of the proposed tests or builds (no code changes allowed). The expected strings come from the fixtures read on 2026-12-05.
- **Hawaii smoke check:** that the step 4 search returns v002 scenes depends on live CMR at that time. The fixture-based tests don't.
