# How a third-party website's users can reach NASA EMIT previews and data files, and the NASA rules for each route

Method: every live check below ran on 2026-11-24. Requests used the generic User-Agent `research-check/1.0` and carried no cookies, no Authorization header and no NASA token. All checks used the first scene in `backend/tests/fixtures/cmr_emitl2arfl_002.json`: granule `G4386615006-LPCLOUD`, GranuleUR `EMIT_L2A_RFL_002_20240325T223352`, collection `C4079844428-LPCLOUD` (EMITL2ARFL v002; v001 is `C2408750690-LPCLOUD`). Data-file requests were not followed past the redirect to Earthdata Login (EDL). Pages were fetched on 2026-11-24 unless a date is given. "Live test" means a request made by the researcher, with the tested URL as the source.

## 1. Public versus login: which EMIT resources are public, can another origin show the previews in `<img>`, and does lp-prod-public send CORS headers?

### Takeaway
These are public: CMR metadata search, the preview PNGs ("GET RELATED VISUALIZATION", in `lp-prod-public`) and the JPL VISIONS portal. These redirect to Earthdata Login: the `.nc` data files, OPeNDAP and the `s3credentials` endpoint. The `.cmr.json` extended metadata sits in the protected bucket too. Any origin can show a preview in a plain `<img>`. But neither the 303 redirect nor the final CloudFront/S3 response sends `Access-Control-Allow-Origin`. So a page on another origin cannot read the preview's pixels on a canvas or `fetch()` it.

