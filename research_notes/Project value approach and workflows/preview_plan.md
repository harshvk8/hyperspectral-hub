# Scene previews: an implementation plan (NASA EMIT first, other archives later)

Research date: 2026-11-29. "Checked 2026-11-29" means I fetched or measured the item that day. Sources dated before 2025 are marked **[pre-2025]**. Repository files are linked relative to this notes file and were read on 2026-11-29 (working tree on branch `dev`, with uncommitted changes).

**How I worked**
- **Requests:** every request used the User-Agent `research-check/1.0`, and CMR requests also sent `Client-Id: research-check`. No request carried cookies, tokens or an Authorization header, and I opened no .env file.
- **Downloads:** I fetched 9 public EMIT preview PNGs, 2 EnMAP quicklook PNGs and 1 extra EMIT PNG into new folders under the session scratchpad (`.../scratchpad/preview-plan/`), and opened them only as images or data.
- **Tools:** a standard-library Python PNG decoder, `file`, and the Read tool for viewing.
- **CMR sample:** 17,005 UMM-G records in 9 pages of up to 2,000 records each. v002 pages cover Sep–Dec 2022, Jul–Dec 2023, Jun–Dec 2024, Mar–Dec 2025 and Sep–Dec 2026; v001 pages cover Aug–Dec 2022, Nov–Dec 2023, May–Dec 2025 and Jul–Dec 2026. Each page holds the first 2,000 scenes of its window, sorted by start date.
- **Repository:** I changed nothing except this file.

Earlier notes this builds on: [showing_scenes.md](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md) section 2 and [access_routes.md](../EMIT%20data%20access%20display%20and%20storage/access_routes.md) section 1.

> **Correction to the earlier notes:** the three-corner rule in showing_scenes.md (image top-left = P0, top-right = P1, bottom-left = P3) is right for only about 8% of v002 scenes. For the other ~92%, the image's top-left is P3 (top-right P2, bottom-left P0). One rule covers both cases (section 3). v001 outlines are not the image's corners at all, and placing a v001 preview on them is off by about 10–15 km.

## 1. The contract and the back end: what field to add, which UMM-G link to pick, how often it is missing, and keeping the stable URL

### Takeaway
Add one nullable field, `previewUrl` (Python `preview_url: str | None`), to `Observation` on both sides. Fill it from the UMM-G `RelatedUrls` entry whose `Type` is `GET RELATED VISUALIZATION` and whose URL starts with `https://`. If there are several, take the first; if there is none, send `null`.

In 17,005 sampled records (both versions, 2022–2026), every record had exactly one such HTTPS link and one `s3://` twin, and every HTTPS link was the stable `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.<ver>/<GranuleUR>/<GranuleUR>.png`. CMR reports 0 non-browsable granules in either version. The back end should copy this URL from the metadata and never request it, so the signed CloudFront link can never reach the site.

For the later map overlay, add a second nullable field, `previewCorners`: the ground positions of the image's top-left, top-right and bottom-left corners. The back end computes it. It fits other archives too (section 4).

### Cited Findings
- **What the site sends today.** `Observation` has `id`, `sensor`, `archive`, `place`, `collected_on`, `footprint`, `pixel_size_m`, `bands` and `wavelength_nm`, and nothing about previews. The module docstring says it "mirrors frontend/src/types/observation.ts ... If you change one side, change the other." — [backend/app/models.py](../../backend/app/models.py)
- **The TypeScript mirror.** `Observation` and `SearchResult` in [frontend/src/types/observation.ts](../../frontend/src/types/observation.ts). The front end casts the response without checking it: `return (await response.json()) as SearchResult[]` ([services/observations.ts line 29](../../frontend/src/services/observations.ts)).
- **Where the field would be filled.** `to_observation` reads only `GranuleUR`, `BeginningDateTime` and the polygon, and returns `None` for records without them ([backend/app/emit.py lines 80–114](../../backend/app/emit.py)). `search_observations` builds each `SearchResult` with `**observation.model_dump()` ([search.py line 45](../../backend/app/search.py)), so a new `Observation` field reaches the API without changes to search.py.
- **Version de-duplication.** `find_scenes` keeps the first record per start time, and v002 is searched first (`VERSIONS = ("002", "001")`), so a scene's preview URL comes from v002 when both versions exist. — [emit.py lines 24–56](../../backend/app/emit.py)
- **The API test pins the field set.** `WEBSITE_FIELDS` lists exactly the 11 JSON keys, and `test_results_have_the_websites_shape` asserts `set(result) == WEBSITE_FIELDS`, so adding a field breaks this test until it is updated. — [backend/tests/test_api.py lines 11–23, 44–58](../../backend/tests/test_api.py)
- **The fixtures (9 records).** Each has 2 `GET RELATED VISUALIZATION` entries: one `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/...png` with Description "Download <name>.png", and one `s3://lp-prod-public/...png` with Description "This link provides direct download access via S3 to the granule". Neither has `Subtype` or `MimeType`. v001 records list both entries twice: 4 visualization entries, the same 2 URLs repeated. — [cmr_emitl2arfl_002.json](../../backend/tests/fixtures/cmr_emitl2arfl_002.json), [cmr_emitl2arfl_001.json](../../backend/tests/fixtures/cmr_emitl2arfl_001.json) (read 2026-11-29)
- **The 17,005-record sample** (checked 2026-11-29):
  - Every record had exactly 1 distinct HTTPS and 1 `s3://` visualization link (counting distinct URLs). None had `Subtype` or `MimeType`.
  - All 17,005 HTTPS links equal `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.{002|001}/{GranuleUR}/{GranuleUR}.png`.
  - Every record listed exactly one `.png` in `DataGranule.ArchiveAndDistributionInformation`, with `SizeInBytes`.

  — [CMR granules.umm_json, EMITL2ARFL v002](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=2000&sort_key=start_date&temporal=2024-06-01T00:00:00Z,2024-12-31T00:00:00Z) (one of the 9 pages; the others differ only in `version` and `temporal`)
- **Collection-wide counts** (checked 2026-11-29 05:25 UTC):

  | Product | Version | All granules | `browse_only=true` | `browse_only=false` |
  |---|---|---|---|---|
  | EMITL2ARFL | 002 | 166,690 | 166,690 | 0 |
  | EMITL2ARFL | 001 | 249,563 | 249,563 | 0 |
  | EMITL1BRAD | 002 | 167,156 | same | — |
  | EMITL2AMASK | 003 | 166,709 | same | — |

  CMR sets the browse flag when any visualization link exists, so these counts alone don't prove the HTTPS link is present; the sample above does. — [CMR, v002 browse_only=false](https://cmr.earthdata.nasa.gov/search/granules.json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=0&browse_only=false), [v001](https://cmr.earthdata.nasa.gov/search/granules.json?short_name=EMITL2ARFL&version=001&provider=LPCLOUD&page_size=0&browse_only=false)
