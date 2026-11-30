# Download workflow plan: from a scene card to its NASA files, plus an optional per-user list of saved scenes (as of 2026-11-29)

Method:
- **Live checks.** Every live check ran on 2026-11-29 with the User-Agent `research-check/1.0` and the CMR header `Client-Id: research-check`. No cookies, Authorization headers, tokens or logins were used. No `.env` file was opened, and the owner's Firebase project was not contacted.
- **Scratch files.** Scripts and downloads are in `/private/tmp/claude-501/-Users-harshvardhan-Desktop-Projects-hyperspectral-hub/99ca715e-b47d-40b6-8912-6a0e1dee47ad/scratchpad/dlplan/`.
- **Earlier notes.** Facts carried over from them are marked "(earlier note, checked 2026-11-24)". The notes are `research_notes/EMIT data access display and storage/access_routes.md`, `download_storage.md` and `partial_scene_data.md`.
- **Repository facts** cite the file path.

## 1. Per-scene downloads from NASA: which files, where their links and sizes are, how to show them, and the contract changes

### Takeaway
Each EMIT L2A reflectance scene has a different set of files in each version:
- **v002:** two files in its own CMR record, reflectance (`EMIT_L2A_RFL_002_<time>.nc`) and uncertainty (`EMIT_L2A_RFLUNCERT_002_<time>.nc`). Its masks are a separate granule in EMITL2AMASK v003 (`EMIT_L2A_MASK_003_<same time>.nc`).
- **v001:** three files in one record: RFL, RFLUNCERT and MASK.

Where the links and sizes are:
- **Links:** the `https` entries of type `GET DATA` in `RelatedUrls`.
- **Sizes:** not on the links. They are in `DataGranule.ArchiveAndDistributionInformation`, matched by file name (`SizeInBytes`).

Sizes in live records:
- **Reflectance:** typically 1.88 GB, but 1.08 to 3.71 GB across 400 live v002 records.
- **Uncertainty:** typically 1.85 GB.
- **Masks:** typically 40 to 50 MB.

The contract needs two new fields on `Observation`, mirrored in Python and TypeScript:
- `files`: label, name, url, sizeBytes.
- `archiveUrl`: an Earthdata Search link for the one scene.

The card gets a "Data files" block that lists them, with a note that NASA asks for a free Earthdata Login.

### Cited Findings
**What the repository has today**
- `to_observation()` keeps only the scene ID, time, outline and fixed instrument values. It reads nothing from `RelatedUrls` or `DataGranule`. — [backend/app/emit.py](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/app/emit.py)
- The shared contract `Observation` has these fields: id, sensor, archive, place, collected_on, footprint, pixel_size_m, bands and wavelength_nm. Its docstring says it "mirrors frontend/src/types/observation.ts … If you change one side, change the other." — [backend/app/models.py](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/app/models.py); [frontend/src/types/observation.ts](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/src/types/observation.ts)
- `ObservationCard`'s expanded `Details` shows a preview placeholder and six label/value rows. It has no links. — [frontend/src/components/ObservationCard.tsx](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/src/components/ObservationCard.tsx)
- The search searches v002 and v001 and keeps a scene found in both once, as v002, matched on start time. — [backend/app/emit.py](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/app/emit.py)

**The fixtures (real CMR UMM-G 1.6.7 records saved 2026-11-23)**
- **v002 scene `EMIT_L2A_RFL_002_20240325T223352`** (G4386615006-LPCLOUD; `meta.collection-concept-id` C4079844428-LPCLOUD). — [backend/tests/fixtures/cmr_emitl2arfl_002.json](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/tests/fixtures/cmr_emitl2arfl_002.json)
  - `RelatedUrls` has two `https` `GET DATA` links:
    - `…/lp-prod-protected/EMITL2ARFL.002/<UR>/<UR>.nc`
    - `…/EMIT_L2A_RFLUNCERT_002_20240325T223352.nc`
  - Each link has only `URL`, `Type` and `Description` ("Download <file name>"). There is no size and no MIME type.
  - `ArchiveAndDistributionInformation` lists these files, each with `Format` and a SHA-512 checksum:
    - `EMIT_L2A_RFL_002_20240325T223352.nc` at `SizeInBytes` 1,876,553,203
    - `EMIT_L2A_RFLUNCERT_002_…nc` at 1,851,112,622
    - the `.png` at 870,856
  - Other entries, which a download list must skip:
    - `USE SERVICE API / OPENDAP DATA`
    - `GET RELATED VISUALIZATION` (the `lp-prod-public` PNG)
    - `EXTENDED METADATA` (a protected `.cmr.json`)
    - three `s3://` entries of type `GET DATA VIA DIRECT ACCESS`
    - `VIEW RELATED INFORMATION` (s3credentials)
- **v001 scene `EMIT_L2A_RFL_001_20240402T192219_2409313_009`** (G2919256745-LPCLOUD, C2408750690-LPCLOUD). — [backend/tests/fixtures/cmr_emitl2arfl_001.json](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/tests/fixtures/cmr_emitl2arfl_001.json)
  - Three `https` `GET DATA` links: RFL, MASK and RFLUNCERT.
  - Sizes: 1,851,088,172, 49,940,453 and 1,851,088,184 bytes.
  - Extra `.nc.dmrpp` entries are typed `VIEW RELATED INFORMATION` or `EXTENDED METADATA`, not `GET DATA`.

**Live CMR sample (2026-11-29)**
- **EMITL2ARFL v002**
  - `CMR-Hits` 166,690.
  - In the 200 newest, 100 oldest and 100 from 1–3 June 2023, every granule had exactly two `https` `GET DATA` links (RFL, RFLUNCERT). Each link had a matching `ArchiveAndDistributionInformation` entry with `SizeInBytes`, and no link carried its own size.
  - RFL sizes: newest 1,876,318,140–3,706,023,934 B (median 1,876,505,223); oldest 1,078,936,324–3,518,472,825 B; June 2023 1,876,320,763–3,611,933,005 B.
  - RFLUNCERT sizes: 1,064,306,111–3,655,783,097 B, median about 1.851 GB.
  - Each v002 granule also has `DataGranule.Identifiers` (`ProducerGranuleId` = GranuleUR) and `AdditionalAttributes` `Identifier_product_doi` = `10.5067/EMIT/EMITL2ARFL.002`.
  - Sources: [CMR v002 newest](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&sort_key=-start_date&page_size=200); [CMR v002 oldest](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&sort_key=start_date&page_size=100); [CMR v002 June 2023](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&provider=LPCLOUD&temporal=2023-06-01T00:00:00Z,2023-06-03T00:00:00Z&page_size=100)
- **EMITL2ARFL v001**
  - `CMR-Hits` 249,563.
  - All 200 sampled granules (newest 100 and June 2023) had three `https` `GET DATA` links: RFL, RFLUNCERT and MASK.
  - Sizes: RFL 1,850,809,426–3,609,407,503 B; MASK 42,935,816–95,367,269 B (median about 48.8 MB).
  - Sources: [CMR v001 newest](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=001&provider=LPCLOUD&sort_key=-start_date&page_size=100); [CMR v001 June 2023](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=001&provider=LPCLOUD&temporal=2023-06-01T00:00:00Z,2023-06-03T00:00:00Z&page_size=100)
- **EMITL2AMASK v003** (C4279547358-LPCLOUD)
  - `CMR-Hits` 166,709, against 166,690 for RFL v002.
  - Each granule has one `https` `GET DATA` link, `…/lp-prod-protected/EMITL2AMASK.003/<UR>/<UR>.nc`, plus a public PNG preview.
  - Sizes for 100 newest: 39,516,391–83,433,964 B (median 42,765,781).
  - Example: GranuleUR `EMIT_L2A_MASK_003_20261125T001159` matches RFL v002 `EMIT_L2A_RFL_002_20261125T001159`, with identical `BeginningDateTime` 2026-11-25T00:11:59Z. Its DOI attribute is `10.5067/EMIT/EMITL2AMASK.003`.
  - Source: [CMR MASK v003 newest](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2AMASK&version=003&provider=LPCLOUD&sort_key=-start_date&page_size=100)
