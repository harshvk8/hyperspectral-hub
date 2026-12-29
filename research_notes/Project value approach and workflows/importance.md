# Why a single cross-agency hyperspectral scene search matters (problem and opportunity evidence)

Research date: 2026-11-29. Every fact has an inline source. Items dated before 2025, or likely out of date, are marked **[pre-2025]** or **[may be outdated]**. Web search summaries were checked against primary pages where possible. Where I could only see a search snippet and not the page itself, the item is marked **(snippet)**.

---

## 1. Missions: how many civilian hyperspectral missions are operating or planned (2019 to 2032), how their data are distributed, and how fast they are growing

### Takeaway
From 2019 to 2025, at least six government imaging spectrometers went into orbit or onto the ISS (PRISMA, HISUI, DESIS, GF-5, EnMAP, EMIT), along with at least three commercial hyperspectral fleets (Planet Tanager, Pixxel Firefly, Wyvern Dragonette, and Kuva Space as well). At least four more agency spacecraft are planned for 2028 to 2031: CHIME-A, CHIME-B, SBG/EAGLE-VSWIR and PRISMA Second Generation. Each mission has its own portal, licence and file format. Licences range from public domain (NASA) to "all rights reserved, no redistribution" (DLR EnMAP). Formats include netCDF-4, HDF5-EOS and Cloud-Optimized GeoTIFF.

### Cited Findings

