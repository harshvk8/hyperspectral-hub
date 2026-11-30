# Getting a small part of one EMIT L2A reflectance scene on demand (pixel spectrum, small area, colour picture)

Researched 2026-11-24. Two kinds of evidence are used. "Measured" means a test run on 2026-11-24 from the project's Mac, outside AWS, using h5py 3.16.0, fsspec 2026.4.0, aiohttp 3.14.1 and numpy 2.4.6 from the machine's existing Anaconda install. Nothing was installed. The test read only byte ranges of a public, no-login, third-party copy of a v001 RFL file on GitHub Releases. It also read small public NASA files (DMR++ sidecars, browse PNGs) and public CMR, Harmony and AppEEARS metadata endpoints. No NASA token was used, no `.env` file was opened, and no NASA data file was downloaded. Sources marked "(search summary)" were seen only as search-result summaries, not opened.

## 1. What is inside an EMIT L2A RFL file (v002, and how it differs from v001)?

### Takeaway
Each scene is a swath (sensor-geometry) NetCDF4/HDF5 file. It holds `reflectance` (downtrack 1280 × crosstrack 1242 × bands 285, float32), a `sensor_band_parameters` group (`wavelengths`, `fwhm`, `good_wavelengths`) and a `location` group (`lat`, `lon`, `elev`, plus the `glt_x`/`glt_y` lookup table on a north-up EPSG:4326 grid).

In v001, measured and confirmed by NASA's own DMR++, `reflectance` is stored as one contiguous, uncompressed, band-interleaved-by-pixel block of 1,812,326,400 bytes. Only the small GLT is chunked and compressed. Each pixel's 285-band spectrum is therefore 1,140 consecutive bytes.

v002 (released 2026-09-17) changes the contents:
- the masks moved to a separate EMITL2AMASK v003 product;
- `aerosol_optical_thickness` and `water_vapor` were added as float64 variables;
- the GLT fill value is 0;
- orbit and scene numbers were dropped from file names.

Its file sizes imply the reflectance is still uncompressed, but v002's HDF5 chunking could not be checked without a login.

### Cited Findings
**Files per scene and sizes (real CMR records saved 2026-11-23)**
- v002 scene `EMIT_L2A_RFL_002_20240325T223352` (produced 2026-10-24, PGE emit-sds-l2a v2.0.3, build 020004) lists:
  - `EMIT_L2A_RFL_002_20240325T223352.nc`: 1,876,553,203 bytes
  - `EMIT_L2A_RFLUNCERT_002_20240325T223352.nc`: 1,851,112,622 bytes
  - `.png`: 870,856 bytes

  The second v002 scene (`…T223340`) is 1,876,560,138 B (RFL), 1,851,119,557 B (RFLUNCERT) and 2,190,911 B (PNG). The v002 records list no MASK file and no DMR++ files. — [fixture cmr_emitl2arfl_002.json](../../backend/tests/fixtures/cmr_emitl2arfl_002.json) (from [CMR granules.umm_json](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD))
- v001 scene `EMIT_L2A_RFL_001_20240402T192219_2409313_009` (PGE v1.3.3, build 010618) lists:
  - RFL: 1,851,088,172 B
  - RFLUNCERT: 1,851,088,184 B
  - MASK: 49,940,453 B
  - PNG: 2,585,240 B
  - a `.nc.dmrpp` sidecar for each `.nc`. The RFL one is in `lp-prod-protected`; the MASK and RFLUNCERT ones are in the public `lp-prod-public` bucket.

  A second v001 scene is 1,851,034,436 B (RFL), 1,851,034,448 B (RFLUNCERT), 46,716,110 B (MASK) and 206,948 B (PNG). — [fixture cmr_emitl2arfl_001.json](../../backend/tests/fixtures/cmr_emitl2arfl_001.json)
- Each granule record, in both versions, also links four more things:
  - an OPeNDAP URL (`https://opendap.earthdata.nasa.gov/collections/<collection>/granules/<GranuleUR>`)
  - S3 URLs (`s3://lp-prod-protected/EMITL2ARFL.00x/<granule>/<file>.nc`)
  - the `https://data.lpdaac.earthdatacloud.nasa.gov/s3credentials` endpoint
  - a protected `.cmr.json` extended-metadata file

  — [fixture cmr_emitl2arfl_002.json](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)
