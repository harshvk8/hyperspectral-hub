# Who uses spaceborne hyperspectral data (science, defence, commercial) and how countries share or restrict it, as of December 2026

Method: web searches and page reads on 2026-12-05, with a generic client and no keys or personal details. This note builds on `research_notes/Project value approach and workflows/other_archives_access.md` (2026-11-29). That note covers the access routes, licence wording and live API tests for Hyperion, EnMAP, DESIS, PRISMA, Tanager, Wyvern, HISUI and Pixxel; this note does not repeat them. Here, "older" marks material from before 2025. Several pages could not be read: the NRO press-release site (HTTP 403), the NASA Earthdata policy page (HTTP 403), eCFR (bot block), a UN PDF (too large) and the Goetz 2009 PDF (HTTP 404). Where that happened, the finding says it rests on a search-result summary.

Interpretation of the student's note: (1) Are hyperspectral instruments mainly used for science, and how much for defence or security? (2) Do countries share hyperspectral data outside their borders, and on what terms?

## 1. Origins: science and defence roots of imaging spectroscopy

### Takeaway
Imaging spectroscopy grew up in civil science at NASA/JPL: a field spectrometer in 1974, the airborne AIS in 1983 and AVIRIS in 1987, then Hyperion in space in 2000. The US military developed it in parallel, and its clearest space programme was the Air Force's TacSat-3/ARTEMIS (2009–2012). So the technology has two roots, but the open data archives that exist today descend from the science side.

