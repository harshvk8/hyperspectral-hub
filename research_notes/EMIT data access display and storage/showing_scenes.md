# Showing EMIT scenes and their data on a map-based search site

Research date: 2026-11-24; the site's code was rechecked on 2026-11-29, after the website was connected to the backend (real EMIT scenes, still no previews). "Checked 2026-11-24" means I fetched or measured the item on that day. Sources dated before 2025 are flagged **[pre-2025]**. Items that are likely out of date are flagged **[possibly outdated]**. Repository files are linked relative to this notes file.

How I worked: I downloaded one public v002 preview PNG into a new, empty scratch folder. I also fetched the first 64 bytes (the PNG header only) of one v001 preview with an HTTP Range request. I opened both only as images, using `file`, macOS `sips`, the Read tool and a small standard-library PNG decoder. I sent no credentials and opened no .env file. All npm, CMR and bundle-size requests used the generic User-Agent `research-check/1.0`.

## 1. Existing portals: how they show results and a selected scene, what a result card holds, what a click does, and which features researchers value

### Takeaway
All the portals I checked pair a result list with scene footprints on the map. Most also give each scene a quick-look image, a metadata view and a download or order action. Tools built for spectroscopy go one step further: you click or draw on the map and get a spectrum (HyperCoast; the Spectral Explorer in Copernicus Browser). JPL's own EMIT portal, VISIONS, shows coverage tiles, an RGB mosaic stretched separately for each scene, an information tool and a link to LP DAAC. It has no spectrum viewer. I found no study of what hyperspectral researchers in particular value. General geoportal studies point to quick, well-presented results, useful map interaction, good metadata, and cloud cover as a primary filter.

### Cited Findings

#### JPL VISIONS / EMIT Open Data Portal (EMIT-specific)
- JPL "integrated MMGIS into the EMIT Science Data System" to present a framework called VISIONS (VSWIR Imaging Spectroscopy Interface for Open Science). MMGIS is a NASA AMMOS geospatial tool first built for planetary mission operations. — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/) (undated; checked 2026-11-24)
- The **Coverage** layer shows "approximate tracks for all EMIT data collected to date": "Click on tiles and use the information tool to get details about each scene". There is a time slider. — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/) (undated)
- The **RGB Mosaic** layer shows visible-wavelength previews made from calibrated radiance, and "each scene is scaled independently to highlight surface features". — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/) (undated)
- The **Latest Forecast** layer predicts acquisitions about two weeks ahead and is updated weekly. The forecast "is not exact" and can be off by about 15 km cross-track. — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/) (undated)
- **On click:** the information tool shows scene details, and a download link at the top of the screen "will redirect you to the LP DAAC for direct access of the data". — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/) (undated)
- Methane plume layers are in a separate Greenhouse Gases section, with concentrations in parts per million metres. Only high-confidence plumes are posted, after manual inspection. The page describes no spectrum viewer, and "EMIT Mineralogy" is "Coming soon!". — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/) (undated)
- The page lists only emitl1bradv001 and emitl2arflv001 as available products, so it predates v002. **[possibly outdated]** — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/)
- Its FAQ says data take "between 1 and 7 days" to transfer, then "as little as a few hours" to process, and are usually on the portal "within a day". — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/) (undated)