- **Contradiction with the brief:** the brief says a v002 RFL file is "about 2.5 GB". The real v002 records show about 1.88 GB (1,876,553,203 B = 1.75 GiB) for standard scenes. Larger files do exist:
  - CMR's v001 variable record gives the down-track dimension as "Down-track; may have up to 2559 rows to prevent small scenes" (normally 1280). — [CMR UMM-Var for EMITL2ARFL v001](https://cmr.earthdata.nasa.gov/search/variables.umm_json?concept_id=V3204053518-LPCLOUD)
  - The L3 guide says the "last scene in a segment is 1280–2560 lines". — [EMITL3RFL User Guide (2026-09-21)](https://github.com/emit-sds/emit-sds-l3rfl/blob/develop/docs/EMITL3RFL_User_Guide.md)
  - NASA's v002 page says granules are "about 75 km × 75 km at the equator, with some reaching about 150 km". It also gives "Dataset size: 3.8 GB" and "157,021" granules (page updated 2026-11-23). — [Earthdata catalog, EMITL2ARFL v002](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-002)

**Variables listed by CMR (official UMM-Var records, fetched 2026-11-24)**
- **v002 (12 variables):**
  - `reflectance` float32, fill -9999 ("Reflectance, Multiband Array")
  - `reflectance_uncertainty` float32 (in the RFLUNCERT file)
  - `wavelengths` float32 (nm), `fwhm` float32 (nm), `good_wavelengths` uint8, fill 241
  - `lat`, `lon` float64 (degrees), `elev` float64 (m)
  - `glt_x` int32, fill 0 ("GLT cross-track lookup"); `glt_y` int32, fill 0 ("GLT down-track lookup")
  - `aerosol_optical_thickness` float64, fill -9999 ("Optical thickness … due to ambient aerosol particles at 550 nm")
  - `water_vapor` float64, g/cm², fill -9999

  CMR's v002 records give no dimension sizes or group paths. — [Harmony capabilities listing these CMR variables](https://harmony.earthdata.nasa.gov/capabilities?collectionId=C4079844428-LPCLOUD); [CMR UMM-Var example V4314648052-LPCLOUD](https://cmr.earthdata.nasa.gov/search/concepts/V4314648052-LPCLOUD)
- **v001 (13 variables):**
  - `band_mask`, `elev`, `fwhm`, `glt_x`, `glt_y` (fill listed as both -9999 and 0), `good_wavelengths`, `lat`, `lon`, `mask`, `mask_bands`, `wavelengths`
  - `reflectance` and `reflectance_uncertainty`, float32, with dimensions Cross-track 1242, Down-track 1280 (up to 2559) and Bands 285

  — [CMR UMM-Var for EMITL2ARFL v001](https://cmr.earthdata.nasa.gov/search/variables.umm_json?concept_id=V3204053518-LPCLOUD)
- **EMITL2AMASK v003 (8 variables):** `mask` float32, `band_mask` uint8, `mask_bands` string, and `lat`, `lon`, `elev`, `glt_x`, `glt_y`. — [CMR UMM-Var for EMITL2AMASK v003](https://cmr.earthdata.nasa.gov/search/concepts/V4314648108-LPCLOUD)

**Measured HDF5 layout of a v001 RFL file**

The file is `EMIT_L2A_RFL_001_20240404T161230_2409511_009.nc`, 1,850,995,479 B, read with h5py over HTTPS Range requests.
- `reflectance`:
  - shape (1280, 1242, 285), float32, `_FillValue` -9999, long_name "Surface Reflectance", units "unitless"
  - **chunks = None (contiguous), compression = None, shuffle = False**
  - stored as one 1,812,326,400-byte block starting at byte **38,669,079**

  — [public copy on GitHub Releases](https://github.com/opengeos/datasets/releases/download/netcdf/EMIT_L2A_RFL_001_20240404T161230_2409511_009.nc) (measured)
- `location/lon`, `lat` and `elev`: float64 (1280, 1242), contiguous and uncompressed, 12,718,080 B each, at bytes 20,991, 12,740,117 and 25,459,009. — same (measured)
- `location/glt_x` ("GLT Sample Lookup") and `location/glt_y` ("GLT Line Lookup"):
  - int32 on the (ortho_y 1894, ortho_x 2227) grid
  - chunks (632, 743), gzip level 9 + shuffle
  - 252,470 B and 231,463 B stored
  - `_FillValue` attribute -9999, units "pixel location"

  — same (measured)
- `sensor_band_parameters`:
  - `wavelengths` float32 (285): 1,140 B at byte 16,246; 381.006 to 2492.924 nm
  - `fwhm` float32 (285) at byte 18,058
  - `good_wavelengths` uint8 (285) at byte 19,914, fill 241, long_name "Wavelengths where reflectance is useable: 1 = good data, 0 = bad data"; 244 of 285 bands flagged good in this file

  `bands`, `crosstrack`, `downtrack`, `ortho_x` and `ortho_y` are dimension-only variables with no stored data. — same (measured)
- Root attributes include:
  - `geotransform` = [-90.5384668072872, 0.000542232520256367, -0.0, 30.3663240777996, -0.0, -0.000542232520256367] (GDAL order, degrees)
  - `spatial_ref` (WGS 84 / EPSG:4326 WKT)
  - `northernmost_latitude`, `southernmost_latitude`, `easternmost_longitude`, `westernmost_longitude`
  - `flight_line` (`emit20240404t161230_o09511_s001`), `product_version` ("V001"), `ncei_template_version` ("NCEI_NetCDF_Swath_Template_v2.0"), `time_coverage_start`/`_end`, `software_build_version`, `crosstrack_orientation`, `spatialResolution`

  — same (measured)

**NASA's own chunk maps (public DMR++ sidecars for a v001 scene, DMR++ version 3.21.0-388)**
- `reflectance_uncertainty` (RFLUNCERT file) has the same layout: one contiguous chunk, `offset="38761784" nBytes="1812326400"`, `byteOrder="LE"`, no compression. Its GLT is on a (1884, 2397) grid with chunks (628, 799), `compressionType="shuffle deflate" deflateLevel="9"`, 9 chunks per array, 259,713 B and 316,913 B. — [RFLUNCERT DMR++ (public)](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.001/EMIT_L2A_RFL_001_20240402T192219_2409313_009/EMIT_L2A_RFLUNCERT_001_20240402T192219_2409313_009.nc.dmrpp)
- v001 MASK file:
  - `mask` float32 (1280, 1242, 8), chunks (427, 414, 2), shuffle+deflate 9, 36 chunks, 10,433,944 B in total
  - `band_mask` uint8 (1280, 1242, 36 packed bytes), chunks (427, 414, 12), 27 chunks, 739,171 B
  - `sensor_band_parameters/mask_bands` (8 strings)

  — [MASK DMR++ (public)](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.001/EMIT_L2A_RFL_001_20240402T192219_2409313_009/EMIT_L2A_MASK_001_20240402T192219_2409313_009.nc.dmrpp)
- The RFL DMR++ is not in the public bucket (404). Guessed public paths for v002 RFL and RFLUNCERT DMR++ also return 404 (measured 2026-11-24). — [fixture cmr_emitl2arfl_001.json](../../backend/tests/fixtures/cmr_emitl2arfl_001.json)

**How the GLT maps the swath onto a north-up grid**
- NASA describes the GLTs as "orthorectified images that provide relative x- and y-reference locations from the raw scene". `glt_x` is cross-track (valid 1–1242) and `glt_y` is down-track (valid 1–2560), both int32 with fill 0. — [Earthdata catalog, EMITL2ARFL v002](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-002)
- In LP DAAC's `emit_tools.py`:
  - `ortho_xr(ds, GLT_NODATA_VALUE=0, fill_value=-9999)` stacks `glt_x` and `glt_y`.
  - `apply_glt` treats 0 as no-data and subtracts 1 ("Adjust for One based Index"), then fills `out_ds[valid_glt, :] = ds_array[glt_array_copy[valid_glt, 1], glt_array_copy[valid_glt, 0], :]`, so glt_y picks the row and glt_x the column.
  - Pixel-centre coordinates come from the geotransform: `x_geo = (GT[0] + 0.5 * GT[1]) + np.arange(dim_x) * GT[1]` and `y_geo = (GT[3] + 0.5 * GT[5]) + np.arange(dim_y) * GT[5]`, with the CRS from `ds.spatial_ref`.
  - The file header says "Last Updated: 05/09/2024", which is older than 2025 and earlier than v002.

  — [emit_tools.py](https://raw.githubusercontent.com/nasa/EMIT-Data-Resources/main/python/modules/emit_tools.py)
- An EMIT-Data-Resources GitHub issue notes that the geotransform and spatial reference describe the GLT grid, not the raw swath. — [EMIT-Data-Resources issue #43](https://github.com/nasa/EMIT-Data-Resources/issues/43) (search summary)
- Measured example: ortho cell (row 942, col 1198) of the test file has `glt_x` = 575 and `glt_y` = 704, which is swath column 574 and row 703 counting from 0. — [public copy](https://github.com/opengeos/datasets/releases/download/netcdf/EMIT_L2A_RFL_001_20240404T161230_2409511_009.nc) (measured)

**What changed in v002**
- LP DAAC's 2026-09-17 release covered EMIT L1B radiance and attitude/ephemeris V002, L2A Surface Reflectance and Uncertainty V002, and L2A Masks V003, "meant to be used alongside Version 2 products". Historical reprocessing was "expected to take about three months". All files are netCDF-4. — [Earthdata alert, 2026-09-17](https://www.earthdata.nasa.gov/data/alerts-outages/emit-version-2-level-1b-level-2a-version-3-level-2a-data-products-released)
- NASA's v002 page lists eight changes:
  1. an updated radiative-transfer model
  2. variable CO2 in the atmospheric solution
  3. improved priors
  4. updated L1B radiometry and wavelengths, including a fix near 2108 nm
  5. empirical orthogonal functions (EOFs)
  6. mask variables moved to EMITL2AMASK V3
  7. "Aerosol optical thickness and water vapor moved from mask bands to their own variables"
  8. "Orbit and scene ID numbers removed from granule and file names"

  — [Earthdata catalog, EMITL2ARFL v002](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-002)
- The v1→v2 delta document (August 2026) covers algorithm changes only:
  - the forward model now has six photon paths and a multiple-scattering term (about 1%)
  - sRTMnet V2 at 0.1 nm
  - EOFs
  - new priors
  - GNDALT removed from, and CO2 added to, the state vector
  - CO2/AOD/H2O neighbours of 200/100/10
  - L1B inputs now use "epoch-based wavelengths"

  It says nothing about file layout or chunking. — [EMITL2A_v1_v2_DELTA.md](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md)
- CMR collections:
  - EMITL2ARFL v002 is C4079844428-LPCLOUD, "EMIT L2A Surface Reflectance and Uncertainty 60 m V002", 2022-08-09 to open. Its user-guide link still points to the v1 PDF.
  - EMITL2ARFL v001 is C2408750690-LPCLOUD and ends 2026-08-31.
  - EMITL2AMASK v003 is C4279547358-LPCLOUD (open-ended). EMITL2AMASK v002 ended 2026-08-31.

  — [CMR EMIT collections](https://cmr.earthdata.nasa.gov/search/collections.umm_json?provider=LPCLOUD&short_name=EMIT*&options%5Bshort_name%5D%5Bpattern%5D=true&page_size=100)
- A NASA catalog note says "Version 1 reflectance from after December 4, 2024 may show discrepancies of up to 0.8% in extreme cases". — [Earthdata catalog EMITL2ARFL v001](https://earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-001) (search summary)

### Inferences
- The reflectance is laid out band-interleaved-by-pixel in C order. The byte offset of pixel (row r, column c) is `base + (r × 1242 + c) × 1140`, and one down-track row spans 1,415,880 bytes. The data are little-endian (`byteOrder="LE"`).
- The base offset differs between files (38,669,079 in one RFL file; 38,761,784 for the uncertainty array in another scene's RFLUNCERT file), so it has to be read from each file's metadata.
- The v002 RFL file is 25,440,581 B larger than its RFLUNCERT file. That is almost exactly two 1280 × 1242 float64 arrays (2 × 12,718,080 = 25,436,160 B), consistent with `aerosol_optical_thickness` and `water_vapor` being stored uncompressed.
- The v002 RFLUNCERT file is only about 24 KB larger than the v001 one. So the reflectance and uncertainty cubes are almost certainly still uncompressed float32 in v002, since compression would shrink them. Whether they are still contiguous rather than chunked cannot be told from size.
- GLT chunk shapes vary by file: (632, 743) on a 1894 × 2227 grid, and (628, 799) on 1884 × 2397. This looks like an automatic 3 × 3 split of the ortho grid, so one GLT lookup touches one chunk of roughly 10–60 KB compressed per array.
- The ortho grid holds about 4.2 million cells against about 1.59 million swath pixels. Many grid cells therefore point to the same swath pixel (nearest neighbour). A clicked map point needs no resampling: look up `glt_x`/`glt_y` and read that pixel's spectrum.
- The DELTA document mentions "epoch-based wavelengths" in v002. Wavelengths and fwhm should therefore be read from each file (1,140 B each) rather than hard-coded.
- The brief's "about 2.5 GB" is probably a longer end-of-segment scene (up to 2559–2560 lines) or a rounding. Standard 1280-line v002 scenes are about 1.88 GB.

### Gaps
- v002's HDF5 storage could not be confirmed without a login: contiguous or chunked reflectance, the exact offsets, and which group holds `aerosol_optical_thickness` and `water_vapor`. No public v002 DMR++ exists, and CMR's v002 variable records have no dimension sizes. Opening one v002 file's metadata with a token would settle it, at about 25 KB in 47 small requests (see section 2).
- The layout and size of EMITL2AMASK v003 files for v002 scenes were not checked.
- The size of the longest (2559–2560-line) scenes was not measured.

## 2. Can a server read only part of a file over HTTPS, and what does it cost?

### Takeaway
Yes. Because each pixel's spectrum is one contiguous 1,140-byte run with no compression, a pixel needs exactly one Range request and a 100 × 100 area needs exactly 100 Range requests of 114,000 bytes (11.4 MB), with no wasted bytes.

Measured from outside AWS against a public copy, after setup:
- one pixel: 0.007–0.045 s
- a 100 × 100 area: 0.5 s with 100 parallel requests, or 4.4 s one after another through h5py

The real costs are setup and cache settings. With fsspec's default 5 MiB read-ahead cache, just parsing the file's metadata pulled 78.6 MB. A 1 MiB block cache needed 3 requests and 3 MiB, plus 2 requests and 1 MiB to open the file. No cache needed 47 requests and 25 KB.

The layout is the worst case for band images. Any full-scene single-band or RGB picture needs essentially the whole 1.81 GB cube.

### Cited Findings
**Method (measured 2026-11-24)**
- Test file: [public GitHub Releases copy](https://github.com/opengeos/datasets/releases/download/netcdf/EMIT_L2A_RFL_001_20240404T161230_2409511_009.nc) of `EMIT_L2A_RFL_001_20240404T161230_2409511_009.nc` (v001). A HEAD request showed `content-length: 1850995479`, `accept-ranges: bytes`, `last-modified: Mon, 22 Apr 2024`.
- Tools: h5py read a file-like fsspec `HTTPFile`. An aiohttp trace counted HTTP requests, redirects and bytes, and a wrapper logged every read that HDF5 asked for.
- Redirects: GitHub answers each request with a 302 to a signed `release-assets.githubusercontent.com` URL. fsspec re-followed it on every request, so each counted request also cost one redirect hop. NASA's flow is similar (see below).
- The "direct ranges" test resolved the redirect once (0.052 s) and then sent Range requests straight to the signed URL.
- Data moved: about 134 MB from the copy, most of it from the default-settings metadata walk.

**Results (measured)**

| Configuration | Step | Time | HTTP requests (+ same number of redirects) | Bytes received | Reads HDF5 asked for |
|---|---|---|---|---|---|
| fsspec default (`cache_type="bytes"`/read-ahead, 5 MiB blocks) | open | 0.58 s | 2 | 5,242,888 | 3 reads, 104 B |
| same | metadata walk (all variables, attributes, wavelengths) | 3.92 s | 15 | **78,649,606** | 47 reads, 24,855 B (38–2,616 B each) |
| same | one pixel, 285 bands | 0.28 s | 1 | 5,244,020 | 1 read, 1,140 B |
| same | one GLT lookup (glt_x and glt_y) | 0.30 s | 1 | 5,293,984 | 2 reads, 91,929 B |
| fsspec `blockcache`, 1 MiB blocks | open | 0.18 s | 2 | 1,048,576 | 3 reads |
| same | metadata walk | 0.35 s | 3 | 3,145,728 | 47 reads |
| same | one pixel | 0.06 s | 1 | 1,048,576 | 1 read, 1,140 B |
| same | one GLT lookup | 0.01 s | 0 (already cached) | 0 | 2 reads |
| fsspec `cache_type="none"` (exact HDF5 reads) | open | 0.17 s | 4 | 104 | 3 reads |
| same | metadata walk | 1.53 s | 47 | 24,855 | 47 reads |
| same | one pixel | 0.03 s | 1 | 1,140 | 1 read |
| same | one GLT lookup | 0.06 s | 2 | 91,929 (compressed chunks of 40,825 + 51,104 B) | 2 reads |
| same | 100 × 100 area (rows 590–689, cols 571–670, all bands) | 4.37 s | 100 | 11,400,000 | 100 reads of 114,000 B |
| direct Range requests to the signed URL (aiohttp) | one pixel | 0.045 s cold; 0.007 and 0.009 s warm | 1 (HTTP 206) | 1,140 | n/a |
| same | 100 × 100 area, 100 requests at once | 0.50 s | 100 | 11,400,000 | n/a |
| same | 100 × 100 area, 10 at a time | 1.16 s | 100 | 11,400,000 | n/a |

Source for every row: [public copy](https://github.com/opengeos/datasets/releases/download/netcdf/EMIT_L2A_RFL_001_20240404T161230_2409511_009.nc) (measured).

- **Checking the direct method:** the 100 × 100 area rebuilt from raw byte ranges with `base + (row × 1242 + col) × 1140` and dtype `<f4` gave the same checksum as h5py's own read (299,164.9166873833). The offset arithmetic is correct. — same (measured)
- Reading the 100 rows as a single span would be one request of 140,286,120 B (computed from the measured layout). — same

**NASA's own endpoint (no-login parts, measured 2026-11-24)**
- Redirect: a public-bucket URL on `data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/…` redirected to `d1nklfio7vscoe.cloudfront.net/…` with `Expires=` about 3,600 s after the request, so signed URLs last about 1 hour.
- Cold timings: fetching 17–23 KB DMR++ files took 0.80–0.89 s each, including the redirect and two TLS hosts. Missing files answered 404 in 0.27–0.42 s. — [RFLUNCERT DMR++](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.001/EMIT_L2A_RFL_001_20240402T192219_2409313_009/EMIT_L2A_RFLUNCERT_001_20240402T192219_2409313_009.nc.dmrpp) (measured)
- Protected files, per the brief (checked 2026-11-23): with a Bearer token, `data.lpdaac.earthdatacloud.nasa.gov` answers 303 with a signed CloudFront URL that honours Range (206). — brief

**Libraries and guidance**
- The EMIT-Data-Resources how-to "How to find and access EMIT data" uses `earthaccess` to "find, download, or stream data". — [EMIT-Data-Resources README](https://github.com/nasa/EMIT-Data-Resources) (README "Date last modified: 08-01-2024", older than 2025)
- `emit_tools.emit_xarray` opens files with xarray and the `h5netcdf` engine. It reads the root, `location` and `sensor_band_parameters` groups separately and accepts fsspec `HTTPFile` and s3fs `S3File` objects. `ortho_xr`/`apply_glt` index the full arrays (`ds[var].data`). — [emit_tools.py](https://raw.githubusercontent.com/nasa/EMIT-Data-Resources/main/python/modules/emit_tools.py)
- earthaccess's docs say it switched fsspec's default cache from readahead to blockcache, picks block sizes by file size (for example 4 MB for files under 100 MB), and recommends aligning block size with the HDF5 chunk size. The page returned 404 when fetched on 2026-11-24. — [earthaccess "Remote files and fsspec caching"](https://earthaccess.readthedocs.io/en/stable/user/howto/fsspec/) (search summary)
- earthaccess discussion #251 (2023–2024, older than 2025):
  - "Cloud optimized HDF5 works" (2024-02-06); h5py is efficient once it has the metadata.
  - Out-of-region HTTPS is slower, and NASA's S3 access is restricted to in-region use.
  - fsspec's `"first"` cache "is usually best for HDF5, especially if the block size covers the file's front matter" (martindurant, 2024-03-20).
  - Settings tried: blockcache with 8 MB blocks, h5netcdf `page_buf_size` 32 MB, `rdcc_nbytes` 8 MB.
  - No EMIT numbers.

  — [earthaccess discussion #251](https://github.com/nsidc/earthaccess/discussions/251)
- The Cloud-Native Geo guide says HDF5 metadata is spread through a file, so reaching data takes a long series of small reads, and that consolidated metadata and larger chunks help. — [Cloud-Optimized HDF/NetCDF guide](https://guide.cloudnativegeo.org/cloud-optimized-netcdf4-hdf5/) (search summary)
- A 2026 GMD paper (Penard et al., chunkindex) reports h5py giving "high efficiency" for netCDF-4 and "performance close to Zarr on a S3 server". — [GMD 19, 1519, 2026](https://gmd.copernicus.org/articles/19/1519/2026/) (search summary)
- AWS: "You can use concurrent connections to Amazon S3 to fetch different byte ranges from within the same object… higher aggregate throughput". AWS also recommends compute in the same Region to "reduce network latency". The page gives no latency figures. — [AWS S3 performance guidelines](https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance-guidelines.html)
- A forum thread titled "Possible rate limiting or throttling on LP DAAC HTTPS downloads when accessing HLS COGs in parallel" exists; its content was not read. — [Earthdata Forum p=24762](https://forum.earthdata.nasa.gov/viewtopic.php?p=24762) (search summary)

### Inferences
- **Fastest design.** On a scene's first click, the server reads that file's metadata once with h5py over fsspec, using a 1 MiB `blockcache` (measured: open plus metadata took 5 requests, 4 MiB and 0.53 s). It keeps a tiny per-scene index:
  - the reflectance base offset
  - the geotransform
  - the GLT, about 0.5 MB compressed, or the two GLT chunks it needs
  - the wavelengths and `good_wavelengths`

  After that:
  - every pixel click is one Range request of 1,140 B to the signed URL
  - a 100 × 100 area is 100 parallel Range requests (11.4 MB)
  - uncertainty spectra come the same way from the RFLUNCERT file (same layout in v001; v002 not verified)
- **NASA path from outside AWS (not measured; needs a token).** One authenticated GET returns the 303 and the signed URL. The URL is reused for its lifetime; public-bucket URLs last about 1 hour, but whether protected URLs last as long was not checked. The Range requests then match the measured counts and bytes. Timings will differ from GitHub's CDN.
  - The cold NASA public fetches above (about 0.8 s) suggest the first click on a new scene costs roughly 1–2 s, then tens of milliseconds per pixel.
  - Sending each range request to `data.lpdaac…` (as fsspec does by default) adds a redirect hop to every request.
- **Area in map coordinates.** A rectangle on the north-up map does not match a rectangle in the swath. The server reads the GLT cells inside the map rectangle, takes the min/max swath row and column (as `emit_tools.spatial_subset` does), reads those rows' column ranges, and applies the GLT. Because the swath is rotated relative to north, the swath box can be larger than the map box, up to about 2× the area at 45°.
- **What to avoid.**
  - fsspec's default read-ahead cache for HDF5 metadata (78.6 MB to parse metadata).
  - `cache_type="none"` for metadata, which needs 47 round trips.
  - `emit_tools.ortho_xr`/`read_emit(ortho=True)` on remote files, since they load the whole 1.81 GB cube.
  - Any full-scene band image from the L2A cube: 3 bands × 1280 × 1242 pixels are spread 1,140 bytes apart, so it means either about 1.6–4.8 million tiny ranges or reading about 1.81 GB.
- **Not measured.** xarray with h5netcdf (h5netcdf is not installed locally) would issue similar reads. `emit_xarray`, though, opens three groups, so it pays the metadata cost about three times.

### Gaps
- Not measured against NASA's protected endpoint (needs a token): real latency, CloudFront cache behaviour, and whether the signed URL for protected files also expires after about 1 hour.
- No published EMIT-specific benchmark for partial HTTPS or S3 reads was found. These measurements are the only EMIT numbers in these notes.
- LP DAAC rate limits for many small parallel range requests are not documented in the sources read.

## 3. Which other services can extract part of a scene today (direct S3, kerchunk/VirtualiZarr, OPeNDAP, Harmony, AppEEARS)?

### Takeaway
As of 2026-11-24, no NASA service returns on-demand subsets of EMIT L2A RFL v002:
- **Harmony** lists no services.
- **OPeNDAP** links exist but need Earthdata Login, and CMR flags no subsetting. v002 granules list no DMR++.
- **AppEEARS** supports only EMIT v001 (which ends 2026-08-31). It is asynchronous, with netCDF4/ENVI output and an orthorectify option.
- **Direct S3** works only from AWS us-west-2, with credentials that last about 1 hour.
- **kerchunk/VirtualiZarr** add little: the cube is one contiguous block, so references need sub-chunking and still point at login-protected files.

The do-it-yourself Range approach in section 2 is the only synchronous option from outside AWS.

### Cited Findings
**Direct S3 with temporary credentials**
- Every granule record lists `s3://lp-prod-protected/EMITL2ARFL.002/<granule>/<file>.nc` and the `https://data.lpdaac.earthdatacloud.nasa.gov/s3credentials` endpoint. — [fixture cmr_emitl2arfl_002.json](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)
- LP DAAC temporary S3 credentials are valid for about 1 hour and work only from inside AWS us-west-2. — [earthdatalogin vignette "Access within AWS Compute"](https://ftp.fau.de/cran/web/packages/earthdatalogin/vignettes/non-egressed.html) (search summary); [Earthdata Forum p=15478](https://forum.earthdata.nasa.gov/viewtopic.php?p=15478) (search summary); [earthaccess EDL docs](https://earthaccess.readthedocs.io/en/latest/howto/edl/) (search summary)
- LP DAAC's notebook `python/how-tos/How_to_Direct_S3_Access.ipynb` "describes using S3 from inside AWS us-west-2". — [EMIT-Data-Resources README](https://github.com/nasa/EMIT-Data-Resources)
- `emit_tools.emit_xarray` accepts s3fs `S3File` objects. — [emit_tools.py](https://raw.githubusercontent.com/nasa/EMIT-Data-Resources/main/python/modules/emit_tools.py)

**kerchunk and VirtualiZarr references**
- The EMIT reflectance cube is a single contiguous, uncompressed 1,812,326,400-byte "chunk". — [RFLUNCERT DMR++](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.001/EMIT_L2A_RFL_001_20240402T192219_2409313_009/EMIT_L2A_RFLUNCERT_001_20240402T192219_2409313_009.nc.dmrpp); [public copy](https://github.com/opengeos/datasets/releases/download/netcdf/EMIT_L2A_RFL_001_20240404T161230_2409511_009.nc) (measured)
- `kerchunk.utils.subchunk` can split uncompressed chunks along the first non-singleton dimension (kerchunk ≥ 0.2.6). This was used for uncompressed HYCOM files. — [Pangeo/Medium HYCOM post](https://medium.com/pangeo/using-kerchunk-with-uncompressed-netcdf-64-bit-offset-files-cloud-optimized-access-to-hycom-ocean-9008ba6d0d67) (search summary)
- roms-tools applies `subchunk` twice (outer axis, then latitude) to contiguous, uncompressed GLORYS NetCDF4. — [roms-tools dataset read guidelines](https://roms-tools.readthedocs.io/en/latest/datasets_read.html) (search summary)
- "Kerchunk limits the sub-chunking capability to uncompressed chunks". — [egusphere-2025-2983 preprint](https://egusphere.copernicus.org/preprints/2025/egusphere-2025-2983/) (search summary)
- kerchunk 0.2.10 was released 2026-03-30. — [package index](https://simple-repository.app.cern.ch/project/kerchunk) (search summary)
- VirtualiZarr has a DMR++ parser. earthaccess added `open_virtual_dataset`/`open_virtual_mfdataset`, which build virtual datasets from NASA DMR++ files. NASA's ESIP 2024 slides describe the DMR++-based approach. — [VirtualiZarr DMR++ parser docs](https://virtualizarr.readthedocs.io/en/latest/api/parsers/dmrpp.html) (search summary); [earthaccess PR #606](https://github.com/nsidc/earthaccess/pull/606) (search summary); [ESIP 2024 VirtualiZarr slides](https://ntrs.nasa.gov/api/citations/20240007273/downloads/VirtualiZarr_JG_R1.pdf) (search summary)
- DMR++ availability:
  - v001 granules list DMR++ for RFL (protected), RFLUNCERT and MASK (both public).
  - v002 granules list none, and guessed public v002 DMR++ paths return 404 (measured).

  — [fixture cmr_emitl2arfl_001.json](../../backend/tests/fixtures/cmr_emitl2arfl_001.json); [fixture cmr_emitl2arfl_002.json](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)

**OPeNDAP (Hyrax in the cloud)**
- v001 and v002 granule records link `https://opendap.earthdata.nasa.gov/collections/C4079844428-LPCLOUD/granules/<GranuleUR>` (v002) and the C2408750690-LPCLOUD equivalent (v001). — [fixtures](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)
- An unauthenticated request for a v002 granule's `.dmr.xml` returned 302 to `https://opendap.earthdata.nasa.gov/login/urs`, so Earthdata Login is required (measured 2026-11-24). — [OPeNDAP granule URL](https://opendap.earthdata.nasa.gov/collections/C4079844428-LPCLOUD/granules/EMIT_L2A_RFL_002_20240325T223352)
- CMR's `service_features` for both collections report `opendap`, `harmony` and `esi` with `has_spatial_subsetting`, `has_variables`, `has_formats` and `has_transforms` all `false` (measured). — [CMR collections.json](https://cmr.earthdata.nasa.gov/search/collections.json?concept_id=C4079844428-LPCLOUD&concept_id=C2408750690-LPCLOUD&include_has_granules=true)

**Harmony**
- Harmony's public capabilities endpoint for EMITL2ARFL v002 returns `"services":[]`, subsetting `bbox`/`dimension`/`shape`/`temporal`/`variable` all `false`, reprojection `false` and `"outputFormats":[]`, plus the 12 variables (measured 2026-11-24). — [Harmony capabilities](https://harmony.earthdata.nasa.gov/capabilities?collectionId=C4079844428-LPCLOUD)
- In CMR, EMITL2ARFL v001 and v002 have associated variables, tools and citations but no services. Of the EMIT collections, only EMITL4ESM v001 has a service association. — [CMR EMIT collections](https://cmr.earthdata.nasa.gov/search/collections.umm_json?provider=LPCLOUD&short_name=EMIT*&options%5Bshort_name%5D%5Bpattern%5D=true&page_size=100)

**AppEEARS**
- AppEEARS's public product list (2026-11-24) contains only v001 EMIT products: `EMIT_L1B_RAD.001`, `EMIT_L1B_OBS.001`, `EMIT_L2A_RFL.001`, `EMIT_L2A_RFLUNCERT.001`, `EMIT_L2A_MASK.001`, `EMIT_L2B_MIN.001` and `EMIT_L2B_MINUNCERT.001`, each with "TemporalExtentEnd: Present". No v002. — [AppEEARS API /product](https://appeears.earthdatacloud.nasa.gov/api/product) (measured)
- `EMIT_L2A_RFL.001` exposes each band as its own layer, `B001`…`B285` (for example "Reflectance for Wavelength: 381.006 nm, FWHM: 8.415 nm"), plus `B001_GW`… good-wavelength flags. Sizes are XSize 1242 and YSize 1280, the swath geometry. — [AppEEARS API /product/EMIT_L2A_RFL.001](https://appeears.earthdatacloud.nasa.gov/api/product/EMIT_L2A_RFL.001) (measured)
- AppEEARS 3.47 (issued 2024-04-11, updated 2025-11-21) added EMITL1BRAD v001 and EMITL2ARFL v001 "for point and area requests". "Results will only be available for download", and at the time the UI did "not support visualizing" EMIT. — [Earthdata alert, AppEEARS 3.47](https://www.earthdata.nasa.gov/data/alerts-outages/appeears-version-3-47-released-adding-emit-radiance-reflectance-data-products)
- A later release added a "Spectral Comparison" view for up to three EMIT point spectra. — [Earthdata alert, EMIT point sample visualizations](https://www.earthdata.nasa.gov/data/alerts-outages/emit-point-sample-visualizations-now-available-appeears) (search summary)
- The AppEEARS API docs say:
  - "If EMIT v1 data are selected, `additionalOptions.orthorectify` can be set to `true`".
  - EMIT area output must be `netcdf4` or `envi`; GeoTIFF is not listed.
  - Login is `POST /login` with Earthdata credentials, which returns a Bearer token lasting about 48 hours.
  - No size limits or processing times are documented.

  — [AppEEARS API documentation](https://appeears.earthdatacloud.nasa.gov/api/)
- The HyperCoast example submits an EMIT area task, adds the orthorectify option automatically, polls every 60 s and downloads `.nc`/`.nc4` results. — [HyperCoast AppEEARS EMIT area example](https://hypercoast.org/examples/appeears_emit_area/) (page dated 2026-05-24)
- The CMR v001 collection lists AppEEARS under "GET DATA"; the v002 collection does not. — [CMR EMIT collections](https://cmr.earthdata.nasa.gov/search/collections.umm_json?provider=LPCLOUD&short_name=EMIT*&options%5Bshort_name%5D%5Bpattern%5D=true&page_size=100)

### Inferences
- AppEEARS is a batch service: submit, wait, download. It suits "email me later" requests, not click-time answers.
- AppEEARS serves only v001, so it cannot return scenes acquired after 2026-08-31, when v001 stops, unless LP DAAC adds v002.
- Direct S3 gives the same request counts as HTTPS but lower latency and no CloudFront redirect. It needs the backend to run in AWS us-west-2 and to refresh credentials hourly.
- For EMIT, a kerchunk/VirtualiZarr reference would have to be sub-chunked to be useful:
  - Splitting along down-track only gives 1,415,880-byte row chunks, so a pixel would cost 1.4 MB and a 100 × 100 area 141.6 MB.
  - Splitting cross-track as well, for example into 23-pixel pieces (1242 = 54 × 23), gives 26,220-byte chunks and 69,120 references per file.
  - The references still point to login-protected objects. Since the cube is a single block, computing offsets directly (as in section 2) gives the same result with no reference files.
- OPeNDAP could in principle return a constrained slice, such as one pixel's spectrum. Whether Hyrax reads only the needed bytes of a 1.8 GB contiguous variable, and whether v002 even has the DMR++ that Hyrax needs, is unverified.

### Gaps
- No documentation found on how Hyrax's DMR++ reader handles a constrained read of a very large contiguous variable, and v002 OPeNDAP could not be tested without a login.
- No published kerchunk or VirtualiZarr reference files for EMIT were found.
- AppEEARS EMIT point-output format, size limits and typical turnaround are not documented in the sources read, and no v002 timeline was found.
- No measured in-region S3 latency for EMIT.

## 4. How can a server make a colour picture or a small orthorectified clip, and in what formats?

### Takeaway
- **Whole scene, cheapest:** take the public browse PNG (no login; 1242 × 1280 RGB in swath geometry; 0.87 MB for v002, 2.6 MB for v001) and warp it to north-up with the scene's GLT. The GLT is about 0.5 MB compressed, read by Range requests with a login, and LP DAAC's `ortho_browse()` does exactly this.
- **True colour from reflectance** (bands nearest 650, 560 and 470 nm are indices 36, 24 and 12): cheap for a small clip, which comes free with the area read, but impractical for a whole L2A scene because of the pixel-interleaved layout.
- **Formats:** CSV or JSON for a spectrum (kilobytes), a small CF NetCDF4 or GeoTIFF/COG for clips (11.4 MB raw per 100 × 100 × 285 float32 cube before compression), and PNG for quick colour pictures.

### Cited Findings
- Measured public browse PNGs (no login; 2026-11-24):
  - v001 `EMIT_L2A_RFL_001_20240402T192219_2409313_009.png`: 2,585,240 B, 1242 × 1280 px, RGB, 1.61 s
  - v002 `EMIT_L2A_RFL_002_20240325T223352.png`: 870,856 B, 1242 × 1280 px, RGB with a tRNS transparency entry of (0, 0, 0), 1.12 s

  1242 × 1280 is the swath's crosstrack × downtrack size, so the PNGs are not north-up. — [v002 PNG](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.png); [v001 PNG](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.001/EMIT_L2A_RFL_001_20240402T192219_2409313_009/EMIT_L2A_RFL_001_20240402T192219_2409313_009.png) (measured)
- `emit_tools.ortho_browse(url, glt, spatial_ref, geotransform, white_background=True)` reads a browse image with `skimage.io.imread`, applies the GLT (fill 255 for white, or 0) and returns a DataArray with `band`, `y` and `x` dimensions. — [emit_tools.py](https://raw.githubusercontent.com/nasa/EMIT-Data-Resources/main/python/modules/emit_tools.py)
- Bands nearest the true-colour targets in the measured v001 file: 648.73 nm (index 36), 559.31 nm (index 24) and 470.03 nm (index 12). — [public copy](https://github.com/opengeos/datasets/releases/download/netcdf/EMIT_L2A_RFL_001_20240404T161230_2409511_009.nc) (measured)
- `emit_tools.py`:
  - **Writer:** its only output is ENVI. `write_envi(xr_ds, output_dir, overwrite=False, extension=".img", interleave="BIL", glt_file=False)` writes through `spectral.io.envi` with a BIP memmap; the header says BIL while the data are BIP. There is no GeoTIFF or NetCDF writer.
  - **Imports:** netCDF4, numpy, pandas, spectral, osgeo.gdal, skimage, geopandas, xarray, rasterio, rioxarray, s3fs and fsspec. It also needs `h5netcdf` at run time.
  - **Clipping:** `spatial_subset(ds, gdf)` clips the GLT with `rio.clip(..., all_touched=True)` and crops the raw swath to the GLT's min/max before orthorectifying.

  — [emit_tools.py](https://raw.githubusercontent.com/nasa/EMIT-Data-Resources/main/python/modules/emit_tools.py)
- EMIT-Data-Resources how-tos include:
  - "How to Extract Point Data" (spectra from a CSV of lat/lon written to a DataFrame/CSV)
  - "How to Extract Area Data" (GeoJSON or shapefile)
  - "How to Orthorectify" (GLT to EPSG:4326)
  - "How to Convert to ENVI"
  - "How to use EMIT Quality Data"

  The README was last modified 2024-08-01, which is before v002. — [EMIT-Data-Resources README](https://github.com/nasa/EMIT-Data-Resources)
- HyperCoast's `hypercoast.emit` module:
  - Functions include `read_emit(filepath, ortho=True, wavelengths=None, method='nearest', **kwargs)` (orthorectifies by default through `ortho_xr`/`apply_glt`), `emit_to_image(data, wavelengths=None, method='nearest', output=None, **kwargs)`, `emit_to_netcdf(data, output, **kwargs)`, `ortho_browse`, `raw_spatial_crop(ds, shape)`, `plot_emit` and `viz_emit`.
  - It relies on xarray with h5netcdf, numpy, rioxarray, geopandas, fsspec/s3fs, leafmap (for `emit_to_image`), hvplot and skimage.
  - Its documented inputs are file paths, not remote URLs.

  — [HyperCoast EMIT module docs](https://hypercoast.org/emit/)
- The HyperCoast AppEEARS example picks the AppEEARS layers nearest to `wavelengths = [560, 650, 865, 1640, 2210]`. — [HyperCoast AppEEARS EMIT area example](https://hypercoast.org/examples/appeears_emit_area/)
- NASA's L3 gridded files are CF-compliant NetCDF-4 that open in GDAL, QGIS and `xarray.open_dataset`. The guide gives `gdalinfo`/`gdal_translate` examples. — [EMITL3RFL User Guide](https://github.com/emit-sds/emit-sds-l3rfl/blob/develop/docs/EMITL3RFL_User_Guide.md)
- Local environment: the backend's `.venv` (Python 3.14.6) has none of h5py, fsspec, aiohttp, requests, numpy, xarray, h5netcdf, netCDF4, rasterio or Pillow. The machine's separate Anaconda base has h5py 3.16.0, fsspec 2026.4.0, aiohttp 3.14.1, numpy 2.4.6, xarray 2026.7.0, s3fs 2026.4.0 and Pillow 12.3.0, but no h5netcdf, netCDF4, rasterio, kerchunk, virtualizarr, zarr or earthaccess. — measured 2026-11-24 (import check)

### Inferences
- **Colour-picture options, cheapest first:**
  1. **Browse PNG plus GLT.** About 1–2.6 MB public, plus about 0.5 MB of GLT read with a login (3 GLT chunks per array at most, or the 9 chunks for the whole GLT). The result is a north-up RGB on the GLT grid (about 2227 × 1894 or 2397 × 1884 px, 60 m), with bounds from the geotransform. Output is likely a 1–5 MB PNG (not measured).
  2. **RGB computed from a clip that is already read.** For example, a 100 × 100 area (11.4 MB read, about 0.5 s measured) gives full spectra plus a true-colour, false-colour or index image for free. A 100 × 100 RGB PNG is tens of KB.
  3. **True colour of a whole scene from L2A reflectance.** Needs about 1.81 GB, so it is not a click-time option.
  4. **L3 or Earth Engine,** covered in section 5.
- **The browse PNG's band choice and stretch are undocumented** in the sources read, so it is a "quick look" rather than a calibrated true-colour image.
- **Sensible outputs:**
  - **Pixel:** a spectrum as JSON for the site, or as CSV with columns wavelength_nm, fwhm_nm, reflectance, good_wavelength. 285 rows is roughly 8–12 KB (estimate).
  - **Area clip:** a CF NetCDF4 with reflectance, wavelengths, fwhm, good_wavelengths and lat/lon, or a multi-band GeoTIFF/COG after applying the GLT. Raw float32 is 11.4 MB per 100 × 100 × 285. Compression would reduce it, but by how much was not measured.
  - **Colour picture:** PNG or WebP.
- **What to install.**
  - The measured approach needs only h5py, fsspec, aiohttp and numpy, plus Pillow for PNG work. None are in the backend's `.venv` today, so these would be new additions.
  - Writing COGs would add rasterio or GDAL (rioxarray), not verified in this session.
  - LP DAAC's `emit_tools` and HyperCoast pull in much heavier GIS stacks (GDAL, rasterio, geopandas, spectral, skimage, leafmap/hvplot).

### Gaps
- The browse PNG band combination and contrast stretch are not documented in the sources read.
- The sizes of orthorectified PNGs, small NetCDF4 clips and COG clips were not measured.
- Whether `emit_tools` and HyperCoast handle v002 files correctly (no MASK file, AOT and water-vapour variables, new names) was not tested. Both predate or do not mention v002.

## 5. Do ready-made cloud-optimized or analysis-ready copies of EMIT reflectance exist, and on what terms?

### Takeaway
- **Google Earth Engine** hosts EMIT L2A reflectance as `NASA/EMIT/L2A/RFL`: v001, 2022-08-09 to 2026-08-31, 285 reflectance bands plus uncertainty and mask flags at 60 m, under LP DAAC's "no restrictions" terms.
- **NASA EMITL3RFL v002** (released September 2026) is NASA's own gridded copy: EPSG:4326, cloud-masked, chunked (10 bands × 256 × 256) and zlib-compressed NetCDF-4, one per scene, about 0.7–0.9 GB per RFL file, behind Earthdata Login.
- **Microsoft Planetary Computer, AWS Open Data and NASA VEDA:** no copy of EMIT reflectance was found.

### Cited Findings
- **Google Earth Engine `NASA/EMIT/L2A/RFL`:**
  - availability 2022-08-09T00:00:00Z to 2026-08-31T01:25:20Z; provider NASA JPL; cadence 1 day; "Pixel size: 60 meters (all bands)"
  - bands `reflectance_0`…`reflectance_284`, `reflectance_uncertainity_*` (spelled that way on the page), and mask flags `aggregate_flag`, `cloud_flag`, `cirrus_flag`, `water_flag`, `spacecraft_flag`, `dilated_cloud_flag`
  - citation "EMIT L2A … V001 … Accessed 2024-06-14"
  - terms: "NASA EMIT data and products acquired through the LP DAAC have no restrictions on subsequent use, sale, or redistribution"
  - the fetched page does not say whether images are orthorectified

  Another search summary gave an end date of 2025-09-22; the page as fetched on 2026-11-24 shows 2026-08-31. — [Earth Engine catalog NASA_EMIT_L2A_RFL](https://developers.google.com/earth-engine/datasets/catalog/NASA_EMIT_L2A_RFL)
- **EMITL3RFL v002** (C4284742737-LPCLOUD), "EMIT L3 Gridded Surface Reflectance and Uncertainty 60 m V002":
  - 2022-08-09 to open; 154,570 granules on 2026-11-24, the newest acquired 2026-11-22
  - each granule has `EMIT_L3_RFL_002_<time>.nc` (877,429,633 B and 696,703,520 B in two samples), `EMIT_L3_RFLUNCERT_…nc` (668,210,921 B and 545,160,848 B), `EMIT_L3_OBS_…nc` (18.6 MB and 16.2 MB), a `….sidecar.json` (1,823,515 B and 1,305,397 B) and a public PNG (4.4 MB and 3.3 MB)
  - data files are in `lp-prod-protected`; there is an OPeNDAP link; CMR's average file size is 997.2 MB

  — [CMR EMITL3RFL granules](https://cmr.earthdata.nasa.gov/search/granules.umm_json?collection_concept_id=C4284742737-LPCLOUD&page_size=2&sort_key=-start_date); [CMR EMITL3RFL collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?concept_id=C4284742737-LPCLOUD) (measured)
- **EMITL3RFL user guide** (2026-09-21):
  - EPSG:4326 at 0.00055° (about 61 m north-south; 38–61 m east-west depending on latitude), with grids snapped so neighbouring scenes align; one file per scene, not global tiles
  - `reflectance` float32 (bands, lat, lon), with chunks "10 × 256 × 256 for (bands, lat, lon)", zlib complevel 1 and `least_significant_digit` = 5
  - `state_variables/aerosol_optical_thickness` and `water_vapor`; `masks/cloud_probability`
  - the L2A cloud mask is already applied (fill -9999)
  - the guide does not mention the sidecar file and does not claim to be cloud-optimized

  — [EMITL3RFL User Guide](https://github.com/emit-sds/emit-sds-l3rfl/blob/develop/docs/EMITL3RFL_User_Guide.md)
- **ORNL DAAC SISTER EMIT products:** experimental derived products (SISTER EMIT L2A RSRFL V2 and CORFL V2, CRID 002), not the LP DAAC operational release. — [SISTER EMIT L2A RSRFL V2 guide](https://daac.ornl.gov/SISTER/guides/SISTER_EMIT_L2A_RSRFL_V2.html) (search summary)
- **JPL VISIONS EMIT Open Data Portal:** an interactive map of coverage and forecasts. — [EMITL3RFL CMR abstract](https://cmr.earthdata.nasa.gov/search/collections.umm_json?concept_id=C4284742737-LPCLOUD) pointing to [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/coverage-and-forecasts/)

### Inferences
- **L2A and L3 have opposite chunk layouts and suit different jobs:**
  - L2A (pixel-interleaved, contiguous) makes spectra cheap (1,140 B per pixel).
  - L3 (10-band × 256 × 256 chunks) makes band images cheaper but spectra costlier: a full 285-band spectrum touches 29 compressed chunks, each up to 2.6 MB uncompressed.
  - A true-colour picture from L3 needs 3 of the 29 band-groups, roughly 10% of the file, or about 70–90 MB for the sample files. This is an estimate, not measured.
  - L3 is already orthorectified and cloud-masked.
- Earth Engine can render images server-side, but it holds only v001 (to 2026-08-31) and needs an Earth Engine account and its own terms of service (not checked here).
- The purpose of L3's 1.8 MB `sidecar.json` is unknown. It may be metadata or a virtual-reference index, which would matter for partial reads. It is in the protected bucket.

### Gaps
- Earth Engine's ingestion method (whether it was orthorectified with the GLT) and any plan to move to v002 were not found.
- The purpose of the L3 `sidecar.json`, the L3 compressed chunk sizes and the L3 v002 coverage compared with L2A v002 (154,570 vs 157,021 granules) are unverified.
- No source found for EMIT reflectance on Microsoft Planetary Computer, the AWS Registry of Open Data or NASA VEDA. Web searches on 2026-11-24 combining EMIT reflectance with each name returned only Earth Engine and NASA pages. Absence was not confirmed from those catalogs directly.