### Cited Findings
- Goetz's history timeline lists a 1974 JPL field spectrometer, the 1983 AIS flight over Cuprite, Nevada, and AVIRIS in 1987. It also lists HIRIS, which was proposed for NASA's EOS and never flown. — [Goetz, "Three decades of hyperspectral remote sensing of the Earth" (abstract, WUR copy)](https://wur.nl/upload_mm/0/d/2/ce69fa37-ceca-450c-ab55-b114a49e5e50_IEEE_Goetz_27years_Abstract.pdf). The full PDF link returned 404; these points come from a search summary of the timeline.
- Goetz: of the proposed systems (AVIRIS, SISEX, HIRIS), "only AVIRIS was brought to fruition and it remains the premier optical airborne imaging system". — [Goetz abstract](https://wur.nl/upload_mm/0/d/2/ce69fa37-ceca-450c-ab55-b114a49e5e50_IEEE_Goetz_27years_Abstract.pdf)
- NASA Spinoff (2007, older): "Beginning with AVIRIS and continuing with Hyperion, hyperspectral imagery is helping to broaden NASA's understanding of Earth." — [NASA Spinoff 2007](https://spinoff.nasa.gov/Spinoff2007/er_1.html)
- Hyperion launched on EO-1 on 21 November 2000. EO-1 was a "technology pathfinder" for spaceborne imaging spectroscopy. — [NASA NTRS EO-1 document](https://ntrs.nasa.gov/api/citations/20080003905/downloads/20080003905.pdf)
- Defence side: TacSat-3 (Air Force Research Laboratory) carried the Raytheon ARTEMIS hyperspectral imager. Its goal was to deliver "processed information to the warfighter on the ground within 10 minutes" of a single pass.
  - It made about 2,100 image collects in roughly 13 months; a later release says over 2,200.
  - It was handed to the Air Force as an operational asset in June 2010, after its May 2009 launch, and re-entered on 30 April 2012.
  - Sources: [Air Force, "TacSat-3 completes groundbreaking experimental mission"](https://www.af.mil/News/Article-Display/Article/116422/tac-sat-3-completes-groundbreaking-experimental-mission); [AFMC](https://www.afmc.af.mil/News/Article-Display/Article/154534/tactical-satellite-3-to-demonstrate-rapid-delivery-of-imagery/); [eoPortal TacSat-3](https://eoportal.org/satellite-missions/tacsat-3)
- In 2023 the NRO gave six hyperspectral providers five-year study contracts of about $300,000 each: BlackSky, Orbital Sidekick, Pixxel, Planet, Xplore and HyperSat. — [TechCrunch 2023-03-22](https://techcrunch.com/2023/03/22/america's-space-based-spy-agency-awards-six-contracts-to-hyperspectral-imagery-providers); [NRO press release PDF 2023](https://www.nro.gov/Portals/65/documents/news/press/2023/HSI_Study_Contracts_Press_Release_FINAL.pdf)

### Inferences
- The student's sense that the instruments were "created for science" fits the civil line from AIS to AVIRIS, Hyperion and EMIT. But the military funded and flew its own hyperspectral satellite (TacSat-3) and still buys hyperspectral data. "Both roots" is more accurate than "science only".

### Gaps
- Defence history before TacSat-3 is not sourced here. The candidates are the US Navy/NRL HYDICE airborne sensor, the Air Force MightySat II.1 FTHSI (2000), and OrbView-4 "Warfighter-1" (lost at launch in 2001). This is background knowledge, unverified in this session.
- Transon et al. 2018 and Qian 2021 were not read.

## 2. Science, defence, commercial or dual-use: how current and past missions divide

### Takeaway
Government missions in Europe, the US and Japan run as civil science missions with no defence role stated: EMIT, EnMAP, PRISMA, DESIS, HISUI, Hyperion and the planned CHIME and SBG. India's HySIS is civil but also open to its defence forces. China's GF-5 and ZY-1 02D are civil, run by ministries. The commercial constellations (Pixxel, Planet Tanager, Wyvern, Orbital Sidekick) are dual-use in practice: they sell to energy and agriculture customers and also hold defence or intelligence contracts. Only TacSat-3/ARTEMIS is a purely military hyperspectral satellite with a public record.

### Cited Findings
**Science and civil**
- EnMAP (DLR, launched 1 April 2022): 30 m resolution; 420–1,000 nm in 95 channels and 900–2,450 nm in 135 channels. — [DLR EnMAP](https://www.dlr.de/en/research-and-transfer/projects-and-missions/enmap/first-german-hyperspectral-sensor-in-space)
- A USGS characterisation report frames EnMAP's uses as "environmental monitoring, resource management, crop classification, pollution control". — [USGS OFR 2021-1030-S](https://pubs.usgs.gov/publication/ofr20211030S)
- China's GF-5 carries AHSI (30 m, 5 nm spectral resolution, VNIR–SWIR). Its users, including the Ministry of Ecology and Environment, signed off formal operations of GF-5 02 in January 2024. The released products were environmental: ozone, NO2, soil moisture and water quality maps. — [Wikipedia Gaofen](https://en.wikipedia.org/wiki/Gaofen); [China Daily 2024-01-24](https://www.chinadaily.com.cn/a/202401/24/WS65b06ce0a3105f21a507e034.html)

**India's HySIS: civil with defence access**
- HySIS (ISRO, launched November 2018, older) has 55 bands and is meant for agriculture, forestry and coastal and water assessment. Its data "will also be accessible to India's defence forces". — [Wikipedia HySIS](https://en.wikipedia.org/wiki/HySIS); [ISRO HySIS data page](https://www.isro.gov.in/Glimps_of_HyperSpectral_Data_Captured_by_HySIS.html)
- Media claims about its military use were disputed. Experts told ThePrint the claims were exaggerated; one analyst saw its main passive military value as spotting camouflage. — [ThePrint 2018](https://theprint.in/science/the-militaristic-claims-of-isros-latest-satellite-have-been-greatly-exaggerated/158545)

**Commercial and dual-use**
- Pixxel (India):
  - Received the first iDEX Prime (Space) grant under the Mission DefSpace Challenge for Indian Air Force small satellites of up to 150 kg (EO, IR, SAR, hyperspectral). — [Geospatial World](https://geospatialworld.net/news/pixxel-350th-idex-miniaturised-satellites); [Satellite Today 2023-07-26](https://satellitetoday.com/government-military/2023/07/26/pixxel-wins-grant-to-build-multi-payload-satellites-for-indias-air-force)
  - In June 2025 it received a second iDEX SPARK grant (DISC 8 Challenge 6.2) for hyperspectral and MWIR payloads for the Indian Air Force. — [Satnews 2025-06-11](https://satnews.com/2025/06/11/pixxel-signs-idex-spark-grant-agreement-to-develop-hyperspectral-mwir-payloads-for-the-indian-air-force/)
  - In May 2026 the NRO named Pixxel ("Indian startup Pixxel, to provide hyperspectral imagery") among three new awardees under its Commercial Solutions Opening, alongside EarthDaily and ICEYE. — [Breaking Defense 2026-05-04](https://breakingdefense.com/2026/05/nro-awards-three-new-contracts-for-commercial-satellite-data/)
  - It is also a NASA CSDA vendor (see the earlier note).
- NRO CSO: the final RFP came out in July 2025 and covers "electro-optical, SAR, hyperspectral, RF geolocation and LIDAR". The first tranche in February 2026 (HEO, SatVu, Sierra Nevada) included no hyperspectral vendor. — [Breaking Defense 2026-05-04](https://breakingdefense.com/2026/05/nro-awards-three-new-contracts-for-commercial-satellite-data/); [NRO 2026-02-10 release (search summary; page returned 403)](https://www.nro.gov/news-media-featured-stories/news-media-press-releases/Archived-Press-Releases/Press-Release-Article/Article/4402844/nro-advances-multi-phenomenology-remote-sensing-solutions/)
- Orbital Sidekick (US, GHOSt constellation, first satellites launched 15 April 2023):
  - Customers are mainly energy pipeline operators: Energy Transfer, Williams, ONEOK and Colonial Pipeline.
  - Defence sales go through In-Q-Tel, the US Air Force and the US Space Force, including a $16M STRATFI.
  - The company said in 2023 that defence and intelligence "isn't the primary market".
  - Sources: [Breaking Defense 2023-07](https://breakingdefense.com/2023/07/orbital-sidekick-taking-hyperspectral-imaging-from-the-garage-to-the-pentagon/); [TechCrunch 2023-01-31](https://techcrunch.com/2023/01/31/orbital-sidekick-raises-10m-to-bring-hyperspectral-imaging-to-oil-and-gas-pipeline-monitoring/amp); [eoPortal GHOSt](https://www.eoportal.org/satellite-missions/ghost)
- Planet was one of the 2023 NRO hyperspectral study awardees. — [TechCrunch 2023-03-22](https://techcrunch.com/2023/03/22/america's-space-based-spy-agency-awards-six-contracts-to-hyperspectral-imagery-providers)

### Inferences
| Mission | Operator / country | Category | Basis |
|---|---|---|---|
| EMIT | NASA/JPL, US | Science | NASA open data (section 4) |
| Hyperion (EO-1, 2000–2017) | NASA/USGS, US | Science / technology demonstration | NTRS; public domain |
| EnMAP | DLR, Germany | Science (commercial use allowed) | DLR; licence |
| DESIS | DLR + Teledyne, Germany/US (on ISS) | Science licence via DLR; commercial via Teledyne | earlier note |
| PRISMA | ASI, Italy | Science plus Italian commercial use | earlier note |
| HISUI | METI/JAXA, Japan (on ISS) | Civil | earlier note |
| CHIME, SBG (future) | ESA/EU; NASA | Science / Copernicus services | section 4 |
| GF-5 / GF-5 02, ZY-1 02D | China (ministries, CRESDA) | Civil government; defence use unknown | China Daily; UN deck |
| HySIS | ISRO, India | Civil, with defence access | Wikipedia; ThePrint |
| TacSat-3 / ARTEMIS | USAF/AFRL | Military | Air Force |
| Pixxel | India (private) | Commercial, dual-use (IAF, NRO, NASA CSDA) | iDEX; NRO |
| Orbital Sidekick | US (private) | Commercial, mainly energy; dual-use (USAF, USSF, In-Q-Tel, NRO study) | Breaking Defense |
| Planet Tanager | US (private) | Commercial; methane science with Carbon Mapper; NRO study awardee | TechCrunch; earlier note |
| Wyvern | Canada (private) | Commercial (government customers not researched) | earlier note |

- For the website's scope this means every archive in the plan is a science or commercial archive. No defence archive is public, so none can be included.

### Gaps
- Israel's SHALOM (ASI–ISA) status, and the Israeli defence role in it, were not researched.
- No public source was found on Chinese military use of GF-5 or ZY-1 hyperspectral data.
- Wyvern's and Planet's defence contracts were not checked.
- SBG's launch date was not checked.

## 3. Market and usage: how big each sector is

### Takeaway
Market reports disagree a lot: they put the total hyperspectral imaging market (all platforms, including lab and industrial cameras) at about US$0.26–0.3 billion in 2025–2026, rising to $0.5–1.8 billion by 2029–2031. Food and agriculture is usually the largest end use (about 29% in one report). One unattributed figure puts defence at about 31%. None of the reports read splits out the satellite segment, so they cannot show what share of satellite hyperspectral data goes to science versus defence.

### Cited Findings
- Mordor Intelligence (page read 2026-12-05):
  - Market size: "USD 259.31 million" in 2025, "USD 299.81 million" in 2026 and "USD 619.47 million" by 2031; CAGR "15.62%".
  - Food and agriculture "accounted for 28.63% of 2025 demand".
  - Defence is described only as having "high" volumes, with no share.
  - There is no satellite/airborne split. DoD and DARPA funding are named as drivers of spaceborne systems.
  - Source: [Mordor Intelligence](https://www.mordorintelligence.com/industry-reports/hyperspectral-imaging-market)
- BCC Research: hyperspectral imaging market "to Hit $473M by 2029". — [BCC Research press room](https://www.bccresearch.com/pressroom/ias/hyperspectral-imaging-market) (title only; not opened)
- MarketsandMarkets (press syndication dated 2026-03-12): "Hyperspectral Imaging Systems Market to $1.83 Billion by 2030". — [AOL syndication](https://lite.aol.com/tech/story/0022/20260312/9667324.htm); [MarketsandMarkets](https://www.marketsandmarkets.com/Market-Reports/hyperspectral-imaging-market-246979343.html) (not opened)
- A search summary credited an unnamed report with "defense segment held the largest share of 30.76% in 2025". The publisher could not be pinned down, so treat it as unverified. — search results for "hyperspectral imaging market share defense agriculture mining 2025 report" (no single URL confirmed)
- One outlier figure, "USD 22.04 Billion in 2024", appeared in the search results. It probably uses a much broader definition. — same search; not relied on
- The NRO's commercial hyperspectral spending is small next to its other imagery buys: the 2023 study contracts were about $300,000 each. — [TechCrunch 2023-03-22](https://techcrunch.com/2023/03/22/america's-space-based-spy-agency-awards-six-contracts-to-hyperspectral-imagery-providers)

### Inferences
- For a motivation section, defensible wording would be: "Market analysts rank agriculture and food as the largest commercial use of hyperspectral imaging, with defence a major but contested share. All such estimates cover every platform, not only satellites, and differ several-fold."
- On the science side, the government missions (EMIT, EnMAP, PRISMA, DESIS, HISUI) are funded and licensed as science missions. Their user communities are mostly researchers: EnMAP's Cat-1 role is "Scientific", and the DESIS licence is "solely granted for scientific use" (earlier note). Commercial providers state energy, agriculture and mining as their main markets, with defence as a growing customer (section 2). That supports "mainly science and civil, with real and growing defence use", not "rarely used in defence".

### Gaps
- No source found gives a satellite-only market split, or the share of satellite hyperspectral data by user type.
- The full market reports are paywalled, so their mining, oil and gas, and environment shares were not seen.
- No agency publishes user counts by sector. EnMAP and PRISMA user-statistics pages were not found in this session.

## 4. Data-sharing policies by country and agency: who shares across borders, and on what terms

### Takeaway
US government data (EMIT, Hyperion) is shared worldwide with no conditions. EU Copernicus data, which CHIME will be, is free, full and open to all, with only a general security carve-out. Germany (EnMAP, DESIS) and Italy (PRISMA) share with foreign users free of charge, but only after registration and under licences that forbid passing data on. EnMAP adds an EU sanctions-list check, and PRISMA keeps commercial exploitation for Italian-based organisations. Japan (HISUI) shares through the Tellus platform with an account. India (HySIS) and China (GF-5 AHSI) have no public route for foreign users that was found. China shares some ZY-1 data under bilateral MOUs. Commercial firms (Planet, Wyvern) release curated open sets under CC BY 4.0 and sell everything else.

### Cited Findings
**United States: NASA (EMIT, and Hyperion via USGS)**
- "NASA commits to the full and open sharing of Earth science data obtained from NASA Earth observing platforms, sub-orbital platforms, and field campaigns with all users as soon as these data become available."
- "There will be no period of exclusive access to NASA Earth science data. Following a post-launch checkout period, all data will be made available to the user community."
- The page returned 403; both quotes come from a search summary of it. — [NASA Earthdata Data and Information Policy](https://www.earthdata.nasa.gov/data-and-information-policy)
- Older NASA article title: "NASA Earth Science Data: Yours to Use, Fully and Without Restrictions". — [Earthdata article](https://earthdata.nasa.gov/learn/articles/nasa-earth-science-data-yours-use-fully-and-without-restrictions)
- USGS (Hyperion): "There are no restrictions on the use of data received from… EROS". — see earlier note, section 1

**European Union: Copernicus (CHIME)**
- Copernicus Sentinel data licence: users get "free, full and open access" to Sentinel data and service information, without warranty. — [Copernicus Sentinel data licence rev. 1](https://ads.atmosphere.copernicus.eu/licences/ec-sentinel)
- Copernicus data is openly accessible except in sensitive, security-related contexts. Delegated Regulation 1159/2013 allows restrictions for security, third-party intellectual property and personal-data reasons; the exact article text was not read. — [EUSPA "What is Copernicus"](https://eu-space.europa.eu/programmes/earth-observation-copernicus/what-copernicus); [Delegated Regulation (EU) 1159/2013](https://eur-lex.europa.eu/eli/reg/2013/1159/oj)
- The programme now sits under Regulation (EU) 2021/696. — [Copernicus Land data policy](https://land.copernicus.eu/en/data-policy)

**Germany: EnMAP and DESIS (from the earlier note, plus nationality points)**
- EnMAP is free for commercial and non-commercial use worldwide, but non-transferable. Licensees must check affiliated users "against the EU sanctions lists". Registration requires "full name and postal address… to comply with EU regulations". The Cat-2 commercial role is "only for German companies". — [EnMAP licence v1.1](https://geoservice.dlr.de/resources/licenses/enmap/EnMAP-Data_License_v1_1.pdf); [EnMAP FAQ](https://www.enmap.org/data/doc/EnMAP_FAQ.pdf)
- The DESIS licence is subordinate to Teledyne's NOAA licence, and use must be "consistent with U.S. security interests". — [DESIS licence](https://geoservice.dlr.de/resources/licenses/desis/DESIS_LicenseAgreementforScientificUse_1.0.pdf)

**Italy: PRISMA (from the earlier note)**
- Data is free to registered users worldwide. Commercial exploitation of derived products is limited to groups whose Main User belongs to "an organization with operational headquarters in Italy". — [ASI news 2022-04-21 (older)](https://www.asi.it/en/2022/04/the-prisma-hyperspectral-mission-opens-up-to-commercial-exploitation-of-products/)
- GEOSS describes the policy as "Quasi-open data policy with image disseminated at no user cost. Access to the PRISMA data requires user registration." — [GEOSS DAB PRISMA record](https://gs-service-production.geodab.eu/gs-service/services/essi/opensearch/query?si=1&ct=2&sources=ASI_PRISMA&outputFormat=application/json)

**Japan: HISUI**
- Data is free on Tellus with login and an application; commercial use needs an agreement; "Some data prohibits copying the original data to use outside of Tellus." — [Tellus HISUI](https://www.tellusxdp.com/en-us/catalog/data/hisui.html)

**India: HySIS**
- ISRO's public HySIS page shows sample images only. No public ordering or licence route for foreign users was found. — [ISRO HySIS](https://www.isro.gov.in/Glimps_of_HyperSpectral_Data_Captured_by_HySIS.html)

**China: GF-5 AHSI and ZY-1 02D/02E**
- WMO OSCAR lists GF-5's data access as "TBD", with no link. — [WMO OSCAR GF-5](https://space.oscar.wmo.int/satellites/view/gf_5)
- CNSA-GEO (launched at GEO Week, November 2019, older) opened Gaofen 16 m data to global users. It does not cover hyperspectral data. — [UNOOSA/UN-SPIDER 2019 presentation](https://www.unoosa.org/documents/pdf/psa/activities/2019/UNSPIDERBeijing2019/PRESENTATIONS/Session3-19_China_Satellite_Data_Applicaions_and_Global_sharing.pdf)
- A 2025 UN presentation on China's natural-resources satellites describes an international sharing service:
  - "35 international nodes, covering 95 countries and 18 regions" as of December 2024.
  - "High-resolution (2m) satellite data free of charge under the 3/5 year MOU/writing consents", from satellites including ZY1-02C/02D. ZY1-02D carries the AHSI hyperspectral sensor.
  - The PDF was too large to open; these points come from a search summary.
  - Source: [UN SDGs, "Data Sharing and Applications of China's Natural Resources Satellites for SIDS" (2025)](https://sdgs.un.org/sites/default/files/2025-09/3.%20Data%20Sharing%20and%20Applications%20of%20China%27s%20Natural%20Resources%20Satellites%20for%20SIDS_0.pdf)

**Commercial companies**
- Planet's Tanager open data and Wyvern's Open Data Program are CC BY 4.0 with no registration. — earlier note, section 5
- Pixxel: no open archive found. Access is through NASA CSDA under an EULA (US federally funded researchers) or bought through UP42. — earlier note, section 5

### Inferences
- Cross-border sharing for science is the norm among the European, US and Japanese agencies. None of the licences read excludes foreign nationals by nationality as such. The limits are:
  - registration with identity (EnMAP, PRISMA, HISUI);
  - sanctions screening (EnMAP);
  - bans on onward redistribution (EnMAP, DESIS, PRISMA);
  - commercial use kept for national companies (EnMAP Cat-2, PRISMA).
- So the student's "all the countries are accepting it" is roughly true for the Western civil missions, with these conditions. It is not shown for India's HySIS or China's GF-5 AHSI. China shares some hyperspectral data (ZY-1 02D) only through government-to-government MOUs.

### Gaps
- No CHIME-specific data-policy text was found. Its Copernicus status makes free, full and open access likely, but that is an inference.
- The detailed policy for ZY-1 02D/02E hyperspectral data for foreign individuals, and any CRESDA web ordering route for foreigners, were not confirmed.
- India's Remote Sensing Data Policy and NRSC's HySIS dissemination terms were not read.
- Whether EnMAP or PRISMA refuse users from particular countries beyond the sanctions lists is not stated in any text read.

## 5. Export controls and security limits on hyperspectral systems and data

### Takeaway
Hyperspectral satellites themselves are export-controlled. In the US, a spacecraft with an electro-optical hyperspectral payload of 40 or more VNIR/SWIR bands and a ground sample distance finer than 30 m is a defence article under ITAR (USML Category XV(a)(7)). For data, the US NOAA licence uses a three-tier system that eases conditions when similar foreign data is already available. Germany's SatDSiG covers hyperspectral sensors only above 49 channels and at 10 m or finer. EnMAP, at 30 m, falls outside it. The current open science archives (EMIT 60 m, EnMAP 30 m, PRISMA 30 m, Hyperion 30 m) sit at or above these resolution thresholds, which goes a long way to explaining why their data can be shared openly.

### Cited Findings
**United States: ITAR and EAR (hardware)**
- USML Category XV(a)(7) covers spacecraft with:
  - "(ii) Electro-optical hyperspectral with 40 spectral bands or more in the VNIR, short-wavelength infrared (SWIR)… having a Ground Sample Distance (GSD) less than 30 meters";
  - (iii) 40 or more MWIR bands with Δλ ≤ 20 nm FWHM, or wider bands with GSD < 200 m;
  - (iv) 40 or more LWIR bands with Δλ ≤ 50 nm FWHM, or wider bands with GSD < 500 m.
  - The text was read from the Harvard-Smithsonian CfA export-compliance page, which shows no date. Check the current 22 CFR 121.1 before relying on it.
  - Source: [Harvard CfA, "Typical Hardware That Requires an Export License"](https://lweb.cfa.harvard.edu/spp/ec/echardware.html)
- The 2014 Export Control Reform moved most other spacecraft to the EAR under ECCN 9A515. A spacecraft carrying a USML-described payload goes back under ITAR. — [Federal Register 2014-05-13, USML Cat XV revision](https://www.federalregister.gov/documents/2014/05/13/2014-10806/amendment-to-the-international-traffic-in-arms-regulations-revision-of-us-munitions-list-category-xv); [Federal Register 2017-01-10](https://www.govinfo.gov/content/pkg/FR-2017-01-10/html/2016-31755.htm)

**United States: NOAA commercial remote-sensing licences (data and operations), 15 CFR Part 960 (2020 rule)**
- Licences are sorted into Tier 1, 2 or 3:
  - Standard conditions are in § 960.8, Tier 2 conditions in § 960.9, and Tier 3 conditions in § 960.10.
  - For Tier 3, the Secretaries of Defense and State may impose "temporary conditions" for national security and foreign policy reasons.
  - Unenhanced data that is "already available from any domestic or foreign entity" is Tier 1.
  - Sources: [Federal Register 2020-05-20](https://www.federalregister.gov/documents/2020/05/20/2020-10703/licensing-of-private-remote-sensing-space-systems); [15 CFR 960 Appendix C](https://www.law.cornell.edu/cfr/text/15/appendix-C_to_part_960)
- NOAA's Commercial Remote Sensing Regulatory Affairs (CRSRA) publishes foreign "benchmark" tables, used to separate Tier 1 from Tier 2 for sensor types including hyperspectral. The Q2 2023 table lists Pixxel's Shakuntala (India): 10 m, about 150 bands, 470–900 nm. — [NOAA Q2 2023 Foreign Benchmarks (older)](https://www.nesdis.noaa.gov/s3/2023-08/Q2-2023_ForeignBenchmarks-FINAL.pdf)
- As of Q1 2024 (older), CRSRA had 73 Tier 1 licences, 1 Tier 2 and 20 Tier 3. — [NOAA Q1 2024 Availability Benchmarks](https://www.NESDIS.NOAA.gov/s3/2024-03/(U)Q1-2024_AvailabilityBenchmarks-03-01-2024.pdf) (from a search summary)
- The DESIS licence (via DLR) is subject to Teledyne's NOAA licence. — [DESIS licence](https://geoservice.dlr.de/resources/licenses/desis/DESIS_LicenseAgreementforScientificUse_1.0.pdf)

**Germany: SatDSiG and SatDSiV**
- SatDSiG § 2 Abs. 1 Nr. 4 defines a "hochwertiges Erdfernerkundungssystem" as a system whose sensors can produce "Daten mit besonders hohem Informationsgehalt". § 2 Abs. 2 lets the ministry set the criteria by regulation, naming geometric resolution, "Zahl der Spektralkanäle und spektrale Auflösung", radiometric and temporal resolution. — [SatDSiG § 2](https://www.gesetze-im-internet.de/satdsig/__2.html)
- SatDSiV § 1:
  - Abs. 1 general threshold: 2.5 m or finer.
  - Abs. 2 Nr. 3: "die Zahl der Spektralkanäle 49 übersteigt (super- und hyperspektrale Sensoren) und in mindestens einer Raumrichtung eine geometrische Auflösung von 10 Metern oder weniger erzeugt werden kann."
  - Thermal infrared: 5 m. Radar: 3 m.
  - Source: [SatDSiV § 1](https://www.gesetze-im-internet.de/satdsiv/__1.html)
- EnMAP's resolution is 30 m. — [DLR EnMAP](https://www.dlr.de/en/research-and-transfer/projects-and-missions/enmap/first-german-hyperspectral-sensor-in-space)

### Inferences
- EnMAP (30 m, about 230 channels) is above SatDSiV's 10 m hyperspectral threshold. So SatDSiG's sensitivity check and distribution licensing most likely do not apply to EnMAP data. EnMAP's limits come from its DLR licence, not from security law.
- A future German hyperspectral sensor at ≤10 m with more than 49 channels would fall under SatDSiG, which brings a distributor licence and a per-request sensitivity check.
- The US ITAR threshold (≥40 VNIR/SWIR bands, GSD < 30 m) concerns exporting the spacecraft hardware, not the data. Sub-30 m US hyperspectral systems are ITAR spacecraft. Their data distribution is governed by the NOAA licence tier, and foreign availability, for example Pixxel at 5–10 m, pushes that tier down.
- Planet Tanager at about 30 m sits right at the ITAR line. Its exact GSD and its tier were not checked.
- The 30 m figure recurring across EnMAP, PRISMA, Hyperion and GF-5 AHSI fits these thresholds. Science missions have stayed at resolutions that security laws treat as uncontrolled or low-risk. This is an interpretation; no source states it as the design reason.
- Wassenaar: no hyperspectral-specific Wassenaar control on data was found. The Category 6 camera and sensor controls apply to hardware and were not researched.

### Gaps
- The current eCFR text of 22 CFR 121.1 and of 15 CFR 960.8–960.10 could not be read (eCFR bot block). Any hyperspectral-specific NOAA licence condition, such as a limit on spectral resolution in distributed data, is unconfirmed.
- The Tier assigned to Planet's Tanager, Orbital Sidekick's GHOSt and Wyvern's systems was not found. NOAA publishes licence lists, but they were not read.
- Wassenaar Arrangement list entries for hyperspectral cameras (for example Category 6.A.2) were not checked.
- No evidence was found of "shutter control" being applied to any hyperspectral system.

## 6. What this means for the website: which archives can be searched, linked and shown to an international audience

### Takeaway
Every archive in the plan can be searched and linked from any country, because their metadata catalogues are public (see the earlier note). EMIT, Hyperion, Tanager open data and Wyvern open data can also be previewed and redistributed. EnMAP, DESIS, PRISMA and HISUI need each visitor to register with the provider, and the site should only link out. Pixxel and other commercial archives can only point to vendors. HySIS and GF-5 AHSI should be left out, because there is no public catalogue or foreign access route. No export-control or security law found stops the site from showing footprints and links to anyone.

### Cited Findings
- Open with no conditions:
  - NASA ("full and open sharing… with all users") — [NASA Earthdata policy](https://www.earthdata.nasa.gov/data-and-information-policy)
  - USGS ("no restrictions") — earlier note, section 1
  - Planet Tanager and Wyvern, CC BY 4.0 — earlier note, section 5
- Free with registration, no redistribution:
  - EnMAP, with an EU sanctions check — [EnMAP licence v1.1](https://geoservice.dlr.de/resources/licenses/enmap/EnMAP-Data_License_v1_1.pdf)
  - DESIS, science only and under US security terms — [DESIS licence](https://geoservice.dlr.de/resources/licenses/desis/DESIS_LicenseAgreementforScientificUse_1.0.pdf)
  - PRISMA — [PRISMA licence 1.7](https://prismauserregistration.asi.it/LICENCE_TO_USE_PRISMA_DATA.pdf)
  - HISUI — [Tellus HISUI](https://www.tellusxdp.com/en-us/catalog/data/hisui.html)
- No public foreign route found: GF-5 ("TBD" data access) — [WMO OSCAR GF-5](https://space.oscar.wmo.int/satellites/view/gf_5); HySIS — [ISRO HySIS](https://www.isro.gov.in/Glimps_of_HyperSpectral_Data_Captured_by_HySIS.html)

### Inferences
| Archive | Search and link for any visitor | Previews | Visitor must register | Store or redistribute | Include? |
|---|---|---|---|---|---|
| NASA EMIT | Yes | Yes | Earthdata Login for downloads (per earlier project notes) | Yes | Yes (done) |
| USGS Hyperion | Yes | Yes | No | Yes, public domain | Yes |
| Planet Tanager open data | Yes | Yes | No | Yes, CC BY 4.0 | Yes |
| Wyvern open data | Yes | Yes | No | Yes, CC BY 4.0 | Yes |
| DLR EnMAP | Yes (public STAC) | L0 quicklooks only | Yes; sanctions-checked | No | Yes, search and link only |
| DLR DESIS | Yes (public STAC) | No | Yes; science-only licence | No | Yes, search and link only |
| ASI PRISMA | Yes (GEOSS footprints) | No | Yes, with project form | No | Yes, search and link only |
| JAXA/METI HISUI | Needs Tellus login | No | Yes | Unclear | Later, link only |
| Pixxel, Orbital Sidekick, other commercial | Vendor catalogues only | Vendor-dependent | Purchase or CSDA EULA | No | Optional "find in vendor" links |
| ESA CHIME (from about 2028–2030) | Likely (Copernicus) | Likely | Copernicus account likely | Likely free and open | Future |
| ISRO HySIS | No public catalogue found | No | n/a | n/a | Exclude |
| China GF-5 AHSI / ZY-1 02D | No public catalogue found | No | MOU-based | n/a | Exclude |

- Motivation-section framing: "Hyperspectral satellites were built mainly for science. Government missions in the US, Europe and Japan share their data across borders free of charge. But each agency uses its own catalogue, registration and licence, and defence-relevant detail is limited by resolution thresholds in national law. No single site searches them all." This rests on the findings above and on the earlier note's finding that no cross-archive scene search was found.
- Nothing found suggests that showing public metadata footprints of foreign missions to users in any country breaches export or security law. The site must not proxy or cache restricted-licence data for visitors (earlier note).

### Gaps
- Whether US sanctions or EU sanctions oblige a university website to block users from embargoed countries for the open archives was not researched. The project may want university legal advice if it adds accounts.
- CHIME's actual access model is unconfirmed until ESA publishes it.
