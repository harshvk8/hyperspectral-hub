# Where EMIT data that the site's users ask for should be downloaded and kept (as of 2026-11-24)

Conventions: I fetched every web page on 2026-11-24. "No page date" means the page shows no last-updated date. Earthdata pages show a site-wide footer, "Site last Updated: Nov. 23, 2026". That footer is not a per-page revision date. "Search snippet" means the fact came from a search-result summary and I did not open the page. "Assignment check" means a fact the coordinator verified on 2026-11-23. Prices are in USD. Google's pages mix GB and GiB, so the cost sums below treat them as equal; the gap between them is about 7%.

## 1. Cloud Storage for Firebase today: plan, no-cost quotas, prices, file size, server uploads, and the 20 users × 5 files × 2.5 GB cost

### Takeaway
Since 3 February 2026, every Cloud Storage for Firebase bucket needs the pay-as-you-go Blaze plan with a linked billing account. This includes the default bucket. On Spark, Storage calls fail with 402 or 403. On Blaze, a new-style `*.firebasestorage.app` bucket in us-central1, us-west1 or us-east1 includes 5 GB-months of storage and 100 GB of downloads per month at no cost. Beyond that, storage costs about $0.020/GiB-month and downloads cost $0.12/GiB. One object can be up to 5 TiB, and a server can upload 2.5 GB files with the Admin SDK (the Google Cloud Storage client) using resumable uploads. Under reading (a), storing the files themselves, the 250 GB case costs about **$4.90/month to keep plus about $18 to download each file once**, so about $23 in the first month. In a bucket outside the free-tier regions it costs about $6.50/month plus $30. It never fits in the free tier.