- **How the stable URL answers** (rechecked 2026-11-29 05:27 UTC):
  - The public URL answered `HTTP/2 303` with `location: https://d1nklfio7vscoe.cloudfront.net/.../EMIT_L2A_RFL_002_20230730T091352.png?Expires=1795933668&Signature=…&Key-Pair-Id=…`. The `Expires` value is exactly the response `Date` + 3,600 s.
  - The CloudFront hop answered `200`, `content-type: image/png`, `content-length: 1823634` and `last-modified: Thu, 08 Oct 2026`.
  - Neither hop sent any `Access-Control-*` header, even with `Origin: http://localhost:5173`.

  — [preview URL](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20230730T091352/EMIT_L2A_RFL_002_20230730T091352.png). This matches the 2026-11-24 result in [access_routes.md §1](../EMIT%20data%20access%20display%20and%20storage/access_routes.md), which also saw `cache-control: private, max-age=3540` on the 303.
- **Browse images need no login.** NASA's guidance lists "Access to browse imagery (including full-resolution browse) and other portrayals of data" among applications that should not use Earthdata Login. — [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance) (undated; quoted in access_routes.md, 2026-11-24)
- **Preview sizes** in the sample (from `SizeInBytes`), per page:
  - median 1.83–2.25 MB
  - 90th percentile 2.71–2.85 MB
  - largest 4.94–5.96 MB
  - smallest 4.8 kB (v001) and 298 kB (v002)

  — [CMR sample](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=001&provider=LPCLOUD&page_size=2000&sort_key=start_date&temporal=2025-05-01T00:00:00Z,2025-12-31T00:00:00Z)
- **Nearly empty previews.** 70 of the 8,000 sampled v001 previews (0.9%) are under 100 kB; no v002 preview is. The smallest, `EMIT_L2A_RFL_001_20250517T195454_2513713_009` (4,769 bytes, `CloudCover` 100), is 1242 × 1280 and almost entirely pure black, with one grey horizontal band. Because the PNG's `tRNS` chunk makes black transparent ([showing_scenes.md §2](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)), it would display as an almost empty box. — [that PNG](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.001/EMIT_L2A_RFL_001_20250517T195454_2513713_009/EMIT_L2A_RFL_001_20250517T195454_2513713_009.png), viewed 2026-11-29

### Inferences
- **The contract change:**
  - **Python ([models.py](../../backend/app/models.py), class `Observation`):** `preview_url: str | None = Field(default=None, description="Public quick-look image (PNG/JPEG) the browser can show in <img>; null when the archive has none.")`. The camelCase alias gives `previewUrl` in JSON. With `default=None`, other code that builds an `Observation` keeps working.
  - **TypeScript ([observation.ts](../../frontend/src/types/observation.ts), interface `Observation`):** `previewUrl: string | null` with the same doc comment. Use required-but-nullable, not optional (`?`), to match `distanceKm: number | null`; the back end always sends the key, as `null` when there is no preview.
  - **No changes needed** in [search.py](../../backend/app/search.py), [services/observations.ts](../../frontend/src/services/observations.ts) or [useObservationSearch.ts](../../frontend/src/hooks/useObservationSearch.ts).
- **The selection rule** (new function in [emit.py](../../backend/app/emit.py), e.g. `preview_url(umm) -> str | None`):
  1. Read `umm.get("RelatedUrls")`. If it is not a list, return `None` without dropping the record: a missing preview must never hide a scene.
  2. Keep entries where `Type == "GET RELATED VISUALIZATION"` and the URL starts with `https://`. This drops the `s3://` twin, which a browser can't open.
  3. Prefer URLs ending in `.png`, `.jpg` or `.jpeg` (case-insensitive).
  4. Return the first match, or `None`.
  - Don't build the URL from the GranuleUR pattern, even though it matched 17,005/17,005: reading it from the metadata keeps working if LP DAAC moves files.
  - Don't require the `lp-prod-public` host. A host allow-list would turn a harmless move into missing previews.
- **Stable versus signed URL.** The back end only copies a string out of CMR's JSON and never makes a request to the preview URL, so it can't capture the 303 `Location`. A test should assert that no `previewUrl` contains `cloudfront.net` or `Signature=`. The browser follows the 303 itself on every load, so the 1-hour expiry never matters.
- **How often it is missing:** 0 of 17,005 sampled records, and CMR counts 0 non-browsable granules in either version. So `null` is the rare path, but the UI must still handle it, plus a URL that fails to load (section 6).
- **`previewCorners`, for the overlay stage only:**
  - **Python:** `preview_corners: tuple[Position, Position, Position] | None`.
  - **TypeScript:** `previewCorners: readonly [topLeft: Position, topRight: Position, bottomLeft: Position] | null`.
  - **Who computes it:** the back end, per archive (section 3). The front end stays archive-neutral: it places any image by three corners, and a north-up image is just the case TL = (W, N), TR = (E, N), BL = (W, S).
  - **When it is `null`:** whenever placement is unsafe (v001, odd shapes), so the card thumbnail still shows.

### Gaps
- **URL liveness:** I checked that the URLs are listed, not that they all answer. Only 11 EMIT preview URLs were fetched (9 + 1 HEAD + 1 tiny), and all succeeded. A broken link is possible and must be handled in the UI.
- **Sample coverage:** windows with fewer than 2,000 scenes were fully sampled; larger windows contributed only their first 2,000 scenes by start date. Months outside the windows (for example 2025 for v002, which the backend docstring says is mostly not yet reprocessed) were not sampled.
- **Reprocessing:** I did not check whether LP DAAC changes preview URLs when a scene is reprocessed. `last-modified` on one v002 PNG was 2026-10-08, so files can be rewritten in place.

## 2. The card thumbnail: `<img>` with lazy loading, alt text, aspect ratio, loading state, fallback, and "not north-up"

### Takeaway
Replace the grey "Preview not available yet" box in `Details` ([ObservationCard.tsx lines 76–81](../../frontend/src/components/ObservationCard.tsx)) with a small `ScenePreview` component: a plain `<img>` with `loading="lazy"`, `decoding="async"`, `width={1242}` and `height={1280}`, in a box with the image's own aspect ratio (`aspect-[1242/1280]` plus `object-contain`), a "Loading preview…" placeholder underneath, and a fallback on `error` or when `previewUrl` is null.

`Details` mounts only when a card is expanded (`{selected && <Details …/>}`, line 51), so only the selected card ever requests an image: one request of about 2 MB instead of up to 100. Don't set `crossOrigin`; with no CORS headers it would block the image. Give it a caption and alt text saying it is shown in sensor orientation, not north-up.