- **Matching test.** For each of the 300 sampled v002 scenes (newest 100, oldest 100, June 2023), replacing `EMIT_L2A_RFL_002_` with `EMIT_L2A_MASK_003_` in the GranuleUR gave a MASK v003 granule. 300 of 300 were found with one `granule_ur[]` query per 100 names (GET, 100 names per request worked). The mask URL followed the pattern above in every case, and start times matched in every case.
  - The two fixture scenes' masks are `EMIT_L2A_MASK_003_20240325T223352.nc` (39,981,161 B) and `…T223340.nc` (43,226,342 B).
  - Source: [CMR MASK lookup by granule_ur](https://cmr.earthdata.nasa.gov/search/granules.umm_json?collection_concept_id=C4279547358-LPCLOUD&granule_ur=EMIT_L2A_MASK_003_20240325T223352)
- **Collection records**
  - v002 and MASK v003 are open-ended (`EndsAtPresentFlag` true). v001 ends 2026-08-31T01:26:00Z.
  - The collections' own `GET DATA` link is the Earthdata Search pattern `https://search.earthdata.nasa.gov/search/granules?p=<collection id>`. v001 also lists AppEEARS; v002 lists none.
  - Source: [CMR collections](https://cmr.earthdata.nasa.gov/search/collections.umm_json?concept_id=C4079844428-LPCLOUD&concept_id=C2408750690-LPCLOUD&concept_id=C4279547358-LPCLOUD&include_granule_counts=true)
- NASA's v002 page: the mask variables "moved to EMITL2AMASK V3", and "Dataset size: 3.8 GB" per granule. — [Earthdata catalog, EMITL2ARFL v002](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-002) (earlier note, checked 2026-11-24)
- **Another archive's records differ (AVIRIS-NG, ORNL DAAC).** The first granule of AVIRIS-NG_L2_Reflectance_2110 (C2659129205-ORNL_CLOUD) has:
  - an `ArchiveAndDistributionInformation` entry with `Name` "Not provided", `SizeInBytes` as a **string** "3068872704", and also `Size` 3068.872704 with `SizeUnit` "MB";
  - `GET DATA` links on `data.ornldaac.earthdata.nasa.gov/protected/…` and `…/public/…`.

  — [CMR AVIRIS-NG granule](https://cmr.earthdata.nasa.gov/search/granules.umm_json?collection_concept_id=C2659129205-ORNL_CLOUD&page_size=1) (2026-11-29)

### Inferences
**Back end: `files` per scene** (new helper `data_files(item)` in `emit.py`)
- Take `RelatedUrls` where `Type == "GET DATA"` and the URL starts with `https://`. Skip `s3://`, OPeNDAP, PNG, `.cmr.json` and `.dmrpp`.
- Name each file by the last part of the URL path.
- Look up the size in `ArchiveAndDistributionInformation` by that name. Accept an int or numeric string `SizeInBytes`, or else `Size` × unit. Otherwise use null, so the code survives other archives' records as well.
- Label by the third `_`-separated part of the name: `RFL` gives "Reflectance", `RFLUNCERT` "Reflectance uncertainty", `MASK` "Masks".
- Keep NASA's order but sort by a fixed order (RFL, RFLUNCERT, MASK), because v001 lists MASK second.

**Back end: v002 masks**
- Two ways to get them:
  - One extra batched CMR request per search, `collection_concept_id=C4279547358-LPCLOUD&granule_ur[]=…`, for the v002 results only (at most 100). This gives exact names and sizes and adds one CMR round trip after the main search.
  - Build the URL from the pattern with no size, which costs no request.
- The plan recommends the batched lookup. If it fails, the v002 scenes keep their two files and the search still succeeds. A NASA hiccup on the mask should never become a 502 for the whole search.

**Back end: `archive_url`**
- Recommended: `https://search.earthdata.nasa.gov/search/granules?p=<meta.collection-concept-id>&pg[0][id]=<GranuleUR>` (see section 3).
- `meta.collection-concept-id` is in every record, so no constant table is needed.

**Contract changes, mirrored on both sides**

| Python (`models.py`) | TypeScript (`types/observation.ts`) | Notes |
|---|---|---|
| `class DataFile(Model): label: str; name: str; url: str; size_bytes: int \| None` | `interface DataFile { label: string; name: string; url: string; sizeBytes: number \| null }` | One downloadable file |
| `Observation.files: list[DataFile] = Field(default_factory=list)` | `files: readonly DataFile[]` | Empty for archives without direct links |
| `Observation.archive_url: str \| None = None` | `archiveUrl: string \| null` | The scene in the archive's own search page |

- `SearchResult` inherits both fields.
- JSON grows by about 0.6–0.9 KB per scene: 2–3 URLs of about 130 characters plus names. That is roughly 60–90 KB for 100 results. This is an estimate, not measured.

**Front end: the card**
- Add a "Data files" block in `Details`, under the rows, for example "Reflectance · EMIT_L2A_RFL_002_….nc · 1.88 GB".
- Each file is an `<a href={file.url} target="_blank">`.
- Show "Total 3.77 GB" when there is more than one file.
- Add one line: "Downloads come from NASA. NASA asks you to sign in with a free Earthdata Login account; the first time, it may ask you to approve LP DAAC's download application." Link "free Earthdata Login account" to `https://urs.earthdata.nasa.gov/users/new` (the EDL registration form, earlier note).
- Add a second link, "Open in Earthdata Search", to `archiveUrl`.
- Keep the login wording keyed by `archive` in a small front-end table, for example a new `frontend/src/data/archives.ts`, so each future archive gets its own sentence.
- Sizes: format in decimal units (1.88 GB), as the byte counts are exact. A `formatBytes` function belongs in `utils/format.ts`. macOS Finder shows decimal units; Windows Explorer shows binary units, which can look about 7% smaller. That is general knowledge and was not checked this session.

### Gaps
- The 19-granule surplus of MASK v003 over RFL v002 (166,709 vs 166,690) was not explained. Only 300 v002 scenes were cross-checked, and all matched.
- Whether CMR limits how many `granule_ur[]` values a GET may carry was not checked. 100 worked live. CMR also accepts POST searches, but that was not tried this session.
- No v002 citation text was taken from CMR records beyond the DOI attribute. Citation display is not in scope here.

## 2. What happens when a user clicks a file link, and the browser gotchas

### Takeaway
The click is a plain top-level navigation to LP DAAC's Thin Egress App (TEA):
1. **No cookie:** TEA redirects to Earthdata Login's OAuth `authorize` URL, carrying the file path in `state`.
2. **EDL:** the user signs in. The first time, EDL asks them to authorize the application, and to accept any EULA.
3. **Back at TEA:** EDL returns a code to TEA's `/login`. TEA sets its own cookie (by default `asf-urs`, `Secure; HttpOnly; SameSite=Lax`, 24 hours) and redirects to the file path.
4. **Download:** TEA answers 303 with a signed S3/CloudFront URL that lasts at most 1 hour, and the browser downloads it.

Every cookie involved is set and sent first-party on `*.nasa.gov`, so third-party-cookie blocking in Safari, Firefox or Chrome does not apply, and the bounce-tracking rules are met through the user's sign-in on `nasa.gov`.

What does break:
- programmatic `window.open` after an `await` (pop-up blockers);
- the `download` attribute, which browsers ignore for cross-origin links;
- "download all" buttons that start several downloads at once;
- resuming a download after the signed URL expires.

### Cited Findings
**What TEA does (source code)**
- In `get_urs_url` (rain-api-core, commit 0d7fb8a, 2026-10-21), the redirect is `…/oauth/authorize?client_id=<UrsId>&response_type=code&redirect_uri=<TEA /login>`. It adds `&state=<original path>`, then `if not download_agent.startswith("Mozilla"): urs_url += "&app_type=401"`. So browsers get EDL's HTML sign-in, and scripts get a 401 Basic challenge. This explains the `app_type=401` seen in the earlier live test, which used a non-browser User-Agent. — [rain_api_core/urs_util.py](https://github.com/asfadmin/rain-api-core/blob/0d7fb8a5788aff0d207c8c27590e9d1b68b1c94e/src/rain_api_core/urs_util.py)
- Login callback:
  - If EDL returns `error=access_denied`, TEA shows "Be sure to agree to the EULA." with `error_code` "EULA_failure". The code comment reads "This happens when user doesn't agree to EULA. Maybe other times too."
  - Otherwise TEA redirects to `args["state"]`, the original file path.

  — [rain_api_core/urs_util.py](https://github.com/asfadmin/rain-api-core/blob/0d7fb8a5788aff0d207c8c27590e9d1b68b1c94e/src/rain_api_core/urs_util.py)
- Cookie: `Set-Cookie: {cookie_name}={jwt}; Expires=…; Path=/{; Domain=…}; Secure; HttpOnly; SameSite=Lax`. The JWT `exp` is now + `session_ttl`, from `session_ttl_in_hours: float = 24`. — [rain_api_core/auth.py](https://github.com/asfadmin/rain-api-core/blob/0d7fb8a5788aff0d207c8c27590e9d1b68b1c94e/src/rain_api_core/auth.py)
- TEA defaults (commit 0c84974, 2026-10-26): `JWT_COOKIE_NAME = "asf-urs"`, overridable by `JWT_COOKIENAME`, and `SESSION_TTL_HRS` defaults to 24. — [thin_egress_app/app.py](https://github.com/asfadmin/thin-egress-app/blob/0c84974bbf1f1a7b006dce8eaae96c6aca2b9f2d/src/thin_egress_app/app.py)
- Download redirect: `expires_in = 3600 - offset`, `Cache-Control: private, max-age={expires_in - 60}`, then `make_redirect(presigned_url, redirheaders, 303)`. — [thin_egress_app/app.py](https://github.com/asfadmin/thin-egress-app/blob/0c84974bbf1f1a7b006dce8eaae96c6aca2b9f2d/src/thin_egress_app/app.py)
- TEA sends CORS headers only when `CORS_ORIGIN` or `ALLOWED_CORS_ORIGINS` are configured (`is_cors_allowed`). — [thin_egress_app/app.py](https://github.com/asfadmin/thin-egress-app/blob/0c84974bbf1f1a7b006dce8eaae96c6aca2b9f2d/src/thin_egress_app/app.py)

**What was observed live (earlier note, checked 2026-11-24)**
- Unauthenticated `.nc` GET: 302 to `urs.earthdata.nasa.gov/oauth/authorize?client_id=FtSFfbOeuxDcdf4px-elGw&…&redirect_uri=https://data.lpdaac.earthdatacloud.nasa.gov/login&state=…&app_type=401`.
- No `Access-Control-Allow-Origin` header, and `OPTIONS` got 405.
- Public-bucket signed URLs expired 3,600 s after `Date`, with `cache-control: private, max-age=3540`.
- Source: [data file URL](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-protected/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.nc)

**EDL's documented steps**
- First-time authorization: "When you use Earthdata Login to first access an application, you will be requested to authorize that application… If an application also has an end user license agreement (EULA), you will also be required to acknowledge it." — [What is Application Authorization?](https://urs.earthdata.nasa.gov/documentation/for_users/what_is_app_auth) (earlier note, checked 2026-11-24)
- Single sign-on: a user who recently signed in is identified "without the need to request the user credentials again". — [What Is Single Sign-On?](https://urs.earthdata.nasa.gov/documentation/for_users/sso) (earlier note)
- Search summaries of LP DAAC material say users must "authorize the LP DAAC Data Pool application" in their EDL profile. This was not opened, and the application behind client `FtSFfbOeuxDcdf4px-elGw` was not named. — [How to Access LP DAAC Data from the Command Line](https://lpdaac.usgs.gov/resources/e-learning/how-access-lp-daac-data-command-line) (search summary, 2026-11-29)
- An Earthdata Forum user (2023-04-24) asked "What remote application do I have to authorize?". LP DAAC staff did not name one. On 2024-06-27 they suggested "Could you try wget instead? That works more consistently for us". — [Earthdata Forum p=19436](https://forum.earthdata.nasa.gov/viewtopic.php?p=19436) (fetched 2026-11-29)

**Browser rules**
- MDN: "`download` only works for same-origin URLs, same-origin `blob:`, and `data:` schemes. For other URLs, the `download` attribute is ignored and a normal navigation happens, although the target page may still use `Content-Disposition` to instruct a download." Also: "Setting `target="_blank"` on `<a>` elements implicitly provides the same `rel` behavior as setting `rel="noopener"`." — [MDN `<a>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a) (last modified 2026-10-28)
- MDN on transient activation: scripts "cannot arbitrarily launch a popup that requires transient activation — it must be triggered from a UI element's event handler". Activation "expires after a timeout … and may also be consumed … after using some gated features (such as `Window.open()`)". — [MDN Transient activation](https://developer.mozilla.org/en-US/docs/Glossary/Transient_activation) (last modified 2025-11-30)
- MDN on bounce-tracking mitigations:
  - A site that is part of a redirect "bounce" is checked for user interaction "within the last 45 days … The interaction can occur before, during, or after the bounce."
  - The heuristic "operates on sites", so `foo.site1.example` and `bar.site1.example` count as `site1.example`.
  - State is deleted only "If the site does not have any user interaction and third-party cookies are blocked".
  - Chromium shipped it in version 116, and it "works when user settings block third-party cookies".
  - Firefox applies it "when Enhanced Tracking Protection is set to strict mode" (stateless from version 145).
  - "Safari has its own list-based bounce tracking protection" (ITP 2.0).

  — [MDN Bounce tracking mitigations](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Bounce_tracking_mitigations) (last modified 2026-01-05)
- Firefox Bounce Tracking Protection classifies sites that appear as intermediaries in short-lived redirects and periodically purges their cookies, site data and cache. — [Firefox Source Docs: Bounce Tracking Protection](https://firefox-source-docs.mozilla.org/toolkit/components/antitracking/anti-tracking/bounce-tracking-protection/) (search summary, 2026-11-29)
- The site's own Google sign-in already uses a pop-up rather than a redirect, "redirect sign-in breaks in browsers that block third-party storage". — [frontend/src/services/auth.ts](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/src/services/auth.ts)

### Inferences
**The exact sequence after a click on "Reflectance · 1.88 GB"**, as built from the TEA code and the observed redirect:
1. The browser opens a new tab with `GET https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-protected/…/<file>.nc`, a cross-site top-level navigation from the site. With no `asf-urs`-style cookie, TEA answers 302 to EDL `authorize` with `state=<file path>`. There is no `app_type=401`, because browser User-Agents start with "Mozilla".
2. On `urs.earthdata.nasa.gov`:
   - If the user has no EDL session, they sign in, or register first (registration's email-confirmation steps were not checked).
   - If they have never used LP DAAC's application, EDL shows the authorize screen, and any EULA.
   - If they decline, TEA shows its "Be sure to agree to the EULA" error page.
3. EDL sends 302 to `https://data.lpdaac.earthdatacloud.nasa.gov/login?code=…&state=…`. TEA exchanges the code server-to-server, sets its cookie and answers 302 to the file path.
4. TEA answers 303 to a signed S3/CloudFront URL. The browser downloads the 1.88 GB file, because a netCDF file is not something it displays. The protected file's `Content-Type` and `Content-Disposition` were not observed.
5. For the next file within the cookie's lifetime (24 h by default; LP DAAC's own setting is unknown), only the 303 step happens. After the cookie expires, EDL single sign-on usually returns the user without a password prompt.

**Gotchas and what the site should do**
- **Third-party cookies (Safari ITP, Firefox Total Cookie Protection, Chrome):** not relevant. Every cookie in the chain is set and sent in a top-level, first-party context on `data.lpdaac.earthdatacloud.nasa.gov` or `urs.earthdata.nasa.gov`. TEA's `SameSite=Lax` cookie is sent on top-level GET navigations, which is standard behaviour and was not tested in a browser.
- **Bounce tracking:** TEA's host is a pure redirector, so the user never interacts with it. But the heuristic works by site, and TEA (`data.lpdaac.earthdatacloud.nasa.gov`) and EDL (`urs.earthdata.nasa.gov`) are both on the `nasa.gov` site, where the user types a password. So the 45-day interaction condition should be met. Even if TEA's cookie were purged, the cost is one extra silent SSO round trip.
- **Pop-up blockers:** a real `<a href target="_blank">` click is never blocked. Do not open NASA links with `window.open()` after an `await`, for example after saving to Firestore or logging a download, because transient activation may have expired. Keep "Save" and "Download" as separate controls. If a download is ever logged, start the navigation first and write the record without waiting for it.
- **The `download` attribute:** useless here, because the URL is cross-origin. The file name comes from NASA's response or the URL path. The UMM-G names match the URL's last path part.
- **New tab or same tab:** use `target="_blank"`. On first use the tab shows EDL's sign-in, and when the redirect chain ends in a download, that tab stays on NASA's page while the search results stay untouched in the original tab. This is general browser behaviour and was not tested per browser. Safari and Chrome handle a new tab whose only result is a download slightly differently, so check by hand.
- **Several files:** one link per file. Avoid a "Download all" button that fires 2–3 navigations from one click, since browsers commonly ask before letting a site start several downloads; this is general knowledge, not sourced this session. For many scenes, a later option is a plain-text list of URLs for `wget` or `curl` with the user's own `.netrc`. LP DAAC staff point users to `wget` (forum, above).
- **Resuming a 1.9–3.7 GB download:** the signed URL lasts at most 1 hour (`3600 - offset`). A browser "resume" after an hour will likely fail on the expired URL, and the user must click the site's link again. Say so in a short help line.
- **Phones:** 1.9–3.7 GB per file. The note can say "Large files (about 1.9 GB each)".
- **CORS:** irrelevant for links. The site must never `fetch()` these URLs, because they send no CORS headers and the preflight gets 405.

### Gaps
- Not observed, because that needs a signed-in browser, which was out of bounds:
  - the real EDL sign-in and authorize pages;
  - whether LP DAAC's application shows an authorize screen or is auto-authorized;
  - whether LP DAAC has a EULA;
  - LP DAAC's actual cookie name and TTL;
  - the `Content-Type` and `Content-Disposition` of protected `.nc` files.
- The name of the EDL application behind client `FtSFfbOeuxDcdf4px-elGw` was not confirmed. "LP DAAC Data Pool" comes only from a search summary.
- Per-browser behaviour for new-tab downloads (Safari's blank tab, Chrome's auto-closing tab) was not tested.

## 3. Alternative links: Earthdata Search for one scene, and the Earthdata Download hand-off

### Takeaway
Both Earthdata Search patterns are valid in its current source (`main` at 5026f69, 2026-11-25):
- `/search/granules?p=<collection>&pg[0][id]=<GranuleUR>` filters the collection to the one scene. CMR's `readable_granule_name` returns exactly that granule for both a v002 and a v001 UR.
- `/search/granules/granule-details?p=<collection>&g=<granule concept id>` opens that granule's details.

Both URLs return Earthdata Search's app HTML (HTTP 200). The page is rendered in the browser, so what it then shows was not observed.

Earthdata Download accepts links from any site through `earthdata-download://startDownload?getLinks=…`. But signing in inside it needs an `authUrl` flow that hands the app an EDL token, which this site cannot produce without its own EDL application. So it is a later option.

### Cited Findings
- `routes.ts` defines `GRANULES: '/search/granules'` and `GRANULE_DETAILS: '/search/granules/granule-details'`, and `Search.jsx` mounts a `<Route>` for each. — [routes.ts @5026f69](https://github.com/nasa/earthdata-search/blob/5026f69567dbed495a10c70b2f8c7b61c9c75467/static/src/js/constants/routes.ts); [Search.jsx @5026f69](https://github.com/nasa/earthdata-search/blob/5026f69567dbed495a10c70b2f8c7b61c9c75467/static/src/js/routes/Search/Search.jsx) (main HEAD committed 2026-11-25T15:57:43Z)
- `url.js` sets `focusedGranule: { shortKey: 'g' }`. `decodeUrlParams` parses with `qs.parse(paramString, { ignoreQueryPrefix: true, parseArrays: false })`, so `pg[0][id]` becomes `pg['0'].id`. — [url.js @5026f69](https://github.com/nasa/earthdata-search/blob/5026f69567dbed495a10c70b2f8c7b61c9c75467/static/src/js/util/url/url.js)
- `granuleFiltersEncoders.js` encodes with `pg.id = encodeURIComponent(readableGranuleName.join('!'))` and decodes with `granuleFilters.readableGranuleName = decodeURIComponent(readableGranuleName).split('!')`. `collectionsEncoders.js` applies `decodeGranuleFilters(pCollection)` to each collection in `p`. — [granuleFiltersEncoders.js](https://github.com/nasa/earthdata-search/blob/5026f69567dbed495a10c70b2f8c7b61c9c75467/static/src/js/util/url/granuleFiltersEncoders.js); [collectionsEncoders.js](https://github.com/nasa/earthdata-search/blob/5026f69567dbed495a10c70b2f8c7b61c9c75467/static/src/js/util/url/collectionsEncoders.js)
- When sent to CMR, the filter becomes `readableGranuleName` with `options.readableGranuleName = { pattern: true }`. — [util/granules.js @5026f69](https://github.com/nasa/earthdata-search/blob/5026f69567dbed495a10c70b2f8c7b61c9c75467/static/src/js/util/granules.js)
- Live CMR results (2026-11-29):
  - `readable_granule_name[]=EMIT_L2A_RFL_002_20240325T223352` in C4079844428-LPCLOUD returned exactly `G4386615006-LPCLOUD`.
  - The v001 UR in C2408750690-LPCLOUD returned exactly `G2919256745-LPCLOUD`.
  - With `.nc` appended, it returned nothing.
  - Source: [CMR readable_granule_name query](https://cmr.earthdata.nasa.gov/search/granules.umm_json?collection_concept_id=C4079844428-LPCLOUD&readable_granule_name[]=EMIT_L2A_RFL_002_20240325T223352)
- Live fetches of both patterns, with brackets percent-encoded, returned `200 text/html`, 15,103 B, `<title>Earthdata Search</title>` and the bundle `/assets/index-CZbCNbe8.js`. That is the app shell; the page is rendered by JavaScript. — [Earthdata Search, one scene](https://search.earthdata.nasa.gov/search/granules?p=C4079844428-LPCLOUD&pg%5B0%5D%5Bid%5D=EMIT_L2A_RFL_002_20240325T223352); [granule details](https://search.earthdata.nasa.gov/search/granules/granule-details?p=C4079844428-LPCLOUD&g=G4386615006-LPCLOUD)
- NASA's own collection records use the plain collection link `https://search.earthdata.nasa.gov/search/granules?p=<collection id>`. — [CMR collections](https://cmr.earthdata.nasa.gov/search/collections.umm_json?concept_id=C4079844428-LPCLOUD&concept_id=C2408750690-LPCLOUD&concept_id=C4279547358-LPCLOUD)
- Earthdata Search's EMIT guide: "Users must have NASA Earthdata Login to download data", and "click the download arrow on the card … for the select scene." — [EMIT-Data-Resources guide](https://github.com/nasa/EMIT-Data-Resources/blob/main/guides/Getting_EMIT_Data_using_EarthData_Search.md) (earlier note)
- **Earthdata Download (EDD):**
  - Latest release v1.0.9, 2026-07-30. — [EDD releases](https://github.com/nasa/earthdata-download/releases/latest)
  - The deep link is `earthdata-download://startDownload?getLinks=<url>&downloadId=<shortName_version>&clientId=…&token=Bearer …`. Only `getLinks` and `downloadId` are required.
  - `getLinks` is fetched with `&pageNum=1` and must return `{ links: [urls], cursor?, done? }`.
  - "When Earthdata Download tries to download a file and is redirected to an Earthdata Login login page, it will instead open an external browser and navigate to the `authUrl`". The `authUrl` must end by sending the user to `earthdata-download://authCallback?token=<EDL token>&fileId=…`.
  - Sources: [USE_EDD.md](https://github.com/nasa/earthdata-download/blob/main/docs/USE_EDD.md); [GET_LINKS.md](https://github.com/nasa/earthdata-download/blob/main/docs/GET_LINKS.md); [EDL_AUTH.md](https://github.com/nasa/earthdata-download/blob/main/docs/EDL_AUTH.md) (fetched 2026-11-29)
- Earthdata Search builds its own EDD link with `getLinks=${apiHost}/granule_links?id=…`, `authUrl=${apiHost}/login?ee=…&eddRedirect=earthdata-download%3A%2F%2FauthCallback` and `token=Bearer ${edlToken}`. Its `authUrl` is Earthdata Search's own EDL-integrated login. — [buildEddLink.js @5026f69](https://github.com/nasa/earthdata-search/blob/5026f69567dbed495a10c70b2f8c7b61c9c75467/static/src/js/components/OrderStatus/buildEddLink.js)

### Inferences
- Use the `pg[0][id]` form for `archiveUrl`. It keys on the stable GranuleUR, and it shows the scene as a one-item list with Earthdata Search's own download button.
- The granule-details form needs the granule concept ID (`meta.concept-id`). It is also valid, and could be a second link if wanted, but one link is enough.
- Build the URL with `urllib.parse.urlencode`, which percent-encodes the brackets, as in the live test.
- **EDD from this site:** a `getLinks` endpoint is easy. For example, `GET /api/edd-links?ids=…` returns `{ "links": [...], "done": true }`. But when a protected file redirects EDD to EDL, EDD only knows how to sign in through an `authUrl` that returns an EDL token. This site cannot mint one without an approved EDL application (section 5). Pointing `authUrl` at Earthdata Search's own `/login` would piggyback on NASA's application, and is undocumented for third parties. So EDD is not part of the first build.

### Gaps
- No browser was used, so what Earthdata Search actually renders for each link was not watched: whether the scene list shows exactly one scene, and whether granule details opens. The code path and the CMR filter result support both.
- What EDD does when given no `authUrl` and it meets an EDL login was not documented in the pages read.

## 4. Saved scenes in Firestore: data model, rules, per-user limit, where to enforce it, cost, files, emulator tests and what the user sees

### Takeaway
Use one Firestore document per user, `savedScenes/{uid}`, holding one map field, `scenes`, keyed by scene ID. Each value is a small snapshot of the card: place, date, sensor, archive, files with URLs and sizes, and the Earthdata Search link.

Security Rules let only the owner read or write that document, and cap `request.resource.data.scenes.size() <= LIMIT` (for example 50). Because the rules run on Google's servers against the document as it will be after the write, this is real server-side enforcement. It needs no back-end change, no service account and no new Python dependency, and it stays on the free Spark plan by a wide margin.

Enforcing it in FastAPI with `firebase_admin.auth.verify_id_token` plus Admin-SDK Firestore writes also works. But it adds a credential to manage and a heavy dependency (`firebase-admin` 7.8.0 pulls in gRPC Firestore and Cloud Storage clients). It pays off only once the back end does per-user work, such as server-side spectra.

A real "limited number of downloads" cannot be enforced while files come straight from NASA: anyone can copy a link, and NASA publishes no per-user cap. The enforceable limit is on saved scenes.

### Cited Findings
**The current setup**
- The front end uses only `firebase/app` and `firebase/auth` (firebase ^13.4.0). The config has `apiKey`, `authDomain`, `projectId` and `appId`.
- `Account` exposes only `email`, not the user's `uid`.
- Firebase is initialized inside `auth.ts` (`getAuth(initializeApp(config))`), and the app object is not exported.
- Sources: [frontend/src/services/auth.ts](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/src/services/auth.ts); [frontend/package.json](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/package.json)
- `useAccount` wraps `useSyncExternalStore(subscribeToAccount, getAccount)`. — [frontend/src/hooks/useAccount.ts](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/src/hooks/useAccount.ts)
- `vite.config.ts` puts `firebase|@firebase` modules in their own `firebase` build file. — [frontend/vite.config.ts](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/vite.config.ts)
- The front end has no test runner: `package.json` scripts are dev, build, lint and preview, and there are no test files. The back end uses pytest 9.2.0. — [frontend/package.json](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/package.json); [backend/requirements-dev.txt](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/requirements-dev.txt)

**Firestore rules features**
- `rules.Map.size()`: "Get the number of entries in the map." `Map.diff()` returns a `MapDiff` with `addedKeys()`, `removedKeys()`, `changedKeys()`, `affectedKeys()` and `unchangedKeys()`, each a `rules.Set`. — [rules.Map](https://firebase.google.com/docs/reference/rules/rules.Map); [rules.MapDiff](https://firebase.google.com/docs/reference/rules/rules.MapDiff) (fetched 2026-11-29, no page date)
- Field control: `request.resource.data.diff(resource.data).affectedKeys().hasOnly([...])` "is generally considered more secure because writes to any new document fields are disallowed by default". `keys().hasAll()` and `hasOnly()` and type checks (`is map`, `is list`, `is string`, `is timestamp`) are supported. — [Firestore: control access to specific fields](https://firebase.google.com/docs/firestore/security/rules-fields) (fetched 2026-11-29, no page date)
- `get()`, `exists()` and `getAfter()` read other documents. They are limited to 10 (single-document requests) or 20 (transactions and batches) per evaluation, and each is billed as a read. "Server client libraries bypass all Cloud Firestore Security Rules." — [Firestore rules conditions](https://firebase.google.com/docs/firestore/security/rules-conditions) (earlier note, checked 2026-11-24)
- Data types: "In Standard edition databases, an array cannot contain another array value as one of its elements." — [Firestore data types](https://firebase.google.com/docs/firestore/manage-data/data-types) (fetched 2026-11-29)
- Document limit 1 MiB. Free quota: 1 GiB stored; 50,000 reads, 20,000 writes and 20,000 deletes per day; 10 GiB/month outbound; "Exactly one free database per project". — [Firestore quotas](https://firebase.google.com/docs/firestore/quotas) (earlier note, checked 2026-11-24)
- Spark includes Firestore Standard edition at those amounts. Authentication is free to 50K monthly active users. — [Firebase pricing](https://firebase.google.com/pricing) (earlier note, checked 2026-11-24)
- Console setup: Firestore, Create database, choose a location, choose a mode. Production mode "Denies all reads and writes from mobile and web clients", and test mode "allows anyone to read and overwrite your data". Web init: `const db = getFirestore(app)`. — [Firestore quickstart](https://firebase.google.com/docs/firestore/quickstart) (fetched 2026-11-29, no page date)

**The back-end route (Admin SDK)**
- Python: `decoded_token = auth.verify_id_token(id_token)`, then `uid = decoded_token['uid']`. It checks format, expiry and signature. "This does not check whether or not the token has been revoked." The page says "To verify ID tokens with the Firebase Admin SDK, you must have a service account" and "ID token verification requires a project ID", which can come from the `projectId` option, the service account or `GOOGLE_CLOUD_PROJECT`. — [Verify ID tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens) (fetched 2026-11-29)
- The SDK source contradicts the docs. `firebase_admin/_token_gen.py` verifies ID tokens against the public certificate URL `https://www.googleapis.com/robot/v1/metadata/x509/…` and requires only `app.project_id` (`if not self.project_id: …raise`). `verify_id_token(id_token, clock_skew_seconds=0)` accepts a skew of 0–60 s. So verification itself needs a project ID, not a secret. — [firebase-admin-python _token_gen.py (master)](https://github.com/firebase/firebase-admin-python/blob/master/firebase_admin/_token_gen.py) (fetched 2026-11-29)
- `firebase-admin` 7.8.0 (uploaded 2026-11-12):
  - `requires_python >=3.10`, with classifiers up to Python 3.15.
  - Its dependencies include `google-cloud-firestore>=2.34.1`, `google-cloud-storage>=3.17.1`, `google-api-core[grpc]`, `pyjwt[crypto]`, `cryptography>=50.0.2` and `httpx[http2]==0.28.1`.
  - `grpcio` 1.85.4 (2026-11-24) ships cp314 wheels.

  — [PyPI firebase-admin](https://pypi.org/project/firebase-admin/); [PyPI google-cloud-firestore](https://pypi.org/project/google-cloud-firestore/); [PyPI grpcio](https://pypi.org/project/grpcio/) (JSON API, 2026-11-29)
- The back end runs Python 3.14.6 and uses `httpx2` 2.16.2 (a different package from `httpx`). — [backend/requirements.txt](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/requirements.txt); Python version from the earlier note `partial_scene_data.md`

**The emulator**
- Prerequisites: Node.js 16.0 or higher, "JDK version 11 or higher", CLI 8.14.0 or higher. Default ports: Auth 9099, Firestore 8080. `emulators:exec` stops the emulators when the script ends and "is generally more appropriate for continuous integration workflows". — [Install and configure the Emulator Suite](https://firebase.google.com/docs/emulator-suite/install_and_configure) (fetched 2026-11-29, no page date)
- The current `firebase-tools` is 15.37.0, with `engines.node` `>=20.0.0 || >=22.0.0 || >=24.0.0`, which is stricter than the docs' Node 16. — [npm firebase-tools](https://www.npmjs.com/package/firebase-tools) (registry, 2026-11-29)
- Auth emulator: `export FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"`. "the Authentication emulator issues *unsigned* ID tokens, which are only accepted by other Firebase emulators". With the variable set, Admin SDKs "will accept unsigned ID" tokens. "Please make sure *not* to set the environment variable in production." Web: `connectAuthEmulator(auth, "http://127.0.0.1:9099")`. — [Connect to the Auth emulator](https://firebase.google.com/docs/emulator-suite/connect_auth) (fetched 2026-11-29)
- Rules tests use `@firebase/rules-unit-testing`, with `initializeTestEnvironment({ projectId: "demo-project-1234", firestore: { rules: fs.readFileSync("firestore.rules", "utf8") } })`, `authenticatedContext(uid)`, `unauthenticatedContext()`, `assertSucceeds`, `assertFails`, `withSecurityRulesDisabled`, `clearFirestore()` and `cleanup()`. "Successful execution requires emulators to be running." The library "never touches your production resources." — [Unit tests for Security Rules](https://firebase.google.com/docs/rules/unit-tests) (fetched 2026-11-29)
- `@firebase/rules-unit-testing` 6.0.0 has the peer dependency `firebase ^13.0.0`, which fits the project's 13.4.0. Current `vitest` is 5.1.2. — [npm @firebase/rules-unit-testing](https://www.npmjs.com/package/@firebase/rules-unit-testing); [npm vitest](https://www.npmjs.com/package/vitest) (registry, 2026-11-29)

**NASA download limits**
- No NASA page found states a per-user download quota. "Data egress is free to users." — [Earthdata: Cloud Data Egress](https://www.earthdata.nasa.gov/news/feature-articles/cloud-data-egress-how-eosdis-supports-user-needs) (earlier note, checked 2026-11-24)

### Inferences
**Data model (recommended)**
- Collection `savedScenes`, document ID = Firebase `uid`, one field `scenes: map<string, SavedScene>`.
- The key is `<sensor>:<scene id>`, for example `EMIT:EMIT_L2A_RFL_002_20240325T223352`, so ids from other archives cannot collide.
- Value: `{ id, sensor, archive, place, collectedOn, center: { lat, lon }, files: [{ label, name, url, sizeBytes }], archiveUrl, savedAt: serverTimestamp() }`.
- Leave out the `footprint`. It is a list of `[lon, lat]` arrays, which Firestore Standard edition cannot store. It would have to become `[{ lon, lat }]`, and the saved list doesn't need it.
- Size: about 0.8–1 KB per entry (estimate). 50 entries is about 50 KB, well under the 1 MiB document limit.
- Why one document rather than a subcollection plus a counter: the rule is one line (`size()`), listing costs 1 read instead of N, and there is no counter to keep consistent. With a subcollection, rules can't count documents, so it would need a counter document updated in the same batch and checked with `getAfter()`, which is more code and more billed reads.

**Rules**, a new file `firestore.rules` at the repository root (a sketch; tests in section 7):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /savedScenes/{uid} {
      function isOwner() { return request.auth != null && request.auth.uid == uid; }
      function valid() {
        return request.resource.data.keys().hasOnly(['scenes'])
          && request.resource.data.scenes is map
          && request.resource.data.scenes.size() <= 50;   // keep equal to SAVED_SCENES_LIMIT
      }
      allow read, delete: if isOwner();
      allow create, update: if isOwner() && valid();
    }
    // Everything else stays closed (production mode).
  }
}
```

- **What the rule checks:** `request.resource` is the document as it would be after the write, which is standard Firestore rules semantics but was not re-quoted this session. So two tabs saving at the limit can't exceed it: the second write is evaluated against the merged result.
- **What it doesn't check:** rules have no loops, so it cannot check each entry's shape. A user could only put junk in their own document, capped by the 1 MiB limit.
- **Client writes:**
  - Add: `setDoc(ref, { scenes: { [key]: entry } }, { merge: true })`.
  - Remove: `updateDoc(ref, new FieldPath('scenes', key), deleteField())`. Use `FieldPath`, because keys may contain dots for other archives.
  - Read: `onSnapshot(ref, …)`.
- **Rejections:** a rejected save at the limit returns `permission-denied`. The UI should prevent that case first, by disabling Save at the limit, and turn the error into "You can save up to 50 scenes. Remove one to save another."

**Client and rules, or the back end?**

| | Client SDK + Security Rules | FastAPI + Admin SDK |
|---|---|---|
| Who enforces the limit | Firestore's servers (rules) | Our server, in a transaction |
| Back-end changes | None | New endpoints (`GET/POST/DELETE /api/saved-scenes`), an auth dependency that reads `Authorization: Bearer <ID token>`, and `firebase-admin` |
| Secrets | None (web config is public) | Writes need Google credentials (a service-account key or ADC) for the back end. Verifying alone needs only the project ID (per the SDK source). |
| Front-end changes | `firebase/firestore` module, a service and a hook | `getIdToken()` plus fetch calls, with no Firestore module |
| Plan and cost | Spark, $0 | Spark, $0 for Firestore. Hosting the back end is a separate question. |
| Tests | Rules tests in the emulator (Node, Java) | pytest with a dependency override for the user. Real tokens need the Auth and Firestore emulators via `FIREBASE_AUTH_EMULATOR_HOST` and `FIRESTORE_EMULATOR_HOST`. |
| When it is better | Now: a plain list of links | Later, when the back end does per-user work (spectra or clips quotas) and must check the same user anyway |

Recommendation: client and rules now. Add `verify_id_token` in FastAPI only when a server-side feature needs a user. That is a few lines as a FastAPI dependency, and tests can override it, the same way `http_client` is overridden today in [backend/tests/conftest.py](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/tests/conftest.py).

**Fit with the free tier (estimate)**
- A signed-in page load costs 1 read (the listener's first snapshot).
- Each save or remove costs 1 write plus 1 listener read.
- 1,000 sessions a day with 3 saves each comes to about 4,000 reads and 3,000 writes a day, against 50K and 20K free.
- Storage: 1,000 users × 50 KB is 50 MB of 1 GiB.

**What the user sees**
- **On an expanded card:** a "Save" button beside "Open in Earthdata Search". It reads "Saved" (pressed) when the scene is in the list.
  - Signed out, clicking it opens the existing Account dialog, with a line "Log in to save scenes".
  - At the limit, it is disabled with "50 of 50 saved".
- **In the header:** a "Saved (n)" button, shown only when signed in. It opens a dialog like `AccountDialog` that lists saved scenes, newest first: place, date, sensor and archive, the file links with sizes, the Earthdata Search link and "Remove".
- The note "Downloads come from NASA…" appears there too, because that's where users will come back to download.
- No download counter. Optionally, and only if asked, a "Downloaded on …" record per click, as history rather than a limit.

**Files that change** (details in section 7)
- `frontend/src/services/auth.ts` (export the app and add `uid` to `Account`), or a new `services/firebase.ts`
- new `services/savedScenes.ts`, `hooks/useSavedScenes.ts`, `components/SaveSceneButton.tsx` and `components/SavedScenesDialog.tsx`
- `components/ObservationCard.tsx` and `components/AppHeader.tsx`
- root `firestore.rules`, `firebase.json` (emulator ports and the rules path) and a rules test
- `frontend/package.json` (dev: `vitest`, `@firebase/rules-unit-testing`, and `firebase-tools` or a global CLI)
- `frontend/README.md`

**Console steps for the owner**
1. Create a Firestore database in **Standard edition**, in production mode, and pick a location.
2. Deploy `firestore.rules` with `firebase deploy --only firestore:rules`, or paste them into the console.

### Gaps
- Not checked: whether the Firestore database location can be changed later (the quickstart page did not say), or how much `firebase/firestore` adds to the bundle.
- The docs and the SDK source disagree on whether `verify_id_token` needs a service account. The source shows that only the project ID is used for verification. This was not run.
- The docs say JDK 11 or higher. Whether firebase-tools 15.x needs a newer JDK was not checked.
- The meaning of `demo-` project IDs was not quoted from the docs. The rules-testing example uses `demo-project-1234`.

## 5. Later options: what each would need

### Takeaway
Every option that puts the back end between the user and NASA's bytes needs Earthdata Login credentials on the server:
- **Server-side spectra or clips by byte ranges:** needs NASA's written OK for a shared token, an approved EDL application in LP DAAC's TEA "App Group", or each user's own EDL token.
- **AppEEARS hand-off:** works today with each user's own EDL login, but only for v001 (checked live 2026-11-29). No new v001 scenes have been added since the collection ended on 2026-08-31.
- **Per-user EDL sign-in:** needs an ESDIS-approved EDL application, a gated process.

Each needs its own decision before any code.

### Cited Findings
- AppEEARS's public product list on 2026-11-29 still had only `EMIT_L1B_RAD.001`, `EMIT_L1B_OBS.001`, `EMIT_L2A_RFL.001`, `EMIT_L2A_RFLUNCERT.001`, `EMIT_L2A_MASK.001`, `EMIT_L2B_MIN.001` and `EMIT_L2B_MINUNCERT.001`. There was no v002. — [AppEEARS API /product](https://appeears.earthdatacloud.nasa.gov/api/product)
- AppEEARS sign-in uses EDL credentials and returns a Bearer token lasting about 48 hours. For EMIT v1, `orthorectify` is optional and area output is `netcdf4` or `envi`. — [AppEEARS API docs](https://appeears.earthdatacloud.nasa.gov/api/) (earlier note, checked 2026-11-24)
- TEA: "TEA can accept a shared EDL Token as an Authorization (Bearer Token) method. To enable this behavior, EDL Apps (Service + TEA) must belong to a shared EDL App Group." — [TEA docs: Configuration](https://tea-docs.asf.alaska.edu/configuration/) (earlier note)
- EDL integrator docs are "restricted to internal ESDIS approved applications creators". "ESDIS must approve the onboarding of all new applications to Earthdata Login. The details of the process are TBD". — [EDL developer portal](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/earthdata-login-api); [EDL guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance) (earlier note)
- User tokens are made by users "for themselves", last 60 days, at most two per user. — [User tokens](https://urs.earthdata.nasa.gov/documentation/for_users/user_token) (earlier note)
- No NASA text was found allowing or forbidding one token serving many visitors. The contact is earthdata-support@nasa.gov. — [access_routes.md §4](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/research_notes/EMIT%20data%20access%20display%20and%20storage/access_routes.md) (earlier note)
- Byte-range reads (measured on a v001 copy): one pixel's spectrum is one 1,140-byte range, and a 100 × 100 area is 100 ranges (11.4 MB, 0.5 s in parallel). This needs h5py, fsspec, aiohttp and numpy, none of which are in the back end's `.venv`. v002's internal layout is unverified. — [partial_scene_data.md §2](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/research_notes/EMIT%20data%20access%20display%20and%20storage/partial_scene_data.md) (earlier note)
- Earthdata Download needs an `authUrl` that ends in an EDL token for the app (section 3).

### Inferences

| Option | Needs from NASA | Needs in this project | Per-user limit then lives in |
|---|---|---|---|
| Server spectra or clips (byte ranges) | Written OK for the owner's token serving visitors, **or** an approved EDL app in LP DAAC's TEA App Group, **or** users pasting their own 60-day token (no NASA text allows this; heavy security duty) | `h5py`, `fsspec`, `aiohttp`, `numpy`; a hosted back end; `verify_id_token` dependency; a per-user quota in Firestore written by the back end (rules deny client writes to the quota) | Back end (Admin SDK transaction), because the server spends NASA egress and compute per request |
| AppEEARS hand-off | Nothing new. The user signs in to AppEEARS themselves. | A link "Request a subset in AppEEARS" for **v001 scenes only**, with the scene's date and outline shown for copying. No prefilled-request deep link was found. | Not applicable (NASA's side) |
| Per-user EDL sign-in (OAuth) | ESDIS approval of an EDL app, plus the App Group with LP DAAC's TEA for tokens to open files | Back-end OAuth callback, token storage per user (encrypted), linking EDL identity to the Firebase uid | Back end |
| Earthdata Download hand-off | Same as per-user EDL (for the `authUrl` token) | `GET /api/edd-links` returning `{links, done: true}`; an `earthdata-download://` link | Not applicable |

- Order of asks: email earthdata-support@nasa.gov first, describing the site and expected volume. Ask about a shared or "Application"-type account for server-side spectra, and about EDL app onboarding. The answer decides between rows 1 and 3.

### Gaps
- No AppEEARS URL format that pre-fills a request was found.
- No timeline was found for AppEEARS adding EMIT v002, or for ESDIS onboarding.

## 6. The other archives: extending the same workflow later

### Takeaway
The contract above already generalizes: `files` may be empty, `archiveUrl` falls back to the archive's own scene page, and the login note is keyed by `archive`.
- **NASA-hosted sensors such as AVIRIS-NG (ORNL DAAC):** the same TEA plus EDL link flow and the same CMR parsing. Sizes arrive in different shapes, so the size parser must be lenient.
- **Non-NASA archives (EnMAP at DLR, PRISMA at ASI, Hyperion at USGS EarthExplorer):** each needs its own account and, for PRISMA and EnMAP, a licence. The card should show only a link to the archive's scene or search page, with that archive's sign-in note.

### Cited Findings
- AVIRIS-NG L2 reflectance lives in CMR under ORNL_CLOUD, for example `AVIRIS-NG_L2_Reflectance_2110` (C2659129205-ORNL_CLOUD) and BioSCape AVIRIS-NG collections. Its granule `GET DATA` links are on `https://data.ornldaac.earthdata.nasa.gov/protected/…` and `…/public/…`. Size is `SizeInBytes: "3068872704"` (a string) with `Size` 3068.872704 and `SizeUnit` "MB", and `Name` "Not provided". — [CMR AVIRIS-NG collections](https://cmr.earthdata.nasa.gov/search/collections.umm_json?keyword=AVIRIS-NG%20reflectance&page_size=5&has_granules=true); [CMR AVIRIS-NG granule](https://cmr.earthdata.nasa.gov/search/granules.umm_json?collection_concept_id=C2659129205-ORNL_CLOUD&page_size=1) (2026-11-29)
- Portal access rules, from the project's earlier portal check on 2026-11-18:
  - Hyperion: USGS EarthExplorer.
  - EnMAP: registration at DLR's Instrument Planning Portal, the EOWEB GeoPortal, and L2A at DLR's EOC Geoservice with a STAC API since July 2025.
  - PRISMA: free registration plus a licence at prisma.asi.it.
  - Source: project memory note `hyperspectral-data-portals.md` (2026-11-18). Not re-checked this session.

### Inferences
- **NASA DAAC sensors:** reuse `data_files()`. Match sizes by name when possible. If `Name` is "Not provided" and there is exactly one `GET DATA` https link and one size entry, use that size. Otherwise use null. Also accept `SizeInBytes` as a string and `Size` with `SizeUnit`. Prefer `/protected/` or `/public/` file links as given, without guessing.
- **Saved scenes** are already archive-agnostic: the `sensor:id` key and the snapshot of `files` and `archiveUrl`.
- **Non-NASA archives:** don't promise direct links. Their downloads need the user's account at that agency, and their licences may restrict sharing. Show "Open in <archive>" plus a one-line note on what account is needed, in `data/archives.ts`.
- **The order to add them:** AVIRIS-NG first, because it reuses CMR, TEA and EDL. The others come after their own search integrations exist.

### Gaps
- No non-NASA archive was checked this session for per-scene deep links or download URL formats.

## 7. Build order: files to change, tests for each step, and risks

### Takeaway
Six small steps, each shippable and tested on its own:
1. **Back end:** files and an Earthdata Search link from the existing CMR record.
2. **Front end:** show them on the card.
3. **Back end:** v002 masks from EMITL2AMASK v003.
4. **Front end:** a Firebase app module and `uid`.
5. **Firestore:** rules, emulator and rules tests.
6. **Front end:** Save and the Saved list.

Steps 1–3 need no new dependency. Step 2's unit test and step 5 need named additions: `vitest`, `@firebase/rules-unit-testing`, firebase-tools, and Java for the emulator. Nothing needs the paid Blaze plan.

### Cited Findings
- The back-end tests use a `FakeCmr` that answers with fixtures chosen by `request.url.params["version"]` and records requests. `api_with` overrides the `http_client` dependency. — [backend/tests/fake_nasa.py](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/tests/fake_nasa.py); [backend/tests/conftest.py](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/tests/conftest.py)
- Existing tests include `test_a_scene_record_becomes_an_observation`, `test_both_versions_are_searched_and_a_scene_in_both_is_kept_once_as_002`, `test_results_have_the_websites_shape`, `test_nasa_failures_give_a_clear_error` and `test_requests_to_nasa_carry_the_client_id`. — [backend/tests/test_emit.py](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/tests/test_emit.py); [backend/tests/test_api.py](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/tests/test_api.py)
- The fixture scenes' exact sizes and mask sizes are in section 1. — [fixtures](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/backend/tests/fixtures/cmr_emitl2arfl_002.json); [CMR MASK lookup](https://cmr.earthdata.nasa.gov/search/granules.umm_json?collection_concept_id=C4279547358-LPCLOUD&granule_ur=EMIT_L2A_MASK_003_20240325T223352)

### Inferences
**Step 1. Back end: files and Earthdata Search link from the record already fetched** (no new requests or dependencies)
- `backend/app/models.py`: add `DataFile` (label, name, url, size_bytes); add `files: list[DataFile]` and `archive_url: str | None` to `Observation`.
- `backend/app/emit.py`:
  - add `data_files(umm) -> list[DataFile]` (rules in section 1) and `earthdata_search_url(collection_id, granule_ur)`;
  - call both from `to_observation()`, which needs `item["meta"]["collection-concept-id"]` (it already receives the whole item);
  - add `LABELS = {"RFL": "Reflectance", "RFLUNCERT": "Reflectance uncertainty", "MASK": "Masks"}`.
- `backend/tests/test_emit.py`, new tests:
  - `test_a_v002_scene_lists_its_reflectance_and_uncertainty_files`: exact URLs, sizes 1,876,553,203 and 1,851,112,622, labels and order.
  - `test_a_v001_scene_lists_reflectance_uncertainty_and_masks`: MASK 49,940,453, ordered after RFLUNCERT.
  - `test_only_https_data_files_are_listed`: no `s3://`, `.png`, `.cmr.json`, `.dmrpp` or OPeNDAP.
  - `test_a_file_without_a_size_has_null_size`, `test_sizes_given_as_strings_or_with_units_are_read`: inline records shaped like the AVIRIS-NG one.
  - `test_the_earthdata_search_link_filters_to_the_one_scene`: equals `https://search.earthdata.nasa.gov/search/granules?p=C4079844428-LPCLOUD&pg%5B0%5D%5Bid%5D=EMIT_L2A_RFL_002_20240325T223352`.
- `backend/tests/test_api.py`: extend `test_results_have_the_websites_shape` with `files` (`label`, `name`, `url`, `sizeBytes`) and `archiveUrl` in camelCase.
- `backend/README.md`: one paragraph on the new fields.

**Step 2. Front end: show the files on the card**
- `frontend/src/types/observation.ts`: add `DataFile`, `files` and `archiveUrl`, mirroring step 1.
- `frontend/src/utils/format.ts`: add `formatBytes(bytes: number | null): string`, for example `1.88 GB`, `40.0 MB`, or "size unknown".
- New `frontend/src/data/archives.ts`: `{ 'NASA Earthdata': { login: 'NASA Earthdata Login', signUpUrl: 'https://urs.earthdata.nasa.gov/users/new' } }`.
- `frontend/src/components/ObservationCard.tsx`: in `Details`, a `DataFiles` block with:
  - one `<a target="_blank">` per file, with label, file name (truncated), size and total;
  - the login note;
  - "Open in Earthdata Search".
  - The links sit outside the card's toggle `<button>`, as `Details` already does, so the HTML stays valid.
- Tests. The front end has no runner today. Either:
  - **(a)** add `vitest` (named addition) with `src/utils/format.test.ts` for `formatBytes` edge cases: null, 0, 999, 1,000,000 and 1,876,553,203; or
  - **(b)** rely on `npm run build` and `npm run lint` plus a manual check with `npm run dev` against the back end.

  Component tests would also need `@testing-library/react` and `jsdom`; don't add them unless asked.
- Manual check: open a card, click Reflectance, and see NASA's sign-in in a new tab. Do this in Chrome, Safari and Firefox, with someone who has an EDL account. The researcher did not log in.
- `frontend/README.md`: a short "Downloads" section.

**Step 3. Back end: v002 masks from EMITL2AMASK v003**
- `backend/app/emit.py`:
  - after the search, collect the v002 GranuleURs;
  - make one request `GET granules.umm_json?collection_concept_id=C4279547358-LPCLOUD&granule_ur[]=…&page_size=100`;
  - map each mask name back to its scene by replacing `EMIT_L2A_MASK_003_` with `EMIT_L2A_RFL_002_`, and append the mask `DataFile` with its size;
  - on `httpx2.HTTPError` or bad JSON, log and return the scenes unchanged, without raising `NasaSearchError`.
- New fixture `backend/tests/fixtures/cmr_emitl2amask_003.json`: the two masks for the fixture's v002 scenes, saved from live CMR (sizes 39,981,161 and 43,226,342).
- `backend/tests/fake_nasa.py`: `FakeCmr.handle` dispatches by `collection_concept_id` or `short_name` as well as `version`. Add a flag to fail only the mask request.
- Tests:
  - `test_v002_scenes_get_their_masks_from_emitl2amask_v003`
  - `test_the_mask_lookup_is_one_request_for_all_v002_scenes` (count requests in `FakeCmr.requests`)
  - `test_v001_scenes_need_no_mask_lookup`
  - `test_a_failed_mask_lookup_still_returns_the_scenes`
  - `test_a_scene_without_a_mask_keeps_two_files`
- Adjust `test_requests_to_nasa_carry_the_client_id` for three requests.

**Step 4. Front end: a shared Firebase app and the user's id** (a small refactor, no behaviour change)
- `frontend/src/services/auth.ts`:
  - move `initializeApp(config)` into a new `frontend/src/services/firebase.ts`, which exports `firebaseApp: FirebaseApp | null`;
  - add `uid` to `Account` (`toAccount` returns `{ uid: user.uid, email: … }`).
  - Optionally, when `VITE_FIREBASE_EMULATORS === 'true'`, call `connectAuthEmulator(auth, 'http://127.0.0.1:9099')` for local work.
- `frontend/src/vite-env.d.ts`: add `VITE_FIREBASE_EMULATORS?`, if used.
- Tests: `npm run build`, plus a manual check that log-in and log-out still work.

**Step 5. Firestore rules, emulator config and rules tests**
- New `firestore.rules` (section 4) and `firebase.json`: `{"firestore": {"rules": "firestore.rules"}, "emulators": {"auth": {"port": 9099}, "firestore": {"port": 8080}}}`, at the repository root or in `frontend/`.
- New `frontend/tests/firestore.rules.test.ts`, run under `firebase emulators:exec --only firestore --project demo-test "npx vitest run tests/firestore.rules.test.ts"`. Cases:
  - owner can create, read, update and delete `savedScenes/{uid}`;
  - another user can't read or write it;
  - signed-out users can't;
  - a document with an extra top-level field fails;
  - `scenes` that is not a map fails;
  - 50 entries succeed and the 51st fails, both via a single write and via merge;
  - removing an entry at the limit succeeds;
  - any other collection is denied.
- Additions to name: `vitest`, `@firebase/rules-unit-testing@6` (dev), and `firebase-tools` (dev or global; Node ≥ 20). A JDK is needed for the Firestore emulator.
- Owner console steps: create the Firestore database (Standard edition, production mode, pick a location), then deploy the rules.

**Step 6. Front end: Save and the Saved list**
- New `frontend/src/services/savedScenes.ts`:
  - `SAVED_SCENES_LIMIT = 50`;
  - `subscribeToSavedScenes(uid, listener)` via `onSnapshot`;
  - `saveScene(uid, result)`, which builds the snapshot without `footprint`, uses `serverTimestamp()` and writes `setDoc(…, { merge: true })`;
  - `removeScene(uid, key)` via `FieldPath` plus `deleteField()`;
  - maps `permission-denied` to a plain message.
- New `frontend/src/hooks/useSavedScenes.ts`, following `useAccount`'s `useSyncExternalStore` pattern and keyed by `uid`.
- New `frontend/src/components/SaveSceneButton.tsx`:
  - Save or Saved;
  - signed out, it opens the Account dialog;
  - at the limit, it is disabled with "50 of 50 saved".
- New `frontend/src/components/SavedScenesDialog.tsx`: modal `<dialog>` like `AccountDialog`, listing entries with the `DataFiles` block (reuse it from step 2), the Earthdata Search link and Remove.
- `frontend/src/components/ObservationCard.tsx`: add the Save button in `Details`. `frontend/src/components/AppHeader.tsx`: add the "Saved (n)" button when signed in.
- Tests:
  - a service test against the Firestore emulator (`connectFirestoreEmulator`) that saves, lists, removes and hits the limit;
  - manual UI checks;
  - `npm run build` to confirm Firestore lands in the `firebase` chunk.
- `frontend/README.md` and `README.md`: a Saved scenes section with the console steps.

**Risks**
1. **No real-browser check of NASA's sign-in.** The first-time authorize screen, any EULA, the cookie TTL and `Content-Disposition` are unobserved, so a real EDL user should do the step 2 manual check before calling it done.
2. **File sizes vary:** 1.08–3.71 GB live. Show exact sizes, never a fixed "about 1.9 GB".
3. **Mask lookup:** a 1:1 match in 300 of 300 samples, but MASK v003 has 19 more granules than RFL v002, and a GET carrying 100 `granule_ur[]` values is long. Degrade silently, and switch to a CMR POST search if needed.
4. **v002 reprocessing:** the earlier note says v002 lacks most of 2025 to July 2026. Those scenes come from v001, which keeps its MASK in the same record. Both paths need tests.
5. **The download limit is not enforceable** with direct links. State plainly that the limit is on saved scenes.
6. **Rules:** they can't validate each entry's shape. The limit constant lives in two places (rules and TypeScript), so a test must pin them together.
7. **Emulator tooling:** Java and Node ≥ 20. This is the first front-end test runner, a new dependency the owner should approve.
8. **Bundle size:** `firebase/firestore` adds to the `firebase` chunk; the amount was not measured.
9. **UMM-G drift:** `RelatedUrls` descriptions or ordering could change. Matching on `Type == "GET DATA"` plus `https`, and on file names, is the most robust choice seen.
10. **Firebase docs and source disagree:** about service-account needs for `verify_id_token`. This matters only for the later back-end route.

### Gaps
- Not measured: how long the extra mask lookup takes, and the response-size growth from `files`.
- No browser test of any step was possible under the constraints (no login).
