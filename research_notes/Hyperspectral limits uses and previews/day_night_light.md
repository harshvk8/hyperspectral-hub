# Day, night and light sources in spaceborne hyperspectral data (as of December 2026)

Researched 2026-12-05. Only public web pages and the public NASA CMR API were used, with no login or token. The CMR counts below are live numbers from 2026-12-05 and grow daily.

## 1. Are the instruments passive or active? What light do they measure? Do any carry an emitter?

### Takeaway
The student's idea of an "emitter" is wrong for all of these missions. EMIT, EnMAP, PRISMA, DESIS, Hyperion, Tanager and AVIRIS-3 are passive imaging spectrometers. In daytime they record sunlight reflected by the surface and atmosphere, plus a little heat in the far shortwave infrared (SWIR) from very hot sources. At night they can record only light that the ground gives off itself: lamps, fires and gas flares. None of them carries a lamp or laser. Instruments that send out their own light (lidar) are a different class, and no spaceborne hyperspectral lidar exists (see question 5).

### Cited Findings
- EMIT takes "mineralogical measurements of **sunlit** regions of interest between 52° N latitude and 52° S latitude" — [NASA Earthdata EMIT instrument page](https://www.earthdata.nasa.gov/data/instruments/emit) (via search snippet).
- EMIT coverage "is built up from along-track orbit acquisitions when the **illumination conditions are appropriate** over the EMIT target areas". Dark-signal (instrument-offset) frames are taken on the **unlit** side of the Earth — [JPL EMIT operations page](https://earth.jpl.nasa.gov/emit/instrument/operations) (via search snippet).
- A 2026 Carbon Mapper paper calls EMIT "a targeted imaging spectrometer acquiring data over selected regions during daytime overpasses". Daytime fire and flare detection works "by isolating blackbody emission from **solar backscattered radiance**". A flare at about 1800 K "exhibits enhanced radiance in SWIR bands … with a peak radiance near 1.6 μm" — [Kim, Cusworth, Conrad, Duren, ACS ES&T Air 2026, 3(8):2187–2195](https://pmc.ncbi.nlm.nih.gov/articles/PMC13488275/).
- EMIT Level 1B radiance covers 285 bands from 381 to 2493 nm at about 7.5 nm spacing and 60 m pixels. All of this is reflective (solar) wavelengths, not thermal infrared — [search summary citing LP DAAC EMIT L1B docs](https://LPDAAC.USGS.GOV/documents/1570/EMITL1B_ATBD_v1.pdf).
- DLR describes EnMAP as "primarily intended for daytime use, but is also suitable for nighttime observation of artificial lighting". It covers 420–2450 nm in 224 channels at 30 m — [Lind, Cerra, Pato, Pölönen, IGARSS 2024](https://elib.dlr.de/206654/1/Leevi_IGARSS24_NightLights.pdf).
- HyTES, the airborne thermal instrument, works in another spectral region: 256 channels between 7.5 and 12 µm, in the thermal infrared — [JPL HyTES page](https://earth.jpl.nasa.gov/estd-missions/airborne/hytes).

### Inferences
- The signal reaching a VSWIR (visible to shortwave infrared) imaging spectrometer has three parts:
  - **reflected sunlight**, which dominates by day;
  - **emitted light from artificial sources** (lamps, about 400–1100 nm, with some lines up to about 2.2 µm);
  - **thermal emission from very hot objects** (fires, flares, lava), which shows mainly in the SWIR beyond about 1.5 µm.
- Ordinary Earth-temperature surfaces (about 300 K) emit almost nothing at wavelengths below 2.5 µm. Measuring their heat needs thermal-infrared sensors (8–12 µm), such as HyTES.
- What "makes the picture clearer" is sunlight, not a beam from the instrument. A higher sun gives more signal, a better signal-to-noise ratio and shorter shadows. The material is identified from the absorption features in reflected sunlight. No instrument shines a wavelength onto the target.

### Gaps
- I did not fetch mission pages for Tanager, PRISMA or AVIRIS-3 that state "passive" in so many words. All three are pushbroom VSWIR spectrometers with no light source on board, as is well established. This statement is my synthesis, not a quotation.

## 2. Time of day in daylight: how do sun angle, shadows, BRDF and path length change radiance and reflectance? How well does correction normalise them?

### Takeaway
Time of day changes **radiance** a lot, because the light reaching the surface scales roughly with the cosine of the solar zenith angle and passes through more atmosphere at low sun. Atmospheric correction to **reflectance** removes most of the first-order effect, using the per-pixel solar and view angles. It does not remove:
- **BRDF** effects (directional reflectance: the same surface looks brighter or darker depending on sun and view angles);
- shadows and slopes in terrain that the elevation model does not capture;
- the lower signal-to-noise ratio at low sun.

Reflectance from two dates at different sun angles can therefore differ by several percent even if the surface has not changed. Low-sun scenes are noisier and are not processed past a cutoff. For EMIT that cutoff is empirically about 75° solar zenith (see question 3).

### Cited Findings
- BRDF depends on solar zenith, view zenith and relative azimuth. BRDF correction normalises reflectance to one common solar and view geometry. In imagery that has already been atmospherically corrected, "BRDF effects also strongly influence brightness across images". They appear as "increased brightness on one side of the flightline relative to the other" — [Queally et al. 2022, FlexBRDF, JGR Biogeosciences 127:e2021JG006622](https://pmc.ncbi.nlm.nih.gov/articles/PMC9286663/).
- FlexBRDF results:
  - Correcting AVIRIS-Classic flightlines taken over "five hours spanning a range of illumination angles" improved agreement between neighbouring lines: RMSE by up to 2.3% and mean absolute deviation by up to 2.5%.
  - Normalising to a reference solar zenith angle gave up to 0.7% lower RMSE.
  - Single-line corrections were sometimes worse than no correction in the red edge and NIR, with RMSE up to 1.1% higher — [Queally et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9286663/).
- An EMIT/ISOFIT poster notes that the standard retrieval assumes "a flat and isotropic surface, leading to errors in conditions such as high surface contrast, rugged topography, or low zenith angles". It adds that "accounting for geometry with DEM alters surface reflectance" — [JPL poster R21129](https://jpl.nasa.gov/site/research/media/posters/2021/R21129p.pdf) (2021, older; via search snippet).
- The EMIT L2A user guide says the product includes per-pixel "observation geometry and illumination angles". The observation file (EMIT_L2A_OBS / L3_OBS) has solar and view zenith and azimuth, slope, aspect and timing for each pixel — [EMIT L2A RFL User Guide](https://LPDAAC.USGS.GOV/documents/1569/EMITL2ARFL_User_Guide_v1.pdf) (via search snippet).
- A goniometer study (Barrax, 2000, older) found that over one day:
  - the solar azimuth changes fastest around noon, by up to 20°, while the zenith changes by only about 1°;
  - in morning and evening the zenith angle changes by up to 6°.

  Spectral effects in directional reflectance over the course of a day are named as a key source of uncertainty — [Strub et al., EARSeL Imaging Spectroscopy workshop 2000](https://old.earsel.org/workshops/imaging-spectroscopy-2000/papers/strub24.PDF).
- EnMAP states its radiometric (signal-to-noise) requirements at a reference of 30° sun zenith and 30% albedo. This is a performance reference, not an acquisition cutoff — [EnMAP specs, via search](https://www.enmap.org/data/doc/EnMAP_Specs.pdf).
- When EO-1 drifted to earlier overpasses (about 10:00 to 8:30 local time), atmospherically corrected Hyperion and ALI reflectance stayed "within 5 to 10% of mean pre-drift products" — [Franks et al. 2017, Remote Sensing 9(5):412](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5890931/) (older, 2017).

### Inferences
- **Morning compared with noon:** at the same place, a 9:00 scene has a larger solar zenith angle than an 11:30 scene. That means lower radiance, a lower signal-to-noise ratio (most of all in the SWIR water-absorption edges and in dark targets), longer shadows, a longer path through the atmosphere (more scattering and absorption, stronger haze effects) and a different BRDF geometry.
- On flat, uniform ground, reflectance after correction should agree to within a few percent. In rough terrain, over forest canopies and at large sun angles, differences of 5–10% or more are plausible. Shadowed pixels cannot be recovered.
- Gas retrievals such as EMIT's methane and CO2 products depend on solar path length and signal. Their sensitivity falls at low sun.
- "Evening" for a sun-synchronous morning satellite does not happen. For ISS-borne EMIT and DESIS, late-afternoon scenes do occur (see question 3).

### Gaps
- I did not retrieve the EMIT L2A ATBD sections that state an explicit solar zenith cutoff. The about-75° figure is empirical, from CMR counts (see question 3).
- I found no published number for EMIT reflectance repeatability against solar zenith angle.
- I did not find DLR or ASI documents giving an explicit solar zenith limit for running the EnMAP or PRISMA L2A processors.

## 3. Orbits and acquisition times; does CMR expose solar angles for EMIT?

### Takeaway
- The sun-synchronous missions image at a fixed local time:
  - EnMAP: about 11:00 descending node;
  - PRISMA: 10:30;
  - Tanager-1: about 11:00;
  - Hyperion: about 10:00 until its orbit drifted.
- EMIT and DESIS sit on the ISS, which is not sun-synchronous. Their overpass times cycle through the day about every two months.
- A sample of public CMR records gives approximate EMIT local solar times from about 07:00 to 16:00, with solar zenith angles of 12°–70°.
- CMR exposes `SOLAR_ZENITH`, `SOLAR_AZIMUTH` and `DayNightFlag` for every EMIT granule, and both can be used as filters through public CMR query parameters.

### Cited Findings
- EnMAP: sun-synchronous, local time of descending node 11:00 ± 18 min (another EnMAP paper gives ± 17 min) — [EnMAP specs / Guanter et al. 2015, Remote Sensing 7(7):8830](https://mdpi.com/2072-4292/7/7/8830) (via search).
- EnMAP can also image at night on its **ascending** (night-side) pass. Four Las Vegas scenes in July–August 2023 were taken at about 21:40 local time — [Lind et al., IGARSS 2024](https://elib.dlr.de/206654/1/Leevi_IGARSS24_NightLights.pdf).
- PRISMA: sun-synchronous orbit at 614–615 km, 98.19° inclination, descending node at 10:30 local time — [eoPortal PRISMA](https://www.eoportal.org/satellite-missions/prisma-hyperspectral); [WMO OSCAR PRISMA](https://space.oscar.wmo.int/satellites/view/prisma).
- Tanager-1 (Planet / Carbon Mapper): sun-synchronous with an imaging time of about 11:00 local time per USGS. Sources disagree on altitude: USGS gives 510 km, other trackers 405–435 km — [USGS System Characterization Report on Tanager](https://pubs.usgs.gov/publication/ofr20211030W/full); [WMO OSCAR Tanager-1](https://space.oscar.wmo.int/satellites/view/tanager_1).
- DESIS on the ISS:
  - "The non-sun synchronous orbit has a negative impact on the illumination conditions … the illumination conditions are different for each orbit."
  - An imager on the ISS sees a range of overpass times, with sun geometry that repeats roughly every two months.
  - DESIS can tilt its view forward and backward by ±15° in 3° steps.

  Sources: [DLR DESIS instrument page](https://www.dlr.de/en/eoc/research-transfer/projects-missions/desis/instrument); [Remote Sensing 17(3):396 (2025)](https://www.mdpi.com/2072-4292/17/3/396/html) (via search snippets).
- Hyperion/EO-1 (archive mission):
  - EO-1 ran out of manoeuvring fuel in 2011 and lost its sun-synchronous orbit.
  - Its mean equator crossing time slid from about 10:00 in 2011 to about 8:30 by late 2015.
  - It ended in 2016/2017 as overpasses moved earlier than about 8:00.

  Source: [Franks et al. 2017](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5890931/); [Neigh et al., Libya-4 precession study](https://mdsoar.org/handle/11603/28575) (older).
- EMIT covers 52° N to 52° S, which matches the ISS orbit. In the extended mission it samples "all regions observable from the ISS orbit" through at least 2026 — [NASA Earthdata EMIT](https://www.earthdata.nasa.gov/data/instruments/emit) (via search snippet).
- **CMR check (public, no login).** The record [EMITL2ARFL v002, page_size=1](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=1) returns granule `EMIT_L2A_RFL_002_20220810T034103` with:
  - `AdditionalAttributes`: `SOLAR_ZENITH` = "49.77" and `SOLAR_AZIMUTH` = "87.70", stored as strings, alongside `ORBIT`, `ORBIT_SEGMENT` and `SCENE`;
  - `DataGranule.DayNightFlag` = "Day";
  - `TemporalExtent.RangeDateTime`, with a begin and end in UTC (03:41:03–03:41:15Z).

  The record has no local-time attribute and no view or sensor zenith attribute.
- CMR filters that work (all public):
  - `attribute[]=float,SOLAR_ZENITH,min,max` with open ranges allowed, for example `attribute[]=float,SOLAR_ZENITH,,20`.
  - `day_night_flag=day|night`.
  - Sorting by the attribute (`sort_key=-attribute.SOLAR_ZENITH`) is rejected: "not a valid field for sorting granules".

  Live counts on 2026-12-05:

  | Query (EMITL2ARFL v002) | Granules |
  |---|---|
  | All | 177,231 |
  | SZA ≤ 20° | 21,913 |
  | SZA ≥ 60° | 2,671 |
  | SZA ≥ 70° | 16 |
  | SZA ≥ 75° | 0 |
  | `day_night_flag=night` | 0 |

  Source: [CMR granule search](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&attribute[]=float,SOLAR_ZENITH,70,&page_size=3).
- **The EMIT reflectance cutoff appears to be about 75° solar zenith (empirical).**
  - L1B radiance (EMITL1BRAD v002) and L2A reflectance have identical counts in every 1° bin from 70° to 75° (9, 3, 3 and 1 granules).
  - L1B has **76 granules at 75–90°** and **443 at >90° (night)**. L2A has none at ≥ 75°.
  - So scenes above about 75° solar zenith get radiance but no reflectance product.

  Source: [CMR EMITL1BRAD v002 query](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL1BRAD&version=002&attribute[]=float,SOLAR_ZENITH,75,90&page_size=0).
- **EMIT local-time sample (my calculation from public CMR records).** I took 6,000 EMITL2ARFL v002 granules (2,000 each from March 2023, June 2024, September 2025 and October 2026). I estimated local mean solar time as UTC plus the footprint-centre longitude divided by 15. Results:
  - Hour counts: 07h 232, 08h 1,019, 09h 1,153, 10h 657, 11h 376, 12h 453, 13h 454, 14h 226, 15h 849, 16h 578.
  - Three outliers at 21–23h are probably artefacts of footprints that cross the antimeridian.
  - Solar zenith: minimum 12.4°, median 51.2°, maximum 69.5°.

  Source: [CMR granule search with temporal filter](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=2000&temporal[]=2024-06-01T00:00:00Z,2024-06-28T23:59:59Z).

### Inferences
- For the sun-synchronous missions (EnMAP, PRISMA, Tanager), local time is almost constant, so sun angle varies mainly with **latitude and season**. For EMIT and DESIS it varies with latitude, season **and** time of day, from early morning to late afternoon.
- The median EMIT solar zenith of about 51° is high compared with roughly 11:00 sun-synchronous missions. Many EMIT scenes are therefore low-sun, morning or afternoon scenes.
- Because `SOLAR_ZENITH` sits in CMR, the website can filter on it on the server side at no extra cost.
- Local solar time is not stored in CMR, but it can be calculated from the UTC start time and the footprint longitude. That is approximate: it ignores the equation of time, which is up to about ±16 min.

### Gaps
- No official EMIT document found states the 75° L2A cutoff. It is inferred from CMR counts. Some of the gap between L1B and L2A totals (180,516 against 177,231) may be processing lag rather than the cutoff.
- I did not check whether CMR records for EnMAP, PRISMA, DESIS or Tanager (most are not in CMR) carry solar angles. EnMAP and DESIS metadata XML from DLR are known to include sun angles, but I did not verify this in this session.
- I found no exact PRISMA solar-zenith processing limit and no precise Tanager equator-crossing time.

## 4. Night: does EMIT (or any other sensor) acquire at night? What can VSWIR and thermal sensors see at night?

### Takeaway
- At night, reflected sunlight is gone. A VSWIR spectrometer then sees only **self-luminous sources**: city lamps, fires, gas flares and lava. These sources have distinctive spectra, such as sodium lines and the blue peak of LEDs.
- Night acquisitions are rare **special tasking** and are distributed only as radiance:
  - EnMAP has published night spectra of Las Vegas (2022–2023, about 21:40–23:10 local time).
  - Public CMR shows that **EMIT has 443 night L1B radiance granules (v002)**, from 2025 and especially August–December 2026, but no night reflectance or methane products.
- Thermal-infrared hyperspectral sensors such as HyTES measure emitted heat, so in principle they work day and night. HyTES is airborne only.

### Cited Findings
- **EMIT night granules (public CMR, 2026-12-05):**
  - `EMITL1BRAD` v002 with `day_night_flag=night` returns **443** granules; v001 returns 45. `EMITL2ARFL` v002 night returns **0**, and so does `EMITL2BCH4ENH` v002 night. The night L1B granules have solar zenith 90.1°–179.3°.
  - Dates run from 2025-04-16 to 2025-07-16 in small numbers, then densely from 2026-08-28 to 2026-12-03, on 107 distinct UTC date-hours.
  - Rough clusters by footprint centre: the northwestern US and southern British Columbia (about 115–120° W, 45–50° N; about 180 granules); Hawaii (about 155–160° W, 20° N); the Mariana Islands (145° E, 15–20° N); Texas/New Mexico, including the Permian Basin (about 100–105° W, 30–32° N); Florida (80° W, 28° N); the Aleutians and the North Pacific; the North Atlantic (35° W, 50° N); and Mexico.
  - Each night granule has a public browse PNG, for example `EMIT_L1B_RAD_002_20261203T235634.png` on `data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/`.

  Source: [CMR EMITL1BRAD night query](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL1BRAD&version=002&day_night_flag=night&page_size=10).
- The 2026 Carbon Mapper paper (on August 2023 data) still calls EMIT a daytime instrument. It notes that at night VIIRS sees flares because "in the absence of sunlight, enhanced radiance is observed above the sensor noise". VIIRS found more flares than EMIT, but "we also find flares detected by EMIT but missed by VIIRS", and radiant-heat estimates agreed — [Kim et al. 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13488275/).
- **EnMAP nighttime:**
  - Bachmann & Storch (2023) report the first nighttime-light spectra from a spaceborne spectrometer: Las Vegas, 2 November 2022, 23:10 local time.
  - They used narrow sodium lines (819 and 1139 nm) to verify the spectral calibration.
  - They mapped lighting types per pixel: several LED types, high- and low-pressure sodium, and metal halide.

  Source: [Remote Sensing 15(16):4025](https://mdpi.com/2072-4292/15/16/4025); [preprint](https://www.preprints.org/manuscript/202307.0967) (both seen as search snippets; full text returned 403).
- Lind et al. (IGARSS 2024) found:
  - Four EnMAP L1C (top-of-atmosphere radiance) night scenes of Las Vegas, 8 July – 8 August 2023, about 21:40 local time on the ascending orbit, "freely available" on the EnMAP portal.
  - Matched filtering against laboratory lamp spectra picked out RGB LEDs (the Sphere's LED surface) and white LEDs (blue peak plus phosphor).
  - Atomic emission spikes at 1140 nm and 2208 nm mark gas-discharge lamps such as metal halide and mercury vapour.
  - **The same lamp differed by about 100× between nights** (Luxor Sky Beam, an upward-pointing xenon beam), depending on the across-track off-nadir view angle. A wall-washing source (MGM Grand) changed much less.
  - Conclusion: "corrections for geometric effects would be necessary to produce robust time-series data".

  Source: [Lind et al. 2024](https://elib.dlr.de/206654/1/Leevi_IGARSS24_NightLights.pdf).
- A 2026 ISPRS Annals paper (Dingemanse et al.) compared a 2015 Sentinel-2 night acquisition with 2025 EnMAP night imagery. It used a laboratory library (350–2500 nm, 1 nm) of LED, high- and low-pressure sodium, fluorescent, ceramic metal halide, xenon, incandescent and kerosene lamps. The authors note that a "very weak signal increases unmixing uncertainty" — [ISPRS Annals XI-3-2026-359](https://isprs-annals.copernicus.org/articles/XI-3-2026/359/2026/isprs-annals-XI-3-2026-359-2026.pdf); [DLR slides](https://elib.dlr.de/224802/1/EARSEL_helsinki_spectralunmixing_elib.pdf) (via search snippets).
- **Lamp spectral signatures** (laboratory measurements, 43 lamps in 9 classes, 350–2500 nm; older, 2010):

  | Lamp type | Spectral signature |
  |---|---|
  | LED | Narrow peaks (white LEDs: blue peak near 450–460 nm plus a broad phosphor band); "virtually no emission beyond 800 nm" |
  | High-pressure sodium | 569–616 nm cluster, strong 819 nm line, line near 1140 nm |
  | Low-pressure sodium | Single dominant line at 589 nm, weak 819 nm |
  | Metal halide | 819 nm, lines near 569 nm, infrared lines up to about 2207 nm |
  | Fluorescent | Mercury lines at 544 and 611 nm |
  | Incandescent | Smooth blackbody shape peaking at about 900–1050 nm |

  Full spectra identified lamp type with no errors; four broad bands gave about 4.7% error — [Elvidge et al. 2010, Sensors 10(4):3961](https://pmc.ncbi.nlm.nih.gov/articles/PMC3274255/).
- ISS astronaut photos of cities at night (about 60 m) show visibly different light colours between Chicago, Tokyo and Hong Kong. DMSP (from the 1970s) is single-band and saturates over cities — [Elvidge et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC3274255/).
- Airborne precedents:
  - AVIRIS night flights over Las Vegas in 2000 (the MGM Grand's narrow 535 nm emission was used for calibration) — [Bachmann & Storch 2023, via search snippet](https://mdpi.com/2072-4292/15/16/4025).
  - Kruse & Elvidge (2011) mapped lighting types with airborne imaging spectrometry — [cited in search summary](https://www.preprints.org/manuscript/202307.0967).
  - The Catalan mapping agency (ICGC) flies night hyperspectral plus multispectral flights near **new moon to avoid moonlight** — [ICGC poster 2017](https://www.icgc.cat/es/content/download/79807/695748/version/1/file/2017_POSTER_RAQRS_Luminance_Determination.pdf) (older).
  - A drone study classified incandescent, LED, high-pressure sodium and metal halide lamps at 83.3%, 92.3%, 100% and 100% accuracy — [ORNL](https://impact.ornl.gov/en/publications/artificial-illumination-identification-from-an-unmanned-aerial-ve/) (via snippet).
- **Thermal infrared hyperspectral:**
  - HyTES (JPL, airborne since 2012): 256 channels from 7.5 to 12 µm, 512 cross-track pixels, 5–50 m pixels. Used for surface temperature and emissivity, methane (Texas Methane Experiment) and volcanoes. It supports the planned SBG mission (Surface Biology and Geology) — [JPL HyTES](https://earth.jpl.nasa.gov/estd-missions/airborne/hytes); [NASA ESTO HyTES](https://esto.nasa.gov/hyperspectral-thermal-emission-spectrometer-hytes).

### Inferences
- **The student's intuition is half right.** Day and night data are fundamentally different products, but the reason is not an instrument emitter:
  - **Day:** sunlight reflected by materials, giving surface reflectance, minerals, vegetation and gas absorption.
  - **Night:** only light sources and hot spots. Ordinary materials are invisible, apart from a faint moonlit signal that is usually too weak for these sensors. No surface reflectance can be retrieved, which is why EMIT has no L2A reflectance at night.
- Lamps do **not** noticeably affect daytime scenes, because sunlight is many orders of magnitude brighter.
- The EMIT night clusters line up with the 2026 wildfire season in the northwestern US and British Columbia (August–October), active volcanoes (Hawaii, the Marianas, the Aleutians), oil-and-gas flaring (the Permian Basin), and possibly the Florida coast and cities. The likely aims are fire and flare thermal emission and night-light studies. **This is an inference; I found no EMIT document explaining the night collections.**
- Night EMIT granules are L1B radiance only. A search site that queries only EMITL2ARFL will never return them.
- Night VSWIR data have a low signal-to-noise ratio, depend strongly on view angle for directional lamps, and are affected by moonlight. Comparisons between nights need geometry corrections.
- Thermal-infrared emission depends on surface temperature, not on sunlight, so thermal sensors work at night. Night thermal data avoid heating of sunlit surfaces and give cleaner temperature and emissivity separation for some uses. This is general physics, not verified for HyTES in this session.

### Gaps
- No official statement found on why EMIT collected night data in 2025–2026, or whether this is now a routine mode.
- No public information found on PRISMA, DESIS or Tanager night acquisitions.
- I did not verify whether ECOSTRESS (multispectral thermal on the ISS) or a future SBG-TIR is "hyperspectral". They are not; they are multiband thermal sensors, but I did not check this in this session.
- I found no spaceborne thermal hyperspectral imager in operation as of late 2026.

## 5. Active hyperspectral sensing: hyperspectral and supercontinuum lidar

### Takeaway
Active hyperspectral lidar, which uses a broadband "white-light" supercontinuum laser and a spectrometer receiver, does exist. It is limited to laboratory, ground and airborne prototypes, typically about 400–900 nm in about 50 bands. I found no spaceborne hyperspectral lidar mission, built or approved. Spaceborne lidars to date use one or a few laser wavelengths for ranging and atmospheric profiling, not material spectroscopy.

### Cited Findings
- A 2021 Optica OPN feature, "Hyperspectral Lidar: A Progress Report", describes laser-scanning instruments that could collect hyperspectral and spatial (3-D) data in a single shot. It frames them as emerging technology — [Optica OPN, November 2021](https://www.optica-opn.org/home/articles/volume_32/november_2021/features/hyperspectral_lidar_a_progress_report/) (older; via search snippet).
- An airborne supercontinuum hyperspectral lidar design has **50 bands, 400–900 nm, at 10 nm** spectral resolution — [Int. J. Remote Sensing 2021](https://informahealthcare.com/doi/abs/10.1080/01431161.2021.1880662); [US patent 12,146,987 B2](https://patentsgazette.uspto.gov/week47/OG/html/1528-3/US12146987-20241119.html) (via snippets).
- A design study for a supercontinuum hyperspectral imaging lidar (2021) reports its preliminary performance — [Optical system design … supercontinuum laser](https://ouci.dntb.gov.ua/works/4ERx0LBl) (via snippet).
- A review of spaceborne lidar history starts with LITE (Lidar In-space Technology Experiment). It lists no hyperspectral lidar in orbit — [Sensors 25(12):3696 (2025)](https://mdpi.com/1424-8220/25/12/3696) (via snippet).

### Inferences
- Active hyperspectral lidar needs no sunlight, so it would work identically by day and night. It also gives height (3-D) information and is free of shadows and BRDF effects in the illumination. The main barriers to space use are laser power, eye safety and the low photon return from orbit. That is why it stays airborne or ground-based at short range.
- This is the instrument the student's "emitter" description fits. It is not how EMIT or the other satellites in this project work.

### Gaps
- I did not verify ICESat-2/ATLAS (a single 532 nm laser) or GEDI (1064 nm) specifications in this session. They are single-wavelength lidars.
- I found no review dated 2024–2026 on hyperspectral lidar maturity. The newest items seen were 2021 designs and a 2024 patent.

## 6. What this means for the search website

### Takeaway
Solar angle is the physically meaningful variable, not clock time. The site should show **solar zenith angle** (and optionally azimuth) plus an approximate **local solar time** for each result, and offer a solar-zenith filter, which is cheap because CMR already supports it for EMIT. Night data should stay out of the default reflectance search and be labelled clearly if added. Users comparing two scenes of one place should prefer similar solar zenith angles and seasons, especially with EMIT and DESIS.

### Cited Findings
- EMIT granule metadata in CMR carries `SOLAR_ZENITH`, `SOLAR_AZIMUTH` and `DayNightFlag`. CMR supports `attribute[]=float,SOLAR_ZENITH,min,max` and `day_night_flag` filters but cannot sort by the attribute — [CMR query](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=1).
- Per-pixel solar and view angles are in the EMIT OBS files, for when exact geometry is needed beyond the scene average — [EMIT L2A User Guide](https://LPDAAC.USGS.GOV/documents/1569/EMITL2ARFL_User_Guide_v1.pdf).
- Normalising to a common reference solar zenith angle measurably reduces differences between images. FlexBRDF reports RMSE up to 0.7% lower than without a reference angle, on top of the gains from BRDF correction itself — [Queally et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9286663/).
- The same light source can vary about 100× between nights because of view geometry, so view angle matters too — [Lind et al. 2024](https://elib.dlr.de/206654/1/Leevi_IGARSS24_NightLights.pdf).
- Hyperion's drift to earlier overpasses changed illumination by month. About 60% of 2016 overpasses still fell within the earlier solar zenith range for their latitude — [Franks et al. 2017](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5890931/).

### Inferences
- **Show in results:** acquisition UTC time, approximate local solar time (UTC plus longitude/15, labelled "approx."), solar zenith in degrees, and a day/night badge. A short tooltip could explain that lower sun means less light and more shadow.
- **Filter:** a "max solar zenith" slider (for example ≤ 60° for good-illumination scenes) maps directly onto `attribute[]=float,SOLAR_ZENITH,,60` for EMIT. Local-time filtering is less useful for sun-synchronous missions, where it is nearly constant.
- **Comparing scenes:** for change detection, match season and solar zenith within about 10° if possible. Expect remaining few-percent differences from BRDF, and avoid scenes with long shadows in mountains. Time of day matters more for EMIT and DESIS than for EnMAP, PRISMA and Tanager.
- **Night data:** EMIT night scenes exist only as L1B radiance (443 granules for v002). They show light sources and hot spots, not materials, so they belong in a separate, clearly labelled category if offered at all. EnMAP night L1C scenes exist for special targets such as Las Vegas.
- **Correct the misconception in the UI and docs:** the satellites are passive cameras that need sunlight. The "emitter" description belongs to lidar, which is not available as hyperspectral from space.

### Gaps
- The solar-angle metadata field names for EnMAP, PRISMA, DESIS and Tanager catalogues were not checked here. They need a separate check when those missions are added.
- I found no user study on whether search portals (Earthdata Search, the EOWEB GeoPortal for EnMAP, the PRISMA portal) expose solar-angle filters.