**Count and framing**
- A 2024 EnMAP paper in Remote Sensing of Environment says: "Since 2019, several countries and agencies have successfully launched a number of spaceborne imaging spectroscopy systems into orbit or deployed them on the International Space Station". It names DESIS, PRISMA, HISUI, GF-5, EnMAP and EMIT. — [Chabrillat et al., RSE 2024, "The EnMAP spaceborne imaging spectroscopy mission: Initial scientific results two years after launch"](https://www.sciencedirect.com/science/article/pii/S003442572400405X) **[pre-2025, published 2024]** (snippet)
- The same paper says: "due to limitations in the EnMAP data acquisition amounting to 5000 km/day, similar to other current imaging spectroscopy missions, combined data exploitation with other satellite sensor systems is crucial." — [Chabrillat et al., RSE 2024](https://elib.dlr.de/206808/1/1-s2.0-S003442572400405X-main.pdf) **[pre-2025]** (snippet). *This is the strongest primary-source statement that no single mission is enough, so users have to combine missions.*
- An ESA Living Planet Symposium 2025 presentation, "International scenario on hyperspectral missions: maximizing users' benefits", says several hyperspectral missions are under development and that CHIME and SBG could be coordinated to increase temporal coverage. — [LPS25 presentation 2166](https://lps25.esa.int/lps25-presentations/presentations/2166/_2166.pdf) (snippet only; the PDF failed to load with a TLS certificate error)
- Euroconsult: "more than 10 hyperspectral companies have announced plans to develop commercial constellations over the next five years" (announced plans, not launches). — [Euroconsult](https://euroconsult-ec.com/?p=6239) (snippet; date not confirmed, **[may be outdated]**)
- Commercial targets: Kuva Space plans "100 satellites, offering sub-daily data acquisition anywhere on Earth by 2030", and Pixxel's end goal is a constellation of 24 hyperspectral satellites. These are company ambitions. — [Aviation Week, Kuva Space](https://aviationweek.com/space/satellites/kuva-space-set-second-hyperspectral-satellite-launch); [Kratos, Pixxel](https://kratosdefense.com/constellations/articles/all-the-eye-cant-see-pixxel-advances-hyperspectral-satellite-imaging) (snippets)
- A May 2025 NewSpace tracker lists several hyperspectral constellations as early-stage, prototype or dormant, so not every announced constellation will fly. — [newspace.im hyperspectral constellations, 2025-05-31](https://www.newspace.im/assets/fig/Newspace_constellations_hyperspectral_2025-05-31.pdf) (snippet)

**Mission-by-mission status and distribution** (only facts that have a source)

| Mission (agency) | Status / dates | Distribution, licence, format | Sources |
|---|---|---|---|
| **EMIT** (NASA/JPL, ISS) | Launched July 2022. Extended three-year mission announced Nov 2024; extension "planned through FY2026". No confirmed post-FY2026 decision found. | NASA LP DAAC / Earthdata, in the cloud. L2A reflectance V002 is two netCDF-4 files (reflectance and uncertainty), 285 bands, 381–2493 nm, ~7.5 nm spectral resolution, 60 m. Also in the Google Earth Engine catalog. Under NASA open-data policy (see Section 4). | [JPL extended mission, Nov 2024](https://www.jpl.nasa.gov/news/nasas-emit-will-explore-diverse-science-questions-on-extended-mission/) **[pre-2025]**; [IWGGMS-20 abstract](https://cpaess.ucar.edu/abstract-iwggms-20/methane-and-co2-emission-attribution-space-emit-and-aircraft-using-aviris-3); [Earthdata EMITL2ARFL V002](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-002); [GEE catalog](https://developers.google.com/earth-engine/datasets/tags/hyperspectral) |
| **EnMAP** (DLR/GFZ, Germany) | Launched 2022. 100,000th product reached Dec 2024. | Free after registration, through the EnMAP Instrument Planning Portal and the EOWEB GeoPortal, plus the EOC Geoservice and EO-Lab for ARD and L2A. L2A archive is Cloud-Optimized GeoTIFF. **Licence is restrictive**: data may not be redistributed through a public network or portal and must carry "EnMAP data ©DLR [year] All rights reserved"; no selling or sub-licensing. | [EnMAP data access](https://www.enmap.org/data_access/); [DLR EnMAP data licence PDF](https://geoservice.dlr.de/resources/licenses/enmap/EnMAP-Data_License.pdf); [GDI-DE catalogue record](https://gdk.gdi-de.org/geonetwork/srv/api/records/39e254f4-e192-43d4-a159-f3e4dab3ec37); [DLR statistics poster, June 2025](https://elib.dlr.de/216310/1/20250625_EnMAP_GS_habermeyer_statisticsA0.pdf) |
| **PRISMA** (ASI, Italy) | Launched 2019. 30 m, 30 km swath, mostly on-demand acquisitions. | Registration needs a signed Licence to Use with a project description. Free for scientific research and R&D. Redistribution only within the registered group. Only DERIVED products may be used commercially. All products are HDF5-EOS (L1 TOA radiance to L2C/2D BOA reflectance), with a 5 m panchromatic band. Portals: prismauserregistration.asi.it and prisma.asi.it. | [ASI PRISMA licence](https://prismauserregistration.asi.it/LICENCE_TO_USE_PRISMA_DATA.pdf); [ESA PRISMA data introduction (Lopinto)](https://earth.esa.int/eogateway/documents/20142/2798695/3.PRISMA+data+introduction.pdf/31642194-c6cb-3160-44c3-0ea8f87130b3) **[pre-2025]**; [eoPortal PRISMA](https://www.eoportal.org/satellite-missions/prisma-hyperspectral) |
| **DESIS** (DLR and Teledyne Brown Engineering, ISS) | Operating normally as of Oct 2023. TCloud archive held >270,000 scenes in Oct 2023. | Split model: DLR provides data for scientific purposes, and commercial data are sold through Teledyne's TCloud. US Government users and the researchers they fund get access through NASA CSDA. | [DLR DESIS archive paper](https://elib.dlr.de/209607/1/The_data_archive_of_the_spaceborne_imaging_spectrometer_mission_DESIS.pdf) **[pre-2025]**; [NASA CSDA Teledyne](https://www.earthdata.nasa.gov/esds/csda/csda-vendor-teledyne-brown-engineering) |
| **HISUI** (METI/JAXA, ISS) | Launched Dec 2019; "operational (extended)". L1 distribution was due to start in the first half of 2021. | Tiered policy (collaborators get priority; other science users get archive data). The policy page said it was "under consideration". | [eoPortal HISUI](https://eoportal.org/satellite-missions/iss-hisui); [JSS HISUI page](https://jspacesystems.or.jp/jss/?page_id=77) **[may be outdated]**; [CiNii HISUI status paper](https://cir.nii.ac.jp/crid/1870020692648888960) **[pre-2025]** |
| **GF-5** (China) | Listed among post-2019 operating imaging spectrometers. | No distribution details found. | [Chabrillat et al., RSE 2024](https://www.sciencedirect.com/science/article/pii/S003442572400405X) **[pre-2025]** |
| **Hyperion** (NASA/USGS, EO-1) | Historical archive. 220 channels, 0.357–2.576 µm, 10 nm bandwidth. | In the Google Earth Engine catalog. USGS EarthExplorer terms not confirmed in this research. | [GEE catalog](https://developers.google.com/earth-engine/datasets/tags/hyperspectral) |
| **Tanager-1** (Planet, commercial) | Operating ("Celebrating One Year of Tanager-1"). | Commercial tasking. A small open set (>50 radiance datasets) is on Planet's Open Data STAC under CC BY 4.0 (one third-party blog reports CC-BY-SA-4.0; unresolved). Not part of Planet's E&R licence. NASA CSDA is evaluating it. | [Planet: 50+ Tanager datasets on Open Data STAC](https://www.planet.com/pulse/unleash-the-power-of-hyperspectral-over-50-tanager-radiance-datasets-now-available-on-planet-s/); [Planet: Tanager Open Data Competition](https://www.planet.com/pulse/announcing-the-tanager-open-data-competition/); [Planet: one year of Tanager-1](https://www.planet.com/pulse/celebrating-one-year-of-tanager-1/); [marksblogg](https://tech.marksblogg.com/planet-labs-tanager-hyperspectral-satellite-images.html) |
| **Pixxel Firefly** (India, commercial) | First 3 launched 14 Jan 2025 (Transporter-12); 3 more Aug 2025, completing six. About 5 m GSD; band count conflicts across sources (>135 vs 161). | Commercial. No open-data programme found. NASA CSDA evaluation page exists. | [TechCrunch, Jan 2025](https://techcrunch.com/2025/01/14/google-backed-pixxel-launches-indias-first-private-satellite-constellation); [Pixxel news](https://www.pixxel.space/news/pixxel-launches-three-more-fireflies-with-spacex-paving-the-way-for-planetary-scale-hyperspectral-imaging); [NASA page](https://science.nasa.gov/?p=1215778) |
| **Wyvern Dragonette** (Canada, commercial) | Three Dragonettes in orbit by 2025; Dragonette-005 deployed on Transporter-15 (29 Nov). About 5.3 m, 20 km swath. | Open Data Program: free, unrestricted use under a Creative Commons licence with credit to Wyvern. | [Payload Space](https://payloadspace.com/wyvern-launches-open-data-program/); [Geoimage Dragonette](https://geoimage.com.au/satellites/dragonette-constellation) |
| **CHIME** (ESA / EU Copernicus) | SentiWiki: CHIME-A working launch date 2028, CHIME-B 2030. ESA elsewhere says "end of this decade". | Copernicus (normally full, free and open; CHIME-specific licence not confirmed here). ESA reports cooperation with PRISMA, EnMAP and DESIS for data harmonisation and precursor test data. | [SentiWiki CHIME](https://sentiwiki.copernicus.eu/web/chime); [ESA, Going hyperspectral for CHIME](https://www.esa.int/Applications/Observing_the_Earth/Copernicus/Going_hyperspectral_for_CHIME); [IAC-24 abstract](https://iafastro.directory/iac/paper/id/88060/abstract-pdf/IAC-24,B1,2,2,x88060.brief.pdf) **[pre-2025]** |
| **SBG-VSWIR / EAGLE-VSWIR** (NASA) | **Uncertain.** Older NASA pages give a 2028 launch. A 2026 AGU perspective says NASA reformulated SBG as EAGLE, with EAGLE-VSWIR launching "no earlier than 2029". A Cornell lab blog says the proposed FY26 budget (a 50% cut to Earth Science) led JPL to issue a stop-work order to the SBG team. GAO-26-108556 (23 July 2026) lists SBG-TIR as paused or stopped. | NASA open-data policy would apply. | [GSFC SBG page](https://science.gsfc.nasa.gov/earth/hydrology/projects/621/) **[may be outdated]**; [Ramsey 2026, AGU Perspectives](https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2026CN000345); [Cornell Gold Lab blog](https://blogs.cornell.edu/goldlab/lab-news/whynasasbgmatters/); [GAO-26-108556](https://files.gao.gov/reports/GAO-26-108556/index.html) |
| **PRISMA Second Generation** (ASI) | Satellite development contract (Thales Alenia Space / OHB Italia) signed 29 July 2026; launch scheduled for 2031; ≤10 m spatial resolution (vs 30 m). A 2022 plan had launch in 2025–26, so it has slipped. | Not yet defined (likely ASI licence model). | [Thales Alenia Space press release, 29 Jul 2026](https://www.thalesgroup.com/en/news-centre/press-releases/thales-alenia-space-develop-satellite-and-provide-platform-prisma-0); [SatNews, 29 Jul 2026](https://satnews.com/2026/07/29/thales-alenia-space-secures-platform-development-contract-for-italys-prisma-second-generation-hyperspectral-mission/); [eoPortal PRISMA 2G](https://www.eoportal.org/satellite-missions/prisma2gen) |

**Growth in data and users (quantified)**
- EnMAP registered users: **1,794** from >85 countries (1 Apr 2024), then **4,913** (June 2025 DLR poster) or about **5,000 from 130 countries** (another 2025 DLR deck). That is roughly 2.7 times in about 14 months. — [enmap.org news 2024-04-02](https://enmap.org/news/2024-04-02); [DLR statistics poster, 25 Jun 2025](https://elib.dlr.de/216310/1/20250625_EnMAP_GS_habermeyer_statisticsA0.pdf); [EnMAP UWS 2025 deck](https://elib.dlr.de/219524/1/01_01_EnMAP_UWS_2025_LaPorta_Krieger.pdf) (snippets)
- EnMAP archive: 100,000th product in Dec 2024; "more than 110,000 products" (LPS 2025 abstract); "more than 150.000 products" (later 2025 deck). The two 2025 numbers differ, probably because they were taken on different dates. — [DLR statistics poster](https://elib.dlr.de/216310/1/20250625_EnMAP_GS_habermeyer_statisticsA0.pdf); [LPS 2025 EnMAP deck](https://elib.dlr.de/216711/1/2025_LPS_EnMAP_foreground_pinnel_final02.pdf); [UWS 2025 deck](https://elib.dlr.de/219524/1/01_01_EnMAP_UWS_2025_LaPorta_Krieger.pdf) (snippets)
- DESIS: >270,000 scenes in the TCloud archive (Oct 2023). — [DLR DESIS archive paper](https://elib.dlr.de/209607/1/The_data_archive_of_the_spaceborne_imaging_spectrometer_mission_DESIS.pdf) **[pre-2025]**
- EMIT: >1,100 methane plumes seen since July 2022 (workshop abstract, date uncertain). — [IWGGMS-20 abstract](https://cpaess.ucar.edu/abstract-iwggms-20/methane-and-co2-emission-attribution-space-emit-and-aircraft-using-aviris-3)
- NASA overall: Earth Science Data Systems gives unrestricted access to ">76 petabytes" of Earth science data (all sensors, not only hyperspectral). — [NASA Earthdata SPD-41a page](https://earthdata.nasa.gov/news/spd-41a) (snippet)

### Inferences
- Rough count from the sources above: about 6 government spaceborne imaging spectrometers operating or recently operating since 2019, plus Hyperion as a historical archive, plus at least 4 commercial fleets (Tanager, Firefly ×6, Dragonette ×3+, Kuva). That is at least about 15 hyperspectral spacecraft in orbit by late 2025, compared with essentially one civilian one (Hyperion) before 2019. At least 4 more agency spacecraft are planned for 2028–2031 (CHIME-A, CHIME-B, EAGLE/SBG-VSWIR, PRISMA-SG). This is my own count, not a figure from any source.
- The distribution landscape is fragmented on every axis that matters to a user:
  - **Portals:** LP DAAC/Earthdata, EOWEB plus the EnMAP planning portal, the ASI PRISMA portal, TCloud, JAXA/JSS, and Planet/Wyvern STAC.
  - **Licences:** NASA open; EnMAP free but no public redistribution; PRISMA restricted to the registered group, with commercial use only for derived products; commercial or CC-BY open subsets.
  - **Formats:** netCDF-4, COG GeoTIFF and HDF5-EOS.
  - **Spatial resolution:** 5 m to 60 m.
- Several missions are free but each needs its own registration (EnMAP, PRISMA, DESIS science), so "open" does not mean "findable in one place".
- The 5000 km/day acquisition limit quoted for EnMAP, and PRISMA's on-demand tasking, mean any one archive covers a given site rarely. That is the direct scientific reason to search several archives.

### Gaps
- No authoritative single count of civilian hyperspectral missions for 2019–2032 was found. The count above is assembled by me.
- The current SBG/EAGLE-VSWIR status is conflicting (2028 vs NET 2029 vs stop-work). No 2026 NASA primary statement was found.
- No total EMIT archive volume (TB or scene count) was found. Total data volume across hyperspectral missions is not quantified anywhere I found.
- HISUI 2025–26 distribution terms and GF-5 access terms were not found. Hyperion's EarthExplorer licence and format were not verified in this research. The CHIME data licence was not confirmed.
- Kuva Space's current satellite count and the full Pixxel and Wyvern specs come only from vendor or secondary sources.

---

## 2. The discovery problem: how hard it is to find and combine EO and hyperspectral data across archives

### Takeaway
The literature and agency documents agree that EO data are scattered across portals that use different metadata models, interfaces and formats. They call this a barrier to finding and reusing data, and FAIR compliance is still incomplete. The quantified user evidence is thin. The best numbers are a 2025 practitioner survey (n=390, 55% "frequently or almost always" have difficulty finding the imagery they need) and a 2019 survey of 231 respondents that names heterogeneity and fragmentation as main challenges. Neither is specific to hyperspectral data, and neither measures time spent searching across archives.

### Cited Findings
- **Geoawesome survey (published 23 May 2025)**, 390 respondents recruited through social media (data scientists, GIS analysts, researchers, government):
  - 55% "frequently or almost always" have difficulty finding the specific imagery they need; 9% rarely or never. The article's conclusion says 61%, which conflicts with its own Q3 figure.
  - Research time before purchase: under 1 hour 32%, 1–5 hours 26%, over 10 hours 26%.
  - Time from request to delivery: over 1 week 17%, over 1 month about 8%.
  - Main frustrations: confusing pricing 40%, limited data availability 29%, complex licensing terms 19%.
  - 63% prefer ordering directly from operators.
  - Caveats: a non-random, commercially oriented sample, focused on buying imagery. — [Geoawesome, 2025-05-23](https://geoawesome.com/eo-hub/getting-satellite-data-how-long-does-it-really-take-survey-results/)
- **Survey of Big Earth data users (web survey, 231 responses, 2019; published in Computers & Geosciences, 2021):** "main challenges of survey respondents are related to a growing data volume, data heterogeneity, limited processing capacities, a fragmentation of the data processing chain and required time effort to (pre-) process data." — [Wagemann et al., "Users of open Big Earth data", Computers & Geosciences](https://www.sciencedirect.com/science/article/abs/pii/S0098300421002077) **[pre-2025]** (snippet)
- **Heterogeneous metadata (Big Data / GEOSS):** "datasets coming from different sensors, processed for different use-cases are published with highly heterogeneous metadata and data models, through different service interfaces." — [Big Data challenges indexing large-volume, heterogeneous EO datasets](https://www.researchgate.net/publication/296702908_Big_Data_challenges_indexing_large-volume_heterogeneous_EO_datasets_for_effective_data_discovery) **[pre-2025, roughly 2014–2016]** (snippet)
- **GAIA-CLIM gap assessment G1.06:** "Currently heterogeneous metadata standards hinder data discoverability and usability". — [GAIA-CLIM](https://www.gaia-clim.eu/wikipage2/g106-currently-heterogeneous-metadata-standards-hinder-data-discoverability-and-usability) **[pre-2025]**
- **NASA metadata limits:** NASA's metadata models "have limited the description of an array of diverse data, including SAR, lidar, and smallsat data." — [Strategizing Earth Science Data Development, Scientific Data 2024](https://www.nature.com/articles/s41597-024-03531-6) **[pre-2025]** (snippet)
- **NASA metadata quality:** NASA assesses metadata quality specifically to improve discovery. — [Improving Discovery and Use of NASA's EO Data Through Metadata Quality Assessments, Data Science Journal 2021](https://datascience.codata.org/articles/10.5334/dsj-2021-017) **[pre-2025]**
- **NASA ACSI user survey:** non-professional users find it harder than professionals to discover NASA Earth data. — reported in [Strategizing Earth Science Data Development, Scientific Data 2024](https://www.nature.com/articles/s41597-024-03531-6) **[pre-2025]** (snippet; no exact numbers seen)
- **2026 arXiv paper (EO data discovery):** EO discovery is less a problem of data scarcity than of "navigating fragmented metadata, tools, and access pathways". — [ReSearch: multi-stage ML framework for Earth science data discovery, arXiv 2601.14176](https://arxiv.org/html/2601.14176) (snippet; preprint, not peer reviewed). See also [Bringing Agentic Search to EO Data Discovery, arXiv 2607.02387](https://arxiv.org/html/2607.02387) (2026 preprint).
- **Need-finding study with geospatial data users (ACM CHI 2023):** HCI evidence on how users find geospatial data. — [ACM DL 10.1145/3544548.3581370](https://dl.acm.org/doi/10.1145/3544548.3581370) **[pre-2025]** (findings not read in full)
- **Formats:** a NASA atmospheric data requirements document (Feb 2026) says HDF and NetCDF "are the accepted standard ... However, use of these formats has not resulted in broadly interoperable data products." — [NASA CORE-AC Requirements, Feb 2026](https://www-air.larc.nasa.gov/missions/etc/CORE_Requirements_Document_for_Atmospheric_Data_Feb2026.pdf)
- **Hyperspectral formats:** "providers of hyperspectral image data use varying data formats and/or structures to distribute and archive their data." — [Standards for airborne hyperspectral image data](https://www.researchgate.net/publication/259903037_Standards_for_airborne_hyperspectral_image_data) **[pre-2025, old]**. A current example: EMIT uses netCDF-4, PRISMA uses HDF5-EOS and EnMAP L2A uses COG GeoTIFF (sources in Section 1). Wyvern publishes a guide just to explain hyperspectral image formats. — [Wyvern knowledge base](https://knowledge.wyvern.space/docs/documentation/getting_started/hyperspectral_image_formats/)
- **Metadata differences between two similar missions:** The 2026 PRISMA–EnMAP comparison found:
  - VNIR band counts differ (63 vs 91).
  - The two missions use different solar irradiance references (SOLSPEC vs Fontenla 2011 via MODTRAN 6).
  - PRISMA's L2C metadata had to supply the viewing and solar angles.
  - The authors note "only a limited number of studies have evaluated the consistency" between the two sensors.
  — [La Pegna et al., Frontiers in Remote Sensing, 24 Jul 2026, doi 10.3389/frsen.2026.1856867](https://www.frontiersin.org/articles/10.3389/frsen.2026.1856867/full)
- **FAIR:**
  - NASA's O'FAIR guide recommends that SMD-funded data follow FAIR, but it covers only collections; "additional effort will be needed" for files and variables. — [NASA ESCO O'FAIR Guide](https://www.earthdata.nasa.gov/about/esdis/esco/standards-practices/ofair-guide)
  - A European geospatial-community perspective (2026) cites "significant deficiencies in adhering to FAIR data principles" in land-use publications. — [Towards a FAIRer future: insights from Europe's geospatial community, IIASA](https://pure.iiasa.ac.at/id/eprint/21623/1/Towards%20a%20FAIRer%20future%20%20insights%20from%20Europe%20s%20geospatial%20community.pdf) (snippet)
  - An AI-for-EO review says spatial data infrastructures "are not yet entirely FAIR-compliant, mainly due to the lack of ontologies for EO data." — [arXiv 2305.08413](https://arxiv.org/pdf/2305.08413) **[pre-2025]** (snippet)
- **Federated STAC:** "as STAC adoption grows, one practical challenge stands out: how do you search across multiple independent catalogs?" — [Development Seed blog, 19 Nov 2025](https://developmentseed.org/blog/2025-11-19-expanding-stac)

### Inferences
- The case is well supported *qualitatively*: heterogeneous metadata, different formats and many portals are documented by NASA, EU projects and peer-reviewed work. The case is weak *quantitatively*: no study measures hours spent finding hyperspectral scenes across archives. A write-up should say so honestly and present that gap as something the prototype's evaluation could fill (evaluation design is out of scope here).
- The Geoawesome numbers mix "finding" with "buying" (pricing, licensing), so they support a broader access-friction argument. Licensing friction (19%) also exists in free agency hyperspectral archives (see the EnMAP and PRISMA licences).
- The PRISMA–EnMAP paper shows that even two near-identical 30 m missions differ in band count, irradiance reference and angle metadata. That is direct support for describing scenes with a small common set of features, and for being clear that this helps discovery rather than science-grade harmonisation.

### Gaps
- No peer-reviewed, hyperspectral-specific user survey on discovery time was found.
- No quantified measure (hours, number of portals visited) of how long it takes to find co-located scenes across EMIT, EnMAP and PRISMA was found.
- The NASA ACSI survey numbers on discovery difficulty were not retrieved.
- The full text of the CHI 2023 need-finding study was not read.

---

## 3. Applications that benefit from searching several hyperspectral missions together, and studies that combine missions

### Takeaway
Multi-mission use is already happening and is growing. Examples include PRISMA–EnMAP cross-comparison and interchangeability, combined PRISMA–EnMAP water-quality and crop time series, PRISMA–EnMAP–EMIT geological comparison, and PRISMA–EnMAP–EMIT–GHGSat methane quantification. Authors give the same reasons each time: bridging temporal gaps, cross-validation, and preparing for CHIME and SBG. Finding coincident or near-coincident scenes across archives is a prerequisite for every one of these studies.

### Cited Findings
- **Cross-calibration / interchangeability — La Pegna, Seo, De Santis, Del Frate, Loyola, "Comparative analysis on spectral characteristics of PRISMA and EnMAP hyperspectral missions", Frontiers in Remote Sensing 7, published 24 July 2026, doi 10.3389/frsen.2026.1856867:**
  - Data: 11 co-located PRISMA/EnMAP L1 pairs over the Euro-Mediterranean region (Jan 2024 – Aug 2025), with gaps under one hour, in the VNIR (400–1000 nm).
  - SAM was "always below 0.1 rad" (0.0463 rad at Toledo to 0.0774 rad at Valencia), and R² = 0.981 for most scenes.
  - The weakest agreement was in the 750–940 nm NDVI window (STD 0.067, SAM 0.097). The Results section also reports "up to 0.334", which is inconsistent with the abstract.
  - Aim: to find "the spectral regions where data from both sensors can be reliably interchanged". The authors say the results may inform interoperability with CHIME.
  — [Frontiers full text](https://www.frontiersin.org/articles/10.3389/frsen.2026.1856867/full)
- **Methane:** Ferrari, Laneve et al. (arXiv 2506.01113, submitted 1 Jun 2025) combine PRISMA, EnMAP, EMIT and GHGSat over landfills and oil-gas sites. Emission rates are "validated across satellites with overlapping acquisitions", and the authors stress "the critical role of multi-sensor integration in bridging temporal and spatial observation gaps." — [arXiv 2506.01113](https://arxiv.org/abs/2506.01113) (preprint)
- **Methane (sensor complementarity):** both PRISMA and EnMAP have 30 m GSD; EnMAP's narrower bands in the 2300 nm window may resolve methane absorption better, while PRISMA has more bands there. — [arXiv 2506.01113 PDF](https://arxiv.org/pdf/2506.01113) (snippet)
- **Methane (EMIT at scale):** Google Research's MAPL-EMIT model (blog, Sept 2026) was benchmarked on about 1,100 EMIT granules. A NIST-listed 2026 intercomparison had eight teams analyse four EMIT scenes. — [Google Research blog](https://research.google/blog/mapping-global-methane-emissions-from-space-with-deep-learning/); [NIST](https://www.nist.gov/node/1917671) (snippets)
- **Water quality:** total suspended matter in Spanish reservoirs from PRISMA and EnMAP; NRMSE 13.25% (EnMAP) vs 20.12% (PRISMA). — [ISPRS Archives XLVIII-M-12-2026](https://isprs-archives.copernicus.org/articles/XLVIII-M-12-2026/9/2026/isprs-archives-XLVIII-M-12-2026-9-2026.pdf) (snippet)
- **Agriculture / time series:** PRISMA vs EnMAP for crop mapping in Morocco (Meknes), with NDVI correlation of about 0.84–0.85. A related paper says close agreement "opens the door to constructing dense, multi-sensor hyperspectral time series." — [EGU25-18417](https://meetingorganizer.copernicus.org/EGU25/EGU25-18417.html) (abstract, Mar 2025); [Univ. Twente: fusion of EnMAP/PRISMA with Sentinel-2](https://research.utwente.nl/en/publications/fusion-of-enmapprisma-hyperspectral-and-sentinel-2-multispectral-/) (snippet)
- **Minerals / geology:** a CSIRO guide (IGARSS 2025) compares PRISMA, EnMAP and EMIT. Cross-track illumination correction is needed for PRISMA and EMIT. After preprocessing, the three sensors are consistent for high-abundance features and differ at low-abundance features, probably because of sensor SNR. — [CSIRO, "A geologist's guide to the comparison of hyperspectral satellite sensors", IGARSS25](https://research.csiro.au/eoi/wp-content/uploads/sites/403/2025/09/IGARSS25_Miles_GuideToComparisonOfHyperspectralSatelliteSensors.pdf) (snippet)
- **Minerals, multi-temporal:** PRISMA and EnMAP have proven effective for hydrothermal alteration mapping, while EMIT "remains largely unexplored". — [Multi-Temporal Mineral Mapping in Two Torrential Basins Using PRISMA](https://www.researchgate.net/publication/394001168_Multi-Temporal_Mineral_Mapping_in_Two_Torrential_Basins_Using_PRISMA_Hyperspectral_Imagery) (snippet, 2025)
- **Atmospheric correction across missions:** the ACIX-III Land intercomparison assessed seven atmospheric correction processors on both PRISMA and EnMAP. — [Remote Sensing 2025, 17, 3790](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf) (snippet)
- **Coverage rationale:** the EnMAP 5000 km/day limit makes "combined data exploitation with other satellite sensor systems ... crucial" (Section 1). The ESA LPS25 talk suggests coordinating CHIME and SBG to increase temporal coverage. — [Chabrillat et al., RSE 2024](https://www.sciencedirect.com/science/article/pii/S003442572400405X) **[pre-2025]**; [LPS25 #2166](https://lps25.esa.int/lps25-presentations/presentations/2166/_2166.pdf) (snippet)
- **Biodiversity / vegetation traits:** a 2025 MDPI systematic review covers vegetation and raw-material retrieval from hyperspectral data. A PANGAEA EnMAP plant-trait dataset is under a moratorium until 2026-11-30. — [Remote Sensing 18(5):798](https://www.mdpi.com/2072-4292/18/5/798); [PANGAEA 10.1594/PANGAEA.988012](https://doi.pangaea.de/10.1594/PANGAEA.988012) (snippets; multi-mission biodiversity specifics not confirmed)

### Inferences
- Every cross-mission study above starts by finding near-simultaneous or co-located scenes in two to four separate archives. The Frontiers study needed pairs less than an hour apart. A search that returns footprint, date, sensor and resolutions across archives targets exactly that step.
- The applications with the strongest published multi-mission evidence are cross-calibration/interchangeability, methane, water quality, agriculture time series and geology. Biodiversity is plausible but less directly evidenced here.
- CHIME and SBG are repeatedly given as reasons to harmonise now. A cross-archive index built today would extend naturally to them.

### Gaps
- No peer-reviewed study was found that builds a time series from EMIT, EnMAP and PRISMA together.
- No study was found that reports how its authors located coincident scenes, or how long that took.
- The ISPRS water-quality, CSIRO and EGU numbers come from snippets or abstracts and were not checked against full texts.

---

## 4. What agencies and standards bodies say about interoperability and discovery

### Takeaway
Agencies and standards bodies (NASA, CEOS, ESA/Copernicus, GEO, OGC) all promote open, machine-readable, standards-based metadata and federated discovery, and STAC has become the common catalogue standard (OGC Community Standard in 2025). However, CEOS ARD does not cover land hyperspectral surface reflectance (only aquatic), the CEOS federated systems are collection-level and multi-domain, and federating many STAC catalogues is still described as an open problem.

### Cited Findings
- **NASA SPD-41a (Science Information Policy):**
  - SMD-funded data should be available "without fees or restrictions", machine-readable, with standards-based metadata and an open licence.
  - The mission calibration/validation period "will not exceed six months".
  - The principle is "as open as possible, as restricted as required, and always secure".
  - Existing missions and grants before ROSES-2023 are encouraged, not required, to comply.
  — [NASA Science Information Policy](https://science.nasa.gov/researchers/science-data/science-information-policy/); [Earthdata SPD-41a](https://earthdata.nasa.gov/news/spd-41a) (snippets; SPD-41 first released 2021)
- **NASA and STAC:** STAC is an approved NASA ESDS convention and "has already been adopted by NASA Earthdata search". — [NASA ESCO STAC](https://www.earthdata.nasa.gov/about/esdis/esco/standards-practices/stac)
- **NASA FAIR:** the O'FAIR guide recommends FAIR for SMD data products (collections only so far). — [NASA ESCO O'FAIR Guide](https://www.earthdata.nasa.gov/about/esdis/esco/standards-practices/ofair-guide)
- **OGC:** STAC was approved as an OGC Community Standard (STAC core v1.1.0, API v1.0.0), document 25-004, dated 14 Oct 2025. — [OGC 25-004](https://docs.ogc.org/cs/25-004/25-004.html); [Development Seed, Nov 2025](https://developmentseed.org/blog/2025-11-19-expanding-stac)
- **How widely STAC is used:** Planet's "State of STAC" analysis found about 36,125 catalogs and 3,867 collections. — [Planet developers, State of STAC](https://developers.planet.com/tag/stac.html) (snippet; date not confirmed)
- **ESA / Copernicus:** the Copernicus Data Space Ecosystem STAC is described as "the largest and most comprehensive STAC catalog in terms of metadata globally", and its development fed into STAC v1.1. — [EGU25-17171](https://meetingorganizer.copernicus.org/EGU25/EGU25-17171.html) (Mar 2025)
- **ESA and CHIME:** ESA reports cooperation with ASI PRISMA and DLR EnMAP/DESIS on data harmonisation and precursor data before CHIME. — [ESA, Going hyperspectral for CHIME](https://www.esa.int/Applications/Observing_the_Earth/Copernicus/Going_hyperspectral_for_CHIME) (snippet)
- **ESA international workshop:** the third ESA workshop on international cooperation in spaceborne imaging spectroscopy (Nov 2024) aimed to strengthen coordination of space and ground segments, cal/val and **data access**, including coordinating acquisition plans across missions. — [ESA Hyperspectral 2024 workshop](https://hyperspectral2024.esa.int/) **[pre-2025]**
- **CEOS WGISS (federated discovery):**
  - ESA's FedEO and NASA's IDN together give access to data from >15 sources.
  - FedEO had >234 million granules in about 2,700 collections (March 2025).
  - IDN holds >50,000 dataset and service descriptions and imports FedEO collections. CEOS MIM keywords are shared between the two.
  — [CEOS, WGISS CDA 2025](https://ceos.org/news/wgiss-cda-2025)
  - The WGISS-61 FedEO report (March 2026) notes ongoing work on CEOS collection and granule discovery best practices using STAC. — [WGISS-61 FedEO report](https://ceos.org/document_management/Working_Groups/WGISS/Meetings/WGISS-61/4.2_FedEO_Report_v1.pdf)
  - WGISS-59 actions include CEOS-ARD keywords for FedEO and IDN discovery. — [WGISS-59 actions](https://ceos.org/document_management/Working_Groups/WGISS/Meetings/WGISS-59/WGISS-59%20Actions.pdf)
  - The older CEOS model: Connected Data Assets (IDN, FedEO, CWIC) as a single entry point using CEOS OpenSearch. — [WGISS brochure 2018](https://ceos.org/document_management/Working_Groups/WGISS/Documents/WGISS%20Brochure%202018/CEOSS_WGISS_4_181017.pdf) **[pre-2025]**
- **CEOS ARD:**
  - The Aquatic Reflectance PFS explicitly covers "both multispectral and hyperspectral imaging sensors". — [CEOS-ARD PFS Aquatic Reflectance v2.0](https://ceos.org/ard/files/PFS/AR/v2.0/CEOS-ARD_Product_Family_Specification_Aquatic_Reflectance-v2.0.pdf)
  - The Surface Reflectance PFS is aimed at multispectral VIS/NIR/SWIR sensors. — [CEOS-ARD PFS Surface Reflectance v5.0.1](https://ceos.org/ard/files/PFS/SR/v5.0.1/CEOS-ARD_Product_Family_Specification_Surface_Reflectance-v5.0.1.pdf) (snippet-based; check the applicability section)
  - CEOS-ARD does not mandate a format (STAC is not required). The 2024 strategy says version control "needs to be formalized within the framework, for example through STAC". — [CEOS ARD FAQ](https://ceos.org/ard/faq.html); [CEOS-ARD Strategy, Oct 2024](https://ceos.org/ard/files/CEOS%20Analysis%20Ready%20Data%20Strategy%202024%20October%202024.pdf) **[pre-2025]**
  - EnMAP offers an "ARD" product (EOC Geoservice / EO-Lab). — [EnMAP data access](https://www.enmap.org/data_access/). CEOS-ARD compliance not verified.
- **IEEE GRSS ISIS:** the International Spaceborne Imaging Spectroscopy technical committee (founded 2010) aims "to foster increased synergy and interoperability among current and future international imaging spectroscopy (hyperspectral) missions". The IEEE P4001 working group covers hyperspectral terminology, characterisation and data-format standards. — [IGARSS 2010 ISIS workshop](https://igarss2010.org/ISISWorkshop.html) **[pre-2025]**; [GRSS ISIS report](https://www.grss-ieee.org/wp-content/uploads/2013/07/ISIS_GRSS_report_final.pdf) **[pre-2025]**; [IEEE SA P4001 Hyperspectral WG](https://sagroups.ieee.org/sagroups-hyperspectral/mission-statements/)
- **GEO:**
  - The "Earth Intelligence for All" Post-2025 Strategy was adopted at GEO-19 (2023). The draft 2026–2030 implementation plan was presented at GEO-20 (May 2025).
  - GEO's open-data page prioritises machine-actionable data management plans and "enhancing the usability of open data".
  - A GEO presentation says "the societal benefits of Earth Observation cannot be achieved without data sharing."
  — [GEO Open Data, Open Knowledge and Infrastructure](https://earthobservations.org/our-work/solutions/open-data-open-knowledge-and-infrastructure); [GEO Post-2025 Strategy Summary](https://old.earthobservations.org/documents/geoweek2023/ministerial_package/GEO%20Post%202025%20Strategy%20Summary.pdf) **[pre-2025]**; [GEO-20 draft implementation plan](https://earthobservations.org/storage/events/GEO-Global-Forum/geo-20/GEO-20-3.2(Rev1)_Draft%20GEO%20Post-2025%20Strategy%20Implementation%20Plan.pdf); [GEO-21 infrastructure plan](https://earthobservations.org/storage/events/GEO-Symposium-2026/documents/GEO-21-4.2.1_GEO%20Infrastructure%20Implementation%20Plan.pdf)
- **Commercial providers on STAC:** Planet publishes Tanager open data on a STAC catalogue. — [Planet](https://www.planet.com/pulse/unleash-the-power-of-hyperspectral-over-50-tanager-radiance-datasets-now-available-on-planet-s/)

### Inferences
- Policy is aligned with the project's hypothesis. NASA, ESA/Copernicus, GEO and CEOS all call for open, standards-based metadata and federated discovery, and STAC is now an OGC standard used by NASA, Copernicus and Planet. A hyperspectral-only index built on common features fits this direction rather than competing with it.
- There is a gap that a hyperspectral-specific tool fills. CEOS-ARD has no land hyperspectral surface-reflectance specification, and FedEO/IDN work mainly at collection level and across all domains. No source says they expose spectral resolution as a searchable field (not verified).

### Gaps
- No CEOS WGISS or WGCV document specifically on hyperspectral discovery or metadata was found.
- No current CMR-STAC detail for EMIT was retrieved.
- The exact text of the GEO Data Sharing Principles after 2025 was not retrieved.
- Whether EnMAP, PRISMA, DESIS or HISUI collections are registered in FedEO/IDN was not checked.
- Whether the CEOS Surface Reflectance PFS excludes hyperspectral sensors should be confirmed from its applicability section.

---

## 5. Counter-arguments: why a unified search might be unnecessary or hard

### Takeaway
There are real counter-arguments:
- Federated catalogues and aggregators already exist (CEOS FedEO/IDN, NASA Earthdata, Google Earth Engine).
- Many users prefer to go to providers directly.
- Licences (EnMAP no public redistribution, PRISMA group-only, commercial tasking) limit what a third-party portal may serve.
- Surveys suggest pricing, licensing and preprocessing, not discovery alone, are the bigger frictions.
- Mission continuity is uncertain (SBG/EAGLE).

A discovery-only index that links back to agency portals avoids most of the licence problems. It does not fix the preprocessing or harmonisation burden.

### Cited Findings
- **Existing federated discovery:** CEOS FedEO and IDN cover >15 sources, >234 million granules and about 2,700 collections (Mar 2025). — [CEOS WGISS CDA 2025](https://ceos.org/news/wgiss-cda-2025)
- **Existing aggregators:** Google Earth Engine lists EMIT L1B/L2A and EO-1 Hyperion (and NEON airborne). My search found no EnMAP or PRISMA collections there. — [GEE hyperspectral datasets](https://developers.google.com/earth-engine/datasets/tags/hyperspectral)
- **NASA Earthdata search supports STAC**, so EMIT is already discoverable through standard tools. — [NASA ESCO STAC](https://www.earthdata.nasa.gov/about/esdis/esco/standards-practices/stac)
- **Users prefer providers directly:** 63% prefer ordering directly from operators, and 28% use resellers or marketplaces. — [Geoawesome survey, May 2025](https://geoawesome.com/eo-hub/getting-satellite-data-how-long-does-it-really-take-survey-results/)
- **Discovery may not be the main bottleneck:**
  - In the Geoawesome survey, pricing confusion (40%) and data availability (29%) rank above licensing (19%). The most wanted improvement is pricing transparency (50%); simplified ordering platforms get 25%. — [Geoawesome](https://geoawesome.com/eo-hub/getting-satellite-data-how-long-does-it-really-take-survey-results/)
  - The Big Earth data survey lists processing capacity and "required time effort to (pre-) process data" next to heterogeneity. — [Wagemann et al.](https://www.sciencedirect.com/science/article/abs/pii/S0098300421002077) **[pre-2025]**
- **Harmonisation is harder than discovery:**
  - The PRISMA–EnMAP study found different band counts and irradiance references, and systematic offsets over bare soil (RMSE 0.238 Madrid, 0.263 Sevilla). — [La Pegna et al. 2026](https://www.frontiersin.org/articles/10.3389/frsen.2026.1856867/full)
  - CSIRO found cross-track illumination corrections were needed for PRISMA and EMIT, and differences at low-abundance features. — [CSIRO IGARSS25](https://research.csiro.au/eoi/wp-content/uploads/sites/403/2025/09/IGARSS25_Miles_GuideToComparisonOfHyperspectralSatelliteSensors.pdf)
- **Licence barriers:**
  - EnMAP may not be distributed "through a public network or portal". — [DLR EnMAP licence](https://geoservice.dlr.de/resources/licenses/enmap/EnMAP-Data_License.pdf)
  - PRISMA redistribution is allowed only within the registered group. — [ASI PRISMA licence](https://prismauserregistration.asi.it/LICENCE_TO_USE_PRISMA_DATA.pdf)
  - New Tanager tasking "typically requires a commercial agreement". — [Planet](https://www.planet.com/pulse/unleash-the-power-of-hyperspectral-over-50-tanager-radiance-datasets-now-available-on-planet-s/)
  - DESIS commercial data are sold through TCloud. — [DLR DESIS paper](https://elib.dlr.de/209607/1/The_data_archive_of_the_spaceborne_imaging_spectrometer_mission_DESIS.pdf) **[pre-2025]**
- **Federation is technically hard even with STAC:** "how do you search across multiple independent catalogs?" — [Development Seed, Nov 2025](https://developmentseed.org/blog/2025-11-19-expanding-stac)
- **Mission continuity risk:** a proposed 50% FY26 cut to NASA Earth Science and a JPL stop-work on SBG were reported; SBG-TIR is paused or stopped per GAO (23 Jul 2026); EAGLE-VSWIR is NET 2029. PRISMA-SG slipped from 2025–26 to 2031. — [Cornell Gold Lab](https://blogs.cornell.edu/goldlab/lab-news/whynasasbgmatters/); [GAO-26-108556](https://files.gao.gov/reports/GAO-26-108556/index.html); [AGU Perspectives 2026](https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2026CN000345); [Thales Alenia Space, Jul 2026](https://www.thalesgroup.com/en/news-centre/press-releases/thales-alenia-space-develop-satellite-and-provide-platform-prisma-0)
- **Small open commercial share:** Planet's open Tanager set is ">50" datasets. — [Planet](https://www.planet.com/pulse/unleash-the-power-of-hyperspectral-over-50-tanager-radiance-datasets-now-available-on-planet-s/)

### Inferences
- The strongest rebuttal to "aggregators already exist" is that:
  - CEOS FedEO/IDN and Earth Engine are multi-domain and collection-oriented;
  - Earth Engine lacks EnMAP and PRISMA (per my search);
  - none was shown to let users filter by spectral resolution across hyperspectral missions.
  This is still to be confirmed by the portal-comparison researchers.
- Licence terms appear to allow *indexing metadata and linking out*, but not re-serving pixels. That fits a discovery-only design. Whether footprint metadata or quicklook images may be republished under the EnMAP and PRISMA terms was not checked (and is out of scope).
- An honest framing for the write-up: unified discovery is necessary but not sufficient. It lowers the first barrier (finding co-located, comparable scenes). Harmonisation, licensing and preprocessing remain.

### Gaps
- No study was found that shows users would *not* benefit from a unified search, or that measures how much of the friction comes from discovery versus processing for hyperspectral data specifically.
- The Microsoft Planetary Computer hyperspectral holdings were not checked.
- No other hyperspectral-specific aggregator was confirmed in this research (the portal-comparison researchers cover this).
- Whether the metadata-redistribution terms in the EnMAP and PRISMA licences allow footprints to be republished was not checked.
