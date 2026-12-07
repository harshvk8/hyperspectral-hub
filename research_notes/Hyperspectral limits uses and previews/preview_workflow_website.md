# Showing NASA EMIT scene previews on the website: build workflow, look and behaviour

Research date: 2026-12-05. Repository files were read on branch `dev` at commit `c46a6f2` (clean tree). Links to repository files are relative to this notes file.

**How I worked**
- **Builds on, does not repeat:** [preview_plan.md](../Project%20value%20approach%20and%20workflows/preview_plan.md) sections 2, 3, 5 and 6, and [showing_scenes.md](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md) sections 1, 2 and 5. Where those notes already settle a point, I cite them instead of re-researching.
- **Real-browser test (new):** I installed `puppeteer-core` 26.0.0 in the session scratchpad (not the repo) and drove the installed Google Chrome 158.0.8127.108, headless, against a small static test page served from `127.0.0.1`. The page loaded three real EMIT v002 preview PNGs, one made-up URL, and one image with `crossorigin`. Script and page: `/private/tmp/claude-501/-Users-harshvardhan-Desktop-Projects-hyperspectral-hub/99ca715e-b47d-40b6-8912-6a0e1dee47ad/scratchpad/preview_ui/tool/check.mjs` and `.../preview_ui/site/index.html`.
- **Requests:** User-Agent `research-check/1.0`; no cookies, tokens or Authorization headers; I did not open `backend/.env`.
- **Repository:** I changed nothing except this file and committed nothing.
- **Not found:** the "puppeteer-core scripts outside the repo" that the task mentions. I found no `puppeteer-core` folder within 6 directory levels of `/` and no puppeteer note in the project memory, so the checks below are written as a fresh script outline.

> **Size discrepancy to resolve:** the task brief says a preview is "about 0.9 MB". Two previews fetched today were 1,823,634 bytes and 2,543,231 bytes (`content-length` from CloudFront), and preview_plan.md §1 found a median of 1.83–2.25 MB (largest 5.96 MB) from CMR `SizeInBytes` across 17,005 records. Plan for about **2 MB per preview, up to about 6 MB**, unless the other agent measured something different (for example a different product).

---

## 1. Where the preview should appear first: expanded card, details panel, hover tooltip, or map

### Takeaway
Show it first **inside the expanded result card**, in the grey slot that already reads "Preview not available yet". This is the smallest useful step: the card mounts its details only when selected, so the image loads only on demand, and the slot, layout and selection flow already exist. A hover tooltip is the wrong place (touch devices, bandwidth, accessibility). A separate details panel has no room in the current three-column layout. The map overlay should come later, once the back end sends safe image corners.

