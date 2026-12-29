# Clouds, cirrus and cloud shadows in spaceborne imaging spectroscopy (state as of December 2026)

Researched 2026-12-05. Only public web pages, public GitHub, and the public NASA CMR API (no login, no token) were used. "Older" marks findings from before 2020.

## 1. Physics: why VSWIR (380–2500 nm) sensors cannot see through clouds, and what each kind of cloud contamination does

### Takeaway
Passive VSWIR sensors measure reflected sunlight, and optically thick clouds block it completely. No newer instrument changes this. Thin cirrus, haze, cloud edges and cloud shadows are the harder cases. They let some surface signal through but distort it, so they can pass for "clear" while biasing reflectance and anything derived from it. Shadows have their own mechanism: they remove direct sunlight, which the atmospheric correction normally assumes is present.

### Cited Findings
- VSWIR wavelengths cannot penetrate optically thick clouds. Even thin clouds can affect sensitive spectroscopic measurements, and partially transparent clouds distort the surface signal while still letting some surface features through. — [Lee et al., SpecTf, arXiv 2501.04916 / PNAS 2025](https://arxiv.org/html/2501.04916v1)
- From a 2026 PRISMA paper: hyperspectral sensors "cannot penetrate thick cloud layers, which makes observations unusable under cloudy conditions. Also, the presence of thin and very thin clouds is a problem for the accurate retrieval of surface and atmospheric parameters." The same paper says threshold detectors are hampered by thin clouds and by poor contrast between clouds and the surface below. — [Carfora, De Feis & Fonnegra Mora, IEEE JSTARS vol. 19, 2026, doi:10.1109/JSTARS.2026.3653197](https://iris.cnr.it/retrieve/ada01bf2-e6db-413d-9139-7728f6a372ca/Cloud_Detection_in_Hyperspectral_Images_Application_to_PRISMA_Images-compressed.pdf)
- Thin cirrus (older work, 1990s): AVIRIS data showed that narrow channels near the centre of the 1.38 µm water-vapour absorption band are very sensitive to thin cirrus. Water vapour below the cloud absorbs almost all light reflected from the surface at this wavelength, so the apparent 1.38 µm reflectance is "essentially the bidirectional reflectance of cirrus clouds attenuated by the absorption of water vapor above cirrus clouds." Gao et al. built an empirical cirrus-removal method on this: 1.38 µm paired with 0.66 µm over land, and with 1.24 µm over water. A 2014 Gao presentation says these empirical cirrus and sunglint corrections "have not been used in operational codes." — [Gao et al., NASA NTRS 1995](https://ntrs.nasa.gov/api/citations/19950027327/downloads/19950027327.pdf); [Gao, HyspIRI 2015 symposium](https://hyspiri.jpl.nasa.gov/downloads/2015_Symposium/day3/4_SolarIrradianceCurves_CirrusContamination_SunGlint_Gao.pdf); [Gao, HyspIRI 2017 workshop (Landsat 8 cirrus)](https://hyspiri.jpl.nasa.gov/downloads/2017_Workshop/day3/15_Gao_HyspIRI_Landsat8_cirrus_corr_10_2017.pdf)
- Landsat 8 OLI and other instruments confirmed that narrow channels near 1.38 and 1.88 µm are effective at detecting thin cirrus. — [Gao 2017 workshop slides](https://hyspiri.jpl.nasa.gov/downloads/2017_Workshop/day3/15_Gao_HyspIRI_Landsat8_cirrus_corr_10_2017.pdf)
- Cloud edges and 3D radiative effects (older studies, MODIS/ASTER, 2006–2008): clouds scatter light into neighbouring clear pixels and make them brighter. In a cumulus study over Brazil, the clear pixels next to clouds were 83% of all clear pixels, and they were "affected in the most complex way and not reliable for aerosol retrieval." The mean enhancement is still just under 0.004 reflectance 3 km from clouds. It is largest beside the sunlit sides of clouds. A MODIS study over the NE Atlantic found the enhancement reaches about 15 km from clouds and is strongest at short wavelengths and near thicker clouds. — [Wen et al. 2007, Impact of 3-D clouds on clear-sky reflectance (NASA)](https://espo.nasa.gov/s-mode/content/Impact_of_3-D_Clouds_on_Clear-Sky_Reflectance_and_Aerosol_Retrieval_in_a_Biomass_Burning); [NTRS 20070023463](https://ntrs.nasa.gov/api/citations/20070023463/downloads/20070023463.pdf); [Várnai & Marshak, MODIS observations of enhanced clear-sky reflectance near clouds](https://espo.nasa.gov/oib/node/16288)
- Near clouds, "the light field can be distorted in immediate cloud proximity." In EMIT methane matched-filter maps, "clouds often are shown as bright", and leftover cloud contamination, "often edges", gets through the mask. — [EMIT GHG ATBD, JPL D-107866, 30 Aug 2023](https://LPDAAC.USGS.GOV/documents/1696/EMIT_GHG_ATBD_V1.pdf)
- Atmospheric correction treats each pixel according to its class, and correction is not possible for completely opaque (cloud) pixels. Different processors handle semi-transparent clouds, cloud shadows and haze in different ways, so "atmospheric correction performance is directly related to the performance of the masking algorithms." — [Padilla-Zepeda et al., DLR, IGARSS 2024, doi:10.1109/IGARSS53475.2024.10642339](https://elib.dlr.de/206806/1/Manuscript_IGARSS_2024___EP-2.pdf)
- EMIT masks shadows only indirectly, by buffering around clouds using the scene's sun geometry. The older dilated flag assumes a maximum cloud height of 3000 m: buffer distance = tan(solar zenith) × 3000 m / pixel size. The newer SpecTf buffer reaches as far as a 4 km high cloud would need. The ATBD says an omnidirectional buffer is "overly conservative" for shadows. — [emit-sds-masks make_emit_masks.py](https://github.com/emit-sds/emit-sds-masks/blob/develop/make_emit_masks.py); [EMIT L2A Mask ATBD, JPL D-107873](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)

### Inferences
- Thick cloud: the sensor records the cloud top, so the retrieved "surface reflectance" is meaningless. These pixels are easy to detect and are masked or not downlinked at all.
- Thin cirrus and haze: an extra additive and multiplicative signal lies on top of the surface spectrum, brightening the visible and distorting band depths. This is the most dangerous case because a pixel can look clear in RGB. The 1.38 µm and 1.88 µm water-vapour bands are the physical handle for detecting it, and every VSWIR imaging spectrometer covers them.
- Cloud shadow: the main light source (direct sun) is missing, but standard atmospheric correction assumes direct sun. Reflectance therefore comes out too dark and spectrally distorted. Shadows are hard to tell apart from dark surfaces such as water or dense forest.
- Cloud edges and adjacency: neighbouring clear pixels are brightened, mostly at short wavelengths, out to kilometres. This matters for subtle signals such as methane or aerosol.
- No published source on the shadow case was found in this pass. The shadow points above come from radiative-transfer reasoning and from the EMIT ATBD's buffer description.

### Gaps
- I found no 2024–2026 paper that quantifies, for EMIT/EnMAP/PRISMA, the reflectance error (in reflectance units or per cent) inside cloud shadows or under thin cirrus of a given optical depth.

## 2. Is it still a problem for current missions in 2025–2026?

### Takeaway
Yes. Every current mission still has the problem, and published 2025–2026 papers and documents still describe it as unsolved. What has changed since 2024 is detection. EMIT moved from fixed band thresholds to a spectral deep-learning mask (SpecTf), which catches about 94% of cloudy pixels instead of about 22%. EnMAP and PRISMA have research methods that improve on their operational masks. Missions handle clouds by not downlinking, masking, and re-imaging. None can retrieve the surface beneath a thick cloud.

### Cited Findings
- EMIT runs a simplified version of its threshold cloud filter onboard, on the FPGA, "to maximize data yield under limited downlink capacity." The full version runs on the ground. — [SpecTf paper](https://arxiv.org/html/2501.04916v1)
- In EMIT products, pixels flagged by onboard cloud screening carry no downlinked data and are set to -9999 (made consistent in V02 of the mask). — [EMIT L2A Mask ATBD](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- The original EMIT L2A cloud mask "results in false positive detections above bright surface features (e.g. desert and snow) and false negative detections for lower, darker clouds and optically translucent clouds (e.g. cirrus)." — [EMIT L2A Mask ATBD](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- Timeline of EMIT mask changes, from the emit-sds-masks repository changelog: ATBD draft Sept–Oct 2025; V02 release cleanup 2 Dec 2025; "V3 updates" in v1.0.0, released 3 Sep 2026. — [CHANGELOG.md](https://github.com/emit-sds/emit-sds-masks/blob/develop/CHANGELOG.md)
- The 2026 PRISMA paper says "all methods exhibit notable challenges in accurately detecting thin clouds", and that bright pixels raise the false-alarm rate. — [Carfora et al. 2026](https://iris.cnr.it/retrieve/ada01bf2-e6db-413d-9139-7728f6a372ca/Cloud_Detection_in_Hyperspectral_Images_Application_to_PRISMA_Images-compressed.pdf)
- EnICCS (2025) states that operational EnMAP cloud and cloud-shadow masks "often fail to detect small clouds and cloud shadows and lack proper cloud boundary delineation." — [EnICCS on PyPI](https://pypi.org/project/eniccs/) (as quoted in a search-result snippet; the page did not render when fetched); paper: Leist, Thies & Bendix 2025, *Int. J. Applied Earth Observation and Geoinformation* 144, 104914
- A 2025–2026 MethaneSAT/MethaneAIR paper says clouds and cloud shadows still bias methane retrievals and must be screened. Its deep-learning segmentation models (U-Net, SCAN) beat conventional methods at boundaries. — [arXiv 2509.19665, IEEE TGRS 2026](https://arxiv.org/abs/2509.19665)
- EMIT's operational methane workflow (2023) still relies on manual review to throw out plume candidates on cloud edges or in shadows. — [EMIT GHG ATBD](https://LPDAAC.USGS.GOV/documents/1696/EMIT_GHG_ATBD_V1.pdf)

### Inferences
- The student's question ("is it still having the same issue?") has two answers. The physics is unchanged, so cloud-covered ground cannot be measured. Detection and flagging improved considerably in 2025–2026, especially for EMIT. The remaining hard cases on every mission are very thin haze or cirrus, small clouds, cloud edges and shadows, and bright surfaces (desert, snow) that get mistaken for cloud.

### Gaps
- I did not find whether EnMAP's or PRISMA's operational masks were upgraded in 2025–2026. The DLR deep-learning work was at concept stage, trained on Sentinel-2, in 2024.

## 3. How each mission detects and flags clouds, and known accuracy or weaknesses

### Takeaway
EMIT now ships the richest public cloud information: a separate L2A Mask product with threshold flags, a SpecTf deep-learning probability and flag, and a distance-to-cloud buffer. EnMAP L2A ships cloud, cloud-shadow, haze, cirrus and snow masks from DLR's PACO/ATCOR threshold classification. PRISMA ships a land/cloud mask with L1 and a cloud optical thickness map with L2C. Tanager ships beta usable-data masks and a `cloud_percent` field. Threshold-based masks miss thin and small clouds and flag bright surfaces. Learned spectral models do much better but still struggle with fine haze.

### Cited Findings
**EMIT (NASA/JPL, on the ISS)**
- Threshold mask, still included and computed from TOA reflectance (exact values from the public code):
  - Cloud: flagged when all three tests pass: ρ(450 nm) > 0.28, ρ(1250 nm) > 0.46 and ρ(1650 nm) > 0.22. These thresholds come from "Sandford et al."
  - Cirrus: ρ(1380 nm) > 0.1, after Gao & Goetz, GRL 1993.
  - Water: ρ(1000 nm) < 0.05, "as in CORAL".
  - Dilated cloud: a buffer based on a 3000 m cloud height.
  - Source: [make_emit_masks.py](https://github.com/emit-sds/emit-sds-masks/blob/develop/make_emit_masks.py)
  - The ATBD text describes the cloud thresholds at "420 nm, 1250 nm, and 1650 nm", but the code uses 450 nm. — [ATBD](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- Mask bands listed in the ATBD for the separate L2A Mask product:
  1. Cloud Flag
  2. Cirrus Flag
  3. Water Flag
  4. Spacecraft Flag
  5. Dilated Cloud Flag
  6. AOD550
  7. H2O (g cm⁻²)
  8. Aggregate Flag
  9. SpecTf-Cloud Probability
  10. SpecTf-Cloud Flag
  11. SpecTf-Buffer Distance

  — [EMIT L2A Mask ATBD](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- SpecTf is a small transformer (about 2×10⁴ parameters) that works pixel by pixel on TOA reflectance spectra. Training data: experts hand-labelled 990 EMIT scenes, giving 7.1 million labelled spectra (Zenodo doi:10.5281/zenodo.15833303). Labels deliberately included "all degrees of translucency", so the mask is "very sensitive to any presence of a cloud". The probability is thresholded at > 0.51 for the best F1. Probability reflects model confidence, not cloud thickness. — [ATBD](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- SpecTf vs the old EMIT threshold mask on held-out test scenes (Table 1 of the paper):

  | Metric | Old threshold mask | SpecTf |
  |---|---|---|
  | True-positive rate (recall) | 0.224 | 0.944 |
  | False-positive rate | 0.012 | 0.039 |
  | ROC AUC | 0.606 | 0.982 |
  | F1 | 0.363 | 0.952 |

  A gradient-boosted tree (F1 0.947) and a plain neural network (F1 0.956) did about as well. The old threshold mask missed a large cloud bank and visible cirrus. — [Lee et al., arXiv 2501.04916; PNAS 122(27) e2502903122, July 2025](https://arxiv.org/html/2501.04916v1)
- Stated SpecTf limitations:
  - It gives the wrong label about 4% of the time at the 0.51 threshold, measured on the labelled test set.
  - Harder cases: "very fine haze"; heavily vegetated, aerosol-rich regions of South Asia; known slit and focal-plane artefacts near the right edge of the detector; and higher uncertainty over bright plains and dense dark vegetation, though those values usually stay under 0.51.
  - Calibration: probabilities are within about 2.2% overconfidence and 1.5% underconfidence.
  - Because the mask is so sensitive, it "may not be appropriate for downstream tasks that are robust to some presence of translucent or optically clear cirrus."

  — [ATBD sections 4.3, 5 and 6](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- Product versions found in public CMR on 2026-12-05:
  - EMITL2AMASK v002: 249,577 granules (pairs with EMITL2ARFL v001: 249,563)
  - EMITL2AMASK v003: 175,231 granules (pairs with EMITL2ARFL v002: 177,234)
  - EMITL2AMASK v001 and EMITL2ARFL v003: no granules

  — [CMR granule search, EMITL2AMASK v003](https://cmr.earthdata.nasa.gov/search/granules.json?short_name=EMITL2AMASK&version=003&page_size=0); [Earthdata catalog: EMITL2AMASK 003](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2amask-003)
- The EMIT methane product excludes pixels flagged as cloud or water in the L2A mask from both the covariance estimate and the matched-filter output. — [EMIT GHG ATBD](https://LPDAAC.USGS.GOV/documents/1696/EMIT_GHG_ATBD_V1.pdf)

**EnMAP (DLR)**
- L2A comes from PACO (Python ATCOR), which classifies pixels with thresholds on TOA spectral indices. The same processor serves DESIS, Sentinel-2 and Landsat 8/9. — [Padilla-Zepeda et al., IGARSS 2024](https://elib.dlr.de/206806/1/Manuscript_IGARSS_2024___EP-2.pdf)
- The L2A product includes per-pixel masks for cloud, cloud shadow, haze, cirrus and snow, plus scene-level cover percentages. EnMAP L2A land products were found to be CEOS-ARD compliant. — [CEOS poster, Bachmann et al., LPS 2022](https://ceos.org/document_management/Virtual_Constellations/LSI/Documents/PosterLPS2022-Bachmann_2.pdf) (from a search-result summary; not fetched in full)
- Known weaknesses: operational masks miss small clouds and shadows and draw poor boundaries. EnICCS (2025) refines them with narrowband indices and surface-type presets (desert, snow, urban). It provides a hand-drawn reference set of five EnMAP scenes on Zenodo. — [EnICCS](https://pypi.org/project/eniccs/); [Leist et al. 2025, IJAEOG 144:104914](https://lcrs.geographie.uni-marburg.de/lcrs/publications.do?citid=601) (this site's TLS certificate failed, so accuracy numbers were not retrieved)
- DLR also checks EnMAP cloud masks against Sentinel-5P TROPOMI cloud fraction on a coarse grid of about 5.5 × 3.5 km. Most cells fall at the clear-sky or fully cloudy extremes. — [DLR poster, elib 209086](https://elib.dlr.de/209086)

**PRISMA (ASI)**
- ASI supplies a native land/cloud mask with Level-1 products, and L2C provides a cloud optical thickness (COT) map from a lookup table. Processing levels: L1 TOA radiance; L2B at-surface radiance; L2C surface reflectance in sensor geometry; L2D geolocated reflectance. — [Carfora et al. 2026](https://iris.cnr.it/retrieve/ada01bf2-e6db-413d-9139-7728f6a372ca/Cloud_Detection_in_Hyperspectral_Images_Application_to_PRISMA_Images-compressed.pdf)
- Accuracy on thick clouds: the native PRISMA mask detected 93.25% and 95.38% of thick-cloud pixels on two validation images. The ML methods tested (kNN, random forest, XGBoost) and the CHIWAWA threshold method all exceeded 99.8%. — [same](https://iris.cnr.it/retrieve/ada01bf2-e6db-413d-9139-7728f6a372ca/Cloud_Detection_in_Hyperspectral_Images_Application_to_PRISMA_Images-compressed.pdf)
- Accuracy on thin clouds: much lower and inconsistent. On one image, sensitivity was 75.81% for kNN (best) and 21.54% for CHIWAWA (worst). Over mountains, CHIWAWA struggled with bright pixels and thin clouds. The ML methods tended to underestimate cloud edges, and CHIWAWA to overestimate them. — [same](https://iris.cnr.it/retrieve/ada01bf2-e6db-413d-9139-7728f6a372ca/Cloud_Detection_in_Hyperspectral_Images_Application_to_PRISMA_Images-compressed.pdf)

**DESIS (DLR/Teledyne, on the ISS)**
- L2A uses the same PACO threshold masking as EnMAP. — [IGARSS 2024](https://elib.dlr.de/206806/1/Manuscript_IGARSS_2024___EP-2.pdf)

**Tanager (Planet / Carbon Mapper)**
- TanagerScene products include two beta usable-data masks (orthorectified and not) and a `cloud_percent` metadata field, defined as opaque clouds that block a reliable view of the surface. — [Planet TanagerScene docs](https://developers.planet.com/docs/data/tanagerscene) (from a search-result summary)
- For comparison, Planet's UDM2.1 for PlanetScope and SkySat labels each pixel clear, cloud, haze, cloud shadow or snow, with a confidence band, using a supervised ML classifier. — [Planet UDM docs](https://docs.planet.com/data/imagery/udm/)

### Inferences
- For a cross-archive website, the cloud information is not harmonised. EMIT gives a scene `CloudCover` in CMR plus a rich per-pixel mask. EnMAP gives scene cover percentages and masks. Tanager gives `cloud_percent`. PRISMA gives a mask with L1 and COT with L2C. Each comes from a different algorithm with different sensitivity, so equal percentages on two missions do not mean the same thing.
- The EMIT `CloudCover` value in CMR was most likely produced before or independently of SpecTf. Because SpecTf is far more sensitive, the real fraction of contaminated pixels may be higher than `CloudCover` suggests.

### Gaps
- No documentation was found saying which algorithm produces EMIT's CMR `CloudCover` (threshold flag, SpecTf, or onboard screening), or whether pixels removed onboard count toward it.
- I did not retrieve the official EnMAP L2A processor document (DLR), the PRISMA Product Specification (ASI), or the DESIS L2A spec, and I found no confusion-matrix accuracies for the EnMAP haze or shadow classes.
- Wyvern, Pixxel, Hyperion and AVIRIS-NG cloud products were not researched in this pass.

## 4. What fraction of scenes and pixels are cloud-affected?

### Takeaway
About two-thirds of Earth is cloudy at any moment: around 55% over land and 72% over ocean (MODIS). For EMIT, the public CMR metadata shows that only about 35% of the roughly 177,000 V002 reflectance granules are 0–10% cloudy and about 21% are 90–100% cloudy. Recent granules average about 43% cloud cover.

### Cited Findings
- MODIS cloud-mask global cloud fraction: about 67%, nearly the same by day and by night. Over land about 55%, with a distinct seasonal cycle; over ocean about 72%. (2013 paper, older but still the standard reference.) — [King et al. 2013, IEEE TGRS 51(7):3826–3852](https://modis-atmosphere.gsfc.nasa.gov/sites/default/files/ModAtmo/King_et_al.2013.pdf)
- The MODIS retrieval-based cloud fraction is about 50%, after clear-sky restoral removes about a quarter of the mask's cloudy pixels. This shows the cloud fraction depends on the definition and the algorithm used. — [UCAR Climate Data Guide, MODIS clouds](https://climatedataguide.ucar.edu/climate-data/cloud-observations-modis)
- EMIT CMR metadata, public, checked 2026-12-05: every EMITL2ARFL granule's UMM-G record has a top-level `CloudCover` field (0–100). Example: `EMIT_L2A_RFL_002_20220810T034103` has CloudCover = 100. `AdditionalAttributes` holds:
  - SOFTWARE_BUILD_VERSION
  - SOFTWARE_DELIVERY_VERSION
  - product DOI
  - ORBIT
  - ORBIT_SEGMENT
  - SCENE
  - SOLAR_ZENITH
  - SOLAR_AZIMUTH

  There is no cloud attribute in `AdditionalAttributes`. — [CMR UMM-G query](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=1)
- CMR supports the `cloud_cover=min,max` granule search parameter for EMITL2ARFL v002. Counts on 2026-12-05 out of 177,231 granules (ranges include both ends, so the rows overlap slightly and do not sum to the total):

  | CloudCover | Granules | Share |
  |---|---|---|
  | 0–10% | 62,813 | ≈35% |
  | 10–25% | 20,627 | ≈12% |
  | 25–50% | 23,284 | ≈13% |
  | 50–75% | 21,543 | ≈12% |
  | 75–90% | 16,594 | ≈9% |
  | 90–100% | 37,950 | ≈21% |
  | exactly 0% | 32,160 | ≈18% |
  | exactly 100% | 17,881 | ≈10% |

  — [CMR granule search with cloud_cover](https://cmr.earthdata.nasa.gov/search/granules.json?short_name=EMITL2ARFL&version=002&page_size=0&cloud_cover=0,10)
- In the 2,000 most recent EMITL2ARFL v002 granules (23 Nov – 3 Dec 2026), mean CloudCover was 43.3% and median 35%. 619 granules (31%) were 10% or less, and 397 (20%) were 90% or more. — [CMR, sorted by start date descending](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=2000&sort_key=-start_date)
- EMIT discards some cloudy data onboard before downlink, and those pixels appear as -9999 in the products. — [SpecTf paper](https://arxiv.org/html/2501.04916v1); [EMIT Mask ATBD](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)

### Inferences
- EMIT targets arid dust-source regions, so its archive is probably clearer than a global random sample. Even so, about 1 in 5 granules is 90% or more cloudy, and about 1 in 10 is fully cloudy. Missions that image vegetated or tropical regions (EnMAP, PRISMA, DESIS) can expect worse statistics.
- The CMR statistics above are the archive's own numbers. They are not the result of one specific algorithm comparison.

### Gaps
- I found no published per-mission archive cloud statistics for EnMAP, PRISMA, DESIS or Tanager, and no EMIT figure for the share of data dropped by onboard screening.

## 5. Accuracy: clear pixels vs cloud-adjacent or thin-cirrus-contaminated pixels

### Takeaway
Retrievals on clear pixels are what missions validate and publish. Under thick cloud nothing usable is retrieved. For thin cirrus, haze, edges and shadows, I found no recent mission paper giving a clean "error with vs without contamination" number for imaging-spectroscopy reflectance or mineral maps. The evidence is indirect but consistent:
- Near-cloud brightening of about 0.004 reflectance persists at 3 km and the effect reaches about 15 km.
- Most clear pixels in broken-cloud scenes are "unreliable" for subtle retrievals.
- Clouds and cloud edges produce false methane enhancements that operational teams remove by hand.
- Old threshold masks missed about 78% of cloudy pixels in EMIT test data, so older products contain many undetected contaminated pixels.

### Cited Findings
- Clear pixels next to clouds: 83% of the clear population in a cumulus scene, "not reliable for aerosol retrieval"; enhancement just under 0.004 at 3 km; largest beside sunlit cloud sides. (2007, older.) — [Wen et al. 2007 (NASA)](https://espo.nasa.gov/s-mode/content/Impact_of_3-D_Clouds_on_Clear-Sky_Reflectance_and_Aerosol_Retrieval_in_a_Biomass_Burning); [NTRS 20070023463](https://ntrs.nasa.gov/api/citations/20070023463/downloads/20070023463.pdf)
- Near-cloud enhancement in MODIS reaches about 15 km and is stronger at shorter wavelengths. (Older.) — [Várnai & Marshak](https://espo.nasa.gov/oib/node/16288)
- EMIT methane: the operational mask is imperfect, and cloud contamination "often edges" reaches the matched-filter output and shows up bright. Reviewers flag and discard plume candidates on cloud edges or in shadows. — [EMIT GHG ATBD 2023](https://LPDAAC.USGS.GOV/documents/1696/EMIT_GHG_ATBD_V1.pdf)
- The old EMIT threshold mask had a true-positive rate of 0.224, so about 78% of cloudy test pixels went unflagged. SpecTf has 0.944. — [SpecTf paper](https://arxiv.org/html/2501.04916v1)
- On PRISMA thin clouds, the best method detected 75.81% of thin-cloud pixels on one image and the worst 21.54%. A large share of thin-cloud pixels can therefore stay in the "clear" set. — [Carfora et al. 2026](https://iris.cnr.it/retrieve/ada01bf2-e6db-413d-9139-7728f6a372ca/Cloud_Detection_in_Hyperspectral_Images_Application_to_PRISMA_Images-compressed.pdf)
- MethaneSAT/MethaneAIR (2025–2026): clouds and shadows "bias methane retrievals and affect the quantification of emissions." — [arXiv 2509.19665](https://arxiv.org/abs/2509.19665)

### Inferences
- A plain answer to the student: on a clear pixel, imaging spectrometers like EMIT and EnMAP give validated surface reflectance and derived maps. Under a thick cloud they give no surface information at all. Partly cloudy pixels can look fine but carry biased spectra:
  - thin cirrus, haze and cloud edges make them brighter
  - shadows make them darker and distort them
  - near clouds, the effect extends a few kilometres
- Users should use only pixels that pass the mask plus a buffer.
- Mask choice matters as much as the cloud itself. The same EMIT scene can look 20% cloudy under the old flags and much more under SpecTf. The probability band lets each user choose how strict to be.

### Gaps
- I found no peer-reviewed 2023–2026 study giving per-cent errors in EMIT, EnMAP or PRISMA surface reflectance, mineral abundance or vegetation indices as a function of cirrus optical depth or distance to cloud. Such numbers would need a dedicated literature search or a self-run test, for example comparing EMIT reflectance at SpecTf-buffer distances of 0, 5 and 20 pixels.
- I did not quantify the methane false-positive rate attributable to clouds.

## 6. Practical implications for the search website

### Takeaway
Cloud cover is the single most useful filter for a hyperspectral scene search. For EMIT it costs almost nothing: CMR already stores `CloudCover` per granule and supports `cloud_cover=min,max` in queries. The site should show the per-scene percentage, allow filtering by it, and say plainly that it is algorithm-dependent and per-scene, not per-area-of-interest. Overlaying the cloud mask on the preview is valuable but is a bigger step, because it needs the separate EMITL2AMASK file, which requires Earthdata login to download.

### Cited Findings
- The `CloudCover` field and the `cloud_cover` range filter work on the public CMR API without login for EMITL2ARFL v002. — [CMR query](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=1)
- EMIT's per-pixel cloud information lives in the separate EMITL2AMASK product (v003 pairs with RFL v002). Its SpecTf probability lets users set their own strictness, and its buffer-distance band supports cloud-edge and shadow exclusion. — [EMIT Mask ATBD](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- EnMAP L2A provides scene cloud, haze and shadow percentages, and Tanager provides `cloud_percent`. — [CEOS poster](https://ceos.org/document_management/Virtual_Constellations/LSI/Documents/PosterLPS2022-Bachmann_2.pdf); [Planet TanagerScene](https://developers.planet.com/docs/data/tanagerscene)

### Inferences
- Minimal step, consistent with building only what is asked: add the EMIT `CloudCover` value to each search result, and possibly a "max cloud cover" filter passed straight to CMR's `cloud_cover=0,N`. Label it "scene cloud cover (from NASA metadata)". It does not say whether the user's point of interest is clear.
- Later steps:
  - Per-pixel mask overlay on previews, using EMITL2AMASK; needs login to download.
  - A tooltip explaining that thin cirrus, edges and shadows may not be counted.
  - Harmonising cloud fields across archives, labelled per mission.

### Gaps
- I did not check whether CMR or LP DAAC offers a browse image of the mask. For EMIT, RFL browse PNGs exist, but I did not verify whether a mask quicklook is public.
