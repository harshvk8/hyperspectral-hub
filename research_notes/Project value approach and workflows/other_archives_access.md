# Searching, previewing and linking to hyperspectral scenes from USGS (EO-1 Hyperion), DLR (EnMAP, DESIS), ASI (PRISMA) and other providers: APIs, credentials, licences and terms

Method: all live checks ran on 2026-11-29. They used the generic User-Agent `research-check/1.0` and sent no cookies, no Authorization header and no token. Data files were probed only with `Range: bytes 0-15` or `0-199`; a few thumbnails were downloaded in full. Downloads went to the session scratchpad. Pages and PDFs were read on 2026-11-29 unless another date is given. "Live test" means a request made by the researcher, with the tested URL as the source. Exact licence wording is quoted in double quotes. No account was created and no login was attempted.

## 1. USGS: EO-1 Hyperion search, browse images, M2M API, licence, rate limits, shared credentials

### Takeaway
Hyperion can be searched with no key at all. USGS's public LandsatLook STAC API has two collections: `eo-1-hyperion-l1t` (37,480 items) and `eo-1-hyperion-l1gst`. Each item has a thumbnail, a larger browse image, 242 per-band COGs and the MTL text file. Their HTTPS links on landsatlook.usgs.gov redirect to the USGS login (ERS). But the same objects in S3 bucket `usgs-eo-1` answered unsigned, anonymous HTTP range requests on 2026-11-29, even though the STAC record marks them `requester_pays: true`. The M2M API needs an ERS account, an approved M2M access request and an application token. USGS data are public domain, and USGS asks only for a credit line. No USGS text found addresses one account serving many visitors.