#### NASA Earthdata Search
- Clicking a file outlines its footprint "in green on the map in the right panel". "Hovering over or clicking on an individual granule file highlights the footprint on the map." A timeline shows how each file's dates overlap the chosen range. — [Data Tool in Focus: Earthdata Search](https://www.earthdata.nasa.gov/news/feature-articles/data-tool-focus-earthdata-search) (2024-01-31, updated 2024-10-21) **[pre-2025]**
- If a collection has sample imagery, "that imagery will appear on the map as well". Collection results can be viewed as a list or a table. Each collection item shows a description, granule count, temporal range and feature badges. — [same article](https://www.earthdata.nasa.gov/news/feature-articles/data-tool-focus-earthdata-search) **[pre-2025]**
- **Actions:** "Download All" for a collection; a green "+" adds single files to a project. "My Project" shows the file count and "the estimated size of the entire download file", plus customisation options. The status page links to the data and to browse imagery. Downloads need Earthdata Login. — [same article](https://www.earthdata.nasa.gov/news/feature-articles/data-tool-focus-earthdata-search) **[pre-2025]**
- A granule gets a browse image when its CMR metadata has a BROWSE online resource. CMR then sets browse_flag, and Earthdata Search shows the linked image. — [Earthdata wiki, via a search excerpt; page not opened](https://wiki.earthdata.nasa.gov/x/yg4FBQ) (undated)
- A December 2025 forum post reports that some products still show granule thumbnails as "coming soon". — [Earthdata forum, via a search excerpt](https://forum.earthdata.nasa.gov/viewtopic.php?p=24630)
- The EMIT v002 collection record links to an Earthdata Search granule list: `https://search.earthdata.nasa.gov/search/granules?p=C4079844428-LPCLOUD`. — [CMR UMM-C, EMITL2ARFL v002](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD) (checked 2026-11-24)

#### Copernicus Browser (Sentinel, used here as a pattern only)
- The first 50 results appear in the sidebar and on the map, and "Load more" fetches the next 50. Each entry shows a preview image (for most Sentinel-2 L1C/L2A and Sentinel-3 SLSTR/OLCI products), the name, mission, instrument and acquisition time. — [Copernicus Browser docs](https://documentation.dataspace.copernicus.eu/Applications/Browser.html) (undated; examples from 2023) **[possibly outdated]**
- **Clicking** a tile footprint on the map opens the results panel. Each result has icons for:
  - full metadata (the info icon)
  - showing the product on the map (Visualize)
  - downloading, with a progress bar and a cancel button
  - a list of the product's individual files
  - "Add to Workspace"

  — [Copernicus Browser docs](https://documentation.dataspace.copernicus.eu/Applications/Browser.html)
- **Spectral Explorer** draws the spectral signature "averaged over all the pixels within this box", and "this feature is only available for Sentinel-2 imagery at the moment". Other tools: Histogram, Statistical Info (time series), Pins (exported or imported as JSON), Compare (Split and Opacity modes) and Timelapse. — [Copernicus Browser docs](https://documentation.dataspace.copernicus.eu/Applications/Browser.html)

#### USGS EarthExplorer
- "The **Results** tab lists the results of your search", 10 records per data set at a time, with icons under each record. Browse overlay images "are not downloadable, only used for visualization purposes". — [EarthExplorer Help Index](https://www.usgs.gov/centers/eros/science/earthexplorer-help-index) (page dated 2024-05-15) **[pre-2025]**
- The results guide (from search excerpts) describes:
  - **Show Browse Overlay**, which puts the scene's preview on the map; right-clicking the icon changes the band combination
  - an opacity slider for browse overlays
  - **Show All Browse from Current Result Page**
  - **Show Metadata and Browse**
  - a footprint or browse image for each result, shown on the map
  - a bulk-download (BDWA) icon

  — [EarthExplorer Results guide PDF, updated Aug 2024 (my tools could not extract the PDF text, so these come from search excerpts)](https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/media/files/Results_Updated082024.pdf) **[pre-2025]**
- Metadata can be exported as GeoJSON, KMZ (with or without browse), CSV, comma- or pipe-delimited text, shapefile or FGDC. — [GloVis help index, via a search excerpt](https://www.usgs.gov/centers/eros/science/glovis-help-index) (undated)

#### DLR EOWEB GeoPortal (EnMAP)
- **Result views:** results appear in three linked views: a table, a **Quicklook View** with the preview images, and a **Footprint View** with each product's coverage on the map. "Marking a product in any view also marks it in the others."
- **Ordering:** you select products and press "Order", and an order confirmation with an identifier is shown.

  — [EGP user guide v2.2.0, via search excerpts](https://eoweb.dlr.de/egp/docs/user/DIMS-DLR-EGP-UG-5149-2.2.0.pdf) and [EGP "Find and Order" docs](https://eoweb.dlr.de/egp/docs/user/explore_and_order.html) (2023) **[pre-2025]**
- EnMAP access needs a registered account. You draw a rectangle on the "advanced map", choose EnMAP in the collection filter, and can tick a box to include low-quality records. L1B, L1C and L2A products are delivered by FTPS. — [EnMAP-Box data access docs, via a search excerpt](https://enmap-box.readthedocs.io/en/latest/usr_section/data_access.html) (2026)

#### HyperCoast (open-source Python; notebook map)
- **Loading and display:** EMIT data are read with `hypercoast.read_emit(filepath)` and shown with `m.add_emit(dataset, wavelengths=[1000, 600, 500], vmin=0, vmax=0.3, layer_name="EMIT")`.
- **Spectra:** `m.add("spectral")` plots spectra "from the mouse clicked location", `xlim=(400, 1200)` limits the wavelength range, and `m.spectral_to_df()` / `m.spectral_to_gdf()` export the clicked spectra.

  — [HyperCoast EMIT example](https://hypercoast.org/examples/emit/) (page dates 2024-04-22 and 2024-08-20) **[pre-2025]**

#### What researchers value (general earth-observation portals; nothing specific to hyperspectral)
- A geoportal usability study (Germany and Namibia) reports these key problems: "inefficient search mechanisms, inefficient presentation of search results, lack of user guidance, inefficient map interactions, and inefficient metadata descriptions". — [MDPI IJGI 15(2):82, via a search excerpt; not opened](https://www.mdpi.com/2220-9964/15/2/82) (2026)
- NASA runs periodic usability studies of Earthdata Search. One question it asks is "At what point do the map and timeline become useful / at what point are they in the way?" — [Earthdata wiki, via a search excerpt](https://wiki.earthdata.nasa.gov/x/Ior4Bw) (undated)
- In the WEkEO 2025 user survey (results published February 2026), users asked for clearer visualisation and data-selection tools and for stronger metadata standardisation. — [WEkEO 2025 user survey, via a search excerpt](https://wekeo.copernicus.eu/news/wekeo-2025-user-survey)
- Many portals offer cloud cover as a main filter:
  - a slider in GloVis/EarthExplorer ([GloVis help](https://www.usgs.gov/centers/eros/science/glovis-help-index))
  - NASA's Satellite Data Explorer ([CSDA SDX](https://science.nasa.gov/earth-science/csda/satellite-data-explorer))
  - UMD's coincident-data search ([CODD](https://codd.umd.edu))
  - Maxar, which separates "area cloud cover" from "image cloud cover" ([Maxar docs](https://xpress-docs.maxar.com/Imagery_Discover/ImageryAreas_filters.htm))

  (all via search excerpts, undated)

### Inferences
- **The common pattern:** a list linked to the map in both directions (hovering highlights the footprint, clicking selects); a quick-look for each scene; a metadata panel; actions per scene (show preview on map, view metadata, download or order); filters for date and cloud cover. The site already has the list-map link for selection. It lacks hover highlighting, quick-looks, cloud cover and actions.
- **Fit to the current card** ([ObservationCard.tsx](../../frontend/src/components/ObservationCard.tsx)): the collapsed card shows the "60 m pixels" and "285 bands" chips (lines 46–47). These are constants for every EMIT scene ([emit.py lines 28–31](../../backend/app/emit.py)), so they don't help users tell scenes apart. Per-scene fields would: time in UTC, cloud cover %, product version (v002 or v001), and later a small thumbnail.
- **The expanded card** (`Details`, lines 63–92) is the natural place for:
  - the preview image (replacing the "Preview not available yet" box, lines 76–81)
  - a "Show on map" toggle with an opacity slider, as in EarthExplorer
  - "Open in Earthdata Search"
  - "Copy citation / DOI"
  - later, a sign-in-only "Get data" action that shows the file size up front (as Earthdata Search's project page does) and a progress state (as Copernicus Browser does)
- **Fit to the current map** ([ObservationMap.tsx lines 90–121](../../frontend/src/components/ObservationMap.tsx)): only the selected footprint is emphasised. Highlighting the footprint when a card is hovered or focused would match Earthdata Search.
- **Grouping by pass:** consecutive scenes from one ISS pass share `ORBIT` and have consecutive `SCENE` numbers. The three v002 fixture scenes are scenes 3, 4 and 5 of orbit 2408515, 12 s apart ([fixture](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)). Grouping them as one pass would shorten the list. I saw no portal doing this for EMIT.
- **Clicking for a spectrum** (HyperCoast, Copernicus Spectral Explorer) is the feature that sets hyperspectral tools apart. It depends on reading pixel values from the protected data files, which other researchers cover.
- **The site is now connected** (rechecked 2026-11-29). The list gets real EMIT scenes from the backend through `POST /api/search` ([services/observations.ts](../../frontend/src/services/observations.ts)). The old "Sample data" banner has been replaced by "Only NASA's EMIT scenes for now. A search shows at most the 100 newest." ([ResultsList.tsx lines 44–47](../../frontend/src/components/ResultsList.tsx); 100 is `MAX_RESULTS` in `backend/app/search.py`). The card, the map and the shared types are unchanged since these notes were written, so the line references to them still hold, and there are still no previews.

### Gaps
- **Earthdata Search granule thumbnails:** I could not confirm from a primary source how Earthdata Search shows granule thumbnails for EMIT in the list or on the map. The source file I tried (`GranuleImage.jsx` on GitHub) returned 404, and the 2024 article describes only collection-level sample imagery on the map.
- **EarthExplorer results PDF:** my tools could not extract the text, so the icon names above come from search excerpts. Other icons (compare browse, order, exclude scene) are unverified.
- **VISIONS:** I did not use the MMGIS app interactively, so the exact fields its information tool shows are unknown.
- **EOWEB GeoPortal:** the current interface after the 2023 guide is unverified, and an account is needed to see it.
- **leafmap:** not checked separately.
- **What hyperspectral researchers value:** I found no user study on this. The points above come from general earth-observation portals.

## 2. The preview PNG's geometry, and how to place it on the Leaflet map

### Takeaway
EMIT's public preview PNG is in **raw sensor (swath) geometry**, not north-up or orthorectified. It is 1242 × 1280 px for both v002 and v001, the four corners hold image data (no transparent areas), and the only transparent pixels are a horizontal 32-line gap. In the scene I checked, the image is rotated about 137° and **mirrored** compared with a map. Fitting it to the outline's bounding box with `L.imageOverlay` would put its corners 54–129 km from where they belong, so that option is out. A three-corner affine overlay works: image top-left = outline point P0, top-right = P1, bottom-left = P3, using the v002 corner order. It predicts the fourth corner to within 0.7 km. The plugin for this, Leaflet.ImageOverlay.Rotated, is tiny and its dependency range accepts Leaflet 1.9.4, but it was last published in 2019 and only tested with Leaflet 1.0 prereleases. A card-only thumbnail is the simple fallback.

### Cited Findings

#### Measured on the downloaded preview (checked 2026-11-24)
- **Download:** `EMIT_L2A_RFL_002_20240325T223328.png` came back as 2,312,381 bytes of `image/png`, matching `SizeInBytes` in the fixture. — [preview PNG](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223328/EMIT_L2A_RFL_002_20240325T223328.png); [fixture](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)
- **Format:** 1242 × 1280 px, 8-bit RGB, not interlaced, with a `tRNS` chunk that marks pure black (0,0,0) as transparent. There is no alpha channel or text chunk. — same PNG, read with `file`, `sips` and a standard-library decoder
- **Transparent pixels:** none at the corners or edges; all four corner pixels are opaque ground colours. Black (transparent) pixels make up 39,757 px (2.50%): 32 complete rows (768–799) plus 13 scattered pixels in 7 other rows. The Read tool shows the 32-row band as black. — same PNG
- **v001:** the first 64 bytes of the v001 preview of the same scene (Range request, HTTP 206) give 1242 × 1280, 8-bit RGB, the same size as v002. — [v001 preview PNG](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.001/EMIT_L2A_RFL_001_20240325T223328_2408515_003/EMIT_L2A_RFL_001_20240325T223328_2408515_003.png)
- **Outline (v002 fixture):**
  - corners: P0 (-118.6561, 36.8895), P1 (-118.0299, 36.3569), P2 (-117.3404, 36.8403), P3 (-117.9652, 37.3793)
  - edges: P0→P1 81.4 km, P1→P2 81.7 km, P2→P3 81.6 km, P3→P0 82.0 km
  - spacing: about 65.6 m per cross-track sample and 64.0 m per line
  - bounding box: 1.3156° × 1.0223°. Its width/height ratio is 1.29 in degrees and 1.03 in Web Mercator, against 0.97 for the image.

  — my calculation from the [fixture](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)
- **Landmark check:** with the image placed at top-left = P0, top-right = P1, bottom-left = P3, I predicted where landmarks should fall and compared with the image:

  | Landmark | Predicted pixel (x, y) | What the image shows |
  |---|---|---|
  | Owens Lake | ≈(1239, 188) | A green lake with white salt shores at the top right |
  | Lone Pine | ≈(895, 263) | On the Owens Valley floor, which runs from lower left to upper right |
  | Mt Whitney | ≈(724, 0), on the top edge | The snowy Sierra Nevada crest along the top left |
  | Saline Valley salt lake | ≈(1045, 659) | A red and white salt pan near (1000, 620) |

  So image "right" points to a bearing of 136.5° (south-east) and image "down" to 48.1° (north-east), which is the direction the ISS was flying (scenes 3 to 6 step north-east). "Down" is 88° counter-clockwise from "right"; on a north-up map it would be 90° clockwise. The image is therefore **mirrored**. Ground north points to the image's bottom-left corner (P3, the northernmost corner). — my reading of the [preview PNG](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223328/EMIT_L2A_RFL_002_20240325T223328.png) against the fixture outline
- **Placement errors:**
  - A three-corner affine fit (P0, P1, P3) puts the bottom-right corner at (-117.3390, 36.8467). The real P2 is 0.72 km away, about 11 px.
  - Stretching the image over the bounding box would put its corners 53.7, 129.2, 129.2 and 53.7 km from their true positions.
  - An affine fit computed in Web Mercator and one computed in degrees differ by up to 380 m inside the scene.

  — my calculation
- **v001 outline of the same scene:** it starts at the north corner (-117.8085, 37.4957), not the west corner. Its west and east corners match v002's, but its north and south corners are about 19–20 km further out. That makes it a larger parallelogram, roughly 101 × 84 km. — my calculation from the [v001 fixture](../../backend/tests/fixtures/cmr_emitl2arfl_001.json)

#### Product documentation
- EMIT L2A data are provided "in a non-orthocorrected spatially raw NetCDF4 (.nc) format". The geometry lookup table (GLT) is "an orthorectified image (EPSG:4326) consisting of 2 layers containing downtrack and crosstrack indices". The tutorial's orthorectified example array is "2009x2353x285 (lat,lon,bands)", and empty cells get the fill value -9999. — [Exploring EMIT L2A Reflectance notebook](https://nasa.github.io/LPDAAC-Data-Resources/external/Exploring_EMIT_L2A_Reflectance.html) (last modified 2023-11-27, imported 2025-01-22) **[pre-2025]**
- The collection metadata gives the coordinate system as "Geographic Latitude and Longitude" (WGS84) and the resolution as 60 m × 60 m. — [CMR UMM-C v002](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD) (checked 2026-11-24)
- CMR also lists `EMITL3RFL` v002, "EMIT L3 Gridded Surface Reflectance and Uncertainty 60 m V002" (2022-08-09 onward). I did not examine its browse images. — [CMR EMIT collection list](https://cmr.earthdata.nasa.gov/search/collections.json?provider=LPCLOUD&short_name=EMIT*&options[short_name][pattern]=true) (checked 2026-11-24)

#### How the PNG URL is served (checked 2026-11-24)
- The `data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/...png` URL answers with **303** to a signed CloudFront URL (parameters `Expires`, `Signature`, `Key-Pair-Id`). The `Expires` value was 2026-11-24 23:54:49 UTC for a request made at about 22:54 UTC, so the signed URL lasts about 1 hour. — HEAD and GET requests to the [preview PNG](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223328/EMIT_L2A_RFL_002_20240325T223328.png)
- A HEAD request with an `Origin` header got **no `Access-Control-Allow-Origin`** header, either from the redirect or from the CloudFront response. — same

#### Leaflet, the plugins and React-Leaflet (checked 2026-11-24)
- The site uses `leaflet ^1.9.4`, `react-leaflet ^5.0.0` and `@types/leaflet ^1.9.22`. — [frontend/package.json](../../frontend/package.json)
- npm's `latest` Leaflet is still **1.9.4**, published 2023-05-18. Other tags are `beta` 2.0.0-beta.5 (published 2026-11-19) and `alpha` 2.0.0-alpha.1 (2025-08-16; 2.0.0-alpha was 2025-05-18). The 2.0 beta package is ESM (`"type": "module"`). — [npm registry: leaflet](https://registry.npmjs.org/leaflet)
- Leaflet 2.0 "dropped UMD and global L in favor of modern ESM". The 2.0 migration guide says Leaflet now uses classes instead of factory functions. — [Leaflet 2.0 alpha post (2025-05-18), via a search excerpt](https://leafletjs.com/2025/05/18/leaflet-2.0.0-alpha.html); [MIGRATION.md (2.0.0-beta.1), via a search excerpt](https://unpkg.com/leaflet@2.0.0-beta.1/MIGRATION.md)
- `react-leaflet` 5.0.0 (published 2024-12-14) has peer dependencies `react ^19.0.0`, `react-dom ^19.0.0` and `leaflet ^1.9.0`. Its licence is **Hippocratic-2.1**. — [npm registry: react-leaflet](https://registry.npmjs.org/react-leaflet)
- **`L.ImageOverlay` options in Leaflet 1.9.4:**
  - `opacity` = 1.0
  - `alt` = '' — "Text for the `alt` attribute of the image (useful for accessibility)"
  - `interactive` = false
  - `crossOrigin` = false — "This is needed if you want to access image pixel data"
  - `errorOverlayUrl`
  - `zIndex` = 1
  - `className`

  Methods include `setUrl`, `setBounds`, `setOpacity`, `setZIndex`, `bringToFront`, `bringToBack` and `getElement`. — [Leaflet 1.9.4 source, src/layer/ImageOverlay.js](https://unpkg.com/leaflet@1.9.4/src/layer/ImageOverlay.js)
- **leaflet-imageoverlay-rotated 0.2.1** — [npm registry](https://registry.npmjs.org/leaflet-imageoverlay-rotated); [bundlephobia](https://bundlephobia.com/package/leaflet-imageoverlay-rotated@0.2.1):
  - published 2019-07-25 **[pre-2025]**
  - declares `leaflet` `^1.0.0` as a dependency (not a peer)
  - **Beerware** licence
  - 2.4 kB minified, 1.0 kB gzipped
- **What its README says:**
  - Usage: `L.imageOverlay.rotated(url, topleft, topright, bottomleft, options)`, where the three points are "the `L.LatLng`s of the top-left, top-right and bottom-left corners of the image" and "might not neccesarily be at the top or at the left of each other".
  - The image is "rotated _and_ skewed".
  - "This plugin has been tested only with Leaflet 1.0.0-beta and 1.0.0-rc1."
  - The repository has 100 stars, 27 forks, 3 open issues and 2 open pull requests.

  — [GitHub: Leaflet.ImageOverlay.Rotated](https://github.com/IvanSanchez/Leaflet.ImageOverlay.Rotated) **[pre-2025]**
- **Its source:** it extends `L.ImageOverlay` (`L.ImageOverlay.extend`) and sets `style.transformOrigin = '0 0'` and `style.transform = "matrix(...)"`, an affine CSS matrix. It accepts a URL, an `HTMLImageElement` or an `HTMLCanvasElement`, provides `reposition(topleft, topright, bottomleft)`, and registers itself on the global `L` as `L.imageOverlay.rotated`. — [Leaflet.ImageOverlay.Rotated.js 0.2.1](https://unpkg.com/leaflet-imageoverlay-rotated@0.2.1/Leaflet.ImageOverlay.Rotated.js)
- **leaflet-distortableimage 0.21.9** — [npm registry](https://registry.npmjs.org/leaflet-distortableimage); [bundlephobia](https://bundlephobia.com/package/leaflet-distortableimage@0.21.9):
  - published 2022-10-10 **[pre-2025]**
  - peer dependency `leaflet: 1.x`
  - depends on `exif-js`, `glfx`, `leaflet-toolbar` and `webgl-distort`
  - MIT licence
  - 200.5 kB minified, 61.8 kB gzipped
- **Wrapping a plugin layer in React-Leaflet v5:** use `createElementObject(instance, context)` with `createLayerComponent(createElement, updateElement?)`. `updateMediaOverlay(overlay, props, prevProps)` "Updates the overlay's `bounds`, `opacity` and `zIndex` if the props change". The core API page does not document an ImageOverlay component. — [React-Leaflet core API (v5.x)](https://react-leaflet.js.org/docs/core-api/)

### Inferences
- **Why the PNG is in sensor geometry.** Four independent signs:
  1. Its size, 1242 × 1280, is the size of a raw scene in samples × lines, not the larger orthorectified grid (compare the notebook's 2009 × 2353 example).
  2. A north-up picture of an outline rotated about 45° would leave roughly half its area as empty transparent corners; this one has none.
  3. The 32 missing lines appear as a horizontal band. In an orthorectified image they would be a diagonal band.
  4. The landmarks fit only a rotated, mirrored mapping.

  v001 previews are the same size, so they are almost certainly sensor geometry too.
- **Ranking the placement options:**
  1. **Three-corner rotated overlay** — use this on the map. Pass `topleft = P0`, `topright = P1`, `bottomleft = P3` from the v002 outline, in CMR's point order. The site already keeps that order: [emit.py lines 91–101](../../backend/app/emit.py) drops only the repeated closing point, and `toLatLngs` in [ObservationMap.tsx](../../frontend/src/components/ObservationMap.tsx) keeps the order. A CSS affine matrix can express mirroring, so the mirrored image needs no special handling. To spread the 0.7 km misfit at the fourth corner, compute a least-squares parallelogram from all four corners and pass three of its corners; the error then drops to roughly 0.2 km at each corner. Expect a few hundred metres of extra error from projection, and probably more in steep terrain. That is fine for a quick-look, not for analysis.
  2. **Thumbnail only, in the card** — zero risk; a good first step.
  3. **`L.imageOverlay` on the bounding box** — rejected for these PNGs: features would land tens of kilometres from where they belong.
- **Check each scene before placing its preview.** The edge P0→P1 should be about 1242 × 60–66 m and P0→P3 about 1280 × 60–66 m. If not, show the thumbnail only. This matters for v001: its outlines differ from v002's for the same scene, and I did not check its corner-to-image mapping.
- **Plugin choice.** Leaflet.ImageOverlay.Rotated's range (`^1.0.0`) accepts 1.9.4, so npm will dedupe it onto the site's single Leaflet copy, but it needs a browser test because it was only ever tested with 1.0 prereleases. Its code is short and uses only `L.ImageOverlay.extend` and a CSS matrix, so the site could equally write its own small subclass of `L.ImageOverlay`. Either way, wrap it as a React component with `createLayerComponent`. Leaflet.DistortableImage is built for dragging image corners by hand: it is 25 times larger, drags in WebGL dependencies and was last published in 2022, so it is overkill here.
- **Leaflet 2.0.** The plugin depends on the global `L` and on factory functions, both of which Leaflet 2.0 drops, so it would need rewriting for 2.0. Leaflet 2.0 is still beta (2026-11-19), and React-Leaflet 5 requires `leaflet ^1.9.0`, so staying on 1.9.x is consistent.
- **Fit to the current map** ([ObservationMap.tsx](../../frontend/src/components/ObservationMap.tsx)):
  - Show the overlay only for the selected scene.
  - Put it in its own pane below the outlines so the outline stays on top.
  - Set the selected polygon's fill to 0 while the image is visible; the current `fillOpacity` 0.3 (line 106) would tint it orange.
  - Add an opacity control, as in EarthExplorer.
  - **Click conflict:** `PickLocation` (lines 135–143) turns every map click into a new search point. Since `ImageOverlay` is non-interactive by default, clicking the preview would move the search. If clicking for a spectrum is added later, the map will need an explicit "inspect" mode, or the overlay must be interactive and stop the click from reaching the map.
- **Zoom.** `FitToSelection` caps zoom at 9 (line 169). At 37° N that is about 244 m per screen pixel, so the 1242 px preview is drawn at about a quarter of its resolution. Native 65 m pixels appear around zoom 11.
- **Black pixels.** Because pure black is transparent, gaps of missing lines show the basemap through the image. Any truly black ground pixels also vanish; in this scene that is only 13 pixels.
- **URLs and CORS.** `<img src>` should always use the stable `data.lpdaac...` URL, never the signed CloudFront URL, which expires in about an hour. The missing CORS headers do not affect `<img>` or a CSS transform. They do block reading pixels in a canvas, WebGL warping, or `fetch()` from the browser; any of those would need a backend proxy.
- **Card thumbnail** ([ObservationCard.tsx lines 76–81](../../frontend/src/components/ObservationCard.tsx)):
  - **Shape:** the image is almost square (0.97) while the slot is 16:9 (`aspect-video`). A square slot or `object-contain` would avoid cropping.
  - **Caption:** something like "Quick-look in sensor orientation (not north-up)".
  - **Optional north-up:** a CSS `rotate(...) scaleX(-1)` computed from the bearings of P0→P1 and P0→P3 would turn it roughly north-up, but the image then sits diagonally in its box.
  - **Loading:** the PNGs in the fixtures are 0.2–2.6 MB each, and a search can now return up to 100 scenes, so loading every preview could mean tens to a couple of hundred megabytes. Load an image only when its card is expanded (`loading="lazy"`, `decoding="async"`), not for every card in the list.

### Gaps
- **Generality:** I examined one v002 preview in full and the header of one v001 preview. I did not check other passes (other orbit directions, ISS yaw flips) or other scenes for:
  - the mirroring
  - the rule that the outline's first point is the image's top-left corner

  Check one descending-pass scene before relying on either.
- **How the preview is made:** I found no document describing how the browse PNG is produced (bands, stretch, geometry). I did not open the [user guide PDF](https://lpdaac.usgs.gov/documents/1569/EMITL2ARFL_User_Guide_v1.pdf) or the [ATBD](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md).
- **Overlay accuracy:** I did not measure the error against true orthorectified positions (relief, ISS attitude). That needs the GLT or latitude/longitude arrays from the protected data file, which is out of scope.
- **Plugin test:** I did not run the plugin with Leaflet 1.9.4 in a browser (no installs allowed).
- **Raw scene size:** I did not find documentation stating 1242 cross-track samples × 1280 lines. That figure comes from the PNG headers and fits the notebook's "downtrack, crosstrack, bands" dimensions.
- **L3 product:** I did not check whether EMITL3RFL (gridded) has north-up previews.

## 3. Showing reflectance spectra, and chart libraries for a React 19 app

### Takeaway
Plot reflectance (a unitless fraction, 0–1) against wavelength (nm) on a fixed 380–2500 nm axis. Leave gaps in the line at the bands `good_wavelengths` marks as bad (the deep water-vapour bands near 1320–1440 nm and 1770–1970 nm), shade those regions, and never draw a line across them. When comparing pixels, overlay a few lines in distinct colours that match numbered markers on the map, with a hover read-out and CSV export. For a Vite + React 19 app, uPlot with uplot-react is the smallest full chart library (about 23 kB gzipped, MIT). A hand-built SVG with d3-scale and d3-shape (ISC, about 26 kB) gives the most control. visx (about 50 kB) and Chart.js (about 71 kB) are mid-sized. Recharts (177 kB), Observable Plot, ECharts and Plotly are heavy for one chart.

### Cited Findings
- **What reflectance is:** "Surface reflectance is the fraction of incoming solar radiation reflected [by] Earth's surface", so it has no unit. The `sensor_band_parameters` group holds each band's centre wavelength and full width at half maximum (FWHM). — [Exploring EMIT L2A Reflectance notebook](https://nasa.github.io/LPDAAC-Data-Resources/external/Exploring_EMIT_L2A_Reflectance.html) (modified 2023-11-27) **[pre-2025]**
- **Bad bands:** `good_wavelengths` flags bands to set to NaN. Without it the spectrum shows "flat regions ... around 1320-1440 nm and 1770-1970 nm", "where water absoption features in these regions were removed", and these bands "will have a reflectance of -0.1". The noisy regions "offer little information about targets and can be excluded from calculations". The tutorial plots with `hvplot.line(y='reflectance', x='wavelengths')`. — [same notebook](https://nasa.github.io/LPDAAC-Data-Resources/external/Exploring_EMIT_L2A_Reflectance.html) **[pre-2025]**
- **Band count and range:** 285 bands, 380–2500 nm. These are hard-coded constants in the backend and match the earlier check. — [emit.py lines 28–31](../../backend/app/emit.py). A search excerpt from NASA tutorials gives 381–2493 nm at about 7.5 nm spectral resolution. — [Earthdata tutorial, via a search excerpt; not opened](https://www.earthdata.nasa.gov/learn/tutorials/python-tutorial-explore-emit-l2a-reflectance)
- **Uncertainty:** each granule ships a reflectance-uncertainty file next to the reflectance file (`EMIT_L2A_RFLUNCERT_*.nc`, 1.85 GB). — [v002 fixture](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)
- **Quality masks:** the L2A mask has "6 binary flag bands (1-5, 8) which should be excluded from analysis, and two data bands (6,7)": Cloud, Dilated cloud, Cirrus, Water, Spacecraft and the Aggregate flag, plus AOD550 and H2O (g cm-2). The Aggregate flag is the final mask EMIT uses for mineralogy. A separate `band_mask` "indicates whether or not any given wavelength of any given pixel is interpolated". — [How to use EMIT Quality data notebook](https://nasa.github.io/LPDAAC-Data-Resources/external/How_to_use_EMIT_Quality_data.html) (modified 2023-07-03) **[pre-2025]**
- **What changed in version 2:**
  - It "loosens prior constraint in regions of the spectrum with critical mineral absorption features" and reduces noise at the edges of the deep water-vapour features.
  - It uses epoch-based wavelengths.
  - A new AOD prior can change visible reflectance by about 2%.
  - Adding CO₂ to the state vector changes reflectance by less than 0.5%, most near 2000 nm.

  — [EMIT L2A v1→v2 delta document](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md) (Version 2.0, August 2026)
- **Existing tools:** HyperCoast plots spectra at clicked points, limits the range with `xlim` and exports to a pandas or GeoPandas table ([HyperCoast EMIT example](https://hypercoast.org/examples/emit/), 2024) **[pre-2025]**. Copernicus Browser averages over a drawn box ([Copernicus Browser docs](https://documentation.dataspace.copernicus.eu/Applications/Browser.html)).
- **Contrast for chart lines:** chart lines "should have 3:1 contrast against their background" but "do not need to contrast with each other" where they overlap little. — [W3C Understanding SC 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (WCAG 2.2; checked 2026-11-24)
- **Chart libraries.** Data from the npm registry and bundlephobia, checked 2026-11-24. Sizes are bundlephobia's figures for the whole package entry, minified / gzipped. Libraries that tree-shake (Chart.js, ECharts, visx, Recharts) can come out smaller.

  | Package (latest) | Licence | Last publish (if fetched) | React peer | Min / gzip |
  |---|---|---|---|---|
  | [uplot](https://bundlephobia.com/package/uplot@1.6.32) 1.6.32 | MIT | 2025-03-14 | none (no framework) | 50.8 / 21.9 kB |
  | [uplot-react](https://bundlephobia.com/package/uplot-react@1.2.4) 1.2.4 | MIT | 2025-07-05 | react >=16.8.6 | 3.2 / 1.4 kB |
  | [d3-scale](https://bundlephobia.com/package/d3-scale@4.0.3) 4.0.3 + [d3-shape](https://bundlephobia.com/package/d3-shape@3.2.1) 3.2.1 | ISC | not fetched | none | 51.1/17.6 + 33.3/8.5 kB |
  | [@visx/xychart](https://bundlephobia.com/package/@visx/xychart@4.0.0) 4.0.0 | MIT | 2026-06-11 | ^18 or ^19 (+ @react-spring/web) | 151.7 / 50.3 kB |
  | [chart.js](https://bundlephobia.com/package/chart.js@4.6.2) 4.6.2 + [react-chartjs-2](https://bundlephobia.com/package/react-chartjs-2@5.3.1) 5.3.1 | MIT | wrapper 2025-10-27 | ^16.8 … ^19 | 207.5/70.6 + 2.4/1.0 kB |
  | [@nivo/line](https://bundlephobia.com/package/@nivo/line@0.99.0) 0.99.0 | MIT | not fetched | ^16.14 … ^19 | 285.2 / 96.0 kB |
  | [victory](https://bundlephobia.com/package/victory@38.1.1) 38.1.1 | MIT | not fetched | >=18 | 405.3 / 122.4 kB |
  | [@observablehq/plot](https://bundlephobia.com/package/@observablehq/plot@0.6.19) 0.6.19 | ISC | not fetched | none | 381.5 / 126.9 kB |
  | [recharts](https://bundlephobia.com/package/recharts@3.11.1) 3.11.1 | MIT | not fetched | ^16.8 … ^19 (depends on @reduxjs/toolkit, immer, react-redux) | 659.3 / 177.0 kB |
  | [echarts](https://bundlephobia.com/package/echarts@6.1.0) 6.1.0 (+ echarts-for-react 3.1.0, MIT) | Apache-2.0 | not fetched | n/a | 1114.8 / 368.0 kB |
  | [plotly.js-basic-dist-min](https://bundlephobia.com/package/plotly.js-basic-dist-min@4.3.0) 4.3.0 (+ react-plotly.js 4.1.0) | MIT | not fetched | ^18 or ^19 | 1161.8 / 381.7 kB |

- uPlot calls itself "A small (~45 KB min), fast chart for time series, lines, areas, ohlc & bars (MIT Licensed)" and is Canvas 2D-based. Its own benchmark of 166,650 points lists uPlot 1.6.24 at 47.9 KB / 34 ms, Chart.js 4.2.1 at 254 KB / 38 ms, ECharts 5.4.1 at 1000 KB / 55 ms and Plotly.js 2.18.2 at 3600 KB / 310 ms. The benchmark used older versions of every library. — [uPlot README (via the npm registry)](https://github.com/leeoniya/uPlot) **[possibly outdated]**
- The repository already split Firebase into its own chunk "so the main JavaScript stays under Vite's 500 kB warning". — commit `dddf9f0` (repository history)

### Inferences
- **Chart design for one spectrum:**
  - **x-axis:** "Wavelength (nm)", linear, fixed at 380–2500 for every spectrum so different charts can be compared; ticks every 250 or 500 nm.
  - **y-axis:** "Reflectance (0–1, unitless)", fixed at 0 to max(0.6, highest value in the data) when comparing. Do not rescale each line separately.
  - **Water-vapour bands:** pass `null` for bands where `good_wavelengths == 0`, and treat -9999 as missing, so the line breaks. Shade those wavelength ranges with a labelled light-grey band ("H₂O absorption"). Read the flag from each file instead of hard-coding 1320–1440 and 1770–1970 nm, because v2 uses epoch-based wavelengths.
  - **Uncertainty:** a ±1σ ribbon from the RFLUNCERT file is cheap to add once values are read.
- **Comparing several pixels:**
  - Limit the overlay to about 6 lines, using a categorical palette.
  - Give each pixel a numbered map marker in the same colour as its line.
  - The legend should show latitude/longitude, the scene ID, version and date, with a toggle to hide each line and a "Clear" action.
  - A hover crosshair should show the wavelength and every line's value.
  - Offer a CSV download (wavelength, FWHM, `good_wavelengths` flag, one column per pixel).
  - For a selected area, show the mean ± 1 standard deviation (an average like Copernicus Browser's).
  - Label v001 and v002 spectra clearly, since version 2 changes visible and SWIR values.
- **Quality flags.** Show the pixel's mask flags (Cloud, Cirrus, Dilated cloud, Water, Spacecraft, Aggregate) next to its spectrum and warn when a flagged pixel is plotted. For v002, the mask is a separate collection (see section 4).
- **Library choice.** With 285 points × a few lines, speed doesn't matter, so pick on size, API and licence:
  1. **uPlot + uplot-react:** about 23 kB gzipped, MIT, canvas.
  2. **Hand-built SVG** with d3-scale and d3-shape: about 26 kB, ISC. React renders the `<path>` elements, which allows SVG `<title>`/`<desc>` and full control.
  3. **visx xychart:** about 50 kB, MIT, released 2026-06-11.

  Recharts is the most "React-like" API but about 177 kB gzipped and brings Redux Toolkit. ECharts and Plotly are about 370–380 kB. Whichever you choose, load the chart lazily (`React.lazy` with a dynamic import) so the main bundle stays under Vite's 500 kB warning, as was done for Firebase.
- **Where the chart goes.** The results column ([ResultsList.tsx](../../frontend/src/components/ResultsList.tsx)) is narrow, and spectra need width. A panel or bottom sheet over the map suits them better than the card. The card can carry a "Spectra (n)" link to it.
- **Accessibility.** Canvas charts (uPlot, Chart.js) need an `aria-label` and fallback content; a CSV or table view gives an equivalent for screen-reader users.

### Gaps
- **Null handling:** I did not check how uPlot, Chart.js or Recharts treat null values (gap or connected line). uPlot's README does not mention it.
- **Bad-band value:** the notebook says flagged bands carry -0.1, but a search excerpt from another NASA tutorial said -0.01. I did not settle which is right, so check the files.
- **v002 bad bands:** I did not check the exact bad-band ranges and band centres for v002.
- **Sizes after tree-shaking:** not measured; the table gives bundlephobia's whole-package figures.
- **Release dates:** I did not fetch latest-publish dates for chart.js, recharts, echarts, plotly, Observable Plot, nivo or victory.
- **Display conventions:** I found no user study on spectrum-display conventions. The recommendations come from tutorials, tools and WCAG.
- **Getting the pixel values:** these need the protected data file, which other researchers cover.

## 4. Scene details hyperspectral users expect, and what the CMR records already provide

### Takeaway
The UMM-G granule records in the fixtures already carry most of what users look for per scene:

- exact start and end time (UTC)
- cloud cover %
- day/night flag
- orbit, orbit segment and scene number
- solar zenith and azimuth
- product version and processing-software version
- DOI
- every file's name, size and SHA-512 checksum
- production date
- links: HTTPS, S3, OPeNDAP, the preview and extended metadata

Pixel size, wavelength range, coordinate system, citation, temporal coverage and documentation links are at collection level (UMM-C). Band count and the per-scene mask are not in either record. Today the backend keeps only the ID, the date and the outline, and fills pixel size, bands and wavelengths with constants.

### Cited Findings
- **Fields in the fixture granule records** (examples from v002 scene `EMIT_L2A_RFL_002_20240325T223328` unless noted) — [v002 fixture](../../backend/tests/fixtures/cmr_emitl2arfl_002.json), [v001 fixture](../../backend/tests/fixtures/cmr_emitl2arfl_001.json):

  | Detail | UMM-G field | Example |
  |---|---|---|
  | Scene ID | `GranuleUR`; `meta.concept-id` | `EMIT_L2A_RFL_002_20240325T223328`; `G4386614176-LPCLOUD` |
  | Date and time (UTC) | `TemporalExtent.RangeDateTime` | 2024-03-25T22:33:28Z to 22:33:40Z (about 11–12 s per scene) |
  | Cloud cover | `CloudCover` | 17 (other v002 scenes 45 and 94; v001 35–99) |
  | Day/night | `DataGranule.DayNightFlag` | Day |
  | Pass / scene | `AdditionalAttributes` ORBIT, ORBIT_SEGMENT, SCENE | 2408515, 0, 3 |
  | Illumination | `AdditionalAttributes` SOLAR_ZENITH, SOLAR_AZIMUTH | 49.80°, 235.37° (fixtures span 31.78–52.09° zenith) |
  | Product and version | `CollectionReference` | EMITL2ARFL, 002 |
  | Processing software | `PGEVersionClass`; SOFTWARE_BUILD_VERSION | emit-sds-l2a v2.0.3; 020004 (v001: v1.3.3; 010618) |
  | DOI | `AdditionalAttributes` Identifier_product_doi (+ authority) | 10.5067/EMIT/EMITL2ARFL.002 |
  | Sensor / platform | `Platforms` | ISS / "EMIT Imaging Spectrometer" |
  | Outline | `SpatialExtent...GPolygons[0].Boundary.Points` | 4 corners plus the repeated first point, counter-clockwise |
  | Files, sizes, checksums | `DataGranule.ArchiveAndDistributionInformation` | RFL .nc 1,876,595,787 B; RFLUNCERT .nc 1,851,155,206 B; PNG 2,312,381 B; SHA-512 each |
  | v001 mask file | same (v001 only) | `EMIT_L2A_MASK_001_...nc`, 46.7–50.1 MB |
  | Production date | `DataGranule.ProductionDateTime`; `ProviderDates` | 2026-10-24T06:43:49Z (v002 reprocessing) |
  | Links | `RelatedUrls` by Type | GET DATA (HTTPS .nc), GET DATA VIA DIRECT ACCESS (s3://), GET RELATED VISUALIZATION (PNG), USE SERVICE API / OPENDAP DATA, EXTENDED METADATA (.cmr.json), VIEW RELATED INFORMATION (s3credentials) |

- **Not in the granule records:**
  - pixel size
  - band count and wavelength range
  - place names
  - viewing angles
  - per-scene statistics from the mask other than `CloudCover`
  - the citation text

  — [fixtures](../../backend/tests/fixtures/cmr_emitl2arfl_002.json) (checked 2026-11-24)
- **The v002 collection record:**
  - Title: "EMIT L2A Surface Reflectance and Uncertainty 60 m V002".
  - DOI: 10.5067/EMIT/EMITL2ARFL.002.
  - Citation: title "EMIT L2A Surface Reflectance and Uncertainty and Masks 60 m V002". Creators: Brodrick, Thompson, Greenberg, Bohn, Montgomery, Wilder, Lundeen, Olson-Duvall, Chlus, Clark, Kokaly, Okin, Kalashnikova, Painter and Green. Release date 2026-09-17; publisher NASA Land Processes DAAC, Sioux Falls. The DOI landing page "provides citations in various styles".
  - Coverage: from 2022-08-09, still ongoing; bounding box −54° to 54° latitude.
  - Resolution and coordinates: 60 m × 60 m, "Geographic Latitude and Longitude", WGS84.
  - Average file size: 3.8 GB.
  - Links to the [user guide v1](https://lpdaac.usgs.gov/documents/1569/EMITL2ARFL_User_Guide_v1.pdf), the [ATBD](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md) and the [v1→v2 delta document](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md).

  — [CMR UMM-C v002](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD) (checked 2026-11-24)
- **The v001 collection record:**
  - Title: "EMIT L2A Estimated Surface Reflectance and Uncertainty and Masks 60 m V001".
  - Citation: creator Robert Green, released 2022-11-22.
  - Coverage: ends 2026-08-31.
  - Average file size: 3.7 GB; collection total 837.5 TB.
  - Its abstract says: "The EMITL2ARFL Version 1 data product forward processing ended on August 31, 2026... Historic reprocessing of Version 2 data is underway, so some older scenes may not yet be available."
  - Both abstracts say EMIT measures "sunlit regions of interest between 52° N latitude and 52° S latitude".

  — [CMR UMM-C v001](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=001&provider=LPCLOUD) (checked 2026-11-24)
- **Masks for v002 are a separate collection.** v002 granules contain only the RFL and RFLUNCERT files, while v001 granules also contain a MASK file. CMR lists `EMITL2AMASK` v002 (2022-08-09 to 2026-08-31) and `EMITL2AMASK` v003 (2022-08-09, ongoing). — [CMR EMIT collection list](https://cmr.earthdata.nasa.gov/search/collections.json?provider=LPCLOUD&short_name=EMIT*&options[short_name][pattern]=true) (checked 2026-11-24); [fixtures](../../backend/tests/fixtures/cmr_emitl2arfl_002.json)
- **Time of day varies.** Fixture scenes over the same region were taken at 19:22, 20:58 and 22:33 UTC, which is about 11:30, 13:13 and 14:41 local mean solar time. — my calculation from the [v001 fixture](../../backend/tests/fixtures/cmr_emitl2arfl_001.json)
- **What the site passes on today.** The backend and frontend model carries only `id`, `sensor`, `archive`, `place` (the centre written as coordinates), `collectedOn` (a date, no time), `footprint`, `pixelSizeM`, `bands` and `wavelengthNm`. `to_observation` reads only `GranuleUR`, `BeginningDateTime` and the polygon. — [models.py](../../backend/app/models.py); [emit.py lines 80–114](../../backend/app/emit.py); [observation.ts](../../frontend/src/types/observation.ts)
- **Conflict with the earlier check (2026-11-23):**
  - **Data file size:** the earlier notes say a v002 .nc data file is "about 2.5 GB". The fixtures give 1,876,553,203–1,876,595,787 bytes (about 1.88 GB) for the v002 RFL file and about 1.85 GB each for RFLUNCERT and v001 RFL. CMR's collection-level average is 3.8 GB (v002) and 3.7 GB (v001), which fits RFL + RFLUNCERT per scene.
  - **Preview size:** the earlier notes say previews are "about 0.9 MB for v002 and 2.6 MB for v001". The fixtures show v002 previews of 0.87, 2.19 and 2.31 MB and v001 previews of 0.21–2.59 MB, so size depends on the scene, not the version.

  — [v002 fixture](../../backend/tests/fixtures/cmr_emitl2arfl_002.json), [v001 fixture](../../backend/tests/fixtures/cmr_emitl2arfl_001.json), [CMR UMM-C v002](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD)

### Inferences
- **Collapsed card:** date + time (UTC), cloud cover %, a version badge (v002/v001), the solar zenith angle as an illumination cue (for example "Sun 50° from vertical"), and the distance chip already there.
- **Expanded details:**

  | Row | Content |
  |---|---|
  | Scene | GranuleUR, copyable |
  | Acquired | start and end time UTC, plus local solar time |
  | Pass | orbit and scene number |
  | Cloud cover | from `CloudCover` |
  | Sun | zenith / azimuth |
  | Product | "EMIT L2A Surface Reflectance V002", software version |
  | Pixel size | 60 m nominal (about 64–66 m measured on the checked scene) |
  | Spectral | 285 bands, about 380–2500 nm |
  | Coordinate system | sensor geometry; orthorectify with the GLT |
  | Files | RFL / RFLUNCERT / mask, with sizes |
  | Produced | `ProductionDateTime` |
  | Links | DOI, user guide, ATBD |

  Add a "Cite" button that builds a citation from `CollectionCitations` and the DOI, and when v001 is shown, the note that v001 processing has ended and v002 reprocessing is underway.
- **Fields to add.** [observation.ts](../../frontend/src/types/observation.ts) and [models.py](../../backend/app/models.py) must change together, as models.py's own comment says. Fields that would make this possible:
  - `startTime` / `endTime`
  - `cloudCoverPct`
  - `productVersion`
  - `previewUrl` (the HTTPS `GET RELATED VISUALIZATION` link)
  - `solarZenithDeg` / `solarAzimuthDeg`
  - `orbit` / `scene`
  - `conceptId`
  - `doi`
  - `files[]` (name, bytes)

  `collectedOn` as a bare date loses the time of day, which matters because EMIT's overpass time varies. The frontend now receives scenes only through the `POST /api/search` JSON ([services/observations.ts](../../frontend/src/services/observations.ts)), so a preview needs at least `previewUrl` added to that response before the card or map can show it.
- **"Place"** is currently the centre written as coordinates, which duplicates the "Location" row in `Details` ([ObservationCard.tsx line 66](../../frontend/src/components/ObservationCard.tsx)). A reverse-geocoded name or the pass ID would add information.
- **Masks:** v002 users who need masks must be pointed to the separate EMITL2AMASK collection. The site would have to find the matching mask granule by scene timestamp.

### Gaps
- **Cloud cover:** how `CloudCover` is calculated (which mask flags) is not verified.
- **Matching mask version:** which EMITL2AMASK version (v002 or v003) pairs with EMITL2ARFL v002 is not verified.
- **Viewing angles:** I did not check whether they or per-scene quality statistics are available anywhere without opening the data files.
- **Granule links:** I did not check that `search.earthdata.nasa.gov` accepts a parameter that opens one specific granule. Only the collection-level link is confirmed.
- **User guide and ATBD:** not opened.

## 5. Accessibility (brief): preview alt text, keyboard use of the map and list, and outline contrast

### Takeaway
- **Alt text:** every preview, in the card and on the map, should say what it shows and that it is not north-up. Leaflet's ImageOverlay has an `alt` option for the map version.
- **Keyboard:** keep the results list as the full keyboard path. The map pans and zooms from the keyboard, but the site's outlines and centre dots (Polygon and CircleMarker layers) are not keyboard targets.
- **Outline contrast:** make outlines two-tone. The site's EMIT orange (#ea580c) reaches only 2.1–3.1:1 on the filtered basemap and 1.1–4.4:1 on preview pixels, against the 3:1 that WCAG 2.2 SC 1.4.11 asks for. A white-plus-near-black casing keeps at least 4.2:1 on any background.

### Cited Findings
- **WCAG 2.2 SC 1.4.11 (AA):** "The visual presentation of the following have a contrast ratio of at least 3:1 against adjacent color(s)". This covers "Parts of graphics required to understand the content" and the visual information that identifies interface components and their states. Author-styled focus indicators need 3:1 as well. — [W3C Understanding Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (checked 2026-11-24)
- **Leaflet 1.9.4 keyboard options:**
  - `keyboard` (default `true`): "Makes the map focusable and allows users to navigate the map with keyboard arrows and `+`/`-` keys"
  - `keyboardPanDelta` (default 80)
  - Marker `keyboard`: "Whether the marker can be tabbed to with a keyboard and clicked by pressing enter"

  — [Leaflet 1.9.4 reference](https://leafletjs.com/reference-1.9.4.html)
- **Leaflet accessibility guide (written for Leaflet 2.0 beta):**
  - "The map container and markers are keyboard operable by default."
  - Tab and Shift+Tab move between the map, its markers and its controls. Arrow keys pan, `+`/`-` zoom, and Escape closes popups.
  - Markers need "a unique and descriptive alt or title".
  - Screen readers announce Leaflet's controls.
  - Test "using only a keyboard, as well as using a screen reader".
  - Decorative maps can be hidden from assistive technology with `inert`.

  — [Leaflet accessibility guide](https://leafletjs.com/examples/accessibility/) (© 2010–2026; checked 2026-11-24)
- **ImageOverlay alt:** the `alt` option is "Text for the `alt` attribute of the image (useful for accessibility)". — [Leaflet 1.9.4 ImageOverlay.js](https://unpkg.com/leaflet@1.9.4/src/layer/ImageOverlay.js)
- **The current interface** ([ObservationCard.tsx](../../frontend/src/components/ObservationCard.tsx), [ResultsList.tsx](../../frontend/src/components/ResultsList.tsx), [ObservationMap.tsx](../../frontend/src/components/ObservationMap.tsx), [sensors.ts](../../frontend/src/data/sensors.ts), [index.css](../../frontend/src/index.css)):
  - **Cards:** each card toggle is a `<button aria-expanded>` with a teal focus ring, and the results summary is `aria-live="polite"`.
  - **Map:** scene centres are `CircleMarker`s whose tooltip appears on hover only.
  - **Colours:** outlines use `SENSOR_COLORS.EMIT = '#ea580c'`, and the basemap tiles are filtered with `grayscale(0.85) contrast(0.92) brightness(1.04)`.
- **My contrast calculation** (2026-11-24). Basemap colours are OSM Carto defaults (land #f2efe9, water #aad3df, forest #add19e, residential #e0dfdf, farmland #eef0d5, park #c8facc) run through the site's CSS filter, which I computed in sRGB. Preview backgrounds are greys matching the downloaded preview's luminance percentiles (p10 = 0.017, p50 = 0.047, p90 = 0.216, p99 = 0.567). Ratios below 3:1 are in bold.

  | Outline colour | Land | Water | Forest | Residential | Farmland | Park | Preview p10 | p50 | p90 | p99 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | EMIT orange #ea580c | 3.10 | **2.24** | **2.12** | **2.70** | 3.06 | 3.02 | 4.42 | 3.05 | **1.11** | **2.08** |
  | Search teal #0f766e | 4.77 | 3.44 | 3.25 | 4.15 | 4.71 | 4.64 | **2.87** | **1.98** | **1.39** | 3.20 |
  | White | **1.15** | **1.59** | **1.68** | **1.32** | **1.16** | **1.18** | 15.72 | 10.86 | 3.95 | **1.71** |
  | Near-black #0f172a | 15.56 | 11.22 | 10.61 | 13.52 | 15.35 | 15.13 | **1.14** | **1.64** | 4.52 | 10.45 |

### Inferences
- **Two-tone outlines.** Draw each footprint twice: a 4–5 px near-black (or white) casing under the 2–3 px orange line. Then one of the two tones always has at least 4.2:1 against any background, because white and #0f172a together always clear that. Selection is already shown by line width as well as colour (weight 3 vs 1.5), which helps users who can't see colour; keep it. The teal search circle passes on the basemap but would need a casing where it crosses a preview.
- **Alt text template:** "Colour quick-look of EMIT scene EMIT_L2A_RFL_002_20240325T223328, 25 March 2024 22:33 UTC, 17% cloud. Shown in sensor orientation, not north-up; a black band of missing lines may appear as a gap." Use the same text for the card `<img>` and as the overlay's `alt`. If the card text already gives these details, the card image can use a shorter alt.
- **Keyboard.** In Leaflet, `CircleMarker` and `Polygon` are vector layers, not `Marker`s, so the map's scene shapes are probably not focusable. The list buttons are the keyboard route to every scene and must stay complete.
- **Controls added later** need labels and keyboard support: a labelled `<input type="range">` for overlay opacity, a real button for "Show on map", and Escape to close any spectrum panel.
- **Announcing selection.** When a selection from the list moves the map (`FitToSelection`), an `aria-live` message such as "Showing scene ... on the map" would tell screen-reader users what happened.
- **Spectrum charts** need a text or CSV alternative (see section 3). Spectrum lines need 3:1 against the chart background, not against each other.

### Gaps
- **Untested in practice:** I ran no keyboard or screen-reader test on the site.
- **Leaflet versions:** the accessibility guide I read is the Leaflet 2.0 beta version. I did not confirm that 1.9.4 behaves the same way, and I did not confirm from the docs that Polygon and CircleMarker layers can't take focus.
- **Basemap colours:** the OSM Carto colours are standard defaults that I did not re-check against the live tiles. The CSS filter maths assumes browsers apply these filters in sRGB.
- **Image backgrounds:** contrast over the preview comes from one scene's luminance distribution only.