### Cited Findings
- The sample scene's UMM-G `RelatedUrls` list these links:
  - `GET DATA`: `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-protected/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.nc`, plus the `EMIT_L2A_RFLUNCERT_002_...nc` file.
  - `GET RELATED VISUALIZATION`: `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/<GranuleUR>/<GranuleUR>.png`, and `s3://lp-prod-public/...png`.
  - `EXTENDED METADATA`: `.../lp-prod-protected/.../<GranuleUR>.cmr.json`.
  - `GET DATA VIA DIRECT ACCESS`: `s3://lp-prod-protected/...nc`.
  - `USE SERVICE API` / `OPENDAP DATA`: `https://opendap.earthdata.nasa.gov/collections/C4079844428-LPCLOUD/granules/<GranuleUR>`.
  - `VIEW RELATED INFORMATION`: `https://data.lpdaac.earthdatacloud.nasa.gov/s3credentials`.
  - Source: [CMR granule record](https://cmr.earthdata.nasa.gov/search/granules.umm_json?concept_id=G4386615006-LPCLOUD), as saved in the project fixture on 2026-11-23.
- Live test of CMR search with no login: HTTP 200. Headers included `access-control-allow-origin: *` and `access-control-expose-headers: CMR-Hits, CMR-Request-Id, X-Request-Id, CMR-Scroll-Id, CMR-Search-After, CMR-Timed-Out, ...`. `CMR-Hits` for EMITL2ARFL v002 was 161,100 on 2026-11-24. — [CMR query](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=1)
- CMR docs: "The CORS headers are supported on search endpoints. ... Custom CORS request headers supported are Authorization, Client-Id, CMR-Request-Id, X-Request-Id, CMR-Scroll-Id (deprecated) and CMR-Search-After." — [CMR Search API docs](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
- Live test of the preview PNG, sending `Origin: http://localhost:5173` and `Range: bytes=0-0`:
  - `data.lpdaac.earthdatacloud.nasa.gov` answered `HTTP/2 303` with `cache-control: private, max-age=3540`.
  - The redirect target was `location: https://d1nklfio7vscoe.cloudfront.net/s3-2d2df3a34830d5223d1e9547cd713408/lp-prod-public.s3.us-west-2.amazonaws.com/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.png?A-userid=None&Expires=…&Signature=…&Key-Pair-Id=…`.
  - The CloudFront hop answered `HTTP/2 206`, `content-type: image/png`, `content-range: bytes 0-0/870856`, `server: AmazonS3`.
  - Neither hop sent any `Access-Control-*` header. This held with `Origin: http://localhost:5173` and with `Origin: null`, which is what a browser sends after a cross-origin redirect.
  - Source: [preview URL](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.png)
- In the same test, the signed CloudFront link's `Expires` was exactly 3,600 s after the response `Date`, so the link lasts 1 hour. It carried `A-userid=None`, an anonymous user. — [preview URL](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.png)
- Live test with image-request headers (`Referer: http://localhost:5173/`, `Sec-Fetch-Dest: image`, `Sec-Fetch-Mode: no-cors`, `Sec-Fetch-Site: cross-site`): the same 303 and then 206 `image/png`. Nothing was blocked by referer. — [preview URL](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.png)
- ESDIS guidance §3.1.3, "Applications that should NOT use Earthdata Login", includes "Access to general Website information", "Applications that allow users to explore/search/learn about data and tools", "Dataset landing pages", "Access to metadata associated with data", and "Access to browse imagery (including full-resolution browse) and other portrayals of data such as plots, graphs, statistics". — [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance) (the `/data/earthdata-login/policy` URL redirects here; the page content is undated)
- Guidance §3.1.1: "It is ESDIS guidance that all Distributed Active Archive Center (DAAC) and ESDIS applications where data from data products are retrieved by humans or machines use Earthdata Login." Its examples include "Direct downloads of data via http/https, ftp, EOSDIS Core Systems (ECS) datapools" and "Data access to data or streaming data via data services such as Open-source Project for a Network Data Access Protocol (OPeNDAP)…". — [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance)
- EDL docs: "You will need to use Earthdata Login anytime you want to download Earth science data from any of the DAACs. Access to DAAC and other EOSDIS web information (e.g. about data, missions, instruments) does not require Earthdata Login." — [What Do I Need to Know About Earthdata Login?](https://urs.earthdata.nasa.gov/documentation/what_do_i_need_to_know)
- Live tests with no credentials:
  - The `.nc` file answered `HTTP/2 302` to `https://urs.earthdata.nasa.gov/oauth/authorize?client_id=FtSFfbOeuxDcdf4px-elGw&response_type=code&redirect_uri=https://data.lpdaac.earthdatacloud.nasa.gov/login&state=…&app_type=401`.
  - `s3credentials` answered `HTTP/2 307` to the same EDL client with `redirect_uri=…/redirect`. This response did carry `access-control-allow-origin: *`.
  - The OPeNDAP granule (`.dmr.html`) answered `HTTP/2 302` to `/login/urs` and set a `JSESSIONID` cookie.
  - Sources: [data file](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-protected/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.nc); [s3credentials](https://data.lpdaac.earthdatacloud.nasa.gov/s3credentials); [OPeNDAP](https://opendap.earthdata.nasa.gov/collections/C4079844428-LPCLOUD/granules/EMIT_L2A_RFL_002_20240325T223352.dmr.html)
- Banner on LP DAAC's on-premises download server: "This data is open to the public and browse images are freely available without restriction." — [e4ftl01.cr.usgs.gov](https://e4ftl01.cr.usgs.gov/)
- NASA data licence: "Unless the content is marked with a use restriction or license, data provided from a NASA-led mission are licensed as Creative Commons Zero (CC0). While there are no restrictions on the use of these data, data users are very strongly urged to cite the data used in their work products." — [Data Use and Citation Guidance](https://www.earthdata.nasa.gov/engage/open-data-services-software-policies/data-use-guidance). The old `lpdaac.usgs.gov/data/data-citation-and-policies/` URL now redirects here.

### Inferences
- A plain `<img src="https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/...png">` should display on `http://localhost:5173` or any other origin. Image loads are no-CORS requests, browsers follow the 303 on their own, and no login cookie is needed (`A-userid=None`). This rests on standard browser behaviour and the headers observed. It was not run in a real browser.
- Because no hop sends `Access-Control-Allow-Origin`, several things will fail:
  - Drawing the image on a `<canvas>` will taint it, so `getImageData` and `toDataURL` will throw.
  - `<img crossorigin="anonymous">` will fail to load.
  - `fetch()` or XHR of the PNG from another origin will fail.
- To read pixels, the site's own backend would have to fetch the public PNG and serve it from the site's origin. That needs no token, and CC0 allows it. Storage and egress for this are out of scope.
- Store and render the stable `data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/...png` URL, never the CloudFront `Location`. That link expires after 1 hour, and the 303 itself may be cached privately for 59 minutes (`max-age=3540`).
- Treat the `.cmr.json` "EXTENDED METADATA" file as needing login, because it sits under `lp-prod-protected`. It was not tested on its own.

### Gaps
- No real browser was used, so the `<img>` and canvas behaviour is inferred from the headers rather than watched.
- No NASA page was found on third-party sites hotlinking browse images. The guidance only says browse imagery should not sit behind EDL.

## 2. Clicking a data link while signed out: the browser flow, Earthdata Search links, and CORS for JavaScript

### Takeaway
A plain `<a href>` to the `.nc` URL works from any website:
1. LP DAAC's Thin Egress App (TEA) at `data.lpdaac.earthdatacloud.nasa.gov` sends the browser to EDL's OAuth `authorize` endpoint.
2. The user signs in. The first time, EDL may ask them to authorize the application and any EULA.
3. EDL sends the browser back to TEA's `/login` callback with a code.
4. TEA keeps the session in a JWT cookie and redirects to a short-lived signed CloudFront URL, which downloads the file.

Earthdata Search's "Download Files" links are these same https URLs, followed after the user signs in to Earthdata Search with EDL. JavaScript on another origin cannot fetch the files: responses carry no CORS headers, and the `OPTIONS` preflight gets HTTP 405.

### Cited Findings
- Live test: an unauthenticated GET of the `.nc` file answered 302 to EDL `/oauth/authorize`. The redirect named LP DAAC's TEA client (`client_id=FtSFfbOeuxDcdf4px-elGw`), `redirect_uri=https://data.lpdaac.earthdatacloud.nasa.gov/login`, `response_type=code`, a `state` value and `app_type=401`. — [data file URL](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-protected/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.nc)
- Live test: following that authorize URL as a non-browser client with no session returned `HTTP/1.1 401 Unauthorized`. The challenge was `www-authenticate: Basic realm="Please enter your Earthdata Login credentials. If you do not have a Earthdata Login, create one at https://urs.earthdata.nasa.gov//users/new"`, with body `HTTP Basic: Access denied.`. — [EDL authorize endpoint](https://urs.earthdata.nasa.gov/oauth/authorize?client_id=FtSFfbOeuxDcdf4px-elGw&response_type=code&redirect_uri=https://data.lpdaac.earthdatacloud.nasa.gov/login)
- EDL's own description of the OAuth2 sequence, quoted:
  - "Step 2 The application receives the request, and decides that the user needs to be authenticated. It replies by asking the user agent to go and talk to Earthdata Login."
  - "Step 4 Earthdata Login replies by asking the user agent to provide credentials - a username and password. It may also ask you to confirm that the application be allowed to access some of your user profile information."
  - "Step 6 Earthdata Login verifies the credentials, and replies by telling the user agent to now go back to the application. It also provides the user agent with a special 'code' that it must present to the application."
  - "Step 8 The application now talks privately to Earthdata Login, checking that the code give to it by the user agent is genuine. The two agree that it is. The application replies by sending the resource or file originally requested by the user agent."
  - It also says "Earthdata Login only accepts requests using HTTPS."
  - Source: [What is OAuth2?](https://urs.earthdata.nasa.gov/documentation/for_users/oauth2)
- First-time approval: "When you use Earthdata Login to first access an application, you will be requested to authorize that application. This is a standard part of the OAuth2 process, and is simply asking you to allow the application to access your user profile information. If an application also has an end user license agreement (EULA), you will also be required to acknowledge it. While you may chose not to authorize the application or any EULA, you will not be able to use the application if you do so." — [What is Application Authorization?](https://urs.earthdata.nasa.gov/documentation/for_users/what_is_app_auth)
- Pre-authorizing: "In most cases, applications are authorized when you first access them … However, some web services are designed to be accessed by command line tools or GUI tools other than web browsers, and in this case you may need to authorize the application before using it." The page's path is Applications, then "Authorized Apps", then "APPROVE MORE APPLICATIONS". — [How to pre-authorize an application](https://urs.earthdata.nasa.gov/documentation/for_users/how_to_preauth_app)
- The EDL developer portal lists a restricted integrator page called "Auto-Authorization", so some applications skip the authorize screen. — [Earthdata Login developer portal](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/earthdata-login-api)
- Single sign-on: "The other scenario occurs when the user has recently signed in using Earthdata Login … In this case, Earthdata Login already knows who the user is, so when the application asks Earthdata Login to identify the user, it can simply tell the application who the user is without the need to request the user credentials again." — [What Is Single Sign-On?](https://urs.earthdata.nasa.gov/documentation/for_users/sso)
- TEA cookies: "JWT secrets allow multiple TEA instances to encode and decode each others JWT cookies. This helps reduce the number of times EDL Authentication needs to …" (the sentence was cut short where it was read). TEA deployments have a `CookieName` parameter. — [TEA docs: Deploying](https://tea-docs.asf.alaska.edu/deploying/); [TEA docs: Configuration](https://tea-docs.asf.alaska.edu/configuration/)
- Earthdata Search, per the EMIT team's guide (undated, possibly before 2025):
  - "**Note:** Users must have NASA Earthdata Login to download data."
  - "Click **Earthdata Login** in the upper right portion of the Earthdata Search Landing Page."
  - "If you are interested in only a single scene, click the download arrow on the card (or list row) for the select scene."
  - For several scenes: "click the **Direct Download** option."
  - "The final page of instructions show the download links for data access in the cloud. You should see four tabs: Download Files, AWS S3 Access, Download Script, and Browse Imagery. The **Download Files** tab provides the *https://* links for downloading the files locally."
  - "The **AWS S3 Access** tab provides the *s3://* links, which is what we would use to access the data directly in region (us-west-2) within the AWS cloud."
  - Source: [EMIT-Data-Resources: Getting EMIT Data using EarthData Search](https://github.com/nasa/EMIT-Data-Resources/blob/main/guides/Getting_EMIT_Data_using_EarthData_Search.md)
- EDL docs on Earthdata Search: "After logging in, you'll then be redirected back to the Earthdata Search application to begin finding and downloading data. Many other tools at the DAACs provide similar user experiences for logging into Earthdata Login as just described." — [What Do I Need to Know About Earthdata Login?](https://urs.earthdata.nasa.gov/documentation/what_do_i_need_to_know)
- Live tests of CORS on the data host:
  - An unauthenticated GET with `Origin: http://localhost:5173`, or with `Origin: https://search.earthdata.nasa.gov`, got a 302 with no `Access-Control-Allow-Origin`.
  - An `OPTIONS` preflight (`Access-Control-Request-Method: GET`, `Access-Control-Request-Headers: authorization,range`) got `HTTP/2 405` with no CORS headers from both origins (`x-cache: Error from cloudfront`).
  - Source: [data file URL](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-protected/EMITL2ARFL.002/EMIT_L2A_RFL_002_20240325T223352/EMIT_L2A_RFL_002_20240325T223352.nc)

### Inferences
- A per-scene "Download from NASA" link is the simplest route that fits NASA's rules. It is a plain `<a href>` to the https `.nc` URL, opened as a top-level navigation. Each user signs in on NASA's own pages with their own EDL account. Downloads are counted against that user, and the site never touches credentials.
- That TEA's session cookie belongs to `data.lpdaac.earthdatacloud.nasa.gov` and is sent on top-level navigations is standard browser behaviour. So the referring site does not matter. This was not watched in a browser.
- Earthdata Search's https links work the same way. Earthdata Search is itself an EDL application, so a user who clicks a link already has an EDL session. TEA's round trip to EDL then finishes without a password prompt (single sign-on).
- With a token, the flow is the one the project tested on 2026-11-23 (given in the assignment and not re-run here): a Bearer request gets a 303 to a signed CloudFront URL that honours Range (206).
- `fetch()` or XHR from any other origin cannot read EMIT data files, and that includes NASA's own `search.earthdata.nasa.gov`. The redirect has no `Access-Control-Allow-Origin`, and preflights get 405. Only a top-level navigation (a download) or a server-side client can get the bytes.
- `app_type=401` appears to tell EDL to answer non-browser clients with a 401 Basic challenge. curl and wget with `.netrc` answer that challenge with credentials. Browsers presumably get the HTML sign-in page instead, which this UA-only check could not see.

### Gaps
- Not seen without a real browser and a signed-in account:
  - the exact sign-in page;
  - whether LP DAAC's TEA app (`client_id=FtSFfbOeuxDcdf4px-elGw`) shows an "authorize" screen the first time or is auto-authorized;
  - the TEA cookie's name, `SameSite` setting and lifetime;
  - whether the signed CloudFront URL for data files sends CORS headers.
- No public documentation of LP DAAC's TEA CORS settings was found.

## 3. Each user signing in with their own Earthdata Login account (OAuth 2 / OpenID Connect)

### Takeaway
EDL is an OAuth 2 authorization-code provider, but registering an EDL application is gated:
- the integrator docs are "restricted to internal ESDIS approved applications creators";
- ESDIS must approve every new application;
- the guidance says EDL "only supports" applications deployed within EOSDIS, while external apps "may be clients of Earthdata Login applications";
- there is no public OpenID Connect discovery document.

Even an approved app's tokens would open LP DAAC files only if that app and LP DAAC's TEA app are in a shared "EDL App Group". A lighter per-user route exists: each user's own 60-day EDL user token, which TEA accepts as a Bearer token. No NASA page says whether a user may give that token to a third-party site.

### Cited Findings
- Developer portal: "Earthdata Login provides user profile management and authentication services, freeing up your application from the problems associated with managing user databases. Earthdata Login also provides an application programming interface (API) that can be used to query the user database and retrieve user information." — [Earthdata Login developer portal](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/earthdata-login-api)
- The same portal, under "Integration": "The following documentation is restricted to internal ESDIS approved applications creators." The pages listed are "How To Register An Application", "Auto-Authorization", "How to Set up ECHO type applications", "How To Use Tokens From Another Earthdata Login Application" (`/documentation/for_integrators/how_to_use_tokens_from_another_edl_app`) and `/for_integrators/verify_edl_jwt_token`. — [Earthdata Login developer portal](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/earthdata-login-api)
- Live test: every integrator page tried sends a signed-out visitor to the EDL sign-in page `https://urs.earthdata.nasa.gov/home`. Pages tried: `/documentation/for_integrators`, `…/how_to_register_an_app`, `…/sso_overview`, `…/auto_authorization`, `…/how_to_use_tokens_from_another_edl_app`, `…/verify_edl_jwt_token` and `…/api_documentation`. — [for_integrators](https://urs.earthdata.nasa.gov/documentation/for_integrators); [how_to_register_an_app](https://urs.earthdata.nasa.gov/documentation/for_integrators/how_to_register_an_app)
- Live test: `/.well-known/openid-configuration` answered `302` to `/home`, so there is no OIDC discovery document there. `/.well-known/edl_public_keys` did the same. — [openid-configuration](https://urs.earthdata.nasa.gov/.well-known/openid-configuration)
- Guidance §3.1: "Earthdata Login only supports EOSDIS user registration for applications deployed within EOSDIS by ESDIS and the DAACs for the purpose of collecting metrics on data access. Applications developed and/or deployed externally (outside of EOSDIS) need not themselves use Earthdata Login, however, they may be clients of Earthdata Login applications." — [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance)
- Guidance §3.5.1: "ESDIS must approve the onboarding of all new applications to Earthdata Login. The details of the process are TBD, but the goal will be to make sure that only appropriate applications use Earthdata Login." The content date is unknown; the footer's "Site last Updated: Nov. 23, 2026" is site-wide. — [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance)
- Guidance §3.1.1, on applications that serve data: "Such applications must be open to all users without restriction." — [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance)
- Guidance §2.5:
  - "Currently, when a user accesses an application for the first time, they must explicitly "authorize" that application. This grants the application access to information in the user's profile."
  - "applications may also require that users agree to an End User License Agreement (EULA)."
  - Source: [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance)
- EDL FAQ on app authentication: "Your application only needs to authenticate with URS if it plans on making use of the application programming interface (API). This is done with a simple HTTP post request, e.g. curl -H "Authorization: Basic …" -d "grant_type=client_credentials" "https://urs.earthdata.nasa.gov/oauth/token"". This FAQ is likely old: it compares "URS 3" with "the current OAuth 2-based URS implementation". — [EDL FAQ](https://urs.earthdata.nasa.gov/documentation/faq)
- EDL FAQ on redirect URIs: "The redirection URL is the URL of a resource on your application web server that a user will be redirected to after authenticating with the URS. This resource is the one that will perform the token exchange needed to complete the user authentication… All redirect URLs MUST be registered with URS (a registered application can have more than one), and must be exact (no partial URLs allowed)." — [EDL FAQ](https://urs.earthdata.nasa.gov/documentation/faq)
- EDL FAQ on the profile API: "Earthdata Login does provide a simpler API for applications to request user information, but that API only responds to requests if the user has specifically granted that application permission to access their data." — [EDL FAQ](https://urs.earthdata.nasa.gov/documentation/faq)
- EDL FAQ on ownership: "Can I change the ownership of an application that I registered? Yes - as the administrator of the application you registered, you can add other users to act as administrators of the application." This suggests self-service registration in the older URS era. It conflicts with the portal's current "restricted to internal ESDIS approved applications creators". — [EDL FAQ](https://urs.earthdata.nasa.gov/documentation/faq); contradicted by [developer portal](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/earthdata-login-api)
- TEA "Shared Token Support": "TEA can accept a shared EDL Token as an Authorization (Bearer Token) method. To enable this behavior, EDL Apps (Service + TEA) must belong to a shared EDL App Group. Processing a shared token is temporally expensive. After the initial request, subsequent Service->TEA data requests should reuse cookies. EULA enforcement is preserved with shared tokens." — [TEA docs: Configuration](https://tea-docs.asf.alaska.edu/configuration/)
- User tokens:
  - "Earthdata Login provides users the capability to generate and manage User tokens for themselves via the EDL GUI or using the User Tokens API. User tokens are valid for a duration of 60 days. Users can generate these tokens and use them with compatible applications during the application authorization process. A user is allowed a maximum of two valid user tokens at any given time."
  - Creating one through `https://urs.earthdata.nasa.gov/api/users/token` needs an "Authorization: Basic header with Base64 encoded user credentials".
  - A third token fails with `"error":"max_token_limit","error_description":"User already has maximum number of tokens."`.
  - There are also list, renew and `/api/users/revoke_token` endpoints.
  - Source: [User Token Creation and Management](https://urs.earthdata.nasa.gov/documentation/for_users/user_token)
- NASA's own tools pass EDL tokens from one app to another. Earthdata Download's `authCallback` takes `token`: "An EDL token to be included in the download request. Value will be sent as a Bearer token in the `Authorization` header." — [Earthdata Download docs: USE_EDD.md](https://github.com/nasa/earthdata-download/blob/main/docs/USE_EDD.md)
- AppEEARS API: "Authentication first requires a call to the login service using the NASA Earthdata Login username and password to generate a Bearer token. This token will expire approximately 48 hours after being acquired." Also: "For any application using credentials from this service, a new token should be procured after the current one expires." — [AppEEARS API docs](https://appeears.earthdatacloud.nasa.gov/api/)

### Inferences
- If an application were approved, the OAuth flow would match TEA's redirect observed above:
  1. The site sends the user to `https://urs.earthdata.nasa.gov/oauth/authorize?client_id=<site id>&response_type=code&redirect_uri=<exact registered URL>&state=<random>`.
  2. EDL returns `code` to that redirect URI.
  3. The backend exchanges the code at `https://urs.earthdata.nasa.gov/oauth/token`, authenticating with the app's own credentials (HTTP Basic, as in the FAQ).
  4. The token identifies the user to the profile API.

  Exact token-exchange parameters, token lifetimes and refresh behaviour are unverified because the integrator docs are restricted. How EDL would sit beside Firebase Authentication was not researched.
- For a non-NASA research prototype, this route is a long shot:
  - The guidance says EDL supports applications "deployed within EOSDIS by ESDIS and the DAACs".
  - Onboarding is "TBD" but needs ESDIS approval.
  - To download with its tokens, an approved site would also need ESDIS or LP DAAC to put its app in the same EDL App Group as LP DAAC's TEA app.

  Expect to need a NASA or DAAC sponsor, and ask earthdata-support@nasa.gov first. If approved, the guidance's §3.1.1 line "Such applications must be open to all users without restriction" would likely apply to a site that serves data.
- What users of such an app could reach: EDL itself guards no data. The DAAC applications (here LP DAAC's TEA) decide access. An app token without the shared App Group only proves who the user is. Users could still use plain links, because their EDL single sign-on session carries over.
- Bring-your-own user token works technically. A server holding a user's own token can fetch for that user: TEA accepts user tokens as Bearer, per the project's 2026-11-23 test (303 to a signed CloudFront URL that honours Range). Downloads would be credited to the right user, which fits EDL's metrics purpose. But the token acts like a password for 60 days across all EDL-protected data, so holding many users' tokens brings serious security duties.
- A lighter version of that pattern: the server uses the user's own token only to get the 303 `Location`, then redirects the user's browser to the signed CloudFront URL. The file then goes from NASA straight to the user with no proxy. Signed links for previews lasted 1 hour; the lifetime for data-file links was not checked.

### Gaps
- Not public: who may register an EDL application today, how to get the "application creator" role, and how long ESDIS approval takes. The integrator docs need sign-in, and the guidance calls the process "TBD". No timeline was found anywhere.
- The contents of "How To Use Tokens From Another Earthdata Login Application" and "Auto-Authorization" are restricted.
- No evidence was found that EDL supports OpenID Connect (scopes, ID tokens); the standard discovery path redirects to `/home`.
- No NASA text says whether a third-party site may collect users' personal EDL user tokens and use them.

## 4. One person's token on a server for many visitors: what NASA's terms say

### Takeaway
No NASA page found says outright that one account or token must not serve many people. But every relevant text ties EDL to identifying individual users for per-user metrics. User tokens are something users make "for themselves". The systems carry "authorized users only" and "Unauthorized use subject to prosecution" banners. EDL's only "Terms of Service" text covers how profile data is used. The only NASA-documented ways for a service to fetch on users' behalf are per-user: each user's own token or credentials, or an approved EDL app in a shared App Group. A shared-token setup should wait for written approval from Earthdata Support.

### Cited Findings
- Purpose of EDL: "For NASA's Earth Science Data and Information Systems (ESDIS) Project: to enable better management of EOSDIS through better understanding of end users. Earthdata Login does this by collecting data access metrics on users based on information provided by them in their profiles." — [Earthdata Login guidance §1](https://www.earthdata.nasa.gov/data/earthdata-login/guidance)
- Registration, guidance §2.1: "Registration in the EOSDIS context is a user identifying him or herself through a unique ID that allows for consistent tracking by ESDIS Metrics System (EMS) and other ESDIS systems of that user's data access across EOSDIS applications." — [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance)
- External apps, guidance §3.1: "Applications developed and/or deployed externally (outside of EOSDIS) need not themselves use Earthdata Login, however, they may be clients of Earthdata Login applications." — [Earthdata Login guidance](https://www.earthdata.nasa.gov/data/earthdata-login/guidance)
- User tokens: "…generate and manage User tokens for themselves … use them with compatible applications during the application authorization process. A user is allowed a maximum of two valid user tokens at any given time." — [User Token Creation and Management](https://urs.earthdata.nasa.gov/documentation/for_users/user_token)
- EDL's "Terms of Service", in full as found: "By using Earthdata Login, users acknowledge that all Earthdata Login applications running in any of the DAACs will have access to your profile information. This includes your username and email address, and other information you provide, but never your password. This information is used solely to help NASA better understand EOSDIS users and their research or other objectives for using EOSDIS data or related services. This information is never shared with any other organization. Information in user profiles complies with NASA's Web Privacy Policy." — [What Do I Need to Know About Earthdata Login?](https://urs.earthdata.nasa.gov/documentation/what_do_i_need_to_know); repeated on [NASA Earthdata: Earthdata Login](https://www.earthdata.nasa.gov/data/earthdata-login)
- Footer on EDL pages, including the registration form: "US Govt Property. Unauthorized use subject to prosecution. Use subject to monitoring per NPD2810." — [EDL registration form](https://urs.earthdata.nasa.gov/users/new)
- LP DAAC server banner: "This US Government computer is for authorized users only. By accessing this system you are consenting to complete monitoring with no expectation of privacy. Unauthorized access or use may subject you to disciplinary action and criminal prosecution." — [e4ftl01.cr.usgs.gov](https://e4ftl01.cr.usgs.gov/)
- The registration form's "Agreements" section has only an email-notification checkbox ("Please notify me via email with important information about EOSDIS science data products…") and a link to NASA's Web Privacy Policy. No rules-of-behaviour or account-sharing clause was found. — [EDL registration form](https://urs.earthdata.nasa.gov/users/new)
- The registration form's "User Type" choices are: Production User, Science Team, QA Testing User, Data Provider Internal User, Public User, **Application**. — [EDL registration form](https://urs.earthdata.nasa.gov/users/new). The guidance's profile description lists "user type (Production User, Science Team, QA Testing User, Data Provider Internal User, Public User)", without "Application". — [Earthdata Login guidance §2.5](https://www.earthdata.nasa.gov/data/earthdata-login/guidance)
- Earthdata Forum (unverified):
  - Search-engine snippets of the thread "Service account type user for Python earthaccess authentication?" quote a support reply: "There are service-type accounts for Earthdata login. If you go to your profile at urs.earthdata.nasa.gov/profile, you'll see an option under "User type" for converting a user type to a service account."
  - Another snippet suggests "a separate Earthdata login that you use just for programmatic access".
  - The thread URL returned 404, and on 2026-11-24 the forum front page read "Service is currently unavailable". The exact wording, the replier's role and the dates could not be checked.
  - Source: [forum thread p=23005](https://forum.earthdata.nasa.gov/viewtopic.php?p=23005); [forum front page](https://forum.earthdata.nasa.gov/)
- The data licence is not the limit:
  - "data provided from a NASA-led mission are licensed as Creative Commons Zero (CC0)". — [Data Use and Citation Guidance](https://www.earthdata.nasa.gov/engage/open-data-services-software-policies/data-use-guidance)
  - "NASA will enforce a principle of non-discriminatory data access so that all users will be treated equally." — [Data and Information Guidance](https://www.earthdata.nasa.gov/engage/open-data-services-software-policies/data-information-guidance)
- Contact: "To report problems, or to provide feedback or ask questions, send an email to earthdata-support@nasa.gov." — [What Do I Need to Know About Earthdata Login?](https://urs.earthdata.nasa.gov/documentation/what_do_i_need_to_know)

### Inferences
- A shared token would credit every visitor's download to the owner, which defeats EDL's stated per-user metrics purpose. Visitors would also reach systems marked "for authorized users only" without registering themselves. Possible results include the token being revoked or the account being suspended.
- One account also cannot scale tokens: it may hold only two valid user tokens at once.
- CC0 means data, once lawfully obtained, can be redistributed (for example derived previews, or copies kept for a user). The open question is the access path, meaning whose credentials fetch the file, not the data's licence. This matters for the "keep files per user in Firebase" idea, though storage itself is out of scope.
- Every unattended or server use in NASA's docs is a user running automation with their own credentials: user tokens, `.netrc` with curl or wget, earthaccess, or AppEEARS API tokens. The "Application" user type may be a service-account category, but no document says what it permits.
- Before any shared-token or proxy downloads, email earthdata-support@nasa.gov with:
  - a description of the site: a public research prototype that fetches single scenes on demand, with the expected volume;
  - whether a shared, "Application"-type or service account may fetch EMIT files for signed-in visitors;
  - whether the site could get an EDL application in LP DAAC's TEA App Group.

### Gaps
- No explicit NASA text was found on sharing one account or token among many people, on service accounts, or on a server fetching for third parties. Checked: the guidance, the "Terms of Service", the user-token page, the registration form, the FAQ and the developer portal. The integrator docs need sign-in, and the forum was down.
- No NASA staff answer could be verified, because the Earthdata Forum was unavailable on 2026-11-24.

## 5. Other NASA routes for one scene: Earthdata Search deep links, Data Pool, Earthdata Download, download scripts, AppEEARS, VISIONS / EMIT Open Data Portal

### Takeaway
- **Earthdata Search deep links** are the most direct handoff. Their keys are verified from Earthdata Search's source code.
- **VISIONS is the EMIT Open Data Portal** (JPL, built on MMGIS). It shows coverage, RGB mosaics and forecasts, and links scenes to LP DAAC downloads.
- **Earthdata Download** accepts download lists from "any application" through an `earthdata-download://` deep link.
- **AppEEARS** offers EMIT only as version 001 (point and area requests, with EDL login).
- **LP DAAC's on-premises Data Pool** has no EMIT data.

Every route leaves the EDL login to NASA's own pages or tools.

### Cited Findings
- **Earthdata Search routes:**
  - Its source (nasa/earthdata-search, `main`) defines `GRANULES: '/search/granules'`, `GRANULE_DETAILS: '/search/granules/granule-details'` and `COLLECTION_DETAILS: '/search/granules/collection-details'`. — [routes.ts](https://github.com/nasa/earthdata-search/blob/main/static/src/js/constants/routes.ts)
- **Earthdata Search URL keys:**
  - `focusedGranule: 'g'`, `keywordSearch: 'q'`, `pointSearch: 'sp'`, `boundingBoxSearch: 'sb'`, `polygonSearch: 'polygon'`, `lineSearch: 'line'`, `circleSearch: 'circle'`, `temporalSearch: 'qt'`, `overrideTemporalSearch: 'ot'`, and others. — [url.js](https://github.com/nasa/earthdata-search/blob/main/static/src/js/util/url/url.js)
  - "`pParameter` - focusedCollection!projectCollection1!projectCollection2". `pg[n]` holds "excluded granules and granule filters based on pParameter collections", for example `pg.v` (visible) and `x` (excluded). — [collectionsEncoders.js](https://github.com/nasa/earthdata-search/blob/main/static/src/js/util/url/collectionsEncoders.js)
  - Granule-name filter: `if (readableGranuleName) pg.id = encodeURIComponent(readableGranuleName.join('!'))`. Other filters are `pg.bo` (browse only), `pg.oo` (online only) and `pg.cc` (cloud cover). — [granuleFiltersEncoders.js](https://github.com/nasa/earthdata-search/blob/main/static/src/js/util/url/granuleFiltersEncoders.js)
- **Earthdata Search download page:** its tabs are "Download Files, AWS S3 Access, Download Script, and Browse Imagery." — [EMIT guide to Earthdata Search](https://github.com/nasa/EMIT-Data-Resources/blob/main/guides/Getting_EMIT_Data_using_EarthData_Search.md)
- **LP DAAC Data Pool:**
  - The root index of LP DAAC's on-premises Data Pool server lists no EMIT directory; the word "EMIT" appears 0 times. — [e4ftl01.cr.usgs.gov](https://e4ftl01.cr.usgs.gov/)
  - Every EMIT link in the UMM-G record points to `data.lpdaac.earthdatacloud.nasa.gov` or `s3://`, meaning Earthdata Cloud. — [CMR granule record](https://cmr.earthdata.nasa.gov/search/granules.umm_json?concept_id=G4386615006-LPCLOUD)
- **LP DAAC website move:**
  - The old product URL `https://lpdaac.usgs.gov/products/emitl2arflv002/` now redirects to `https://www.earthdata.nasa.gov/centers/lp-daac`.
  - The EMIT L2A RFL v002 product page now lives in the Earthdata catalog. That page lists "Earthdata Search" and "Application for Extracting and Exploring Analysis Ready Samples (AppEEARS)" as tools.
  - Source: [Earthdata catalog: EMITL2ARFL v002](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-002)
- **Earthdata Download overview:** "Earthdata Download (EDD) is an Electron Application designed to download large amounts of granules from Earthdata Search. However, it has been designed to accept a set of download links from any application. This documentation will provide the details necessary to send a list of download links to Earthdata Download." — [Earthdata Download docs README](https://github.com/nasa/earthdata-download/blob/main/docs/README.md)
- **Earthdata Download deep link:**
  - Example: `earthdata-download://startDownload?getLinks=<URL-encoded links endpoint>&downloadId=shortName_versionId&clientId=…&token=Bearer …`.
  - `downloadId` is required; suggested value "`<short name>_<version>`".
  - `getLinks` is required: "a URL that Earthdata Download will use to fetch the links it needs to download".
  - `authUrl` is optional: "a URL where Earthdata Download can send the user to login with Earthdata Login. After logging in the user needs to be redirected to the Authentication callback."
  - `eulaRedirectUrl` is optional.
  - `token` is optional: "A token to be passed in the `getLinks` request. Value will be added to the `Authorization` header."
  - `clientId` is optional.
  - Source: [USE_EDD.md](https://github.com/nasa/earthdata-download/blob/main/docs/USE_EDD.md)
- **Earthdata Download sign-in:**
  - "When Earthdata Download tries to download a file and is redirected to an Earthdata Login login page, it will instead open an external browser and navigate to the `authUrl` provided…"
  - "The authUrl in the startDownload deep link must include the `eddRedirect` query paramter with the value `earthdata-download://authCallback`."
  - The callback is `earthdata-download://authCallback?token=…&fileId=…`.
  - Source: [EDL_AUTH.md](https://github.com/nasa/earthdata-download/blob/main/docs/EDL_AUTH.md); [USE_EDD.md](https://github.com/nasa/earthdata-download/blob/main/docs/USE_EDD.md)
- **Earthdata Download links endpoint:** "The first request Earthdata Download sends will append `&pageNum=1` to the `getLinks` URL. If your response includes a `cursor` value, subsequent requests will append `&cursor=<cursor value>`…" The response must match `getLinksSchema.json`. — [GET_LINKS.md](https://github.com/nasa/earthdata-download/blob/main/docs/GET_LINKS.md)
- **Earthdata Download release date (unverified):** a NASA news article on Earthdata Download appeared in search results, with a snippet saying it launched in July 2024. It was not fetched. — [Earthdata Download simplifies large data requests](https://earthdata.nasa.gov/news/earthdata-download-simplifies-large-data-requests)
- **Download scripts:**
  - Earthdata Search offers a "Download Script" tab. — [EMIT guide to Earthdata Search](https://github.com/nasa/EMIT-Data-Resources/blob/main/guides/Getting_EMIT_Data_using_EarthData_Search.md)
  - EDL's own Python user-token example says: "# If you are seeing 429 (rate limit), we suggest adding retry logic to the script." — [EDL Python user token script](https://urs.earthdata.nasa.gov/documentation/for_users/data_access/python_user_token_script)
  - EDL answers non-browser clients with an HTTP Basic challenge (live test in section 2), which curl or wget with `.netrc` rely on. — [EDL authorize endpoint](https://urs.earthdata.nasa.gov/oauth/authorize?client_id=FtSFfbOeuxDcdf4px-elGw&response_type=code&redirect_uri=https://data.lpdaac.earthdatacloud.nasa.gov/login)
  - The EMIT-Data-Resources README lists "How to find and access EMIT data": "Use the `earthaccess` Python library to find and download or stream EMIT data". It also lists "How to use Direct S3 Access with EMIT": "Use S3 from inside AWS us-west2 to access EMIT Data". — [EMIT-Data-Resources README](https://github.com/nasa/EMIT-Data-Resources)
- **AppEEARS product list (live API):**
  - EMIT products: `EMIT_L1B_RAD.001`, `EMIT_L1B_OBS.001`, `EMIT_L2A_RFL.001`, `EMIT_L2A_RFLUNCERT.001`, `EMIT_L2A_MASK.001`, `EMIT_L2B_MIN.001`, `EMIT_L2B_MINUNCERT.001`.
  - `EMIT_L2A_RFL.001` is "Estimated Surface Reflectance", with `TemporalExtentStart` 2022-08-09, `TemporalExtentEnd` "Present" and DOI 10.5067/EMIT/EMITL2ARFL.001.
  - There is no version 002 of any EMIT product.
  - Source: [AppEEARS product API](https://appeears.earthdatacloud.nasa.gov/api/product)
- **AppEEARS release 3.47 (April 11, 2024, older than 2025):**
  - It added "EMIT L1B At-Sensor Calibrated Radiance and Geolocation Data (EMITL1BRAD v001)" and "EMIT L2A Estimated Surface Reflectance and Uncertainty and Masks (EMITL2ARFL v001)".
  - "Note, while these products will be available for point and area requests via AppEEARS, results will only be available for download. At this time, the AppEEARS user interface does not support visualizing and exploring of results containing EMIT variables, but this feature will be added in the future."
  - Source: [AppEEARS 3.47 release note](https://www.earthdata.nasa.gov/data/alerts-outages/appeears-version-3-47-released-adding-emit-radiance-reflectance-data-products)
- **AppEEARS later note:** a note titled "EMIT point sample visualizations now available in AppEEARS" appeared in search results. It was not fetched, and its date is unknown. — [AppEEARS EMIT point visualizations](https://www.earthdata.nasa.gov/data/alerts-outages/emit-point-sample-visualizations-now-available-appeears)
- **AppEEARS API on EMIT:**
  - "If EMIT v1 data are selected, additionalOptions.orthorectify can be set to true to apply orthorectification."
  - "If EMIT v1 data are selected, the file_type must be one of netcdf4 or envi."
  - Sign-in uses the user's EDL username and password, which return a Bearer token that lasts about 48 hours.
  - Source: [AppEEARS API docs](https://appeears.earthdatacloud.nasa.gov/api/)
- **VISIONS / EMIT Open Data Portal:**
  - The page title is "Coverage and Forecasts | EMIT Open Data Portal", with the heading "VISIONS: The EMIT Open Data Portal".
  - "This portal shows EMIT data coverage to-date and forecasts of future acquisitions (updated daily). Each scene contains links to data available for download from the LP DAAC."
  - "Coverage - A layer showing approximate tracks for all EMIT data collected to date. Click on tiles and use the information tool to get details about each scene. When a tile is selected, a download link will appear on the top of the screen, which will redirect you to the LP DAAC for direct access of the data."
  - "RGB Mosaic - Visible wavelengths from the calibrated EMIT radiance. … each scene is scaled independently to highlight surface features."
  - "Can I download the data? Absolutely! EMIT data are hosted on the LP DAAC, and currently radiance and reflectance data are available to download. If you click on a coverage tile in the portal, a download link will appear that will redirect you to download the selected tile. You can also search for data using Earthdata Search."
  - "…we call VISIONS: the VSWIR Imaging Spectroscopy Interface for Open Science", built on MMGIS.
  - Source: [VISIONS: Coverage and Forecasts](https://earth.jpl.nasa.gov/emit/data/data-portal/coverage-and-forecasts/)
- **VISIONS forecast cadence:** the same page says "updated daily" in one place and "Forecasts are updated weekly, usually by Wednesday morning, and extend for two weeks." in another. — [VISIONS: Coverage and Forecasts](https://earth.jpl.nasa.gov/emit/data/data-portal/coverage-and-forecasts/)
- **VISIONS map embed:** the page embeds the map as `<iframe … src='/emit/emit-mmgis-lb/?mission=EMIT'>`, which is `https://earth.jpl.nasa.gov/emit/emit-mmgis-lb/?mission=EMIT`. — [VISIONS page HTML](https://earth.jpl.nasa.gov/emit/data/data-portal/coverage-and-forecasts/)
- **MMGIS deep-link parameters:** `mission=`, `site=`, `mapLon=`, `mapLat=`, `mapZoom=` (each of the last three depends on the other two), `globeLon=`, and others. — [MMGIS Deep_Linking.md](https://github.com/NASA-AMMOS/MMGIS/blob/development/docs/pages/Miscellaneous/Deep_Linking/Deep_Linking.md)
- **VISIONS in the EMIT-Data-Resources README:** "VISIONS Open Data Portal - Learn about current and forecasted EMIT coverage". — [EMIT-Data-Resources README](https://github.com/nasa/EMIT-Data-Resources)

### Inferences
URL patterns for one scene, using the v002 sample scene:

| Route | URL pattern | Login and approvals | How sure |
|---|---|---|---|
| Earthdata Search, the scene in its collection | `https://search.earthdata.nasa.gov/search/granules?p=C4079844428-LPCLOUD&pg[0][id]=EMIT_L2A_RFL_002_20240325T223352`. For v001: `p=C2408750690-LPCLOUD` and `EMIT_L2A_RFL_001_…`. Brackets may need to be percent-encoded. | The user signs in to Earthdata Search with their own EDL account to download. | Keys and route are from the source code; not opened in a browser. |
| Earthdata Search, granule details | `https://search.earthdata.nasa.gov/search/granules/granule-details?p=C4079844428-LPCLOUD&g=G4386615006-LPCLOUD` | Same | Same |
| Earthdata Search, area and time | Add `sp=<lon>,<lat>` or `circle=<lon>,<lat>,<radius m>`, plus `qt=<start>,<end>` | Same | Key names verified. The value formats are assumed to follow CMR's lon,lat order and are unverified. |
| Direct file link | `https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-protected/EMITL2ARFL.002/<GranuleUR>/<GranuleUR>.nc` | EDL sign-in in the browser; sometimes a first-time app authorization | The URL comes from UMM-G, and the redirect was observed. |
| VISIONS centred on a place | `https://earth.jpl.nasa.gov/emit/emit-mmgis-lb/?mission=EMIT&mapLon=<lon>&mapLat=<lat>&mapZoom=<z>` | None to view. Downloads go to LP DAAC and EDL. | The parameters are generic MMGIS ones and were not tested on EMIT's deployment. No per-scene link pattern was found. |
| Earthdata Download | `earthdata-download://startDownload?getLinks=<site endpoint>&downloadId=EMITL2ARFL_002` | The user installs EDD. The site must host a `getLinks` endpoint. Signing in needs an `authUrl` flow that ends by handing EDD an EDL token. | Documented. Unclear whether a site without its own EDL application can complete the sign-in. |
| Download script | A site-generated list of https URLs, or Earthdata Search's "Download Script" | The user's own EDL credentials (`.netrc` or a token), with the user running the script | Standard practice |
| AppEEARS | No per-scene link. Point or area requests by UI or API, for v001 only. | The user's own EDL sign-in | API checked live |
| LP DAAC Data Pool | None. EMIT is not there. | Not applicable | Root index checked |

- AppEEARS has only v001. If v001 stopped getting new scenes on 2026-08-31 (from the project's 2026-11-23 CMR check, not re-checked here), AppEEARS cannot serve newer EMIT scenes until it adds v002.
- All of these routes keep EDL sign-in on NASA's side. None needs the site to hold credentials. That makes them compatible with the per-user rules in section 4.

### Gaps
- No Earthdata Search link was opened in a browser, and the value encodings for `sp`, `circle`, `qt` and `polygon` are not confirmed.
- No documented per-scene deep link into VISIONS was found. MMGIS supports layer and feature parameters in general, but EMIT's configuration is unknown.
- It is undocumented whether a third-party site can use Earthdata Download's `authUrl` without its own EDL application.
- No timeline was found for AppEEARS adding EMIT v002.
- The Earthdata Download launch date (July 2024) comes only from a search snippet.
- The Earthdata tools page "LP DAAC2Disk" appeared in search results ([LP DAAC2Disk](https://www.earthdata.nasa.gov/data/tools/lp-daac2disk)). It was not checked for EMIT support.
- Whether VISIONS may be embedded in another site's iframe was not checked.

## 6. Rate limits and fair-use rules for CMR and the data servers

### Takeaway
CMR publishes paging limits and a throttling policy (HTTP 429 plus `Retry-After`), and asks clients to send a `Client-Id`. The data servers publish no numbers. The only NASA guidance found is to add retry logic when a 429 appears. The Earthdata Forum threads on LP DAAC rate limits could not be read because the forum was down.

### Cited Findings
- CMR on `Client-Id`: "Client-Id - Indicates a name for the "client" using the CMR API. A client can be either a person's name, organization's name, or the name of the script/process making the request. Specifying this header helps Operations monitor query performance per client. This field can also make it easier for the Operations team to identify your requests if you contact them for assistance." — [CMR Search API docs](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
- CMR "Moderating Client Request Traffic": "In order to provide robust availability and performance for all clients of the service, CMR Search deploys a set of rate throttling rules for request traffic. These rules are defined to target specific request signatures, throttling the allowed rate of these searches in an effort to prevent overall degradation of system performance and availability. If a client request should exceed one of these rate throttling rules, the request will be rejected and a 429 error status returned to the client along with a retry-after header value. The suggested practice for any CMR Search client is to honor the retry-after header value and delay accordingly before re-issuing the failed request and continuing with its CMR Search processing." — [CMR Search API docs](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
- CMR paging:
  - "page_size - Number of results per page - default is 10, max is 2000."
  - "page_num - The page number to return. (deprecated)"
  - "You can not page past the 1 millionth item. Please contact the CMR Team at cmr-support@nasa.gov if you need to retrieve items in excess of 1 million from the CMR. Additionally granule queries which do not target a set of collections are limited to paging up to the 10,000th item."
  - "Search After supersedes scrolling … It is supported through the CMR-Search-After header. Search After is primarily intended to support harvesting of metadata."
  - "NOTE: Deep paging is being deprecated in favor of Search After."
  - Source: [CMR Search API docs](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
- CMR timeout: "the CMR has an internal query timeout of 170 seconds - any query taking longer will time out and a subset of the total hit results will be returned instead of an error. The response for queries that time out will include the CMR-Time-Out header set to true." The exposed-headers list names it `CMR-Timed-Out`, a small inconsistency within NASA's own material. — [CMR Search API docs](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
- Live test: a normal CMR response carried no rate-limit headers, only `CMR-Hits`, `CMR-Took`, `CMR-Request-Id` and `CMR-Search-After`. — [CMR query](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=1)
- Data downloads: "# If you are seeing 429 (rate limit), we suggest adding retry logic to the script." — [EDL Python user token script](https://urs.earthdata.nasa.gov/documentation/for_users/data_access/python_user_token_script)
- TEA, for services: "Processing a shared token is temporally expensive. After the initial request, subsequent Service->TEA data requests should reuse cookies." — [TEA docs: Configuration](https://tea-docs.asf.alaska.edu/configuration/)
- Token limits: at most two valid EDL user tokens per user, each lasting 60 days ([User Token Creation and Management](https://urs.earthdata.nasa.gov/documentation/for_users/user_token)). AppEEARS API tokens last about 48 hours ([AppEEARS API docs](https://appeears.earthdatacloud.nasa.gov/api/)).
- Earthdata Forum (unverified, forum down on 2026-11-24):
  - Search results show threads titled "Rate limit specifications for LP DAAC" (p=13610) and "Possible rate limiting or throttling on LP DAAC HTTPS downloads when accessing HLS COGs in parallel" (p=24762). Their content could not be retrieved.
  - A snippet from another thread says "with the exception of data stored in the cloud, we have a limit of 15 concurrent connections from the same IP". Its DAAC, author and date are unknown.
  - Source: [forum p=13610](https://forum.earthdata.nasa.gov/viewtopic.php?p=13610); [forum p=24762](https://forum.earthdata.nasa.gov/viewtopic.php?p=24762)

### Inferences
- What the backend should do with CMR:
  - Keep sending a `Client-Id`. The project's generic `emit-search-backend` meets the doc's description of "the name of the script/process".
  - Keep `page_size` at or under 2000; the project uses 100.
  - Use `CMR-Search-After` for deep paging.
  - Honour `Retry-After` on a 429.
- For data files, back off exponentially on 429 and 503 responses and limit parallel range requests per user. No quotas are published.
- Browsers could call CMR directly (`Access-Control-Allow-Origin: *`, and `Client-Id` is an allowed custom CORS request header). That would spread CMR load across users' IP addresses instead of the backend's.

### Gaps
- No published numbers were found for CMR's throttles or for LP DAAC, TEA or CloudFront download limits. The forum threads that might contain numbers were unavailable.
- No Earthdata Cloud egress quota or fair-use policy for downloads was found.