### Cited Findings
**LandsatLook STAC: search with no credentials (live tests, 2026-11-29)**
- `GET https://landsatlook.usgs.gov/stac-server/collections` lists `eo-1-hyperion-l1t`, `eo-1-hyperion-l1gst`, `eo-1-ali-l1t` and `eo-1-ali-l1gst` among its 14 collections. — [LandsatLook STAC collections](https://landsatlook.usgs.gov/stac-server/collections)
- `eo-1-hyperion-l1t`:
  - Title: "Earth Observing-1 Hyperion Level 1T (L1T) Product".
  - Description: "Level 1T is precision terrain correction by incorporating ground control points from the GLS2005 dataset. Scenes with sufficient ground control data and satisfactory RMS error are processed to Level 1T."
  - Temporal extent: 2001-05-01 to 2017-03-12.
  - `license` field: a link to the Landsat Data Policy PDF.
  - An items request returned `numberMatched` 37,480.
  - Source: [collection record](https://landsatlook.usgs.gov/stac-server/collections/eo-1-hyperion-l1t)
- A POST to `/stac-server/search` with `{"collections":["eo-1-hyperion-l1t"],"bbox":[-120,34,-117,36]}` returned 153 matches. This is a standard STAC API item search. — [LandsatLook STAC search](https://landsatlook.usgs.gov/stac-server/search)
- Sample item `EO1H1990512010325110T4_L1T` has 246 assets:
  - `thumbnail` (`..._L1T_thumb_small.jpeg`) and `reduced_resolution_browse` (`..._thumb_large.jpeg`).
  - `index`, an HTML page under `/stac-browser/`.
  - `B001`–`B242`, typed `image/vnd.stac.geotiff; cloud-optimized=true`.
  - `MTL.txt`.
  - Every file asset has an `alternate.s3` href in `s3://usgs-eo-1/...` with `"storage:requester_pays": true`.
  - Source: [item](https://landsatlook.usgs.gov/stac-server/collections/eo-1-hyperion-l1t/items?limit=1)
- Data-quality caution: in that item, `datetime` is `2017-03-28T18:00:26Z`, which equals the MTL `PRODUCT_CREATION_TIME`. The scene ID encodes acquisition day 325 of 2010. So STAC `datetime` may hold the processing date, not the acquisition date, for at least some Hyperion items. — [item](https://landsatlook.usgs.gov/stac-server/collections/eo-1-hyperion-l1t/items?limit=1); [MTL object](https://usgs-eo-1.s3.us-west-2.amazonaws.com/l1t/hyperion/2010/199/051/EO1H1990512010325110T4_L1T/EO1H1990512010325110T4_MTL_L1T.txt)
- CORS: the STAC API sent `access-control-allow-origin: https://landsatlook.usgs.gov/stac-server` to a request with `Origin: https://example.org`. That is a fixed value, not the caller's origin, so browsers on another site would block it; a back end is unaffected. — live test, [LandsatLook STAC](https://landsatlook.usgs.gov/stac-server/collections/eo-1-hyperion-l1t/items?limit=1)

**Asset access (live tests, 2026-11-29)**
- On `https://landsatlook.usgs.gov/eo-1/...`, the thumbnail, large browse, MTL and band TIF each returned `HTTP/2 302` to `https://ers.cr.usgs.gov/?redirect_url=...`, the USGS login. — [thumbnail URL](https://landsatlook.usgs.gov/eo-1/l1t/hyperion/2010/199/051/EO1H1990512010325110T4_L1T/EO1H1990512010325110T4_L1T_thumb_small.jpeg)
- The same objects at `https://usgs-eo-1.s3.us-west-2.amazonaws.com/...` gave `206 Partial Content` to anonymous, unsigned range requests:
  - band 50 TIF: `Content-Range: bytes 0-199/2683156`
  - MTL: `0-199/17523`
  - thumbnails: a full GET returned a valid 18,186-byte JPEG
  - S3 `Last-Modified`: April–May 2026
  - No CORS header came back.
  - Source: [S3 thumbnail](https://usgs-eo-1.s3.us-west-2.amazonaws.com/l1t/hyperion/2010/199/051/EO1H1990512010325110T4_L1T/EO1H1990512010325110T4_L1T_thumb_small.jpeg); [S3 band 50](https://usgs-eo-1.s3.us-west-2.amazonaws.com/l1t/hyperion/2010/199/051/EO1H1990512010325110T4_L1T/EO1H1990512010325110T4_B050_L1T.TIF)
- Listing the bucket anonymously returned `AccessDenied`. — live test, [bucket root](https://usgs-eo-1.s3.us-west-2.amazonaws.com/?list-type=2&max-keys=2)
- For Landsat, USGS documents its S3 bucket as requester pays: "Landsat Collection 2 … are located in an Amazon Simple Storage Service (S3) s3://usgs-landsat requester pays bucket within the Oregon us-west-2 region." No USGS page found documents the `usgs-eo-1` bucket. — [Landsat Commercial Cloud Data Access](https://www.usgs.gov/landsat-missions/landsat-commercial-cloud-data-access)

**NASA CMR (live test)**
- CMR has only a collection-level record: `C1220567951-USGS_LTA` ("EO-1 Hyperion", provider USGS_LTA).
  - A granule search returned `CMR-Hits: 0`.
  - Its RelatedUrls point to EarthExplorer.
  - AccessConstraints: "None".
  - So the project's existing CMR client cannot find Hyperion scenes.
  - Source: [CMR collection](https://cmr.earthdata.nasa.gov/search/collections.umm_json?concept_id=C1220567951-USGS_LTA)

**Hyperion product facts (USGS EO-1 page, dated 2019-04-17, older than 2025)**
- "All EO-1 ALI and Hyperion historical data will continue to be available through EarthExplorer for the foreseeable future."
- Hyperion's DOI is 10.5066/P9JXHMO2. It "collects 220 unique spectral channels ranging from 0.357 to 2.576 micrometers with a 10-nm bandwidth".
- Products are "distributed via download at no charge through either EarthExplorer or USGS Global Visualization Viewer (GloVis)".
- The page labels the media "Public Domain".
- Source: [USGS EROS Archive – EO-1 Hyperion](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-earth-observing-one-eo-1-hyperion)

**M2M API (USGS pages, read 2026-11-29)**
- Landing page:
  - "an alternative method of searching and acquiring data from the USGS/EROS data inventories. The M2M API provides the same options and functions as EarthExplorer (EE)… this API provides metadata access to all data sets that are also in EarthExplorer."
  - "For approved users, this API provides mechanisms to request and retrieve data download URLs that can be used with wget, cURL and other scriptable means."
  - Source: [M2M API](https://m2m.cr.usgs.gov/)
- Live test: `/api/docs/`, `/api/docs/json/`, `/api/docs/reference/`, `/api/docs/example/` and `/api/docs/notifications/` all served the ERS login page to a signed-out visitor. The full endpoint reference and the exception and rate-limit codes could not be read. — [M2M docs](https://m2m.cr.usgs.gov/api/docs/)
- Access request: "To request access, select the "Request Access" button on your EROS Registration System (ERS) profile, choose the M2M API option, complete all questions and submit the request. Requests are reviewed within 24 to 48 business hours." — [USGS FAQ: bulk download](https://www.usgs.gov/faqs/how-can-i-bulk-download-usgs-earth-resources-observation-and-science-eros-products)
- Application token (USGS PDF, footer "072024", file name dated 02/11/2025):
  - "The application token is a 64-bit encrypted string that can be used in the M2M API 'login-token' endpoint to authenticate with this token instead of your ERS password. Each user is allowed up to 10 of these tokens, which can be revoked at any time."
  - "Note: The 'login' endpoint (used for authentication with the API) will be deprecated February 26, 2025."
  - Tokens are made in ERS under "Create Application Token", with an optional expiry: "if not provided, the token does not expire". Scopes can be limited: "if your script is only accessing M2M, allowing only the 'M2M API' scope is recommended."
  - "Protect this token as you do your password."
  - Endpoint: `https://m2m.cr.usgs.gov/api/api/json/stable/login-token` takes `{"username": ..., "token": ...}` and returns an API key in `data`. "You can supply this API key in the HTTP Header 'X-Auth-Token' in the M2M API requests."
  - Source: [M2M Application Token Documentation PDF](https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/media/files/M2M%20Application%20Token%20Documentation_02112025_0.pdf) (landing page: [usgs.gov](https://www.usgs.gov/media/files/m2m-application-token-documentation))
- Rate limits: no official, readable USGS statement was found.
  - A 2015 mailing-list post reported M2M's predecessor returning "Rate limit exceeded - cannot support simultaneous requests" and a download limit of more than 10 unattempted downloads in 10 minutes. This is old and likely outdated.
  - A third-party client lists the error codes `RATE_LIMIT` and `RATE_LIMIT_USER_DL`, citing `m2m.cr.usgs.gov/api/docs/exceptioncodes/`, which is behind login.
  - Sources: [landsat-pds list, 2015](https://lists.osgeo.org/pipermail/landsat-pds/2015-September/000111.html); [uithub copy of a third-party M2M client](https://uithub.com/MrChebur/usgs-machine-to-machine-API)

**Licence and attribution**
- Landsat Data Distribution Policy (signed January 2008; older than 2025, but it is still the `license` link in the Hyperion STAC collection):
  - "C. The USGS promotes the open and unrestricted exchange and redistribution of Landsat data products…"
  - "D. When Landsat images, or portions thereof, obtained from the USGS are published or electronically posted, the following attribution is to be used in a caption: "USGS/NASA Landsat Program.""
  - "E. The USGS places no restrictions on users of Landsat data products obtained from the USGS or on users who create and sell or otherwise distribute products derived from Landsat products originally distributed by the USGS."
  - The policy covers Landsat and "Landsat-augmentation data". Whether it formally covers EO-1 is not stated; USGS links it from the Hyperion collection.
  - Source: [Landsat Data Policy PDF](https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/atoms/files/Landsat_Data_Policy.pdf)
- EROS data use (page dated 2018-07-30, older than 2025):
  - "There are no restrictions on the use of data received from the U.S. Geological Survey's Earth Resources Observation and Science (EROS) Center or NASA's Land Processes Distributed Active Archive Center (LP DAAC), unless expressly identified prior to or at the time of receipt."
  - Requested acknowledgement: "Data Available from the U.S. Geological Survey".
  - "Questions concerning the use or redistribution of USGS data should be directed to: ask@usgs.gov".
  - Source: [USGS EROS Archive – Data Use and Citation](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-data-use-and-citation)
- USGS copyrights page: "USGS-authored or produced data and information are considered to be in the U.S. Public Domain." Suggested credit: "Credit: U.S. Geological Survey". — [USGS Copyrights and Credits](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits)

**ERS account terms**
- ERS registration page: "Registration and login credentials are required to access all system features and download data from USGS EROS web services… The information gathered from the registration process is not distributed to other organizations and is only used to determine trends in data usage." — [ERS register](https://ers.cr.usgs.gov/register)
- The ERS login banner: "This computer system… is provided by the Department of the Interior (DOI) in accordance with the agency policy for official use and limited personal use… Unauthorized or illegal use may subject you to prosecution." — live test, [ERS login page served at m2m.cr.usgs.gov/api/docs/](https://m2m.cr.usgs.gov/api/docs/)

### Inferences
- Search and preview can work with no USGS key:
  - Query LandsatLook STAC from the back end, because CORS blocks the browser.
  - Show thumbnails from the anonymous S3 URLs, or copy them to the site's own storage. They are public domain, so storing them is allowed.
  - Risk: the bucket is labelled requester-pays and is undocumented. Anonymous access may be a configuration USGS could change without notice. Fall back to the M2M or EarthExplorer route if it breaks.
- For full scenes, the public-domain status means copies can be stored and redistributed, in Firebase or elsewhere, with the credit line. This is the only one of the three agencies where that is true.
- The owner's single ERS or M2M token serving all visitors: no text found forbids or allows it. The documents describe tokens as personal ("Protect this token as you do your password") and M2M access as approved per user after a questionnaire. Safest course: state the intended use in the M2M access-request answers, or ask custserv@usgs.gov or ask@usgs.gov first. The anonymous STAC and S3 route makes a key unnecessary for Hyperion anyway.
- Visitors do not need their own USGS accounts for search, preview or the S3 downloads. They would for landsatlook.usgs.gov or EarthExplorer download links.

### Gaps
- The M2M endpoint reference, dataset name for Hyperion in M2M, exception codes and current rate limits are behind ERS login and were not read.
- No ERS terms-of-use text on sharing accounts or tokens was found; the registration page shows none.
- Whether `usgs-eo-1` is meant to allow anonymous reads (versus requester pays as labelled) is unconfirmed.
- No EO-1-specific attribution wording beyond the general USGS and Landsat lines was found.
- EarthExplorer browse-image URLs for Hyperion were not tested.

## 2. DLR EnMAP: EOWEB GeoPortal, EOC Geoservice STAC, what is public, licence, AUP and limits

### Takeaway
Searching EnMAP metadata is fully public: DLR's EOC Geoservice STAC API serves `ENMAP_HSI_L2A`, `L1B`, `L1C` and `ENMAP_HSI_L0_QL`, and accepts calls from other origins (CORS). The L0 quicklook PNGs and COGs are public. The L2A thumbnails, quicklook COGs, metadata XML and data all redirect to DLR's login. The licence is free, including for commercial use, but non-transferable. It bans redistribution except to "Affiliated Users", or on a web page in a view-only, non-downloadable form. The AUP says "no intentional sharing" of credentials. So the owner's key cannot lawfully fetch files for anonymous visitors or store them for others; each visitor needs their own EnMAP account.

### Cited Findings
**STAC API (live tests, 2026-11-29)**
- Root `https://geoservice.dlr.de/eoc/ogc/stac/v1/` returns "EOC EO Products Service", with 72 collections.
- Hyperspectral collections:
  - `ENMAP_HSI_L0_QL`, `ENMAP_HSI_L1B`, `ENMAP_HSI_L1C` and `ENMAP_HSI_L2A`: each has `license: proprietary` and a license link to `EnMAP-Data_License_v1_1.pdf`.
  - `DESIS_HSI_L2A`: license link to `DESIS_LicenseAgreementforScientificUse_1.0.pdf`.
  - Source: [EOC STAC collections](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections)
- `ENMAP_HSI_L2A`:
  - Description: "EnMAP L2A HSI Products providing all 224 bands as CEOS-ARD data… This Collection holds EnMAP L2A HSI Products with 'nominal quality', 'reduced quality' and 'low quality'… 'enmap:overallQuality'".
  - Temporal extent: 2022-04-27 onward.
  - Newest item seen: acquired 2026-11-27, created 2026-11-29.
  - Item properties include `eo:cloud_cover`, `enmap:cirrus_cover`, `enmap:haze_cover`, sun angles and `processing:level`.
  - Assets: `image` (SPECTRAL_IMAGE_COG.TIF), `metadata` (XML), `vnir` and `swir` quicklook COGs, `thumbnail` (PNG), and quality masks.
  - Source: [collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A); [items](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L2A/items?limit=2)
- `GET /search?collections=ENMAP_HSI_L2A&bbox=11,48,12,49&limit=3` returned 200 `application/geo+json` with a `next` link. With `Origin: https://example.org` it sent:
  - `Access-Control-Allow-Origin: https://example.org`
  - `Access-Control-Allow-Methods: GET, POST, OPTIONS`
  - `Access-Control-Allow-Credentials: true`
  - No rate-limit headers.
  - `numberMatched` was not returned.
  - Source: [STAC search](https://geoservice.dlr.de/eoc/ogc/stac/v1/search?collections=ENMAP_HSI_L2A&bbox=11,48,12,49&limit=3)
- L2A assets need login. The thumbnail PNG, metadata XML, quicklook COG and spectral COG each returned `302` to `https://sso.eoc.dlr.de/eoc/auth/login?service=...`. — live test, [L2A thumbnail URL](https://download.geoservice.dlr.de/ENMAP/files/L2A/2026/11/27/DT0000227390/03/ENMAP01-____L2A-DT0000227390_20261127T231933Z_003_V010601_20261128T201504Z/ENMAP01-____L2A-DT0000227390_20261127T231933Z_003_V010601_20261128T201504Z-QL_VNIR_COG_thumbnail.png)
- L0 quicklooks are public:
  - The `ENMAP_HSI_L0_QL` thumbnail returned `200 image/png`, a 512×362 RGB PNG.
  - The overview PNG and the VNIR quicklook COG returned `206` to range requests.
  - No CORS header, so this works for `<img>` tags but not for JavaScript pixel access.
  - Collection description: "EnMAP L0 HSI VNIR and SWIR quicklook products and quality masks".
  - Source: [L0 thumbnail](https://download.geoservice.dlr.de/ENMAP/files/L0/2026/11/17/ENMAP01-_____L0-DT0000225807_20261117T184140Z_003_V010601_20261118T010255Z-QL_VNIR_THUMBNAIL.png); [L0_QL collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/ENMAP_HSI_L0_QL)
- FedEO, CEOS's catalogue clearinghouse, mirrors these DLR collections: `ENMAP_HSI_L2A`, `ENMAP_HSI_L0_QL`, `ENMAP_HSI_L1B/L1C`, `DESIS_HSI_L2A`, plus EOWEB records "EnMAP HSI - Level 0 / Quicklook Images - Global" and "DESIS - Hyperspectral Images - Global". — [FedEO collections search](https://fedeo.ceos.org/collections?q=hyperspectral&limit=50)
- L0 quicklooks are also served as a WMS: the FedEO record's `describedby` is `https://geoservice.dlr.de/eoc/imagery/wms?SERVICE=WMS&REQUEST=GetCapabilities` (not tested). — [FedEO record](https://fedeo.ceos.org/collections/a13994c5-8d10-4627-90b8-60077ab5de40)

**Access paths and accounts**
- EnMAP news, 2025-07-11:
  - Since 2025-07-04, "all users registered in the EnMAP Instrument Planning Portal with a valid EOWEB account have access to the L2A Analysis Ready Data" at EOC Geoservice.
  - "Separate EnMAP Geoservice accounts will be closed on 01 Oct 2025."
  - Source: [EnMAP news 2025-07-11](https://www.enmap.org/news/2025-07-11-2)
- EnMAP FAQ v2.8, dated 09.11.2026:
  - Four access routes: IPS (Instrument Planning Portal) plus EOWEB for all levels; "EOC Geoservice: A fast and convenient web interface for downloading individual Level-2A (Analysis Ready) products"; the EO-Lab platform; and "STAC Bulk Download… programmatic data access through the STAC API and Jupyter Lab. It supports automated workflows and bulk downloading".
  - Registration: "You will need to enter your full name and postal address, which are required to comply with EU regulations… Requests are typically reviewed and approved within 24 hours."
  - Roles: "Catalogue User (Cat-1 Distributor)" for archive access; Cat-1 (Scientific); Cat-2 (Commercial) "(only for German companies)".
  - EOWEB orders arrive by FTP after "about 6 business days".
  - "It is important to always use the IPS portal login link, as direct access to EOWEB will not provide EnMAP data permissions."
  - Source: [EnMAP FAQ PDF](https://www.enmap.org/data/doc/EnMAP_FAQ.pdf)
- Geoservice dataset page:
  - "EnMAP users may download a maximum of 100 products." For a larger allowance, contact erdbeobachtung@dlr.de.
  - Data is "provided in cloud-optimized GeoTIFF format for direct access and download".
  - The time window for the 100-product limit is not stated.
  - Source: [EnMAP L2A dataset page](https://geoservice.dlr.de/web/datasets/enmap_l2_hsi)
- Geoservice news, dated 2023-10-23, older than 2025: the L2A STAC collection "will be accessible through the EOC Geoservice STAC endpoint or can be downloaded directly from the EOC Download Service". — [Geoservice news 45](https://geoservice.dlr.de/web/news/45)
- EnMAP-Box documentation: "to download EOC Geoservice STAC assets in QGIS, you need to provide your user credentials using the GDAL_HTTP_USERPWD environmental variable". This implies HTTP Basic auth works for scripted downloads. It was not tested. — [EnMAP-Box data access docs](https://enmap-box.readthedocs.io/en/latest/general/data_access.html)

**Licence: "License Agreement on the Use of EnMAP Data", Version 1.1, dated 19.10.2022 (older than 2025; still the file the STAC collections link to)**
- Parties: "By registering at the EnMAP Instrument Planning Portal at https://planning.enmap.org, the Licensee agrees to be bound by the terms…"
- Definitions:
  - "II. Licensee: The natural or legal person receiving and using EnMAP data…"
  - "III. Affiliated User: The natural or legal person with whom the Licensee shares the EnMAP data in the context of a joint activity, e.g. a project, cooperation, education, training, grant or contract."
  - "IV. Value added product: Is any Remote Sensing Product that does not retain the original pixel information of the EnMAP data and which cannot be reverse-engineered to the EnMAP data provided by the Licensor."
- B. Licence grant: "a free of charge, non-transferable, and non-exclusive right to use EnMAP data… for commercial and non-commercial use, in particular:
  - i. to copy, print, present, alter and process the EnMAP data;
  - ii. to combine the EnMAP data with other data to form new and independent datasets;
  - iii. to share the data with any affiliated user who is not listed in sanctions lists;
  - iv. to post or present the data on an internet page or a public network in a non-downloadable format that allows only printing and viewing and prohibits manipulation of the EnMAP data and metadata."
- C. Licensee's obligations: "The Licensee acknowledges and agrees not to:
  - i. sell, lease, rent or sub-license the EnMAP data provided;
  - ii. distribute the EnMAP data through a public network or portal or post it on an Internet page in a format that allows manipulation except under explicit authorization through the Licensor;
  - iii. transfer the EnMAP data to any third party except to an Affiliated user except under explicit authorization through the Licensor;
  - iv. alter or remove any copyright notice…"
- E. Attribution:
  - "When publishing EnMAP data, the Licensee shall clearly mark the data, as follows: EnMAP data ©DLR [<year of acquisition>] All rights reserved."
  - For value-added products: "Contains modified EnMAP data ©DLR [<year of acquisition>]."
- F. Responsibilities: "The Licensee is obliged to check the affiliated users against the EU sanctions lists… responsible for informing any Affiliated User… about this EnMAP license".
- Source for all licence quotes: [EnMAP Data License v1.1 (Geoservice copy)](https://geoservice.dlr.de/resources/licenses/enmap/EnMAP-Data_License_v1_1.pdf). The copy at [enmap.org](https://www.enmap.org/data/resources/EnMAP_Data_License.pdf) is byte-identical (live comparison).

**AUP: "Acceptable Use Policy and Conditions of Use for EnMAP Access Systems", Version 1.1, dated 24.02.2025**
- Scope: covers the IPP, EOWEB GeoPortal "and the EOC Geoservice". "This AUP constitutes a contract between you, the EnMAP user, and DLR."
- Rule 2: "you shall show consideration towards other users including by not causing harm to the services".
- Rule 3: "not breach, attempt to breach, nor circumvent administrative or security controls."
- Rule 6: "You shall protect your access credentials (e.g. passwords, private keys or multi-factor tokens); no intentional sharing is permitted."
- Rule 15: "You shall provide appropriate acknowledgement of support or citation… see respective licenses."
- Rule 18: "You agree that DLR will monitor all network traffic. In case of possible abuse, we reserve the right to block your access without prior notification."
- Source: [EnMAP AUP v1.1](https://www.enmap.org/data/resources/EnMAP_AUP_v1.1.pdf) (redirect from `EnMAP_AUP.pdf`)

### Inferences
- Search: the back end, or even the browser thanks to CORS, can query the DLR STAC API with no key. That covers both L2A and the L0 quicklook catalogue.
- Preview: link or embed the L0 quicklook thumbnails, which are public. L2A thumbnails need login, so the site cannot fetch them for visitors without using someone's credentials.
- Owner's key serving all visitors:
  - Using the owner's credentials to fetch L2A files or thumbnails for anonymous visitors would amount to sharing the account's access with third parties. AUP rule 6 forbids sharing credentials.
  - Passing the files on would breach licence C.ii and C.iii unless the visitors are the owner's "Affiliated Users" in a joint activity. Anonymous web visitors are not.
  - Licence B.iv allows a view-only, non-downloadable presentation on a web page. A rendered quicklook image could arguably fit; serving the COG or spectra would not.
- Each visitor should sign in with their own EnMAP IPS account, or simply follow a link to the Geoservice or EOWEB, where they log in themselves.
- Storing copies in Firebase for visitors to download is "distribution through a public network or portal", banned without DLR's "explicit authorization". A visitor keeping their own downloaded file in their own storage area is the visitor's own use. Whether a third-party host counts as distribution is untested; ask DLR.
- Products that cannot be reverse-engineered to the original pixels, such as a classification map, belong to the licensee and must carry "Contains modified EnMAP data ©DLR [year]".

### Gaps
- No published rate limit or fair-use quota for the STAC API was found, apart from the 100-product download cap, whose period is unstated.
- Whether DLR would grant "explicit authorization" for a portal like this is unknown; contact erdbeobachtung@dlr.de or enmap_application_sp@dlr.de.
- The EOWEB GeoPortal's own machine interfaces (OpenSearch/CSW) were not tested. The FedEO DESIS EOWEB item request returned HTTP 500.
- HTTP Basic auth against download.geoservice.dlr.de was not tested (no credentials).

## 3. DLR DESIS: access and licence

### Takeaway
DESIS L2A for 2018–2021 is in the same public STAC API, with thumbnails and COGs, but every asset requires the DLR login. The DESIS licence is the strictest of all those reviewed. It covers scientific use only, and "transfer of the DESIS data to third parties as well as publication of the DESIS data is strictly forbidden". Each cooperation partner "has to apply for a license… on its own". No sharing, storing for others or commercial use is allowed.

### Cited Findings
- STAC `DESIS_HSI_L2A`:
  - Description: "binned data (4 x) giving a spectral resolution of ~ 10 nm over… (400 – 1000 nm). The full resolution data (2.55 nm) and all other available processing level (L1B, L1C) are available at the EOWEB platform (https://eoweb.dlr.de/egp/)".
  - Spatial extent: latitude -52 to 55. Temporal extent: from 2019-01-01, per the STAC record.
  - Items carry `sci:doi` and a `sci:citation`, for example "DLR (2021): DESIS L1A Product … doi: 10.15489/hxom21uqeo90 Processed to Level 2A (version: 02.20…)".
  - Source: [DESIS_HSI_L2A collection](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A); [items](https://geoservice.dlr.de/eoc/ogc/stac/v1/collections/DESIS_HSI_L2A/items?limit=2)
- Live test: the DESIS thumbnail PNG and spectral image both returned `302` to `sso.eoc.dlr.de` login. — [DESIS thumbnail URL](https://download.geoservice.dlr.de/DESIS/files/L2A/2021/12/30/DT0671952392/039/DESIS-HSI-L2A-DT0671952392_039-20211230T105410-V0220-QL_IMAGE_thumbnail.png)
- Geoservice news, 2025-03-21: "New download capability for the DESIS L2A STAC collection from 2018 - 2021". — [Geoservice news list](https://geoservice.dlr.de/web/news)
- DESIS licence ("License Agreement regarding the Use of the DESIS Data for Scientific Use", version 1.0, undated in the text):
  - "This license is free of charge, but solely granted for scientific use. A license for commercial use of the DESIS data is not included therewith." Commercial enquiries go to Teledyne Brown Engineering.
  - 1.3: "Scientific use means obtaining academic research results… by public or private research organisations or researchers… solely for their own scientific purposes."
  - 2.1: "A non-exclusive, worldwide and unlimited in time, non-transferable, non-sublicensable right to use the DESIS data is granted free of charge for scientific use." It is subordinate to Teledyne's NOAA remote-sensing licence.
  - 2.3: "The transfer of the DESIS data to third parties as well as publication of the DESIS data is strictly forbidden. In case of cooperation of the User with a third party and planned use of the DESIS data by this cooperation partner, that partner has to apply for a license for the use of the DESIS data on its own. The User commits himself to grant any kind of access to the provided DESIS data only to its own employees, contractors and subcontractors."
  - 2.5: "The decision as to who is an appropriate User is at the sole discretion of DLR".
  - 2.6: "The license can be revoked at any time… the User must delete the DESIS data and any products generated or derived by the DESIS data immediately."
  - 3.3: NOAA legal standards apply, and use must be "consistent with U.S. security interests".
  - Source: [DESIS licence PDF](https://geoservice.dlr.de/resources/licenses/desis/DESIS_LicenseAgreementforScientificUse_1.0.pdf)

### Inferences
- Search is safe with no key, using the public STAC metadata.
- Previews: even thumbnails need login, and the licence forbids "publication". The site should show only footprints and metadata, and link out.
- The owner's key cannot serve visitors. Every visitor needs their own DESIS licence and account. No copies may be stored for others.
- The licence names no attribution line. Using the item's `sci:citation` and DOI is the natural credit.

### Gaps
- No attribution clause was found in the DESIS licence.
- The current operational status of DESIS, and why the STAC collection stops at 2021, were not confirmed.
- How a user is approved for DESIS in EOWEB was not documented in the pages read.

## 4. ASI PRISMA: catalogue API, registration, quicklooks, licence; PRISMA Second Generation

### Takeaway
ASI publishes PRISMA footprints and times without login through the GEOSS platform's DAB OpenSearch API: source `ASI_PRISMA`, updated daily, with CORS. Quicklooks there are "Available only for registered users", and FedEO has no PRISMA records. Data needs a registered "Main User" who uploads a signed licence and project form listing all team members, and files an annual report. The licence forbids making original products available to third parties. The one exception is that users may, "upon information to ASI", publish an image on their website "in jpeg or gif format". The owner's key cannot serve visitors, and copies cannot be stored for them.

### Cited Findings
**Catalogue**
- ASI news, 2023-08-31 (older than 2025):
  - "the entire catalogue of the PRISMA acquisitions is now available on the multimission GEOSS portal… can be queried with no registration. The catalogue data is updated daily."
  - "This catalogue information is however limited to the geo/time coverage data… obtaining the PRISMA hyperspectral dataset still requires a (free) registration on the PRISMA system."
  - Source: [ASI news 2023-08-31](https://www.asi.it/en/2023/08/the-catalogue-of-prisma-acquisitions-is-now-freely-available-on-geoss-portal/)
- Live test, GEOSS DAB OpenSearch:
  - `https://gs-service-production.geodab.eu/gs-service/services/essi/opensearch/query?si=1&ct=2&sources=ASI_PRISMA&outputFormat=application/json` returns the series record. Its `when` runs from 2019-03-22 to 2026-11-29T05:31:36Z, and its description says "Quasi-open data policy with image disseminated at no user cost. Access to the PRISMA data requires user registration."
  - Adding `parents=ASI_PRISMA&bbox=11,44,13,46` returned granule records ("PRISMA Image"): 203 results in 102 pages of 2. Each has `when`, a `where` bbox, a UUID `id`, `format: HDF5-EOS` and `"overview": ["Available only for registered users"]`.
  - The response echoed `access-control-allow-origin` for the calling origin.
  - Source: [DAB OpenSearch, PRISMA granules](https://gs-service-production.geodab.eu/gs-service/services/essi/opensearch/query?si=1&ct=2&parents=ASI_PRISMA&bbox=11,44,13,46&outputFormat=application/json)
- The DAB records give bounding boxes only (not polygons) and no cloud cover. All records seen were labelled "L1 product" in `coverageDescription`; product level is not filterable in what was seen. — same source
- The `www.geoportal.org` front end did not respond to the researcher's request (curl status 000). — live test
- FedEO STAC and OpenSearch returned 0 collections for "PRISMA". — live test, [FedEO](https://fedeo.ceos.org/collections?q=PRISMA&limit=50)
- No public STAC, CSW or OpenSearch endpoint from ASI's own PRISMA portal was found.

**Licence: "PRISMA General conditions for the provision of products, License and Project Form", Issue 1.7, dated 02/05/2024 (older than 2025; it is the current download)**
- Registration:
  - "Access to PRISMA mission data requires that the user register him/herselves through the PRISMA portal and compile and accepts the General conditions… and the PRISMA License".
  - The Main User must "(b) declare the Purposes of Use… and (c) fill in the Project Form, including the personal data of any possible Contractor and/or Consultant and/or Affiliated User and/or Commercial Team User".
  - The project form allows "Affiliated User (up to #10)" and "Contractor/Consultant (up to #5)", and needs a project description of "at least 150 words".
- Definitions:
  - "Affiliated User: The natural or legal person sharing the Use of the ORIGINAL Product with the Main User within an activity jointly carried out."
  - "ORIGINAL Product: … Level 1, 2B, 2C, 2D PRISMA System Product… in HDF5 format."
  - "Use… comprises Product installation, visualization, copying, processing…, printing, via web transmitting/receiving and storing in computers or in other devices."
- Art. 2: "The transfer in whole or in part of this License to Use or any of the hereto-related rights or granting of sub-licenses or similar assignments to third parties is explicitly prohibited without the prior written consent of ASI." Also: "Contractors and Consultants shall not be authorized to keep copies of the ORIGINAL Products".
- Art. 3, copyright notice: "PRISMA Product - © Italian Space Agency (ASI) (year of acquisition). All rights reserved".
- Art. 4, permitted uses:
  - "Only the DERIVED Products can be used for commercial purposes."
  - "…shall be authorized to copy the ORIGINAL Product only to achieve the purposes of the Use permitted under this License."
  - "The Main User and/or the Affiliated User and/or the Commercial Team User as applicable, shall be authorized upon information to ASI to: (i) publish the ORIGINAL Product, without the Ancillary Data, on their website in jpeg or gif format; or (ii) to print it in hard copy for promotional purposes."
  - Derived-product notice: "Product/Application/Service/Data/Information generated by ... under a license from ASI Original PRISMA Product - © Italian Space Agency (ASI) - (Year of acquisition)".
- Art. 5, prohibited uses: "(a)… shall not reproduce, make available, disclose or distribute any ORIGINAL Products to any third party, except as provided for in Art. 2 and Art. 4 of this License to Use or under explicit authorization by ASI; (b) No use for commercial purposes of the ORIGINAL Product is allowed".
- Art. 7:
  - "is required to provide ASI with an annual report (max 500 words)".
  - Publications must state: "Project carried out using ORIGINAL PRISMA Products - © Italian Space Agency (ASI); the Products have been delivered under an ASI License to Use".
- Art. 8: on termination, users "shall return or destroy the ORIGINAL Product and any of its copies".
- Source for all licence quotes: [PRISMA licence PDF](https://prismauserregistration.asi.it/LICENCE_TO_USE_PRISMA_DATA.pdf)
- ASI news, 2022-04-21, older than 2025: commercial registration from 2 May 2022. "Even in the case of commercial exploitation, the images will continue to be given free of charge for the user." Commercial exploitation of derivatives is limited to groups whose Main User belongs to "an organization with operational headquarters in Italy". — [ASI news 2022-04-21](https://www.asi.it/en/2022/04/the-prisma-hyperspectral-mission-opens-up-to-commercial-exploitation-of-products/)
- Older ESA-hosted ASI presentations (2022) disagree on redistribution: one says "Redistribution of PRISMA data is ALLOWED only within the members of the group", another says "Products cannot be redistributed". The 2024 licence above supersedes both. — [ESA PRISMA data introduction PDF](https://earth.esa.int/eogateway/documents/20142/2798695/3.PRISMA+data+introduction.pdf/31642194-c6cb-3160-44c3-0ea8f87130b3); [Hyperspectral 2022 presentation 147](https://hyperspectral2022.esa.int/iframe-agenda/files/presentation-147.pdf)

**PRISMA Second Generation (PSG)**
- Satnews, 2026-07-29: Thales Alenia Space "signed a contract with prime contractor OHB Italia"; PSG is "Scheduled for launch in 2031", with "at least 10 meters per pixel". No data policy was stated. — [Satnews 2026-07-29](https://satnews.com/2026/07/29/thales-alenia-space-secures-platform-development-contract-for-italys-prisma-second-generation-hyperspectral-mission/)
- The search summary also reported earlier launch targets of 2025–2026 and later 2029, so the date has slipped repeatedly. No PSG data policy was found. — [eoPortal PRISMA2GEN](https://www.eoportal.org/satellite-missions/prisma2gen); [ASI 2025 presentation (Sacco)](https://www.asi.it/wp-content/uploads/2025/06/Sacco_ASI_PRISMA.pdf) (not opened; from search results)

### Inferences
- Search: the back end can call the DAB OpenSearch API with no key to show PRISMA footprints and dates, then link visitors to the PRISMA portal to register and order.
- Previews: none are public. Showing JPEGs would need someone with a licence to publish them, "upon information to ASI". That covers the licensee's own website images, not an on-demand preview service for everyone.
- Owner's key: one Main User account cannot lawfully fetch PRISMA products for anonymous visitors. The licence ties use to the declared project and named team members, and Art. 5(a) bans making products available to third parties.
- Each visitor needs their own PRISMA registration. Storing originals in Firebase for others is banned; a visitor storing their own copy for their own declared purpose is allowed by the "storing in computers" definition of Use.

### Gaps
- The PRISMA portal's own search API, if any, and its rate limits are undocumented publicly; nothing could be checked without login.
- Whether the GEOSS DAB has usage limits or terms was not found.
- Whether ASI would authorise a portal-style use under Art. 5(a) "explicit authorization by ASI" is unknown.
- No PSG data policy has been published.

## 5. Others worth adding: Planet Tanager, Wyvern, JAXA HISUI, Pixxel, ESA CHIME

### Takeaway
Planet's Tanager open data and Wyvern's Open Data Program are the easiest additions. Both are public static STAC catalogs under CC BY 4.0, with open CORS, no key, and storage and redistribution allowed with attribution. They are small curated sets: about 276 Tanager items and about 154 Wyvern items. HISUI is free through Japan's Tellus platform with an account and application, and some data may not be copied outside Tellus. Pixxel has no open archive found; access is commercial or through NASA CSDA. CHIME has no data yet (launch about 2028–2029 or later).

### Cited Findings
**Planet Tanager (live tests, 2026-11-29)**
- Root `https://www.planet.com/data/stac/catalog.json` ("Planet Labs PBC - Open Data") sends `access-control-allow-origin: *`.
- Child catalog `tanager-core-imagery` has 9 collections:
  - GHG-plumes 8, energy-mining 17, natural-lands 72, agriculture 44, coastal-water-bodies 43, urban 58, snow-ice 7, fire 11, ROCX2025 16 (276 item links in total, possibly with overlaps).
  - Dates run from 2024-09-25 to 2025-10-29.
  - Each collection has `license: CC-BY-4.0`.
- Sample item assets on `storage.googleapis.com/open-cogs/planet-stac/...`: `basic_radiance_hdf5`, `basic_sr_hdf5`, `ortho_radiance_hdf5`, `ortho_sr_hdf5`, `ortho_visual` (TIF), `thumbnail` (PNG) and UDMs.
- Sources: [Planet open STAC](https://www.planet.com/data/stac/catalog.json); [Tanager catalog](https://www.planet.com/data/stac/tanager-core-imagery/catalog.json); [sample item](https://www.planet.com/data/stac/tanager-core-imagery/agriculture/20250224_145149_32_4001/20250224_145149_32_4001.json)
- Licence text in the catalog: "The data included in this Tanager STAC Catalogue (the "Licensed Material") is made available under the Creative Commons CC-BY 4.0 license (https://creativecommons.org/licenses/by/4.0/). Use the following attribution for any redistribution of the Licensed Materials, "Tanager STAC Data, available at www.planet.com/data/stac © [YEAR] Planet Labs PBC. All Rights Reserved", and preface with "Adapted from..." for any Adapted Material. Where [YEAR] means the year in which the data was captured by the Tanager satellite". — [Tanager catalog](https://www.planet.com/data/stac/tanager-core-imagery/catalog.json)

**Wyvern (live tests, 2026-11-29)**
- Root `https://wyvern-odp.com/catalog.json` ("Wyvern Open Data") sends `Access-Control-Allow-Origin: *`. It states: "All imagery available in this catalog is processed to L2A surface reflectance unless otherwise noted".
- Year collections hold 43 items (2024), 98 (2025) and 13 (2026), each `license: CC-BY-4.0`. There is also an L1B (top-of-atmosphere radiance) collection.
- It is a static catalog; no `/search` endpoint was seen.
- Sources: [Wyvern ODP root](https://wyvern-odp.com/catalog.json); [L1B collection](https://wyvern-odp.com/l1b/collection.json)
- Secondary sources say the data is VNIR at about 5.3 m GSD, downloadable "with no signup required", and was planned to be released monthly. — [GIM International](https://www.gim-international.com/content/news/open-data-programme-supports-broad-hyperspectral-imagery-access); [gee-community-catalog Wyvern](https://gee-community-catalog.org/projects/wyvern/)

**JAXA / METI HISUI (on the ISS)**
- Tellus catalog page (undated):
  - Public period "2020-2023"; format "BigGeoTIFF"; COG "Yes".
  - "Can be used without purchase." "You need an agreement in advance for commercial use."
  - "Need to login" for browsing. Data beyond samples requires an application.
  - "You can use data in your own environment through downloading and/or API." But "Some data prohibits copying the original data to use outside of Tellus."
  - Source: [Tellus HISUI](https://www.tellusxdp.com/en-us/catalog/data/hisui.html)
- Free distribution through Tellus started 2022-10-12, with an account and application; access takes "several business days". This is older than 2025. — [Tellus news 2022-10-12](https://www.tellusxdp.com/en-us/news/20221012_000528.html) (from search summary; not opened)

**Pixxel**
- No open archive or open licence was found.
- Access is through NASA CSDA, where users complete "the CSDA Authorization form" and access is governed by CSDA End User License Agreements, or commercially through UP42.
- Source: [NASA CSDA Pixxel](https://science.nasa.gov/earth-science/csda/csda-vendor-pixxel/); [UP42 Pixxel](https://docs.up42.com/data/pixxel) (from search summary; not opened)

**ESA CHIME (future)**
- Copernicus SentiWiki: "CHIME-A working launch date is in 2028 while CHIME-B is planned to be launched in 2030". OHB gives 2029; WMO OSCAR lists CHIME-B as ≥2031. — [SentiWiki CHIME](https://sentiwiki.copernicus.eu/web/chime); [OHB Sweden](https://ohb-sweden.se/space-missions/chime); [WMO OSCAR CHIME-B](https://space.oscar.wmo.int/satellites/view/chime_b) (from search summary; not opened)
- No CHIME-specific data policy text was found.

### Inferences
- Tanager and Wyvern can be searched (by walking the static catalog, or by indexing it once in the back end), previewed (thumbnails, CORS `*`) and stored in Firebase or redistributed. The only condition is the CC BY attribution, with Planet's exact wording.
- HISUI: each user needs a Tellus account. The "some data prohibits copying" clause means the owner should not store copies for others without reading the HISUI-specific terms.
- CHIME, as a Copernicus Sentinel mission, will likely follow the Copernicus free and open policy. That is an inference; no CHIME text was found.

### Gaps
- HISUI's detailed terms of use, attribution and any current non-Tellus distribution were not read.
- No open Pixxel data was found.
- The CHIME data policy and the Copernicus legal notice were not fetched.
- Planet's own open-data terms page beyond the catalog text was not read.

## 6. The answer for the owner, per organisation: one key for all visitors? Own accounts? Stored copies?

### Takeaway
Only USGS (public domain) and the CC BY providers (Planet Tanager, Wyvern) allow scenes to be shared with, stored for and redistributed to everyone. Hyperion needs no key at all for search, previews or, currently, file access via S3. DLR (EnMAP, DESIS) and ASI (PRISMA) allow public metadata search without a key. But their licences and terms tie data access to the individual licensee, forbid sharing credentials (EnMAP AUP) and forbid passing data to third parties. So the owner's key must not serve visitors there: each visitor needs their own account, and the site should link out.

### Cited Findings
- USGS: "There are no restrictions on the use of data received from… EROS" — [USGS Data Use and Citation](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-data-use-and-citation). Also "The USGS places no restrictions on users of Landsat data products obtained from the USGS…" — [Landsat Data Policy](https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/atoms/files/Landsat_Data_Policy.pdf). Hyperion STAC search and the S3 objects worked with no credentials (live tests, section 1).
- EnMAP: "no intentional sharing is permitted" of credentials — [EnMAP AUP v1.1](https://www.enmap.org/data/resources/EnMAP_AUP_v1.1.pdf). The licence bans transferring data "to any third party except to an Affiliated user" and distributing it "through a public network or portal… except under explicit authorization", but allows view-only web presentation — [EnMAP licence v1.1](https://geoservice.dlr.de/resources/licenses/enmap/EnMAP-Data_License_v1_1.pdf).
- DESIS: "transfer… to third parties as well as publication… is strictly forbidden"; partners must apply "on its own" — [DESIS licence](https://geoservice.dlr.de/resources/licenses/desis/DESIS_LicenseAgreementforScientificUse_1.0.pdf).
- PRISMA: users "shall not reproduce, make available, disclose or distribute any ORIGINAL Products to any third party" except for jpeg/gif web images "upon information to ASI" — [PRISMA licence 1.7](https://prismauserregistration.asi.it/LICENCE_TO_USE_PRISMA_DATA.pdf).
- Tanager and Wyvern: CC-BY-4.0 in the catalogs — [Tanager](https://www.planet.com/data/stac/tanager-core-imagery/catalog.json); [Wyvern](https://wyvern-odp.com/l1b/collection.json).

### Inferences
| Organisation / dataset | Search without key | Public preview | Owner's single key serves all visitors? | Each visitor needs own account? | Store copies (e.g. Firebase) for others? | Required credit |
|---|---|---|---|---|---|---|
| USGS EO-1 Hyperion | Yes (LandsatLook STAC) | Yes, via anonymous S3 thumbnails (undocumented; may change); landsatlook HTTPS needs ERS | Not needed for STAC/S3; for M2M no rule found, so ask USGS or state the use in the M2M request | No (only for EarthExplorer/LandsatLook downloads) | Yes, public domain | "Data Available from the U.S. Geological Survey" / "USGS/NASA Landsat Program" style caption; "Credit: U.S. Geological Survey" |
| DLR EnMAP | Yes (EOC STAC, CORS-enabled) | L0 quicklooks yes; L2A thumbnails no | No: AUP bans credential sharing; licence bans transfer to non-affiliated third parties | Yes (IPS + EOWEB role; 100-product Geoservice cap) | No, unless DLR gives explicit authorization; view-only presentation is allowed | "EnMAP data ©DLR [year] All rights reserved" / "Contains modified EnMAP data ©DLR [year]" |
| DLR DESIS | Yes (EOC STAC) | No (thumbnails need login; publication forbidden) | No | Yes, each needs their own scientific licence | No | None specified; use item `sci:citation`/DOI |
| ASI PRISMA | Yes (GEOSS DAB OpenSearch, footprints only) | No ("Available only for registered users") | No | Yes, Main User registration with project form | No (originals); jpeg/gif on own website only "upon information to ASI" | "PRISMA Product - © Italian Space Agency (ASI) (year). All rights reserved" plus publication notice |
| Planet Tanager open data | Yes (static STAC, CORS `*`) | Yes | No key needed | No | Yes, CC BY 4.0 | "Tanager STAC Data, available at www.planet.com/data/stac © [YEAR] Planet Labs PBC. All Rights Reserved" ("Adapted from..." for changes) |
| Wyvern Open Data | Yes (static STAC, CORS `*`) | Yes | No key needed | No | Yes, CC BY 4.0 | CC BY attribution to Wyvern (exact wording not found) |
| JAXA/METI HISUI | Needs Tellus login | No | Not verified | Yes (Tellus account + application) | Unclear; "Some data prohibits copying… outside of Tellus" | Not found |

- For the restricted archives, a compliant pattern within the licences read is: search the public metadata, show footprints (plus EnMAP L0 quicklooks), and give each visitor a link to the provider's page, where they log in under their own licence. If the site keeps files per user in Firebase, the files a visitor downloaded with their own licence are the visitor's own use. Whether a third-party host storing them counts as "distribution" is not addressed in the texts; ask DLR and ASI.

### Gaps
- No organisation's text explicitly addresses a third-party website acting on behalf of signed-in visitors with the visitors' own credentials. This parallels the open NASA question in `access_routes.md`.
- Written confirmation from USGS (custserv@usgs.gov), DLR (erdbeobachtung@dlr.de) and ASI (via the PRISMA portal) would settle the shared-key and storage questions.