### Cited Findings
- **Layout.** `HomePage` is a grid: filters `22rem`, results `24rem`, map `minmax(0,1fr)` at `xl`; below `xl` the three stack, with the map (`order-2`, `h-[28rem]`) between the filters and the results (`order-3`). There is no fourth column or drawer for a details panel. — [HomePage.tsx lines 31–63](../../frontend/src/pages/HomePage.tsx)
- **One selection, shared by list and map.** `selectedId` lives in `HomePage` and is passed to both `ResultsList` and `ObservationMap`. `activeId` drops the selection if a new search no longer contains it. — [HomePage.tsx lines 17–20, 40–62](../../frontend/src/pages/HomePage.tsx)
- **The card is a disclosure.** The card's header is a `<button aria-expanded={selected} onClick={onToggle}>`, and `{selected && <Details result={result} />}` mounts the details only when expanded. When `selected` becomes true, an effect calls `scrollIntoView({ block: 'nearest', behavior: 'smooth' })`, so selecting a footprint on the map brings the card into view. — [ObservationCard.tsx lines 15–18, 27–51](../../frontend/src/components/ObservationCard.tsx)
- **The slot is already there.** `Details` starts with `<div className="grid aspect-video place-items-center rounded-md bg-linear-to-br from-slate-100 to-slate-200 …">` containing `ImageIcon` and "Preview not available yet". The doc comment says "a slot for the preview". — [ObservationCard.tsx lines 62–81](../../frontend/src/components/ObservationCard.tsx)
- **Only one card is open at a time.** `onToggle={() => onSelect(result.id === selectedId ? null : result.id)}` over up to 100 cards. — [ResultsList.tsx lines 74–83](../../frontend/src/components/ResultsList.tsx)
- **The map tooltip is text only** (`{result.place} · {result.sensor} · {date}`) on the centre `CircleMarker`. Clicking a footprint or marker calls `onSelect`. — [ObservationMap.tsx lines 90–122](../../frontend/src/components/ObservationMap.tsx)
- **Earthdata Search puts a small thumbnail in the result row and links it to the full browse image in a new tab** (`<a href={browseUrl} title="View image" target="_blank">` around a 60 × 60 image). — [GranuleResultsBrowseImageCell.jsx](https://github.com/nasa/earthdata-search/blob/main/static/src/js/components/GranuleResults/GranuleResultsBrowseImageCell.jsx) (main branch, checked 2026-12-05)
- **WCAG "content on hover or focus"** requires hover content to be dismissible, hoverable and persistent; a hover-only preview also has no equivalent on touch screens. — [WCAG 2.2 SC 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) (criterion text; not re-fetched today)

### Inferences
- **First step (this one): the expanded card.** Replace the placeholder slot with the image. The load-on-open behaviour comes for free from the `selected &&` gate. The rest of the app (`ResultsList`, `HomePage`, `ObservationMap`, the service and the hook) needs no change.
- **Why not a hover tooltip:**
  1. Passing the mouse over 10 cards would start 10 downloads of about 2 MB each.
  2. Touch screens have no hover, and the site is meant to work "from a laptop down to a phone" ([README.md](../../README.md), "What works today").
  3. A Leaflet tooltip cannot hold focusable content (the error link), and making it meet SC 1.4.13 is extra work for no gain.
- **Why not a separate details panel now:** it would need a new column, drawer or route, plus focus handling. The card already is the details view. Revisit it only if compare or spectra need more room (section 7, later steps).
- **Why not the map first:** placing the image needs `previewCorners` from the back end, a custom Leaflet layer, and the v001 exclusion (preview_plan.md §3). The card thumbnail needs only `previewUrl`.
- **Map and card stay linked anyway:** clicking a footprint already selects the scene and expands the card, so the map-first user also gets the preview, in the list.

### Gaps
- I did not test the layout with real users; the choice is based on the current code, cost and portal patterns.

---

## 2. Loading behaviour: load on open, lazy, async decode, fixed box, placeholder, error state, alt text; React 19 and browser specifics

### Takeaway
Use a plain `<img>` with `loading="lazy"`, `decoding="async"`, `width={1242}`, `height={1280}` and **no `crossOrigin`**, inside a box with a fixed `aspect-[1242/1280]` and `max-h-72`. Track `'loading' | 'loaded' | 'failed'` in state, reset by `key={url}`. A real Chrome 158 run confirmed the key assumptions: the NASA URL loads through its 303 redirect with no console noise; a lazy image inside a scroll container is **not** fetched until scrolled near; a cached image still fires `load`; `crossorigin="anonymous"` breaks the image with a CORS console error; and a missing file fires `error`. React 19 attaches `load`/`error` listeners before setting `src` and sets `src` last, so `onLoad` cannot be missed in this client-rendered app.

### Cited Findings
- **Chrome 158 test (2026-12-05), all on one page with a 360 × 500 px `overflow:auto` list:**

  | Case | Result |
  |---|---|
  | Lazy `<img>` near the top of the scroll box (`EMIT_L2A_RFL_002_20230730T091352`) | Requested at once: `303` from `data.lpdaac.earthdatacloud.nasa.gov`, then `200` from `d1nklfio7vscoe.cloudfront.net`, `content-length` 1,823,634, no `Access-Control-Allow-Origin`. `load` fired at about 1.7 s; `naturalWidth × naturalHeight` = 1242 × 1280. |
  | Lazy `<img>` 12 × 220 px further down inside the same scroll box (`…20240610T135849`, Crete) | **Not requested** after 6 s (absent from `performance.getEntriesByType('resource')`; `complete` false). After setting the box's `scrollTop` to the end, it was requested (2,543,231 bytes) and `load` fired. |
  | Same URL again in a new `Image()` | `load` fired after about 1 ms, `complete` true (served from cache). |
  | `crossorigin="anonymous"` on a real preview URL | `error` event, and the console logged "has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource." |
  | Made-up URL under the same host (`…/EMITL2ARFL.002/NOPE/NOPE.png`) | `error` event; request failed with `net::ERR_BLOCKED_BY_ORB`. `curl` shows the host answers `404 text/html` directly, without a 303. |
  | Box `position:relative; aspect-ratio:1242/1280; max-height:18rem; margin:auto` in the 360 px list | Rendered 279 × 287 px; the absolutely positioned `<img>` filled it. |

  — my test; script `/private/tmp/claude-501/-Users-harshvardhan-Desktop-Projects-hyperspectral-hub/99ca715e-b47d-40b6-8912-6a0e1dee47ad/scratchpad/preview_ui/tool/check.mjs`
- **Lazy loading in scroll containers is a deliberate Chrome behaviour.** Chromium's "Lazy load scroll margin" intent (posted 2023-11-21, estimated milestone 121, behind the default-on flag `LazyLoadScrollMargin`) changes the lazy-load intersection observer "to use a scrollMargin instead of a rootMargin", for "lazy loading images contained inside CSS scrollers". — [blink-dev: Intent to Ship: Lazy load scroll margin](https://groups.google.com/a/chromium.org/g/blink-dev/c/cn9_443jGgI)
- **`display: none` blocks lazy loading.** web.dev says Chrome, Safari and Firefox don't load lazy images styled `display: none`, on the image or a parent. — [web.dev: Browser-level image lazy loading](https://web.dev/articles/lazy-loading-images) (seen as a search excerpt, not opened)
- **React sets `src` last on `<img>`.** React DOM's comment: "Safari (and possibly Firefox) begin fetching the image as soon as the `src` or `srcSet` property is set and if we set these before other properties that can modify the request (such as crossorigin) … then the browser will load the wrong thing or load more than one thing. This implementation ensures src and srcSet are set on the instance last." The `case 'img'` branch calls `listenToNonDelegatedEvent('error', …)` and `listenToNonDelegatedEvent('load', …)` first, then the other props, then `srcSet`, then `src`. — [ReactDOMComponent.js (main), lines ~1118–1163](https://github.com/facebook/react/blob/main/packages/react-dom-bindings/src/client/ReactDOMComponent.js) (checked 2026-12-05)
- **The app is client-rendered under `StrictMode`** (`createRoot(...).render(<StrictMode><App /></StrictMode>)`), with no server rendering. — [main.tsx](../../frontend/src/main.tsx)
- **The service does not validate the response:** `return (await response.json()) as SearchResult[]`. — [observations.ts line 29](../../frontend/src/services/observations.ts)
- **The back end does not send `previewUrl` yet:** `grep -i preview backend/app/*.py` found nothing on 2026-12-05. — [backend/app](../../backend/app/)
- **Earthdata Search's image component** shows a spinner while `!isLoaded && !isErrored`, renders the `<img>` with fixed `height`/`width`, and on `onError` only sets `isErrored` (with the comment "TODO This can be improved by adding some sort of visual indication to the user"), so a failed thumbnail just disappears. — [EDSCImage.jsx](https://github.com/nasa/earthdata-search/blob/main/static/src/js/components/EDSCImage/EDSCImage.jsx) (checked 2026-12-05)
- **MDN on `width`/`height`, `decoding`, `alt`, `error`, `crossorigin`:** already quoted in [preview_plan.md §2](../Project%20value%20approach%20and%20workflows/preview_plan.md).
- **Black is transparent in the PNG** (a `tRNS` chunk), and 0.9% of v001 previews are almost entirely black. — [showing_scenes.md §2](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md); [preview_plan.md §1](../Project%20value%20approach%20and%20workflows/preview_plan.md)

### Inferences
- **The component (`ScenePreview`), states and markup:**

  | State | When | What shows | Accessibility |
  |---|---|---|---|
  | `none` | `!url` (null, **or `undefined`** if the website ships before the back end, because the service casts without checking) | Grey box with the image icon and "No preview for this scene" | Plain text; no `<img>` |
  | `loading` | `<img>` mounted, no `load`/`error` yet | Box at its final size; spinner or "Loading preview…" text **rendered only in this state**; `<img>` present with `opacity-0` | The placeholder text is removed when loaded, so a screen reader doesn't hear "Loading preview…" plus the alt text |
  | `loaded` | `onLoad` | Image fades in (`transition-opacity`, `motion-reduce:transition-none`) with `object-contain` on a neutral background; caption below | `alt` read once; caption is plain text |
  | `failed` | `onError` | `<img>` removed (no broken-image icon); "Preview couldn't be loaded" and a link "Open image in a new tab" to the same URL | Link is focusable and descriptive |

- **Keep the `<img>` in the layout while loading.** Hide it with `opacity-0`, not `hidden`/`display:none`, or lazy loading never starts (web.dev).
- **Fixed box:** `relative mx-auto aspect-[1242/1280] max-h-72 rounded-md bg-slate-100` (or a faint checkerboard). Chrome sized this box at 279 × 287 px in a 360 px list, close to the 24rem results column. Because the box has its final size from the first paint, `ObservationCard`'s `scrollIntoView` (which runs right after `Details` mounts) scrolls to the card's real height, and nothing jumps when the image arrives.
- **`<img>` attributes:** `src`, `alt`, `width={1242}`, `height={1280}`, `loading="lazy"`, `decoding="async"`, `className="absolute inset-0 size-full object-contain"`, `onLoad`, `onError`. Never `crossOrigin`, never `referrerPolicy`. React 19 sets `loading` before `src`, so the lazy hint is honoured in Safari too.
- **No `img.complete` guard needed.** React attaches the listeners before `src`, and a cached image still fires `load` asynchronously (1 ms in the test). The guard in preview_plan.md §2 Gaps is only needed for server-rendered HTML, which this app doesn't have. StrictMode double-runs effects in development but does not create the `<img>` twice.
- **Reset by key:** `<ScenePreview key={url ?? 'none'} …/>`, so a new URL starts in `loading` without setting state in an effect (the pattern [useObservationSearch.ts](../../frontend/src/hooks/useObservationSearch.ts) also follows). A refreshed search that returns the same scene keeps the card (`key={result.id}`) and the image mounted, so there is no reload.
- **Lazy is a second guard, not the main one:** the `selected &&` gate stops 99 of 100 downloads; `loading="lazy"` covers an open card scrolled out of the list before its image starts. Chrome 158 honoured it inside the scroll box.
- **Caption:** "Colour quick-look in the sensor's orientation (not north-up). Black areas have no data." This covers both the rotation (preview_plan.md §3) and transparent or nearly empty previews.
- **Alt text:** describe the content, not the file. Suggested: `Colour quick-look of the EMIT scene over ${place}, ${formatDate(collectedOn)}, in the sensor's orientation (not north-up)`. Using the place rather than the long granule ID reads better aloud; this differs slightly from the earlier template (showing_scenes.md §5), which used the ID.
- **Don't add** `fetchPriority`, `preload()` or prefetch on hover/focus: each would spend about 2 MB before the user asks.

### Gaps
- **Safari and Firefox** were not tested: lazy loading inside the scroll box, the 303 redirect, and `aspect-ratio` with `max-height` were seen only in Chrome 158.
- **Slow networks:** I measured no load times on throttled connections; about 1.7 s for 1.8 MB was on this machine's connection.
- **CloudFront cache headers** for the 200 response were not recorded, so how long re-opening a card is served from the browser cache beyond the same page session is unknown (the 303 itself had `cache-control: private, max-age=3540` on 2026-11-24, per preview_plan.md §1).

---

## 3. How established portals show scene previews, and what works well

### Takeaway
Two patterns recur: a **small thumbnail in the result list** with a way to see the **full browse image**, and a **browse overlay on the map**, usually with an opacity control. Earthdata Search keeps its list thumbnails tiny (60 × 60) by **scaling browse images on its own server** and opens the full image in a new tab. On the map it draws GIBS tiles clipped to the footprint, not the browse PNG. Because this project has decided to link to NASA's images rather than copy them, it cannot have server-scaled thumbnails on every card. So: thumbnail only in the opened card now, full-size view and map overlay later.

### Cited Findings
- **Earthdata Search (NASA), from its source code (main branch, checked 2026-12-05):**
  - List thumbnails are 60 × 60 (`height={60} width={60}`), with alt "Browse Image for {title}", wrapped in a link to the full `browseUrl` with `target="_blank"` and `title="View image"`. If there is no thumbnail or the browse flag is false, the cell is empty. — [GranuleResultsBrowseImageCell.jsx](https://github.com/nasa/earthdata-search/blob/main/static/src/js/components/GranuleResults/GranuleResultsBrowseImageCell.jsx)
  - Thumbnails come from a serverless `scaleImage` handler: it downloads the original from `imageSrc`, resizes it with `sharp` to the requested `h`/`w`, caches both the original and the resized image, and on failure returns an "image unavailable" picture with HTTP 200. — [serverless/src/scaleImage/handler.js](https://github.com/nasa/earthdata-search/blob/main/serverless/src/scaleImage/handler.js)
  - It picks the browse link by filtering metadata links for browse links "with an http/https protocol. This filters any S3 browse links which cause protocol issues", and takes the first. — [getBrowseImageUrlFromConcept.js](https://github.com/nasa/earthdata-search/blob/main/static/src/js/util/getBrowseImageUrlFromConcept.js)
  - On the map, granule imagery comes from GIBS tiles: "we only show the imagery that is contained within the granule's geometry. The do this we clip the imagery to the granule geometry", using a canvas `ctx.clip()` on OpenLayers' prerender event. — [drawGranuleBackgroundsAndImagery.ts](https://github.com/nasa/earthdata-search/blob/main/static/src/js/util/map/drawGranuleBackgroundsAndImagery.ts)
  - The repository is active (last push 2026-12-04, 830 stars). — [GitHub API: nasa/earthdata-search](https://api.github.com/repos/nasa/earthdata-search)
  - NSIDC's guide says browse imagery "can also be viewed by clicking its thumbnail". — [NSIDC: Search, order, and customize … with NASA Earthdata Search](https://nsidc.org/support/how/search-order-and-customize-nsidc-daac-data-nasa-earthdata-search) (search excerpt, not opened)
- **USGS EarthExplorer:** each result has icons for **Show Browse Overlay** (puts the preview on the map), an opacity slider for overlays, **Show All Browse from Current Result Page**, and **Show Metadata and Browse** (the larger view). Browse overlays "are not downloadable, only used for visualization purposes". — [EarthExplorer Help Index](https://www.usgs.gov/centers/eros/science/earthexplorer-help-index) (2024-05-15) **[pre-2025]**, via [showing_scenes.md §1](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)
- **Copernicus Browser:** each result entry shows a preview image (for most Sentinel-2 and Sentinel-3 products), the name, mission, instrument and time; results load 50 at a time. — [Copernicus Browser docs](https://documentation.dataspace.copernicus.eu/Applications/Browser.html) (undated) **[possibly outdated]**, via [showing_scenes.md §1](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)
- **DLR EnMAP:** quicklooks (VNIR, SWIR false colour, and haze, cloud and snow masks) are published as a separate "EnMAP HSI L0 Quicklooks" collection with WMS layers, a STAC catalogue and HTTP downloads. The EOWEB GeoPortal search itself needs an approved account. — [DLR geoservice: enmap_l0_ql](https://geoservice.dlr.de/web/datasets/enmap_l0_ql); [EnMAP-Box data access guide](https://enmap-box.readthedocs.io/en/latest/usr_section/data_access.html) (search excerpts, not opened)
- **JPL VISIONS (EMIT):** an RGB mosaic layer where "each scene is scaled independently to highlight surface features", plus clickable coverage tiles. — [EMIT data portal](https://earth.jpl.nasa.gov/emit/data/data-portal/), via [showing_scenes.md §1](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)
- **Project decision:** "Previews and downloads: copy NASA's links, never its bytes." — [reports/Project value approach and workflows.md](../../reports/Project%20value%20approach%20and%20workflows.md)

### Inferences
- **What works well, and what to borrow:**
  1. **Footprint and image linked by selection** (Earthdata Search, EarthExplorer): this site already links them through `selectedId`.
  2. **A full-size view one click away** (Earthdata Search's new-tab link; EarthExplorer's "Show Metadata and Browse"). For this site, a plain link "Open full-size image" (new tab) is the cheapest version; a modal `<dialog>` is a later step.
  3. **A map overlay with an opacity control** (EarthExplorer). That is the later map step; the opacity control is a separate feature to name to the owner.
  4. **Graceful absence:** Earthdata Search hides the cell when there is no browse image and returns a stock "unavailable" image on failure. This site should do better than a silent gap: say so in text and give the link (section 2).
- **What not to copy now:** thumbnails on every result. Earthdata Search can afford it only because its own server shrinks and caches images; at about 2 MB each, 100 full PNGs would be about 200 MB. That needs a back-end scaling proxy, which conflicts with the "links, not bytes" decision.
- **EMIT previews are not north-up**, unlike most Landsat and Sentinel quick-looks, so the caption about orientation (section 2) has no direct precedent in these portals but is needed here.

### Gaps
- I did not open the live Earthdata Search, EarthExplorer, Copernicus Browser or EOWEB interfaces today; findings are from source code, documentation and earlier notes. I could not confirm whether Earthdata Search also has an in-app enlarged browse view besides the new-tab link.
- I found no usability study comparing thumbnail placements for satellite scene search.

---

## 4. Map overlay (later step): placing a rotated image by three or four corners in Leaflet 1.9

### Takeaway
Keep the earlier recommendation: a **small hand-written `ImageOverlay` subclass that sets a CSS `matrix()` from three projected corners**, wrapped with React-Leaflet's `createLayerComponent`. New facts strengthen it: Leaflet 2.0 is now in beta (2.0.0-beta.6, 2026-12-03) and react-leaflet 6.0.0-beta.1 (2026-11-29) already targets it. Leaflet 2 drops the global `L` that the rotated plugin needs, while an ES-class subclass ports easily. Leaflet.DistortableImage is a 62 kB-gzipped editing tool; server-side reprojection conflicts with "links, not bytes". **v001 previews must never be placed**: render the overlay only when the back end sends `previewCorners`, which it sets to `null` for v001.

### Cited Findings
- **npm and GitHub status (checked 2026-12-05):**

  | Option | Latest version / date | Repo activity | Licence | Leaflet | Size | Notes |
  |---|---|---|---|---|---|---|
  | `leaflet-imageoverlay-rotated` | 0.2.1, 2019-07-25 | last push 2019-10-07; 100 stars; 5 open issues; not archived | `Beerware` in package.json; GitHub detects no licence | `leaflet ^1.0.0` as a **dependency**; README: "tested only with Leaflet 1.0.0-beta and 1.0.0-rc1" | 2.4 kB min, 1.0 kB gzip | Uses global `L`; CSS matrix from 3 corners |
  | `leaflet-distortableimage` | 0.21.9, 2022-10-10 | last push 2025-09-06; 284 stars; 135 open issues | npm says `MIT`; GitHub detects `BSD-2-Clause` (they disagree) | peer `leaflet: 1.x` | 200.5 kB min, 61.8 kB gzip | Depends on `glfx`, `webgl-distort`, `leaflet-toolbar 0.4.0-alpha.2`, `exif-js`; built for users dragging corners |
  | `@allmaps/leaflet` | 1.0.0-beta.55, 2026-09-22 | active | MIT | dependency `leaflet ^1.9.4` | not measured | Beta; WebGL warped-map layer; not evaluated further |
  | Leaflet itself | latest 1.9.4 (2023-05-18); `beta` 2.0.0-beta.6; registry modified 2026-12-03 | — | BSD-2-Clause | — | — | — |
  | `react-leaflet` | latest 5.0.0; `next` 6.0.0-beta.1 (registry modified 2026-11-29) | — | Hippocratic-2.1 | 6.0.0-beta.1 peers: `leaflet 2.0.0-beta.5`, `react ^19.0.0` | — | — |

  — [npm: leaflet-imageoverlay-rotated](https://registry.npmjs.org/leaflet-imageoverlay-rotated), [npm: leaflet-distortableimage](https://registry.npmjs.org/leaflet-distortableimage), [npm: @allmaps/leaflet](https://registry.npmjs.org/@allmaps/leaflet), [npm: leaflet](https://registry.npmjs.org/leaflet), [npm: react-leaflet](https://registry.npmjs.org/react-leaflet), [npm: react-leaflet 6.0.0-beta.1](https://registry.npmjs.org/react-leaflet/6.0.0-beta.1), [GitHub API: IvanSanchez/Leaflet.ImageOverlay.Rotated](https://api.github.com/repos/IvanSanchez/Leaflet.ImageOverlay.Rotated), [GitHub API: publiclab/Leaflet.DistortableImage](https://api.github.com/repos/publiclab/Leaflet.DistortableImage); sizes from [bundlephobia](https://bundlephobia.com/package/leaflet-distortableimage@0.21.9) via [showing_scenes.md §2](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)
- **Leaflet 2.0** "dropped UMD and global L in favor of modern ESM" and uses classes instead of factory functions. — [Leaflet 2.0 alpha post](https://leafletjs.com/2025/05/18/leaflet-2.0.0-alpha.html), via [showing_scenes.md §2](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)
- **The rotated plugin's source** registers on global `L`, sets `transformOrigin '0 0'` and a `matrix(...)` from three `latLngToLayerPoint` projections, and listens to `zoomend resetview` without handling `zoomanim`. — [plugin source 0.2.1](https://unpkg.com/leaflet-imageoverlay-rotated@0.2.1/Leaflet.ImageOverlay.Rotated.js), via [preview_plan.md §3](../Project%20value%20approach%20and%20workflows/preview_plan.md)
- **The site imports Leaflet as ES modules** (`import { latLng, latLngBounds, type LatLngTuple } from 'leaflet'`). — [ObservationMap.tsx line 2](../../frontend/src/components/ObservationMap.tsx)
- **Corner rule and v001:** for v002, TL/TR/BL is (P3, P2, P0) when P0→P3 points west, else (P0, P1, P3), and this held for all 7,533 v002 scenes checked geometrically; v001 outlines are padded parallelograms and land 10–15 km off. — [preview_plan.md §3](../Project%20value%20approach%20and%20workflows/preview_plan.md)
- **Canvas does not need CORS to display:** without `crossorigin`, the image can still be drawn but the canvas is "tainted", which only blocks reading pixel data. — [MDN `<img>` crossorigin](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img), via [preview_plan.md §2](../Project%20value%20approach%20and%20workflows/preview_plan.md)
- **Earthdata Search clips GIBS tiles to the footprint on a canvas** instead of placing a browse image. — [drawGranuleBackgroundsAndImagery.ts](https://github.com/nasa/earthdata-search/blob/main/static/src/js/util/map/drawGranuleBackgroundsAndImagery.ts)

### Inferences
- **Comparison:**

  | Option | Fit | Main problem |
  |---|---|---|
  | Hand-written `RotatedImageOverlay` (CSS matrix, ~40 lines, typed) | Best | Must handle `zoomanim` itself, or skip the animation |
  | `leaflet-imageoverlay-rotated` | Works in principle with 1.9 | Global `L` (an ES-module app may need a `window.L` shim); unmaintained since 2019; Beerware; breaks on Leaflet 2 |
  | `Leaflet.DistortableImage` | Poor | About 62 kB gzip and WebGL dependencies for a feature (user corner-dragging) the site doesn't want; 135 open issues; licence metadata disagrees |
  | Canvas layer with `setTransform` | Possible (no CORS needed to draw) | More code than CSS; redraw on every move; no benefit for one image |
  | Server-side warp to north-up, then plain `L.imageOverlay` | Simplest on the client | The back end would download and serve about 2 MB per scene, which breaks "links, not bytes" and adds egress and caching |
  | `@allmaps/leaflet` | Unclear | Beta, WebGL, a different data model; not worth evaluating for one quad |

- **v001 never on the map, enforced twice:** the back end returns `previewCorners: null` for v001, and `ObservationMap` renders the overlay only when `previewUrl && previewCorners` are both present. An acceptance check picks a v001-only scene and asserts no overlay element exists.
- **The card thumbnail does not wait for any of this:** the overlay needs `previewCorners` (back end) plus the new layer, so it stays a separate later step.

### Gaps
- None of the overlay options was run in a browser today.
- Whether the rotated plugin even loads in this Vite 8 / ES-module build without a `window.L` shim is untested.
- `@allmaps/leaflet`'s bundle size and API were not checked.

---

## 5. Accessibility and mobile

### Takeaway
The card header is already a correct disclosure button (Enter and Space toggle it, `aria-expanded` tracks state), so the preview inherits keyboard opening for free. Keep focus on the card button when it opens (no focus move), give the image content-describing alt text, render loading text only while loading, make the error link focusable, and respect reduced motion. On phones the results sit below the map, the box caps at 288 px tall, and each opening costs about 2 MB, which the load-on-open rule already limits.

### Cited Findings
- **WAI-ARIA disclosure pattern:** Enter and Space activate the control and toggle the content; the control has role button with `aria-expanded` true or false; `aria-controls` is optional. — [WAI-ARIA APG: Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) (checked 2026-12-05)
- **The card already does this:** native `<button type="button" aria-expanded={selected}>` with a visible focus ring (`focus-visible:outline-2 … outline-teal-600`). — [ObservationCard.tsx lines 27–32](../../frontend/src/components/ObservationCard.tsx)
- **The site already uses a native modal `<dialog>`** with `showModal()`, which "keeps focus inside, closes on Escape, and puts focus back on the Account button when it closes". — [AccountDialog.tsx lines 11–28](../../frontend/src/components/AccountDialog.tsx)
- **Mobile layout:** below `xl`, the map is `h-[28rem]` and comes before the results. — [HomePage.tsx lines 49–53](../../frontend/src/pages/HomePage.tsx)
- **Alt text guidance** (describe content, not the file) and earlier accessibility notes. — [MDN `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img), via [preview_plan.md §2](../Project%20value%20approach%20and%20workflows/preview_plan.md); [showing_scenes.md §5](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)

### Inferences
- **Keyboard:** no new handlers. Tab to a card, then Enter or Space opens it and starts the image. Focus stays on the button, so the next Tab reaches the error link (if shown), then the next card. Optionally add `aria-controls` pointing at the details `id` (via `useId`); the pattern marks it optional.
- **Screen readers:** the image is announced once by its alt text. "Loading preview…" exists only while loading. Don't make the loading or error text `aria-live`; the user just opened the card and is reading it, and 100 cards could otherwise get noisy.
- **Motion:** fade-in with `motion-reduce:transition-none`. A spinner animation should also stop under `prefers-reduced-motion` (Tailwind `motion-safe:animate-spin`).
- **Contrast:** caption and fallback text in `text-slate-600` on white, as the rest of the card already uses.
- **Phones:**
  - The 279 × 287 px box fits a 360 px-wide screen; `object-contain` keeps the whole swath visible.
  - Selecting a footprint on the map scrolls the page down to the card (the existing `scrollIntoView`), which takes the map out of view on a phone. That is today's behaviour, not new, but the preview makes the card taller. Leave it, and note it for owner review.
  - Bandwidth: about 2 MB per opened card, only on request. Don't add a "Data saver" mode now; that would be a new feature.
- **Full-size view (later):** reuse the `AccountDialog` approach (native `<dialog>` + `showModal()`), so focus trapping, Escape and focus return come from the browser. Until then, a link to open the image in a new tab gives a full-size view with no new accessibility work.

### Gaps
- No screen-reader test (VoiceOver or NVDA) was run today.
- No real phone was tested; the 279 × 287 px box was measured in desktop Chrome at a 360 px column width.

---

## 6. Tests: how to prove it works in a real browser

### Takeaway
The front end has no unit-test runner, so the proof is a `puppeteer-core` script run outside the repo against `npm run dev` (plus the back end). It should record image requests and console messages, then check, in order: 0 preview requests after a search; exactly 1 after opening a card; correct `<img>` attributes; no layout shift; the error state when NASA's host is blocked; the "no preview" state when the API sends `null`; keyboard opening; a phone-sized viewport; and no console errors on the normal path. The Chrome 158 test above shows each of these is observable with puppeteer-core 26.

### Cited Findings
- **Front-end scripts are only `dev`, `build` (`tsc -b && vite build`), `lint` (`oxlint`) and `preview`; there are no test dependencies.** — [frontend/package.json](../../frontend/package.json)
- **Puppeteer-core 26.0.0 drives the installed Chrome 158**; `page.on('response' | 'requestfailed' | 'console' | 'pageerror')` and `performance.getEntriesByType('resource')` captured the redirect, sizes, CORS error and lazy behaviour. — my test (section 2)
- **A blocked or missing NASA image** produces an `error` event and a failed request (`net::ERR_BLOCKED_BY_ORB` for a 404; `net::ERR_FAILED` plus a CORS console error for `crossorigin`). — my test (section 2)
- **Earlier DevTools checklist** (Network "Img" filter, blocking the host, Slow 4G, no `cloudfront` in stored URLs). — [preview_plan.md §6](../Project%20value%20approach%20and%20workflows/preview_plan.md)

### Inferences
- **Script outline** (Node, `puppeteer-core`, `executablePath` = installed Chrome, generic User-Agent):
  1. **Setup:** collect `console` errors, `pageerror`s, and every request whose URL matches `/lp-prod-public\/.*\.png/`, plus `cloudfront.net` responses.
  2. **No preview before opening:** load `http://localhost:5173`, run a search (click the map or pick an example), wait for at least one `li` in the results. Assert **0** preview requests and **0** `img` elements inside the results list.
  3. **Exactly one on open:** click the first card's button. Wait for `figure img` with `complete && naturalWidth === 1242`. Assert exactly **1** preview request (plus its CloudFront follow-up), and that `aria-expanded="true"`.
  4. **Attributes:** `loading === 'lazy'`, `decoding === 'async'`, `width` 1242, `height` 1280, **no** `crossorigin` attribute, `alt` contains "not north-up", and `getAttribute('src')` contains no `cloudfront` or `Signature=`.
  5. **No layout shift:** read the preview box's `getBoundingClientRect()` right after opening and again after `load`; they must match. Optionally sum `layout-shift` entries from a `PerformanceObserver` while the image arrives (expect about 0).
  6. **Placeholder:** with `page.emulateNetworkConditions` (Slow 4G), the "Loading preview…" text is visible before `load` and gone after.
  7. **Error state:** a fresh page with `setRequestInterception(true)` that aborts requests to `data.lpdaac.earthdatacloud.nasa.gov`. Open a card: expect "Preview couldn't be loaded", a link whose `href` equals the scene's `previewUrl`, and no `<img>` in the box. Here allow only the expected "Failed to load resource" console message.
  8. **"No preview" state:** intercept `POST /api/search` and answer with the real JSON with the first result's `previewUrl` set to `null` (and a second run with the key removed, to cover a back end that doesn't send it yet). Expect "No preview for this scene" and 0 preview requests.
  9. **Close and re-open:** click the button again: `aria-expanded="false"` and no `img`. Re-open: the image appears; note whether it came from cache (`response.fromCache()`) or a new 303.
  10. **Keyboard:** `page.focus` on a card button, `keyboard.press('Enter')` opens it and starts exactly one request; `keyboard.press('Space')` closes it; `document.activeElement` is still the button.
  11. **Lazy inside the list:** at the `xl` layout, open a card, then immediately scroll the results list so the card is far out of view (with throttling on). Expect no request until it is scrolled back (Chrome showed this behaviour on the test page).
  12. **Phone:** viewport 390 × 844, `isMobile`, `hasTouch`. Open a card: the box height ≤ 288 px, width ≤ the card, and `document.scrollingElement.scrollWidth <= innerWidth` (no sideways scroll).
  13. **Reduced motion:** `emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])`; the image's computed `transition-duration` is `0s`.
  14. **Console:** on the normal path (steps 2–6 and 9–13), **0** console errors and **0** page errors.
- **Also run** `npm run build` and `npm run lint` (type-check and Oxlint), and the back-end `pytest` for the `previewUrl` field (the other agent's side).
- **Keep the script outside the repo**, as the project does now. If the owner later wants repeatable tests in the repo, Vitest + Testing Library is the named addition (preview_plan.md §5 step 3).

### Gaps
- The script outline was not run against the real app, because the back end does not send `previewUrl` yet. Steps 7 and 8 can run before that by intercepting `/api/search`.
- I did not check whether Chrome's console message for an aborted request is the same in headful mode, so step 7's allow-list may need adjusting.

---

## 7. Ordered build workflow for the website's preview step, its UI states and acceptance checks, then later steps

### Takeaway
"Step 2" (the website preview) is four small file changes: add `previewUrl` to the type; add `ScenePreview.tsx`; swap the placeholder in `ObservationCard.tsx`; update both READMEs. No changes to the service, hook, list, page or map. It follows the back-end `previewUrl` step (the other agent's side) and corresponds to steps 2 and 4 of [preview_plan.md §5](../Project%20value%20approach%20and%20workflows/preview_plan.md). Later steps, each to be confirmed with the owner: a full-size view, the map overlay, then compare.

### Cited Findings
- File facts as cited in sections 1–2: [observation.ts](../../frontend/src/types/observation.ts) (`Observation` lines 15–32; `SearchResult` extends it, lines 49–54), [ObservationCard.tsx](../../frontend/src/components/ObservationCard.tsx) (placeholder lines 76–81, `ImageIcon` lines 94–111, doc comment line 62), [observations.ts](../../frontend/src/services/observations.ts) (unchecked cast, line 29).
- **READMEs that describe the placeholder:** the root README says "the preview slot on each result is a placeholder for now" and lists "[ ] Previews from the archives' browse images" in the roadmap. [frontend/README.md](../../frontend/README.md) line 54 describes the data contract and lists components on lines 33–34. — [README.md](../../README.md) "What works today" and "Roadmap"
- **The owner's working rules:** small staged steps, no extra features, name any needed addition; the owner commits and pushes. — project memory (`build-only-what-is-asked`, `user-commits-and-pushes`)

### Inferences
**Ordered file changes for step 2 (website preview in the card)**

0. **Prerequisite, other agent:** the back end sends `previewUrl` (`backend/app/models.py`, `backend/app/emit.py`, tests). The website step can be built and checked before that by intercepting `/api/search` (section 6, step 8).
1. **Edit [frontend/src/types/observation.ts](../../frontend/src/types/observation.ts):** in `Observation`, after `wavelengthNm`, add
   `/** Public quick-look image the browser can show in <img> (not north-up for EMIT); null when the archive has none. */ previewUrl: string | null`.
   Required-but-nullable, matching `distanceKm`. Check with `npm run build`.
2. **Add `frontend/src/components/ScenePreview.tsx`** (about 60 lines):
   - Props: `url: string | null`, `alt: string`, optional `width = 1242`, `height = 1280`.
   - State: `useState<'loading' | 'loaded' | 'failed'>('loading')`; treat `!url` as "none" (also covers `undefined`).
   - Markup: `<figure>`; a box `relative mx-auto aspect-[1242/1280] max-h-72 overflow-hidden rounded-md bg-slate-100`; inside it the `<img>` (attributes in section 2) unless failed, and the loading text only while loading; under it a `<figcaption className="mt-1.5 text-xs text-slate-600">` with the orientation and no-data caption.
   - Failed: text plus `<a href={url} target="_blank" rel="noopener noreferrer">Open image in a new tab</a>`.
   - Move `ImageIcon` here from `ObservationCard.tsx` (only the placeholder uses it).
3. **Edit [frontend/src/components/ObservationCard.tsx](../../frontend/src/components/ObservationCard.tsx):**
   - Replace lines 76–81 with `<ScenePreview key={result.previewUrl ?? 'none'} url={result.previewUrl} alt={…} />`, alt from `result.place` and `formatDate(result.collectedOn)` (section 2).
   - Remove `ImageIcon` (moved).
   - Update the `Details` doc comment (line 62) from "a slot for the preview" to "the scene's quick-look".
   - Nothing else: the `selected &&` gate is the load-on-open rule.
4. **Edit docs:** [README.md](../../README.md): replace "the preview slot on each result is a placeholder for now" and tick the roadmap item if appropriate. [frontend/README.md](../../frontend/README.md): add `ScenePreview` to the component list and mention `previewUrl` in the contract paragraph.
5. **Run** `npm run build`, `npm run lint`, then the browser script (section 6).

**Optional, name to the owner before building:** a small "Open full-size image" link under a *loaded* preview (Earthdata Search pattern). It costs about 3 lines and no new accessibility work, but it is an addition beyond "show the preview".

**UI states (step 2)**

| State | Trigger | Visible | Network |
|---|---|---|---|
| Collapsed card | Default | No preview | None |
| Opened, loading | Card button pressed (click, Enter or Space, or footprint click on the map) | Fixed 1242:1280 box (about 279 × 287 px), "Loading preview…" | One 303 + one ~2 MB 200 |
| Opened, loaded | `load` | Image fades in, caption below | — |
| Opened, failed | `error` | "Preview couldn't be loaded" + link | The failed request only |
| Opened, none | `previewUrl` null or missing | "No preview for this scene" | None |
| Closed again | Button pressed | Details unmount | Any unfinished download is dropped by the browser (not verified) |

**Acceptance checks (step 2)** — each maps to a script step in section 6:
1. After a search with up to 100 results, **0** preview requests (step 2).
2. Opening one card makes **exactly 1** preview request, and the image shows at 1242 × 1280 natural size (step 3).
3. The `<img>` has `loading="lazy"`, `decoding="async"`, `width`/`height`, no `crossorigin`, alt text with "not north-up", and a stable (non-CloudFront) `src` (step 4).
4. The preview box does not change size when the image arrives (step 5).
5. Blocking NASA's host shows the error text and a working link, with no broken-image icon (step 7).
6. A `null` or missing `previewUrl` shows "No preview for this scene" and makes no request (step 8).
7. Enter/Space on the card opens and closes it, focus stays on the button (step 10).
8. At 390 px wide, no sideways scroll, box ≤ 288 px tall (step 12).
9. No console errors or page errors on the normal path (step 14).
10. `npm run build` and `npm run lint` pass.

**Later steps (each a separate, owner-approved step)**
1. **Full-size view:** first the new-tab link (if not done above); then, if wanted, a native `<dialog>` modelled on `AccountDialog.tsx`, showing the image at natural size with scrolling or zoom, closing on Escape and returning focus.
2. **Map overlay:** back end adds `previewCorners` (preview_plan.md §3 rule; `null` for v001 and odd shapes); front end adds `frontend/src/components/map/RotatedImageOverlay.ts` (CSS-matrix `ImageOverlay` subclass) and a `createLayerComponent` wrapper, rendered in `ObservationMap.tsx` for the selected scene only, in a pane between tiles and outlines, with the polygon fill set to 0 while shown. Checks: Crete, Lake Argyle and the Owens fixture line up with OpenStreetMap; zoom, pan and resize keep it aligned; a v001-only scene and the antimeridian scene draw no overlay. An opacity slider or show/hide toggle (EarthExplorer pattern) is a further named addition.
3. **Compare:** for example two scenes side by side or as swipe/opacity on the map (Copernicus Browser's Split and Opacity modes, per showing_scenes.md §1). This needs the overlay first and more room than a card, so it is where a details panel might finally be justified.
4. **Thumbnails on collapsed cards:** only with small server-made thumbnails (Earthdata Search's `scaleImage` approach), which conflicts with the "links, not bytes" decision; leave it unless that decision changes.

### Gaps
- Whether the browser cancels an unfinished image download when the card closes (the `<img>` is removed) was not tested.
- Whether the owner wants the optional full-size link in step 2 is a product decision.
- The overlay steps depend on back-end `previewCorners`, which is not built.