### Cited Findings
**Plan rules and the default-bucket changes**
- Default buckets created after September 2024 are named `PROJECT_ID.firebasestorage.app`. Older ones keep `PROJECT_ID.appspot.com`. — [Firebase FAQ: Storage changes announced Sept 2024](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024) (no page date)
- Since October 30, 2024, provisioning a default bucket no longer sets the location of the project's default Google Cloud resources. `projects.defaultBucket.create` requires Blaze, and Terraform cannot provision the default bucket. — [Firebase FAQ](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024)
- On **February 3, 2026**, Blaze became required "for using Cloud Storage and maintaining access to `PROJECT_ID.appspot.com` buckets". Spark projects have no access to any Cloud Storage bucket, including default buckets. API calls return 402 or 403, and the consoles stop showing the bucket. — [Firebase FAQ](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024)
- Data already in a Spark project's bucket stays there but can't be reached until the project upgrades. Upgrading needs the Owner role and a linked Cloud Billing account, and needs no data move or code change. Firebase recommends budget alerts. — [Firebase FAQ](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024)
- "Using Cloud Storage for Firebase requires the pay-as-you-go Blaze plan." — [Firebase Admin SDK: Cloud Storage](https://firebase.google.com/docs/storage/admin/start) (no page date)

**No-cost quotas and prices**
- **Legacy `*.appspot.com` buckets:** at no cost, 5 GB stored, 1 GB downloaded per day, 20K uploads per day and 50K downloads per day. Blaze rates are $0.026/GB stored, $0.12/GB downloaded, $0.05 per 10K uploads and $0.004 per 10K downloads, billed as App Engine usage. — [Firebase pricing](https://firebase.google.com/pricing) (no page date)
- **`*.firebasestorage.app` and additional buckets:** Spark is "Not applicable". On Blaze, 5 GB-months stored, 100 GB/month downloaded, 5K uploads/month and 50K downloads/month are free, only for buckets in us-central1, us-west1 and us-east1. Beyond that, Cloud Storage pricing applies. A footnote says no-cost limits "are enforced daily and refreshed at midnight". — [Firebase pricing](https://firebase.google.com/pricing)
- **Google Cloud Always Free, Cloud Storage:** 5 GB-months of regional storage per month, combined across us-east1, us-west1 and us-central1. Also 5,000 Class A operations, 50,000 Class B operations, and 100 GB per month of outbound transfer from North America to all destinations except China and Australia. Google can change the offer with 30 days' notice. — [Google Cloud Free Tier](https://docs.cloud.google.com/free/docs/free-cloud-features) (no page date)
- The separate Google Cloud Free Trial gives $300 of credit for 90 days. — [Google Cloud Free Tier](https://docs.cloud.google.com/free/docs/free-cloud-features)
- **Standard storage:** $0.000027397/GiB-hour, which is about **$0.020/GiB-month**, in single regions including us-central1, us-west1 and us-east1. The US multi-region is $0.000035616/GiB-hour, about **$0.026/GiB-month**. Standard storage has no minimum storage duration. — [Cloud Storage pricing](https://cloud.google.com/storage/pricing) (no page date; it cites price changes effective 1 Oct 2022 and 1 Apr 2023, both older than 2025)
- **Operations** (single region, flat namespace): Class A $0.005 per 1,000 and Class B $0.0004 per 1,000. — [Cloud Storage pricing](https://cloud.google.com/storage/pricing)
- **Internet egress** (worldwide destinations except Asia and Australia): **$0.12/GiB** in the first tier. As read, the page lists 0–10 TiB at $0.12, 10–150 TiB at $0.11 and 150 TiB or more at $0.08. **Data transfer in (ingress) is free.** — [Cloud Storage pricing](https://cloud.google.com/storage/pricing)

**Maximum file size and server-side uploads**
- The maximum object size is **5 TiB** "regardless of write method", including resumable and multipart uploads. A resumable upload session must finish within **7 days** of starting. The same object name can be written at most once per second. XML multipart uploads allow up to 10,000 parts of 5 MiB to 5 GiB each. — [Cloud Storage quotas & limits](https://docs.cloud.google.com/storage/quotas)
- Admin SDK bucket references are Google Cloud Storage client-library objects. They are "already authenticated with the credentials used to initialize your Firebase app" (a service account). The page has examples in Node.js, Java, Python and Go and links to Google's upload and download guides. — [Firebase Admin SDK: Cloud Storage](https://firebase.google.com/docs/storage/admin/start)
- Admin SDK `getDownloadURL` (Node.js, `firebase-admin/storage`) makes a URL that does not expire, and anyone with the URL can fetch the file. — [Firebase Admin SDK: Cloud Storage](https://firebase.google.com/docs/storage/admin/start)
- **V4 signed URLs** last at most 604,800 s (7 days). "Anyone in possession of the signed URL can use it while it's active, regardless of whether they have a valid account." Access ends when the URL expires or the signing key is rotated. Signed URLs work only with XML API endpoints. In a resumable upload, the session URI acts as the auth token after the first POST. — [Cloud Storage signed URLs](https://docs.cloud.google.com/storage/docs/access-control/signed-urls)
- **Web SDK downloads:** `getDownloadURL()`, `getBytes()` and `getBlob()` (SDK 9.5 or later; `getBlob` only in browsers, `getStream` only in Node.js). "To download data directly in the browser, you must configure your Cloud Storage bucket for cross-origin access (CORS)", for example with `gsutil cors set cors.json gs://<bucket>`. — [Firebase: download files on Web](https://firebase.google.com/docs/storage/web/download-files) (no page date)
- Google Cloud Storage API requests "use Google Cloud Storage access control options" rather than Firebase Authentication and Security Rules. Lifecycle rules apply to every file in a bucket, so use separate buckets when retention differs. Buckets start with limited input/output capacity, so request rates should ramp up gradually. — [Firebase: integrate with Google Cloud](https://firebase.google.com/docs/storage/gcp-integration) (no page date)

**The site's current Firebase setup and EMIT file sizes**
- The front end depends on `firebase` ^13.4.0 and imports only `firebase/app` and `firebase/auth`. Its Firebase config has `apiKey`, `authDomain`, `projectId` and `appId`, and no `storageBucket`. — [frontend/package.json](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/package.json); [frontend/src/services/auth.ts](/Users/harshvardhan/Desktop/Projects/hyperspectral-hub/frontend/src/services/auth.ts)
- The CMR collection records give netCDF-4 AverageFileSize as **3.7 GB (v001) and 3.8 GB (v002)**, and the total v001 collection size as 837.5 TB. — [CMR collections.umm_json for EMITL2ARFL/LPCLOUD](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD)
- Each v002 granule has two files: reflectance (`EMIT_L2A_RFL`) and reflectance uncertainty (`EMIT_L2A_RFLUNCERT`). The mask variables moved to the separate EMITL2AMASK Version 3 product. — [Earthdata catalog: EMITL2ARFL v002](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-002)
- An EMIT L2A RFL v002 data file is about 2.5 GB, with 285 bands from 380 to 2500 nm and 60 m pixels. — assignment check (2026-11-23)

### Inferences
- **Cost of reading (a), 20 users × 5 files × 2.5 GB = 250 GB**, in a `firebasestorage.app` bucket in us-central1, us-west1 or us-east1:
  - Storage: (250 − 5 free) × $0.020 = **$4.90/month**.
  - Downloading each file once: (250 − 100 free) × $0.12 = **$18.00**.
  - About 100 uploads and 100 downloads stay inside the free operations.
  - Total: **about $22.90 in the first month**, then $4.90/month while the files sit unused. Each further full round of downloads in a month costs up to $30, because the free 100 GB is already used.
  - If "2.5 GB" means decimal gigabytes (232.8 GiB), the figures drop to about $4.56 and $15.94.
- **The same 250 GB in other bucket types:**
  - US multi-region bucket (no Always Free tier): 250 × $0.026 = $6.50/month, plus 250 × $0.12 = $30 for one download each, so $36.50 in the first month.
  - Legacy appspot.com bucket: (250 − 5) × $0.026 = $6.37/month, plus about (250 − 30) × $0.12 = $26.40 if the downloads spread over 30 days at 1 GB/day free.
- If the site stored whole v002 granules (reflectance and uncertainty, about 3.8 GB each by CMR's average), 100 files would be about 380 GB. That costs about $7.50/month to store, plus (380 − 100) × $0.12 = $33.60 for one download each. CMR's averages are larger than the 2.5 GB reflectance file, which suggests they count every file in a granule.
- Reading (a) cannot run on Spark at all. It costs little but never $0 at this scale, and it needs a billing account. Before creating the bucket, the owner should pick us-central1, us-west1 or us-east1. Otherwise the free tier does not apply.
- A server can upload the files: Python `firebase_admin.storage.bucket()` returns a google-cloud-storage bucket, and a resumable upload of a 2.5 GB object is far under the 5 TiB and 7-day limits.
- To hand a 2.5 GB file to a signed-in user, give the browser a URL rather than load the file through the SDK. `getBlob` and `getBytes` load the whole file into memory, so the docs give no size limit, but in practice they don't suit files this big. The URL can be a short-lived V4 signed URL made by the back end after it checks the user's Firebase ID token, or a Firebase download URL. Either way, anyone holding the URL can download the file. A Firebase download URL never expires, so a short-lived signed URL keeps tighter control.
- Using Storage from the web app would need two additions: `storageBucket` in the Firebase config and the `firebase/storage` module. The browser would also need CORS on the bucket for SDK downloads.

### Gaps
- The FAQ gives only 3 February 2026 as the Blaze deadline. I did not check whether that replaced an earlier announced date.
- None of the Google and Firebase pricing and limits pages shows a last-updated date. The egress tier boundaries as read (0–10 TiB) may differ from older tables, but only the first tier ($0.12) matters at this scale.
- I did not check whether every chunk of a resumable upload counts as a separate Class A operation. At $0.005 per 1,000, this doesn't change the totals.
- I did not fetch the location choices offered when creating the default Firebase bucket.

## 2. Enforcing and listing "a limited number per user"

### Takeaway
Storage Security Rules can do three things:
- confine each user to `users/{uid}/…`
- cap file size and type
- read up to two Firestore documents

But they cannot count a user's files. And they do not govern server-side uploads, because the Admin SDK goes through the Google Cloud Storage API and its IAM. So the limit is best kept as a count in a per-user Firestore document that only the back end writes. The back end verifies the user's Firebase ID token, then checks and increments the count in a transaction before it fetches or stores anything. Under reading (b), storing only a per-user record, Firestore alone is enough. It works on the no-cost Spark plan, and its free quota is 1 GiB stored, 50K reads, 20K writes and 20K deletes per day, and 10 GiB/month outbound. That is thousands of times what 20 users with 5 saved scenes each need.

### Cited Findings
**Cloud Storage Security Rules**
- Owner-path example: `match /users/{userId}/profilePicture.png { allow read; allow write: if request.auth.uid == userId; }`. — [Storage rules: conditions](https://firebase.google.com/docs/storage/security/rules-conditions) (no page date)
- Size and type limits: `allow write: if request.resource.size < 5 * 1024 * 1024 && request.resource.contentType.matches('image/.*');` — [Storage rules: conditions](https://firebase.google.com/docs/storage/security/rules-conditions)
- `firestore.get()` and `firestore.exists()` take fully specified paths with variables written as `$(var)`. They can only reach the **default** Firestore database. Their reads count toward Firestore quota and billing. "No more than two Firestore documents may be accessed in a single Rules evaluation." The console or CLI asks you to turn on cross-service permissions. — [Storage rules: conditions](https://firebase.google.com/docs/storage/security/rules-conditions)
- Rule functions cannot contain loops, and Firestore documents are the only outside data rules can read. So a rule cannot count a user's files. — [Storage rules: conditions](https://firebase.google.com/docs/storage/security/rules-conditions)
- When a user is signed in, `request.auth.uid` holds their unique ID. Otherwise `request.auth` is null. — [Storage Security Rules overview](https://firebase.google.com/docs/storage/security)
- Listing: the Web SDK's `list()` and `listAll()` need `rules_version = '2'`. Under rules version 1 they fail with "Listing objects in a bucket is disallowed". In version 2, `allow read` covers both `get` and `list`. `listAll()` holds all results in memory and suits small folders. `list()` pages with `maxResults` and `pageToken` and returns item and prefix references. — [Firebase: list files on Web](https://firebase.google.com/docs/storage/web/list-files)
- Google Cloud Storage API requests use Google Cloud Storage access control rather than Firebase Security Rules. — [Firebase: integrate with Google Cloud](https://firebase.google.com/docs/storage/gcp-integration)

**Cloud Firestore rules, quotas and limits**
- Per-user documents: `match /users/{userId} { allow read, update, delete: if request.auth != null && request.auth.uid == userId; allow create: if request.auth != null; }`. `get()`, `exists()` and `getAfter()` let rules check other documents. `getAfter()` returns a document's state after a batch or transaction but before it commits. — [Firestore rules: conditions](https://firebase.google.com/docs/firestore/security/rules-conditions)
- Document access calls are limited:
  - 10 for single-document requests and queries.
  - 20 for multi-document reads, transactions and batched writes.
  - Going over gives a permission-denied error.
  - Each call is billed as a read, even when the request is rejected.

  — [Firestore rules: conditions](https://firebase.google.com/docs/firestore/security/rules-conditions)
- "Server client libraries bypass all Cloud Firestore Security Rules" and authenticate with Application Default Credentials. — [Firestore rules: conditions](https://firebase.google.com/docs/firestore/security/rules-conditions)
- **Free quota:**
  - 1 GiB stored.
  - **50,000 reads, 20,000 writes and 20,000 deletes per day.**
  - 10 GiB outbound per month.
  - "Exactly one free database per project".
  - Quotas reset around midnight Pacific time.
  - TTL deletes, point-in-time recovery, backups, restores and clones need billing.

  — [Firestore quotas](https://firebase.google.com/docs/firestore/quotas) (no page date)
- **Limits:** a document can be 1 MiB (1,048,576 bytes) and a field value 1 MiB minus 89 bytes. An API request can be 10 MiB, a transaction can last 270 s, and a document can have 40,000 index entries. — [Firestore quotas](https://firebase.google.com/docs/firestore/quotas)
- The Spark column of the pricing page lists Firestore **Standard edition** at 1 GiB, 10 GiB/month egress, 20K writes/day, 50K reads/day and 20K deletes/day. Enterprise edition is 1 GiB, 10 GiB/month, 40K write units/day, 50K read units/day and 50K real-time update units/day. Blaze gives the same free amounts and then Google Cloud prices. — [Firebase pricing](https://firebase.google.com/pricing)
- Firebase Authentication costs nothing up to 50K monthly active users on both Spark and Blaze. — [Firebase pricing](https://firebase.google.com/pricing)

**A check in the back end**
- The web client calls `getIdToken()` and sends the token over HTTPS. Python `auth.verify_id_token(id_token)` checks the token's format, expiry and signature, and returns the decoded token, which holds the `uid`. It needs a service account (a project ID). It "does not check whether or not the token has been revoked"; that check is a separate step. — [Firebase: verify ID tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens)

### Inferences
- **How each enforcement option works:**
  - Storage Security Rules alone cannot enforce the limit under reading (a). The server writes files through the Admin SDK, which goes through the Google Cloud Storage API, and rules don't apply there. Rules can't count files either.
  - The working pattern is for the back end to verify the ID token and run a Firestore transaction that checks `users/{uid}.fileCount < 5` and then increments it. Only then does it fetch from NASA and upload to `users/{uid}/…`.
  - Under that pattern, Storage rules only guard users' own reads: `match /users/{uid}/{file=**} { allow read: if request.auth != null && request.auth.uid == uid; allow write: if false; }`.
  - Firestore rules can make the count document read-only to clients, because the Admin SDK bypasses rules.
  - The two-document `firestore.get()` limit matters only if browsers upload their own small clips.
- **Listing the files back in the site:**
  - Under reading (a), the site can list `users/{uid}/` with `list()` or `listAll()` (rules version 2).
  - A Firestore record per file is more useful. It can hold the scene ID, date, version, outline, preview URL, size and stored path, sorts easily, and survives if the file is deleted.
- **Reading (b), records only:**
  - Use `users/{uid}` for the counts or quota, and `users/{uid}/saved/{granuleId}` with the CMR granule ID, version, date, outline, public preview URL and NASA data link.
  - 20 users × 5 documents × about 1–2 KB is about 0.1–0.2 MB stored.
  - Even 1,000 page views a day × about 6 reads is 6,000 reads a day, 12% of the free 50K.
  - Writes are a handful a day. That is **$0, on Spark, with no billing account.**
- A download history or count works the same way. One document per download event, or a counter field, would stay far below 20K writes a day.
- A rules-only version is possible: a batched write adds a saved-scene document and increments the count, and the rule uses `getAfter()` to require count ≤ 5. The Firestore page shows no counter example, so this design is mine.
- **Additions this would need:** the `firebase/firestore` module in the front end, and `firebase-admin` plus a service account in the FastAPI back end. Under reading (a), add `firebase/storage` as well. The repository has none of these today.

### Gaps
- The quotas page does not give a writes-per-second limit for a single document. At this scale it does not matter.
- I did not check whether Storage list calls are billed as Class A operations.
- That the Admin SDK bypasses **Storage** rules is my conclusion from two statements: Admin SDK buckets are Google Cloud Storage client objects, and Google Cloud Storage API requests use Google Cloud Storage access control. I found no single Firebase sentence that says so for Storage. The Firestore docs do say it for Firestore.

## 3. Moving 2.5 GB from NASA into Firebase: time, cost, where the back end can run, and NASA's advice on AWS us-west-2

### Takeaway
The transfer costs nothing at either end: NASA charges users no egress, and Cloud Storage ingress is free. From a cloud server it should take from tens of seconds to a few minutes, but I found no published LP DAAC throughput figures. Where the back end can run:
- **Cloud Run** fits if it streams the file instead of writing it to memory: 60-minute requests, 32 GiB memory, a disk that lives in memory, and free compute of 180,000 vCPU-seconds and 360,000 GiB-seconds per month. **Cloud Run jobs** allow 7 days per task.
- **2nd-gen HTTP Cloud Run functions** (60 min) fit.
- **1st-gen and event-driven functions** (540 s) are tight.
- A **free e2-micro VM** has only 30 GB of disk and 1 GB of free egress.

NASA steers heavy processing to AWS us-west-2. There, direct S3 reads are free and 1-hour read-only credentials work only in that region. But sending whole files from AWS to Firebase adds AWS internet egress of about $0.09/GB after 100 GB/month free.

### Cited Findings
**Cost of the transfer**
- "Data egress is free to users." EOSDIS and NASA pay for the storage and services they use, and ESDIS uses AWS special pricing. ESDIS "manages egress traffic", has a traffic-shaping measure "in case egress exceeds expectations", and uses "custom egress management" based on demand and budget. The article mentions no per-user limits. — [Earthdata: Cloud Data Egress, How EOSDIS Supports User Needs](https://www.earthdata.nasa.gov/news/feature-articles/cloud-data-egress-how-eosdis-supports-user-needs) (published 2021-02-25, updated 2025-05-09)
- Cloud Storage ingress is free. — [Cloud Storage pricing](https://cloud.google.com/storage/pricing)
- **Cloud Run Always Free** (request-based billing): 2 million requests, 360,000 GB-seconds, 180,000 vCPU-seconds and 1 GB of outbound transfer from North America per month. — [Google Cloud Free Tier](https://docs.cloud.google.com/free/docs/free-cloud-features)
- **Cloud Run functions Always Free:** 2M invocations, 400,000 GB-seconds, 200,000 GHz-seconds and 5 GB outbound per month. — [Google Cloud Free Tier](https://docs.cloud.google.com/free/docs/free-cloud-features)
- **Firebase's listing for Cloud Functions** (Blaze only): 2M invocations, 400K GB-s, 200K CPU-s and 5 GB egress free per month, then $0.40 per million invocations and $0.12/GB egress. Cloud Build gets 120 free minutes a day. — [Firebase pricing](https://firebase.google.com/pricing)
- **Compute Engine Always Free:** one non-preemptible e2-micro VM a month in us-west1, us-central1 or us-east1, 30 GB-months of standard persistent disk, and 1 GB/month outbound from North America. No GPUs. — [Google Cloud Free Tier](https://docs.cloud.google.com/free/docs/free-cloud-features)

**Limits of each place to run the back end**
- **Cloud Run**
  - 32 GiB memory and 8 vCPU per instance.
  - Requests time out after 60 minutes, and a job task after 168 hours. Startup times out after 4 minutes.
  - HTTP/1 requests can be 32 MiB, with no limit on HTTP/2. Responses can be 32 MiB unless chunked or streamed.
  - The writable filesystem "is in-memory", limited by instance memory (up to 32 GiB).

  — [Cloud Run quotas & limits](https://docs.cloud.google.com/run/quotas) (no page date)
- **Cloud Run functions (2nd gen):** 32 GiB memory. Timeouts are 60 minutes for HTTP functions, 1,800 s for scheduled or task-queue functions, and 540 s for event-driven functions. HTTP requests can be 32 MB; responses 10 MB if streamed, 32 MB if not. — [Cloud Functions quotas](https://docs.cloud.google.com/functions/quotas) (no page date)
- **Cloud Functions (1st gen):** 8 GiB memory, 540 s, and 10 MB requests and responses. — [Cloud Functions quotas](https://docs.cloud.google.com/functions/quotas)

**NASA's in-region (us-west-2) guidance**
- EMITL2ARFL v001 and v002 objects are stored in `s3://lp-prod-protected/EMITL2ARFL.00x` and `s3://lp-prod-public/EMITL2ARFL.00x` in **us-west-2**. The S3 credentials endpoint is `https://data.lpdaac.earthdatacloud.nasa.gov/s3credentials`. — [CMR collection metadata](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD)
- LP DAAC hands out temporary credentials "for same-region, read-only, direct S3 access" after an Earthdata Login. "The credentials dispensed from the /s3credentials endpoint are valid for 1 hour" because of an AWS role-chaining limit. They allow getObject and listBucket. — [LP DAAC s3credentials README](https://data.lpdaac.earthdatacloud.nasa.gov/s3credentialsREADME) (no page date)
- Outside AWS, earthaccess can use only HTTPS links, because direct S3 access to NASA data is allowed only from inside the region. — [earthaccess: cloud how-to](https://earthaccess.readthedocs.io/en/latest/user/howto/cloud/) (search snippet, paraphrased)
- Earthdata S3 data can't be read from another AWS region. Reaching it from outside the region means egress charges and usually slower transfers. — [earthaccess cloud glossary](https://earthaccess.readthedocs.io/en/latest/user/reference/glossary/cloud-glossary/) (search snippet, paraphrased). NASA's egress article says users don't pay egress, so these charges fall on NASA (see above).
- An LP DAAC staff member said a similar notebook works only when run in AWS us-west-2. — [Earthdata Forum](https://forum.earthdata.nasa.gov/viewtopic.php?p=15287) (search snippet, paraphrased)
- PO.DAAC, another NASA archive, says that to get the benefits of cloud computing, processing should happen near the data. Reading the data directly in the cloud from us-west-2 is free. — [PO.DAAC cloud FAQ](https://podaac.jpl.nasa.gov/cloud-datasets/faq); [PO.DAAC cloud about](https://podaac.jpl.nasa.gov/cloud-datasets/about) (search snippets, paraphrased)
- NSIDC: cloud access from us-west-2 is free with an Earthdata Login and AWS credentials. — [NSIDC Earthdata Cloud FAQ](https://nsidc.org/data/user-resources/help-center/faqs-about-nsidc-daacs-earthdata-cloud-migration) (search snippet)
- LAADS: users in us-west-2 can bring their algorithms and work directly with the data. — [LAADS cloud](https://ladsweb.modaps.eosdis.nasa.gov/cloud/) (search snippet)
- **AWS egress:** 100 GB of internet data transfer out is free each month, pooled across services and Regions except China and GovCloud. — [AWS EC2 on-demand pricing](https://aws.amazon.com/ec2/pricing/on-demand/) (search snippet). After the free 100 GB, AWS's pricing example charges **$0.09/GB** for the first 10,240 GB. — [AWS VPN pricing](https://aws.amazon.com/vpn/pricing/) (search snippet)
- Data links on `data.lpdaac.earthdatacloud.nasa.gov` answer 303 with a signed CloudFront URL that honours HTTP Range requests. — assignment check (2026-11-23)

### Inferences
- **Time:** 2.5 GB is about 20 Gbit.
  - About 3.3 minutes at 100 Mbit/s, about 40 s at 500 Mbit/s, about 20 s at 1 Gbit/s.
  - Finishing inside a 60-minute Cloud Run or 2nd-gen HTTP function request needs only about 5.6 Mbit/s on average.
  - Finishing inside 540 s (1st-gen or event-driven functions) needs about 37 Mbit/s or more, which is likely but not guaranteed.
  - ESDIS traffic shaping could slow transfers at busy times.
  - Because the CloudFront URL honours Range requests, a server could fetch several byte ranges at once to speed up one file.
- **Memory:**
  - Writing the 2.5 GB file to Cloud Run's or a function's local disk uses instance memory, so it would need about 3–4 GiB per instance.
  - Streaming avoids that: read the NASA response in chunks of, say, 8–64 MiB and write them to a Cloud Storage resumable upload. Then memory stays under 1 GiB.
- **Compute cost:**
  - One streamed transfer at 1 vCPU and 1 GiB for 5 minutes uses 300 vCPU-seconds and 300 GiB-seconds.
  - The free tier then covers about 600 transfers a month, limited by vCPU-seconds.
  - So 100 files cost $0 in compute, and the transfer itself costs $0 in network.
  - Cloud Run jobs (168-hour tasks) suit a queue of transfers better than one long request.
- **Small VM:** a free e2-micro could act as the fetcher. Its 30 GB disk holds at most about 12 files of 2.5 GB if it caches them. Serving files from the VM to users would use up its free 1 GB/month of egress at once.
- **AWS us-west-2 route:** reads from NASA are free and fast there. But pushing 250 GB to Firebase would cost about (250 − 100) × $0.09 = **$13.50** in AWS egress, plus the EC2 instance. It pays off only if the server cuts each scene down to small results (spectra, clips) inside AWS and sends only those out. That matches NASA's "processing near the data" advice.
- Reading (b) skips this transfer altogether.

### Gaps
- I found no published throughput figures for downloads from LP DAAC or CloudFront, per connection or per user, and no ESDIS traffic-shaping thresholds. Real transfer times need a measurement, which needs an Earthdata Login and was out of bounds here.
- The Cloud Run pricing page did not load, so I could not confirm per-second vCPU and memory prices beyond the free tier. Cloud Run and e2-micro network bandwidth are also unverified.
- I did not check whether traffic from Cloud Run or a VM to a Cloud Storage bucket in the same region is charged. Storage ingress itself is free.
- I did not check S3 storage prices in us-west-2 or EC2 instance prices.
- Out of scope, covered by another researcher: whose Earthdata Login credentials a server would use to fetch on a user's behalf, and the rules on sharing tokens.

## 4. The no-storage alternative (each user downloads from NASA) and other places outside Firebase

### Takeaway
In reading (b), each user makes a free Earthdata Login account and downloads the file from NASA to their own computer. NASA pays the egress and publishes no per-user download cap. The site pays nothing, because Firestore runs on Spark. If the site keeps only small derived files, they stay inside free tiers:
- **Preview links:** the PNGs are already public at NASA.
- **Spectra:** a few KB each, so they fit in a Firestore document, on Spark.
- **Clips of a few MB:** these go in Cloud Storage. That needs Blaze, but 20 × 5 × 5 MB = 0.5 GB is inside the 5 GB and 100 GB free amounts.

Outside Firebase and the user's computer:
- **Cloudflare R2** is the cheapest store for big files: no egress fees, 10 GB free, $0.015/GB-month.
- **NASA's AppEEARS** makes EMIT subsets on NASA's side for each user's own Earthdata Login account.

### Cited Findings
**What a user must do, and limits**
- "A NASA Earthdata Login account is required to download EMIT data." Accounts are made at urs.earthdata.nasa.gov.
  - **Finding scenes:** Earthdata Search, the CMR API, CMR-STAC or VISIONS.
  - **Downloading:** `earthaccess.download(...)`, or an HTTPS session that streams 64 MB chunks. `earthaccess.login(persist=True)` writes a `.netrc` file.
  - **Tokens:** "Earthdata Login tokens expire after a month."

  — [LP DAAC: How to find and access EMIT data](https://nasa.github.io/LPDAAC-Data-Resources/external/How_to_find_and_access_EMIT_data.html) (last modified 2024-11-06, **older than 2025**)
- To register, a user gives a username, password and email, plus details about themselves and the kind of data user they are. "Registration is quick and easy." "You will need to use Earthdata Login anytime you want to download Earth science data from any of the DAACs." The page states no download limits or quotas. — [Earthdata Login](https://www.earthdata.nasa.gov/data/earthdata-login)
- "EOSDIS data are openly available to all and free of charge except where governed by international agreements." Browse imagery, plots and statistics are excluded from Earthdata Login. — [Earthdata Login policy](https://www.earthdata.nasa.gov/data/earthdata-login/policy)
- Each scene's preview PNG loads without a login (about 0.9 MB for v002 and 2.6 MB for v001). Data files need an Earthdata Login. — assignment check (2026-11-23)
- "Data egress is free to users." ESDIS can shape traffic, and no per-user limits are mentioned. — [Earthdata: Cloud Data Egress](https://www.earthdata.nasa.gov/news/feature-articles/cloud-data-egress-how-eosdis-supports-user-needs)

**What small derived files would cost in Firebase**
- A Firestore document can be 1 MiB. Spark's Firestore free amounts are 1 GiB stored, 50K reads/day and 20K writes/day. — [Firestore quotas](https://firebase.google.com/docs/firestore/quotas); [Firebase pricing](https://firebase.google.com/pricing)
- Cloud Storage `firebasestorage.app` buckets in us-central1, us-west1 or us-east1: 5 GB-months, 100 GB/month downloads, 5K uploads and 50K downloads a month free, on Blaze only. — [Firebase pricing](https://firebase.google.com/pricing)
- Storage rules can cap uploads by size, for example `request.resource.size < 5 * 1024 * 1024`. — [Storage rules: conditions](https://firebase.google.com/docs/storage/security/rules-conditions)
- "Budget alerts do not pause services." Spend-cap budgets pause a service for the rest of the month at 100%, but they apply only to Firebase AI Logic, Firebase App Hosting, Cloud Functions for Firebase and Firebase Extensions. Budget notifications can turn off billing programmatically. — [Firebase: avoid surprise bills](https://firebase.google.com/docs/projects/billing/avoid-surprise-bills) (no page date)

**Other places**
- **Cloudflare R2:**
  - Standard storage $0.015/GB-month, Class A $4.50 per million, Class B $0.36 per million.
  - **Egress is free** through the Workers API, the S3 API and `r2.dev`.
  - Free each month: 10 GB-month, 1M Class A and 10M Class B, for Standard storage only.

  — [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/) (dateModified 2026-10-30)
- **AppEEARS:**
  - Version 3.47 added EMITL1BRAD v001 and **EMITL2ARFL v001** "for point and area requests". Published 2024-04-11, updated 2025-11-21.
  - "Results will only be available for download". The interface cannot show EMIT results.

  — [Earthdata: AppEEARS 3.47 adds EMIT](https://www.earthdata.nasa.gov/data/alerts-outages/appeears-version-3-47-released-adding-emit-radiance-reflectance-data-products)
  - "The use of AppEEARS requires a NASA Earthdata login." Point samples come out as CSV, and AppEEARS can convert to GeoTIFF or NetCDF4. — [Earthdata: AppEEARS data tool focus](https://www.earthdata.nasa.gov/learn/articles/appeears-data-tool-focus) (updated 2024-12-02, **older than 2025**)
- In CMR, the v001 record lists AppEEARS under "GET DATA"; the v002 record does not. — [CMR collection metadata](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD)
- Search summaries say older LP DAAC material gives AppEEARS a 30-day window to download a finished request. That material is an archived 2019 tutorial and an archived 2020 LP DAAC page, both **older than 2025**. — [An Introduction to the AppEEARS Area Sampler (archived 2019)](https://webharvest.gov/congress115th/20190109114643/https://www.usgs.gov/atom/61038); [LP DAAC AppEEARS page (archived 2020)](https://webarchive.library.unt.edu/web/20201218083359/https://lpdaac.usgs.gov/tools/appeears) (search snippets; I did not open them, and the current [AppEEARS help](https://appeears.earthdatacloud.nasa.gov/help) page did not render)

### Inferences
- **Reading (b) in full:** the files go from NASA's CloudFront to each user's own computer. Firebase holds only Firestore records, which is $0 on Spark with no billing account. Each user handles their own 2.5 GB files, so 5 scenes take about 12.5 GB of their disk, and makes their own Earthdata Login account. That sign-up step is the main friction. NASA's per-user metrics stay intact (see section 5).
- **Spectra:** 285 bands × (wavelength, reflectance, uncertainty) as CSV is about 285 × 30 bytes, roughly 8–9 KB. As three Firestore number arrays it is well under the 1 MiB document limit. 100 spectra per user is about 1 MB. That stays free on Spark.
- **Previews** need no copy. Storing the public NASA URL is enough. Copying them for 100 saved scenes would take 90–260 MB, within Storage's free tier, but it would need Blaze.
- **Clips:** at 5 MB each, 100 clips are 0.5 GB stored, and downloading all of them once is 0.5 GB. That is $0 in a free-tier region. About 1,000 clips (5 GB) reaches the free storage limit, after which each extra GB costs about $0.02 a month.
- Cloud Storage cannot be hard-capped with a Firebase spend cap. Spending is controlled by:
  - rules that let only the owner read their files
  - per-file and per-user limits
  - short signed-URL lifetimes
  - a budget notification that turns off billing
- **Cloudflare R2 for the 250 GB case:** (250 − 10) × $0.015 = **$3.60/month**, with $0 egress and operations inside the free amounts. That is cheaper than Firebase Storage's $4.90/month plus $18 per download round. The catch is a second provider: Firebase rules don't apply, so the back end must check the Firebase ID token and hand out time-limited S3-style presigned links.
- **AppEEARS** produces subsets on NASA's servers for each user's own Earthdata Login account, so the owner stores nothing. I could not confirm that it supports EMIT **v002**.

### Gaps
- I did not check whether Cloudflare R2's free tier needs a payment method, or R2's maximum object size.
- AppEEARS details I could not confirm on current pages, because its help page renders in the browser:
  - how long it keeps requests (older sources say 30 days)
  - its request-size limits
  - whether it supports EMIT v002
- No NASA page I found states a per-user download quota. That shows only that none is published, not that none exists.

## 5. NASA's policy on keeping and re-sharing copies of EMIT data

### Takeaway
NASA allows keeping and re-serving copies:
- Data from NASA-led missions are licensed CC0 and are not under copyright in the United States. They "may be reproduced and distributed without further permission".
- The EMIT v002 page says the dataset is "openly shared, without restriction".

The asks are to cite the dataset DOI, with version and access date, and not to imply NASA endorsement. The DOIs are **10.5067/EMIT/EMITL2ARFL.002** for v002 and **10.5067/EMIT/EMITL2ARFL.001** for v001.

Earthdata Login exists partly so NASA can collect per-user data-access metrics. Copies served from Firebase would bypass those metrics. But I found **no NASA statement that discourages re-serving for that reason**. The Earthdata Login policy says third-party applications "need not themselves use Earthdata Login".

### Cited Findings
**NASA's Earth science data policy and open-data terms**
- NASA's Earth Science Data and Information Policy:
  - "NASA commits to the full and open sharing of Earth science data obtained from NASA Earth observing platforms."
  - "There will be no period of exclusive access to NASA Earth science data."
  - "Non-discriminatory data access so that all users will be treated equally."
  - "NASA will charge for distribution of data no more than the cost of dissemination."
  - "NASA will collect a variety of metrics intended to measure or assess the efficacy of its data systems."

  — [Earthdata: Data and Information Policy](https://www.earthdata.nasa.gov/engage/open-data-services-software/data-information-policy)
- LP DAAC's old citation page (`lpdaac.usgs.gov/data/data-citation-and-policies/`) now answers 301 and redirects to Earthdata's Data Use Guidance (checked 2026-11-24). That page says:
  - "Data provided from a NASA-led mission are licensed as Creative Commons Zero (CC0)" unless they are marked otherwise.
  - "NASA material is not protected by copyright within the United States, unless noted", and material without copyright "may be reproduced and distributed without further permission from NASA".
  - "Data users are very strongly urged to cite the data used in their work products."
  - NASA "should be acknowledged as the source of the material".
  - NASA material "may not be used to suggest or imply endorsement by NASA".

  — [Earthdata: Data Use Guidance](https://www.earthdata.nasa.gov/engage/open-data-services-software-policies/data-use-guidance)
- The formal guidance is ESDS-RFC-055 "Data Use and Citation Guidance" (Wilson, 2025, DOI 10.5067/DOC/ESCO/ESDS-RFC-055). It recommends APA style for data citations. — [ESDIS: Data use and citation guidance](https://www.earthdata.nasa.gov/about/esdis/esco/standards-practices/data-use-citation-guidance)

**LP DAAC citation requirements and DOIs**
- **v002**
  - DOI **10.5067/EMIT/EMITL2ARFL.002**, published 2026-09-17.
  - APA citation as shown: "Brodrick, Philip, Thompson, David, Greenberg, Evan, Bohn, Niklas, Montgomery, James, Wilder, Brent, Lundeen, Sarah, Olson-Duvall, Winston, Chlus, Adam, Clark, Roger, Kokaly, Raymond, Okin, Gregory, Kalashnikova, Olga, Painter, Thomas, & Green, Robert. (2026). *EMIT L2A Surface Reflectance and Uncertainty 60 m V002* [Data set]. NASA Land Processes Distributed Active Archive Center. https://doi.org/10.5067/EMIT/EMITL2ARFL.002 Date Accessed: 2026-11-24".
  - Use terms: the dataset is "openly shared, without restriction, in accordance with the EOSDIS Data Use and Citation Guidance".

  — [Earthdata catalog: EMITL2ARFL v002](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-002) (the DOI resolves here, checked 2026-11-24)
- **v001** (from CMR)
  - DOI **10.5067/EMIT/EMITL2ARFL.001**, creator Robert Green, released 2022-11-22.
  - Title: "EMIT L2A Estimated Surface Reflectance and Uncertainty and Masks 60 m V001". Publisher: NASA Land Processes Distributed Active Archive Center, Sioux Falls, South Dakota.
  - Time range 2022-08-09 to **2026-08-31**, with EndsAtPresentFlag false.
  - The DOI resolves to https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-001.

  — [CMR collection metadata](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD)
- In CMR, v002 starts 2022-08-09 with EndsAtPresentFlag true. Its CollectionCitations title adds "and Masks" ("…Uncertainty and Masks 60 m V002"), unlike the catalog page and the EntryTitle. UseConstraints is empty for both versions. — [CMR collection metadata](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&provider=LPCLOUD)

**Earthdata Login and per-user download metrics**
- **Purpose:** Earthdata Login "helps EOSDIS better understand the usage of EOSDIS services to improve user experience", including "collecting data access metrics on users based on information provided by them in their profiles".
- **Who must use it:** "applications where data from data products are retrieved by humans or machines". Browse imagery, plots, statistics and general website information are excluded.
- **Third parties:** third-party applications "need not themselves use Earthdata Login, however, they may be clients of Earthdata Login applications".

  — [Earthdata Login policy](https://www.earthdata.nasa.gov/data/earthdata-login/policy)
- "For NASA, Earthdata Login provides a much greater understanding of end users and their needs." Profile data is used "solely to help NASA better understand EOSDIS users". — [Earthdata Login](https://www.earthdata.nasa.gov/data/earthdata-login)
- LP DAAC began requiring Earthdata Login for data access on 20 July 2016. — [Earthdata: Important changes to LP DAAC data access](https://www.earthdata.nasa.gov/news/important-changes-lp-daac-data-access) (search snippet; from 2016, **older than 2025**)

### Inferences
- **Keeping and re-serving is allowed.** Keeping EMIT copies in Firebase and serving them to signed-in users is allowed under CC0 and "without restriction". What the site should do:
  - Show the dataset citation with DOI, version and access date beside each stored file or spectrum.
  - Keep v001 and v002 clearly apart, because their titles, authors and DOIs differ.
  - Avoid NASA branding that implies endorsement.
- **For v001**, the same APA pattern applied to the CMR fields gives: "Green, R. (2022). *EMIT L2A Estimated Surface Reflectance and Uncertainty and Masks 60 m V001* [Data set]. NASA Land Processes Distributed Active Archive Center. https://doi.org/10.5067/EMIT/EMITL2ARFL.001 Date Accessed: YYYY-MM-DD". I built this; I did not fetch the v001 catalog page's own citation.
- **Metrics:**
  - Under reading (a), NASA's logs would show one download per file under whichever Earthdata Login account the back end uses. Every later download from Firebase is invisible to NASA.
  - Under reading (b), each user's download is counted under their own profile, which is what the Earthdata Login policy describes.
  - So reading (b) fits NASA's stated aims better. That is a matter of good practice, though, not a rule.
- **Version drift:** v001's time range ends on 2026-08-31 while v002 is ongoing, so v001 seems to have stopped getting new scenes. Stored copies can go stale against newer versions. Linking to NASA avoids serving an outdated version.

### Gaps
- I found no NASA or LP DAAC statement that explicitly discourages re-serving copies because it bypasses Earthdata Login metrics. I also found none that asks third parties to report their downloads. If one exists, it may be in Earthdata Login application-integration rules, which are out of scope here.
- I did not fetch the v001 catalog page, so its citation text is built from CMR fields. I did not open the ESDIS Metrics System page (https://www.earthdata.nasa.gov/about/esdis/metrics-system).
- The Earthdata policy pages show only the site-wide footer date (2026-11-23), so I could not date when their text last changed.