### Cited Findings
- **How the card works now.** The card renders `Details` only when `selected` is true (line 51). The preview slot is `grid aspect-video place-items-center rounded-md bg-linear-to-br from-slate-100 to-slate-200`, with an icon and "Preview not available yet" (lines 76–81). Selecting a card from the map scrolls it into view (lines 15–18). — [ObservationCard.tsx](../../frontend/src/components/ObservationCard.tsx)
- **One card open at a time.** [ResultsList.tsx lines 74–83](../../frontend/src/components/ResultsList.tsx) renders up to 100 cards; `onToggle` selects one id or clears it.
- **MDN on `loading`** — [MDN `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img) (last modified 2026-11-19; checked 2026-11-29):
  - `lazy` "Defers loading the image until it reaches a calculated distance from the viewport, as defined by the browser."
  - Explicit width and height "are especially important for lazy-loaded ones. Lazy-loaded images will never be loaded if they do not intersect a visible part of an element ... because unloaded images have a `width` and `height` of `0`."
  - "Loading is only deferred when JavaScript is enabled."
- **MDN on `decoding`:** `async` means "the next paint does not wait for the image to decode", though "It is often difficult to perceive any noticeable effect when using `decoding` on static `<img>` elements." — [MDN `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img)
- **MDN on `alt`:** it "should provide a clear and concise text replacement for the image's content. It should not describe the presence of the image itself or the file name of the image." — [MDN `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img)
- **MDN on the `error` event:** it fires when, among other cases, "The image is corrupted in some way that prevents it from being loaded" or the format is unsupported. — [MDN `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img)
- **MDN on `crossorigin`:** without the attribute, "a non-CORS request is sent ... and the browser marks the image as tainted and restricts access to its image data, preventing its usage in `<canvas>`". If it is set and the server does not opt in, "the browser blocks the image from loading". — [MDN `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img)
- **Image shape and transparency.** All 9 PNGs downloaded on 2026-11-29 (v002 and v001; latitudes −36° to +37°) are "PNG image data, 1242 x 1280, 8-bit/color RGB, non-interlaced". The earlier notes found a `tRNS` chunk making pure black transparent, and a 32-line black gap. — `file` on the downloads; [showing_scenes.md §2](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md)
- **Image size:** a median of about 2 MB each, up to about 6 MB (section 1).

### Inferences
- **New file `frontend/src/components/ScenePreview.tsx`** (about 50 lines), with props `url: string | null`, `alt: string` and optional `width`/`height` (default 1242/1280 for EMIT):
  - **State:** `'loading' | 'loaded' | 'failed'`. Reset it when `url` changes by giving the component `key={url}` in `Details`. This avoids setting state inside an effect, which [useObservationSearch.ts](../../frontend/src/hooks/useObservationSearch.ts) also deliberately avoids.
  - **Markup:** `<figure>` → a `relative` box with `aspect-[1242/1280] max-h-72 mx-auto` and a slate background. Inside it, the placeholder text ("Loading preview…") sits at the back, and on top is `<img src={url} alt={alt} width={1242} height={1280} loading="lazy" decoding="async" onLoad=… onError=… className="absolute inset-0 size-full object-contain">`, faded in when loaded.
  - **Box size:** with a 1242/1280 aspect ratio, the card's roughly 300–360 px width would make the box nearly square and tall. `max-h-72` (288 px) with `object-contain` keeps the card short; this is a design choice, check it in the browser.
  - **Background:** use a neutral or chequered background, not white. Transparent black pixels and the nearly empty v001 previews (section 1) otherwise look like a broken image.
  - **Fallbacks:** if `url` is null, show "No preview for this scene". If it fails, show "Preview couldn't be loaded" and a plain link "Open image" to the same stable URL (`target="_blank" rel="noopener"`), so users can retry outside the card.
  - **Caption:** "Quick-look in sensor orientation (not north-up)." Optionally add "Black areas are missing data."
  - **Alt text** (template from showing_scenes.md §5): "Colour quick-look of EMIT scene {id}, {date} UTC. Shown in sensor orientation, not north-up." The card's text already gives place and date, so keep the alt text short.
  - **Never set** `crossOrigin` or `referrerPolicy`. The earlier check showed the referer is not blocked, and `crossOrigin` would block the image (MDN).
- **Load only on expand:** the `selected && <Details>` gate already does this. `loading="lazy"` adds a second guard for an expanded card scrolled out of view, and is harmless otherwise.
  - **Keep the size attributes:** without width and height, a lazy image in a not-yet-laid-out box could have zero size and never load (MDN).
  - **No thumbnail on collapsed cards for now:** with up to 100 cards at about 2 MB each, that is up to about 200 MB. If one is wanted later, it needs a smaller derivative made by a back-end proxy, which is out of scope.
- **"Not north-up":** say it in text (caption and alt). Don't rotate the thumbnail. Section 3 shows that about 92% of v002 previews are rotated but not mirrored, while the rest are mirrored. A CSS rotate plus mirror per scene is possible from `previewCorners` but makes a diagonal image in a square box. Leave it to the map overlay.
- **Change in [ObservationCard.tsx](../../frontend/src/components/ObservationCard.tsx):**
  - Swap lines 76–81 for `<ScenePreview key={result.previewUrl ?? 'none'} url={result.previewUrl} alt={…} />`.
  - Move `ImageIcon` into `ScenePreview` for the placeholder, or keep it in the card.
  - Optionally change the `Details` doc comment (line 62) from "a slot for the preview" to describe the preview.

### Gaps
- **Lazy loading in a scroll box:** MDN's `<img>` page does not cover lazy loading inside a scrolling container such as the results list (`overflow-auto`). Browser behaviour there must be checked by hand (section 6).
- **Cached images:** I did not verify whether React 19 fires `onLoad` for an image already in the browser cache before the handler is attached. A common guard checks `img.complete && img.naturalWidth > 0` in a ref callback. Test it in a browser.

## 3. The later map overlay: checking the corner mapping on more scenes, then a hand-written CSS-matrix layer versus leaflet-imageoverlay-rotated

### Takeaway
I checked 8 more scenes by warping each PNG north-up and marking landmarks at their true coordinates:
- **v002, 6 scenes:** Crete; Owens Valley; Bahrain/Qatar; Kangaroo Island twice; Lake Argyle. These span latitudes −36° to +35° and include ascending and descending passes.
- **v001, 2 scenes:** the Owens fixture scene and the Cape Peninsula.

The earlier rule (TL = P0, TR = P1, BL = P3) is right for only some v002 scenes. In 6,964 of 7,533 v002 scenes that I could check against the flight direction (92%), the correct corners are TL = P3, TR = P2, BL = P0.

**One rule fits every v002 scene checked.** The image's "down" (line order, i.e. time) runs along the flight. The along-track edge of a v002 outline is always P0–P3, and the ISS always flies eastward:
- if P0→P3 points east, use TL = P0, TR = P1, BL = P3 (the image is mirrored);
- otherwise use TL = P3, TR = P2, BL = P0 (the image is only rotated).

This rule agreed with the neighbouring-scene flight direction in 7,533/7,533 sampled v002 scenes, and it put the landmarks within about 1–2 km on all 6 v002 scenes checked by eye. **v001 outlines are padded parallelograms, not image corners**: the v001 Owens preview lands about 10–15 km off, so show no overlay for v001.

**Recommendation:** a small hand-written `L.ImageOverlay` subclass with a CSS matrix (about 40 lines, typed, ES module), wrapped with React-Leaflet's `createLayerComponent`, rather than the 2019 Beerware plugin.

### Cited Findings
- **Outline geometry in the 17,005-record sample** — my calculation from the [CMR sample](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=2000&sort_key=start_date&temporal=2023-07-01T00:00:00Z,2023-12-31T00:00:00Z) (checked 2026-11-29):
  - **Method:** I estimated the flight direction from the bearing between the centres of consecutive scenes in the same `ORBIT`, keeping pairs 20–120 km apart.
  - **v002, 9,005 outlines:**
    - P0→P1 is always across the track (about ±90° from the flight).
    - P0→P3 is always along it: 3,387 + 3,577 scenes at about 180° (against the flight) and 569 at about 0° (with it).
    - Edges: P0→P1 median 82.7 km, P0→P3 median 81.8 km.
    - Fourth-corner misfit of a three-corner fit: median 0.31 km, 95th percentile 1.22 km.
    - Latitudes −51.8° to +51.8°; all `DayNightFlag` = Day.
  - **"With" or "against" the flight is not tied to pass direction.** Both occur on ascending and descending passes. Example windows:
    - Jun–Dec 2024: ascending 506 against / 190 with; descending 814 against / 116 with.
    - Sep–Dec 2022: almost all against.
  - **Flight is always eastward.** All 7,533 flight bearings were between 0° and 180°. The east component of the P0→P3 direction was never below 0.52, so the east/west test is never close.
  - **Two v002 outlines cross the antimeridian:** `EMIT_L2A_RFL_002_20250314T032617` and `EMIT_L2A_RFL_002_20260913T023405`, with longitudes such as −179.72 and 179.67 in one polygon.
  - **v001, 8,000 outlines:**
    - P0→P3 relative to the flight: 4,398 at about 0°, 1,952 at +90°, 394 at −90°.
    - Fourth-corner misfit 0.0 km for every outline (exact parallelograms).
    - Edges up to about 149 km.
  - **Winding:** 9,002 of 9,005 v002 and 7,999 of 8,000 v001 outlines wind counter-clockwise.
- **CMR requires counter-clockwise polygons.** The UMM-G GPolygon convention is that boundary points are listed counter-clockwise. — [CMR/UMM-G convention, as reflected in the fixture outlines](../../backend/tests/fixtures/cmr_emitl2arfl_002.json). I did not re-open the UMM-G specification on 2026-11-29; see Gaps.
- **Landmark checks.** Each PNG was warped north-up at 150 m per pixel, with crosses at the landmarks' true coordinates (approximate values for well-known places). PNG URLs follow the pattern in section 1.

  | Scene (v002 unless noted) | Lat | Pass / P0→P3 vs flight | Rule tried | Result |
  |---|---|---|---|---|
  | EMIT_L2A_RFL_002_20240610T135849 (Crete) | 35.2 | descending / against | TL=P0,TR=P1,BL=P3 | Wrong: Crete runs N–S, sea on both sides |
  | same | | | TL=P0,TR=P3,BL=P1 | Wrong: still N–S |
  | same | | | TL=P2,TR=P3,BL=P1 | Wrong: N–S |
  | same | | | **TL=P3,TR=P2,BL=P0** | **Right:** island E–W; Dia island, Heraklion (north coast), Malia, Lasithi plateau, Phaistos (Messara plain) and Psiloritis each on their feature, within about 1 km |
  | EMIT_L2A_RFL_002_20240610T231518 (Owens Valley) | 36.2 | descending / against | TL=P0… | Wrong: lake in the wrong corner, marker off the lake |
  | same | | | **TL=P3,TR=P2,BL=P0** | **Right:** Owens Lake marker on the lake; Olancha at its south-west shore; Haiwee on the narrow reservoir; Panamint Springs at the valley edge |
  | EMIT_L2A_RFL_002_20230730T091352 (Bahrain) | 26.2 | ascending / against | **TL=P3,TR=P2,BL=P0** | **Right:** Bahrain island at west with its markers on it; Qatar's west coast to the east |
  | EMIT_L2A_RFL_002_20260917T022656 (Kangaroo Is.) | −36.0 | ascending / against | **TL=P3,TR=P2,BL=P0** | **Right:** land to the north, south coast with the Cape Gantheaume marker on the cape |
  | EMIT_L2A_RFL_002_20250304T013309 (Kangaroo Is.) | −35.7 | descending / against | **TL=P3,TR=P2,BL=P0** | **Right:** island E–W in the south; Yorke Peninsula tip (Cape Spencer marker) to the north |
  | EMIT_L2A_RFL_002_20250302T012708 (Lake Argyle) | −16.0 | descending / **with** | **TL=P0,TR=P1,BL=P3** | **Right:** lake body under its marker; dam at the lake's north end; Ord River to Kununurra |
  | same | | | TL=P3,TR=P2,BL=P0 | Wrong: lake far from markers |
  | EMIT_L2A_RFL_002_20240325T223328 (fixture, Owens) | 36.9 | ascending / with | TL=P0,TR=P1,BL=P3 | Right (checked 2026-11-24 in showing_scenes.md) |
  | **v001** EMIT_L2A_RFL_001_20240325T223328_2408515_003 | 36.9 | ascending | all 8 corner assignments | Only TL=P1,TR=P2,BL=P0 is the right way round (Sierra snow west, Owens Lake south), but markers are off by about 10–15 km (Owens Lake marker NE of the lake; Mt Whitney marker on the valley floor) |
  | **v001** EMIT_L2A_RFL_001_20231121T103622_2332506_005 (Cape Peninsula) | −34.3 | ascending / P0→P3 ⟂ flight | all 8 | Two assignments both put the peninsula on the east edge; I could not separate them with confidence |

  — downloaded PNGs, e.g. [Crete](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240610T135849/EMIT_L2A_RFL_002_20240610T135849.png), [Lake Argyle](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20250302T012708/EMIT_L2A_RFL_002_20250302T012708.png), [v001 Owens](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.001/EMIT_L2A_RFL_001_20240325T223328_2408515_003/EMIT_L2A_RFL_001_20240325T223328_2408515_003.png) (all checked 2026-11-29)
- **Fourth-corner misfit for the checked v002 scenes:** 0.18–0.96 km. — my calculation
- **Outline points for unit tests** (rounded to 4 decimals as `to_observation` does):
  - "Against" (Crete): `[(25.2489, 34.666), (25.7941, 35.2586), (25.1353, 35.7599), (24.5926, 35.164)]`. P0→P3 points north-west, so TL = P3 (24.5926, 35.164), TR = P2, BL = P0.
  - "With" (Lake Argyle): `[(128.771, -15.4263), (128.2134, -15.9425), (128.6759, -16.5299), (129.234, -16.0122)]`. P0→P3 points east-south-east, so TL = P0.

  — [CMR sample](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&page_size=2000&sort_key=start_date&temporal=2024-06-01T00:00:00Z,2024-12-31T00:00:00Z)
- **leaflet-imageoverlay-rotated 0.2.1** — [unpkg source](https://unpkg.com/leaflet-imageoverlay-rotated@0.2.1/Leaflet.ImageOverlay.Rotated.js) (checked 2026-11-29):
  - It overrides `onAdd`, `onRemove`, `_initImage` and `_reset`.
  - It projects the three points with `latLngToLayerPoint` and sets the image's `style.transform = matrix(vx.x/imgW, vx.y/imgW, vy.x/imgH, vy.y/imgH, tl.x, tl.y)` with `transformOrigin '0 0'`.
  - It calls `L.DomUtil.setPosition` on a container div and listens for `zoomend resetview`. It does not override `_animateZoom` or `getEvents`.
  - It relies on the global `L` (`L.ImageOverlay`, `L.DomUtil`, `L.latLng`, …).
- **Same plugin, from npm and GitHub:** published 2019-07-25, `leaflet ^1.0.0` as a dependency, Beerware licence, 2.4 kB minified, "tested only with Leaflet 1.0.0-beta and 1.0.0-rc1". **[pre-2025]** — [showing_scenes.md §2](../EMIT%20data%20access%20display%20and%20storage/showing_scenes.md), citing [npm](https://registry.npmjs.org/leaflet-imageoverlay-rotated) and [GitHub](https://github.com/IvanSanchez/Leaflet.ImageOverlay.Rotated)
- **Leaflet 1.9.4 `ImageOverlay` options:** `opacity`, `alt`, `interactive` (default false), `crossOrigin` (default false), `errorOverlayUrl`, `zIndex` and `className`. — [Leaflet 1.9.4 ImageOverlay.js](https://unpkg.com/leaflet@1.9.4/src/layer/ImageOverlay.js) (via showing_scenes.md, 2026-11-24)
- **React-Leaflet 5:** custom layers are wrapped with `createLayerComponent(createElement, updateElement?)` and `createElementObject(instance, context)`. — [React-Leaflet core API](https://react-leaflet.js.org/docs/core-api/) (via showing_scenes.md)
- **The current map** ([ObservationMap.tsx](../../frontend/src/components/ObservationMap.tsx)):
  - Every map click starts a new search point (`PickLocation`, lines 135–143).
  - The selected polygon is drawn with `fillOpacity: 0.3` (line 106).
  - `FitToSelection` caps zoom at 9 (line 169).

### Inferences
- **Why the two cases (my interpretation, not documented).** The outline lists the image corners as TL, TR, BR, BL. When that order would be clockwise on the ground (an unmirrored image), it is reversed to satisfy CMR's counter-clockwise rule, which gives BL, BR, TR, TL: exactly TL = P3, TR = P2, BL = P0. The mirrored case seems to come from the ISS sometimes flying "backwards" (a yaw flip), which reverses the cross-track sample order. Either way the rule needs only the outline.
- **Back end, new `emit.preview_corners(footprint, version)`:**
  1. Return `None` for v001.
  2. Unwrap longitudes so no edge jumps more than 180°.
  3. Check that it has 4 corners, that P0→P1 and P0→P3 are each 70–95 km, and that the fourth-corner misfit is below 2 km; otherwise return `None`.
  4. If P0→P3 points east (positive east component in a local equirectangular frame), return `(P0, P1, P3)`; otherwise return `(P3, P2, P0)`.
  - **Optional refinement:** fit a least-squares parallelogram to all 4 corners to share out the 0.3–1 km misfit, as the earlier notes suggested. It is not needed for a quick-look.
- **v001 scenes stay thumbnail-only.** Many v001 scenes also exist in v002 and are then shown as v002 anyway (section 1), so this only affects scenes not yet reprocessed.
- **Front end:** a new file `frontend/src/components/map/RotatedImageOverlay.ts`, about 40 lines:
  - **`onAdd`:** call `super.onAdd`, then `this._reset()`.
  - **`_reset`:** project TL, TR and BL with `map.latLngToLayerPoint`, put the `<img>` at (0, 0) of its pane with `transform-origin: 0 0`, and set `transform: matrix(a, b, c, d, e, f)` from the three projected points and the image's natural size (1242 × 1280). Re-run it on `zoom` and `viewreset`.
  - **Zoom animation:** either handle `zoomanim` by combining the matrix with Leaflet's animation scale and offset, or turn off the `leaflet-zoom-animated` class so the image jumps at the end of a zoom. Start with the simpler option.
  - **Image options:** `crossOrigin` false and `alt` set.
  - **React wrapper:** `ScenePreviewOverlay` via `createLayerComponent`.
- **In [ObservationMap.tsx](../../frontend/src/components/ObservationMap.tsx):**
  - Render the overlay for the selected scene only, and only when it has both `previewUrl` and `previewCorners`.
  - Put it in a custom pane between the tiles (200) and the vector overlays (400), e.g. `zIndex 350`, so the outline stays on top.
  - Set the selected polygon's `fillOpacity` to 0 while the image is shown.
  - Keep the overlay non-interactive: clicking it then moves the search point, as clicking the map does today. That is acceptable for now.
  - A visibility toggle or opacity slider would be a new feature; name it to the owner before building it.
- **Why hand-written rather than the plugin:**
  1. The plugin depends on a global `L`. The site imports Leaflet as an ES module (`import { latLng, … } from 'leaflet'`), so `L.ImageOverlay.extend` might not exist when the plugin's module runs. That needs testing and possibly a `window.L` shim.
  2. It was tested only with 1.0 prereleases and is unmaintained since 2019.
  3. It has no TypeScript types (I found none).
  4. The Beerware licence is unusual for a dependency.
  5. The maths is about 10 lines, which the site can own and test. Crediting the plugin in a comment is fair.
  - The plugin remains a reasonable fallback if the hand-written layer has zoom-animation trouble, since its source shows the full pattern.
- **Accuracy to expect:** 0.2–1 km at the corners from the affine fit, plus terrain and projection error (a few hundred metres per the earlier notes; more in mountains). That is fine for a quick-look, not for analysis. At the capped zoom 9 at mid-latitudes (about 244 m per screen pixel), these errors are a few pixels.

### Gaps
- **Number of scenes checked by eye:** only 7 v002 scenes (including the fixture), and only one of them is in the "with flight" class (plus the fixture). None is above 37° or below −36°. The rule held for all 7,533 sampled scenes geometrically, but the other ~7,500 were not checked against landmarks.
- **Three v002 outlines** in the sample (of 9,005) wind clockwise. The rule may fail for them; the back-end checks should catch odd shapes, but I did not inspect these scenes.
- **The reversal explanation:** I did not find EMIT's code or documentation that builds the outline or the browse PNG, so the "reversed for counter-clockwise" explanation is unconfirmed. The UMM-G counter-clockwise rule was not re-read on 2026-11-29.
- **Landmark coordinates** are approximate values for well-known places from general geographic knowledge, so "within about 1 km" is judged by eye at 150 m per pixel. I computed no numeric error against an orthorectified reference.
- **v001:** I did not find a correct, accurate corner rule; v001's Cape scene was ambiguous.
- **Plugin behaviour:** the plugin and a hand-written layer were not run in a browser. Its behaviour with Leaflet 1.9.4's inherited `zoomanim` handler and with ES-module imports is untested.
- **Pane z-indexes:** the Leaflet 1.9.4 default pane order (tiles 200, overlays 400) is from my knowledge of the Leaflet reference, not re-fetched today.

## 4. Other archives: EnMAP quicklooks, Hyperion browse images, PRISMA, and whether the same contract fits

### Takeaway
- **EnMAP:** DLR's public STAC catalogue gives each L0 data take a quicklook PNG thumbnail (512 × 362, about 0.25 MB) and an overview PNG (1780 × 1259, about 2.4 MB). Both are downloadable without login and appear to be north-up. `previewUrl` (the thumbnail) and `previewCorners` (the bounding box corners) would fit.
- **Hyperion:** USGS makes browse images (4,3,1 RGB JPEGs, reduced by 8) visible in EarthExplorer and GloVis. CMR has no Hyperion granules, so the site would need USGS's own API, whose access rules I did not confirm.
- **PRISMA:** data need a free ASI registration. I found no public quicklook URL.

So `previewUrl` works wherever an archive serves a public image, and `previewCorners` covers both swath and north-up images. Archives without a public image just send `null`.

### Cited Findings
- **EnMAP in DLR's STAC catalogue** — [DLR STAC collections](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections); [ENMAP_HSI_L0_QL items](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L0_QL/items?limit=1) (checked 2026-11-29):
  - **Collections:** `ENMAP_HSI_L0_QL` ("EnMAP L0 HSI Quicklook Products"), `ENMAP_HSI_L1B`, `ENMAP_HSI_L1C` and `ENMAP_HSI_L2A`. Each has licence "proprietary".
  - **Example item:** `ENMAP01-_____L0-DT0000225807_20261117T184140Z_003_V010601_20261118T010255Z`. It has a 5-point polygon and assets `THUMBNAIL` (image/png, role "thumbnail"), `OVERVIEW` (image/png, role "overview"), `VNIR` and `SWIR` (cloud-optimised GeoTIFF, role "visual"), and quality masks such as `QUALITY_CLOUD`.
  - **Its properties** include `proj:epsg` 4326, `sat:orbit_state` "DESCENDING", `eo:cloud_cover` 21, `enmap:cirrus_cover` and `enmap:haze_cover`.
- **The EnMAP quicklook files** (checked 2026-11-29) — [thumbnail](https://download.geoservice.dlr.de/ENMAP/files/L0/2026/11/17/ENMAP01-_____L0-DT0000225807_20261117T184140Z_003_V010601_20261118T010255Z-QL_VNIR_THUMBNAIL.png):
  - The thumbnail answered `HTTP/1.1 200 OK`, `Content-Type: image/png`, `Content-Length: 251582`: 512 × 362 RGB.
  - The overview answered 200, 2,402,761 bytes: 1780 × 1259.
  - The VNIR COG answered 200, 4,119,485 bytes.
  - No `Access-Control-*` headers came back with `Origin` set, and no login was asked for.
  - Viewed as an image, the thumbnail shows a tilted, parallelogram-shaped swath on a black background, which suggests it is already resampled to a north-up map grid.
- **EnMAP in CMR:** collection `C3326864967-FEDEO`, "EnMAP HSI - Level 0 / Quicklook Images - Global". It "contains the VNIR and SWIR quicklook images as well as the quality masks for haze, cloud, or snow" and lets users see which L0 data "is potentially available for on-demand processing". Its use constraint points to the [EnMAP Data License](https://geoservice.dlr.de/resources/licenses/enmap/EnMAP-Data_License.pdf). CMR holds 0 granules for it. — [CMR UMM-C](https://cmr.earthdata.nasa.gov/search/collections.umm_json?concept_id=C3326864967-FEDEO) (checked 2026-11-29)
- **Hyperion browse images:** "Each Hyperion browse image is generated from the Level 1 data and displayed as a 4,3,1 (RGB) band combination". Each band is stretched between the 1% and 97% histogram values, reduced by a factor of 8 and saved as a 75%-quality JPEG. Browse images "may be viewed by searching on EarthExplorer", with GloVis as an alternative. Scenes are 7.7 km wide and 42 km long (optionally 185 km). Level 1Gst data are "distributed via download at no charge". — [USGS EROS Archive: EO-1 Hyperion](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-earth-observing-one-eo-1-Hyperion) (2019-04-17) **[pre-2025]**
- **Hyperion in CMR:** `C1220567951-USGS_LTA` ("EO-1 Hyperion") has `browse_flag` False and 0 granules in CMR. Two ORNL DAAC Hyperion reflectance subsets (`C2751481862-ORNL_CLOUD`, `C2777370025-ORNL_CLOUD`) have `browse_flag` True. — [CMR collection search "hyperion"](https://cmr.earthdata.nasa.gov/search/collections.json?keyword=hyperion&page_size=20) (checked 2026-11-29)
- **EO-1's end:** EO-1 was decommissioned in March 2017; the archive covers 2000–2017. — [USGS EO-1 Hyperion page](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-earth-observing-one-eo-1-Hyperion) **[pre-2025]**
- **PRISMA:** ASI and CNR-IIA put the PRISMA acquisition catalogue on the GEOSS portal with no registration, but it holds coverage (place and time) only. Getting data needs free registration on the PRISMA system (prisma.asi.it). — [CNR-IIA: PRISMA data on GEOSS](https://en.iia.cnr.it/dati-prisma-disponibili-su-geoss/), [ASI PRISMA page](https://www.asi.it/en/earth-science/prisma/) (via search excerpts; undated)
- **PRISMA quicklooks elsewhere:** NASA's SISTER reprocessing of PRISMA (ORNL DAAC) includes a quicklook image per flight line. — [SISTER PRISMA L2A RSRFL guide](https://daac.ornl.gov/SISTER/guides/SISTER_PRISMA_L2A_RSRFL.html) (via a search excerpt; not opened)
- **PRISMA viewing tool:** ASI describes a tool that can "fast visualize (RGB combination, selected bands, PAN image etc)" PRISMA products, version 1.0 released 22/09/2023. — [ASI page, via a search excerpt](https://www.asi.it/en/?p=43260) **[pre-2025]**

### Inferences
- **EnMAP:**
  - Use the `THUMBNAIL` asset as `previewUrl` for cards (0.25 MB, about 8 times lighter than EMIT's), and perhaps `OVERVIEW` for the map.
  - If the PNG covers exactly the item's bounding box in EPSG:4326, `previewCorners` = (W, N), (E, N), (W, S), and the same rotated-overlay layer draws it with no rotation.
  - `L.imageOverlay(bounds)` would be wrong only because Leaflet's map is Web Mercator: a lat/lon grid image stretched linearly over its bounds has a small north–south distortion over a 30 km scene, negligible here.
- **Hyperion:**
  - Browse images exist but sit behind USGS's own services, not CMR.
  - Scenes are 7.7 km × 42–185 km strips, so the card must take the aspect ratio from the image's natural size, not a fixed 1242/1280. Give `ScenePreview` `width` and `height` props, or add optional `previewSize` to the contract later.
- **PRISMA:** expect `previewUrl: null` unless a public quicklook source is found. The SISTER subset in NASA's archive is a possible route.
- **Generality:** `previewUrl` + `previewCorners` (+ maybe `previewSize`) is archive-neutral. Each archive's adapter in the back end decides the three corners, as `emit.py` would for EMIT.

### Gaps
- **EnMAP:**
  - **Licence:** I did not open the EnMAP Data License PDF, so whether a third-party site may hotlink or show quicklooks is unconfirmed.
  - **Placement:** I did not verify that the PNG's extent equals the STAC item's bounding box, nor that it is north-up beyond its appearance.
  - **Higher levels:** whether L1B, L1C and L2A items carry their own thumbnails was not checked.
- **Hyperion:** I did not check the USGS M2M API, its browse-URL field or its login requirement, nor whether browse JPEG URLs are public and hotlinkable.
- **PRISMA:** I did not find or test a public quicklook URL from ASI. The SISTER PRISMA quicklook and its CMR browse links were not opened.

## 5. Build order: files to change, with tests

### Takeaway
Do it in six small steps:
1. back-end `previewUrl`
2. front-end type
3. front-end test tooling, if wanted
4. card thumbnail
5. back-end `previewCorners`
6. map overlay

The back end has pytest with real CMR fixtures; each back-end step adds tests there. The front end has **no test runner today** (only `tsc -b`, `vite build` and `oxlint`). Adding Vitest + React Testing Library + jsdom is the needed addition if front-end tests are wanted; name it to the owner before installing.

### Cited Findings
- **Back-end tests:** `pytest==9.2.0` ([requirements-dev.txt](../../backend/requirements-dev.txt)) with `testpaths = tests` ([pytest.ini](../../backend/pytest.ini)). `tests/fake_nasa.py` serves the saved records through `httpx2.MockTransport`. `tests/test_emit.py` unit-tests `to_observation` against `cmr_answer("002")["items"][-1]`. `tests/test_api.py` checks the JSON shape against `WEBSITE_FIELDS`. — [backend/tests](../../backend/tests/)
- **Front-end scripts:** `"dev": "vite"`, `"build": "tsc -b && vite build"`, `"lint": "oxlint"`, `"preview": "vite preview"`. There are no test dependencies. — [frontend/package.json](../../frontend/package.json)
- **Test packages on npm** (checked 2026-11-29):

  | Package | Version | Published | Licence | Requires |
  |---|---|---|---|---|
  | `vitest` | 5.1.2 | 2026-11-25 | MIT | peer `vite ^6.4.0 \|\| ^7.0.0 \|\| ^8.0.0` (the site has `vite ^8.3.6`) |
  | `@testing-library/react` | 16.3.3 | 2026-08-27 | MIT | peers `react`/`react-dom` `^18 \|\| ^19` |
  | `jsdom` | 31.0.1 | 2026-11-13 | MIT | optional peer `@napi-rs/canvas` |
  | `happy-dom` | 21.0.4 | 2026-10-20 | MIT | — |
  | `@testing-library/jest-dom` | 8.0.0 | 2026-11-19 | MIT | peer `vitest >=5 <6` |
  | `@testing-library/user-event` | 14.6.13 | 2026-11-18 | MIT | — |

  — [npm registry: vitest](https://registry.npmjs.org/vitest), [@testing-library/react](https://registry.npmjs.org/@testing-library/react), [jsdom](https://registry.npmjs.org/jsdom), [happy-dom](https://registry.npmjs.org/happy-dom), [@testing-library/jest-dom](https://registry.npmjs.org/@testing-library/jest-dom), [@testing-library/user-event](https://registry.npmjs.org/@testing-library/user-event)

### Inferences
**Step 1: back-end `previewUrl`**
- [backend/app/models.py](../../backend/app/models.py): add `preview_url: str | None = Field(default=None, description=…)` to `Observation`.
- [backend/app/emit.py](../../backend/app/emit.py): add `preview_url(umm)` (rule in section 1), call it in `to_observation` outside the `try` that returns `None`, and pass `preview_url=` to `Observation(...)`.
- Tests in [tests/test_emit.py](../../backend/tests/test_emit.py):
  - (a) `test_a_scene_record_becomes_an_observation`: assert `observation.preview_url == "https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223328/EMIT_L2A_RFL_002_20240325T223328.png"`.
  - (b) A v001 record (4 visualization entries) gives its single HTTPS URL.
  - (c) Copy a record and remove the HTTPS entry: the result is `None`, and the scene is still returned.
  - (d) Remove `RelatedUrls`, or set it to a string: the result is `None`, and the scene is still returned.
  - (e) Only an `s3://` entry: the result is `None`.
- Tests in [tests/test_api.py](../../backend/tests/test_api.py):
  - Add `"previewUrl"` to `WEBSITE_FIELDS`.
  - In the shape test, assert `result["previewUrl"].startswith("https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/")` and that it ends with `.png`.
  - Assert that no result's `previewUrl` contains `cloudfront` or `Signature=`.
- Run: `.venv/bin/pytest` in `backend/`.

**Step 2: front-end type**
- [frontend/src/types/observation.ts](../../frontend/src/types/observation.ts): add `previewUrl: string | null` to `Observation`.
- Test: `npm run build` (type-check) and `npm run lint`. Nothing reads the field yet.

**Step 3 (optional, needs the owner's OK): front-end test tooling**
- Install as devDependencies: `vitest`, `@testing-library/react`, `jsdom` (optionally `@testing-library/jest-dom`).
- Add `"test": "vitest run"` to `package.json`.
- In [vite.config.ts](../../frontend/vite.config.ts), add `test: { environment: 'jsdom' }`; the `@` alias is reused from the same file.
- jsdom does not download images, so tests drive `load` and `error` by hand with `fireEvent.load(img)` / `fireEvent.error(img)`.

**Step 4: card thumbnail**
- New [frontend/src/components/ScenePreview.tsx](../../frontend/src/components/ScenePreview.tsx) (section 2), and an edit to [ObservationCard.tsx](../../frontend/src/components/ObservationCard.tsx) `Details` (lines 76–81).
- Tests (`ScenePreview.test.tsx`, if step 3 was done):
  - null URL shows "No preview for this scene" and no `<img>`;
  - an `<img>` has `loading="lazy"`, `width="1242"`, `height="1280"`, alt text containing "not north-up", and no `crossorigin` attribute;
  - before `load` the placeholder text shows, and after `fireEvent.load` it is gone;
  - after `fireEvent.error` the fallback text and the "Open image" link (same URL) show.
- Test (`ObservationCard.test.tsx`): a collapsed card renders no `<img>`; after expanding (`selected` true) exactly one renders.
- Without step 3, check by hand (section 6).

**Step 5: back-end `previewCorners`**
- [models.py](../../backend/app/models.py): add `preview_corners: tuple[Position, Position, Position] | None = None`.
- [emit.py](../../backend/app/emit.py): add `preview_corners(footprint, version)`. The version can be read from `CollectionReference.Version`, or from `_002_` / `_001_` in `GranuleUR`.
- [observation.ts](../../frontend/src/types/observation.ts): add `previewCorners: readonly [Position, Position, Position] | null`. Add `"previewCorners"` to `WEBSITE_FIELDS`.
- Tests in `test_emit.py`:
  - (a) Fixture v002 scene 223328 (the "with flight" case) gives `[(-118.6561, 36.8895), (-118.0299, 36.3569), (-117.9652, 37.3793)]` (P0, P1, P3).
  - (b) The Crete outline (section 3), inline, gives `[(24.5926, 35.164), (25.1353, 35.7599), (25.2489, 34.666)]` (P3, P2, P0).
  - (c) The Lake Argyle outline gives (P0, P1, P3).
  - (d) Any v001 record gives `None`.
  - (e) A skewed or too-large outline (one edge 140 km) gives `None`.
  - (f) An antimeridian outline (e.g. longitudes 179.6, 179.0, 179.7, −179.7) gives corners that, unwrapped, lie within 1 km of a valid parallelogram, and the function doesn't crash.

**Step 6: map overlay**
- New `frontend/src/components/map/RotatedImageOverlay.ts` (the `L.ImageOverlay` subclass) and `frontend/src/components/map/ScenePreviewOverlay.tsx` (the `createLayerComponent` wrapper). Edit [ObservationMap.tsx](../../frontend/src/components/ObservationMap.tsx): pane, selected-only overlay, fill 0 while shown.
- Put the maths in a pure function, `affineMatrix(tl, tr, bl, width, height) → [a, b, c, d, e, f]`, and unit-test it (needs step 3): known points map to the corners, and a mirrored case gives a negative determinant.
- The rest is a browser check (section 6).

**Docs:** update [frontend/README.md](../../frontend/README.md) and [backend/README.md](../../backend/README.md) where they describe the result fields, in the same step as each field.

### Gaps
- **Test tooling:** I did not check how oxlint or `tsc -b` treat `*.test.tsx` files or Vitest globals, nor whether `vite.config.ts`'s `test` key needs `/// <reference types="vitest/config" />` with Vite 8.
- **Lighter test environment:** I did not check whether happy-dom would be a lighter fit than jsdom for this project.

## 6. Risks, and how to check them in a real browser

### Takeaway
The main risks:
- **Wrong orientation on the map:** the earlier rule was wrong for about 92% of v002 scenes, and v001 can't be placed.
- **Bandwidth:** about 2 MB, up to 6 MB, per preview.
- **Images that are missing, empty or fail:** almost-black v001 previews, URL changes.
- **Leaks of the signed CloudFront URL into the site's data.**
- **Breaking the image by adding `crossOrigin`.**
- **Leaflet zoom animation with a CSS matrix.**
- **Antimeridian scenes.**

Each can be checked in DevTools in a few minutes, as listed below.

### Cited Findings
- **Redirect and CORS (2026-11-29):** 303 to a signed CloudFront URL with `Expires` = Date + 3,600 s, and no `Access-Control-*` headers. — [preview URL](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20230730T091352/EMIT_L2A_RFL_002_20230730T091352.png)
- **`crossorigin` without CORS** makes "the browser [block] the image from loading". — [MDN `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img)
- **Preview sizes:** median about 2 MB, up to 5.96 MB; 0.9% of v001 previews under 100 kB and nearly blank. — [CMR sample](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=001&provider=LPCLOUD&page_size=2000&sort_key=start_date&temporal=2025-05-01T00:00:00Z,2025-12-31T00:00:00Z)
- **Orientation classes:** 569 vs 6,964 v002 scenes; 2 antimeridian outlines in 9,005; v001 placement off by about 10–15 km (section 3). — my calculation and landmark checks
- **The plugin's zoom handling:** it listens for `zoomend resetview` only and does not override `_animateZoom`. — [plugin source](https://unpkg.com/leaflet-imageoverlay-rotated@0.2.1/Leaflet.ImageOverlay.Rotated.js)

### Inferences
**Risks and what to do about each**

| Risk | Effect | Mitigation |
|---|---|---|
| Wrong corner rule | The image sits mirrored or rotated over the outline | Back end computes corners with the eastward rule; v001 gets `null`; shape checks return `null` |
| Signed URL stored | Links die after 1 hour | Back end never fetches previews; test that there is no `cloudfront` in JSON |
| `crossOrigin` set (e.g. copied from a canvas example, or Leaflet's `crossOrigin` option) | Every preview fails to load | Leave the default (false); unit test for no `crossorigin` attribute |
| Bandwidth | Slow on mobile; NASA egress | Load only on expand; never on collapsed cards; no prefetch |
| Missing or failed image | Broken-image icon | `null` and `onError` fallbacks |
| Nearly black v001 previews | An empty-looking box | Neutral background; caption "Black areas are missing data" |
| Zoom animation | The overlay lags or jumps during zoom | Handle `zoomanim`, or opt out of animation for the layer |
| Antimeridian | Huge or mirrored overlay | Unwrap longitudes in `preview_corners`, or return `null` |
| Terrain and the affine fit | 0.2–1+ km offsets | Caption "approximate placement"; not for analysis |
| NASA changes the URLs or the image format | Previews break site-wide | Read the URL from metadata each search; the fallback still works |
| Privacy | The user's browser contacts NASA/CloudFront directly (IP, Referer) | Mention it in the site's privacy text; a proxy is out of scope |

**Browser checks** (Chrome or Firefox DevTools, then Safari):
1. **Network panel, "Img" filter, cache disabled:** run a search with 100 results. Expect **0** PNG requests. Expand one card: expect one request to `data.lpdaac…png` (303) and one to `d1nklfio7vscoe.cloudfront.net` (200, about 1–3 MB). Collapse and re-expand: expect it to come from the cache, or one new 303.
2. **No signed URLs stored:** in the Console, `[...document.images].map(i => i.getAttribute('src'))` lists only `data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/…` URLs, never `cloudfront`. In the `/api/search` response preview, search the text for "cloudfront": no hits.
3. **Loading and fallback states:** throttle to "Slow 4G" to see "Loading preview…". Use "Block request URL" on `data.lpdaac.earthdatacloud.nasa.gov` to see the error fallback. Edit one result's URL in a local test to see the `null` case.
4. **Console:** no CORS errors (there should be none without `crossOrigin`).
5. **Lazy loading inside the scrolling list:** expand a card, scroll it out of view before the image loads, then back. Check the request happens and the image shows (MDN doesn't cover scroll containers).
6. **Accessibility:** a screen reader (VoiceOver or NVDA) reads the alt text, including "not north-up". Keyboard Tab and Enter on the card expands it and shows the image. The fallback link is reachable.
7. **Overlay (step 6), compared against the OpenStreetMap basemap at zooms 8–12:**
   - Crete (`EMIT_L2A_RFL_002_20240610T135849`): the coastline and Dia island line up within about 1 km.
   - Lake Argyle (`EMIT_L2A_RFL_002_20250302T012708`): the "with flight" case.
   - The fixture Owens scene: the "with flight" case, ascending.

   Then zoom in and out with the animation on, pan, resize the window and toggle selection, and check the overlay stays aligned. Pick a v001-only scene and check that no overlay appears. Pick an antimeridian scene (e.g. `EMIT_L2A_RFL_002_20250314T032617`, near ±180° longitude) and check nothing is drawn across the world.
8. **Performance:** the Performance panel shows image decode off the main thread (`decoding="async"`) and no long layout shift when the image arrives (width and height are set).

### Gaps
- **Not observed in a real browser:** I watched nothing in a real browser, including `<img>` loading through the 303, Safari behaviour, lazy loading in scroll containers and zoom animation with a CSS matrix. These are inferred from headers, MDN and source code.
- **Usage limits:** I found no NASA statement on rate limits or egress limits for anonymous browse-image loads from third-party sites.
