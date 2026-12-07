# Dust, aerosols, haze, smoke and water vapour: effect on spaceborne imaging-spectroscopy accuracy (as of December 2026)

Scope: aerosols (mineral dust, smoke, urban haze), water vapour, and atmospheric correction in general, for VSWIR imaging spectrometers (EMIT first; EnMAP, PRISMA, DESIS, Hyperion, Tanager later). Clouds are covered by a separate researcher. Research date: 2026-12-05. Older findings are marked "(older)".

A plain-language answer to the student's question: dust and haze do not stop the instrument from taking the picture. The instrument always measures the light that reaches it. That light is the ground signal mixed with light scattered and absorbed by the air. Software called "atmospheric correction" estimates the air's effect (aerosol optical depth, water vapour) and removes it to get surface reflectance. In clear air (AOD at 550 nm below about 0.2) this works to about 1–3 % absolute reflectance. In heavy haze, dust or smoke, the error grows, mostly at blue and green wavelengths. The processors then flag the data or are formally "out of spec". The parts of the spectrum used for minerals (SWIR, 2000–2500 nm) are much less affected than the visible.

---

## 1. How aerosols and water vapour change the measured radiance, and which wavelengths suffer most

### Takeaway
At-sensor radiance = path radiance (light scattered by air into the sensor without touching the ground) + ground signal × two-way transmittance, plus coupling terms. Aerosols add path radiance and reduce transmittance, most strongly at short (visible, especially ~400–550 nm) wavelengths. Absorbing aerosols (smoke, iron-bearing dust) also darken the signal over bright ground. Water vapour (and O2 and CO2) instead cut narrow absorption bands (around 760, 940, 1140, 1380, 1880, 2000 nm). The 1380 and 1880 nm bands are almost opaque and carry no surface information.

### Cited Findings
- EMIT V2 forward model: L_o = L_atm + direct and diffuse coupled terms × ρ, divided by (1 − Sρ), + a multiple-scattering term. L_atm is atmospheric path radiance, S is the spherical albedo of the atmosphere and ρ is the Lambertian-equivalent surface reflectance. It accounts for six photon paths (following 6S, Vermote et al. 1997). The new explicit multiple-scattering term changes modelled radiance by about 1 %. — [EMIT L2A V1→V2 transition document (JPL, Aug 2026)](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md)
- The V2 split of direct and diffuse radiances is meant to allow explicit modelling of glint and adjacency effects. The document still marks the adjacency citation as "(CITATION)", so operational adjacency correction in EMIT is not clearly stated. — [EMIT V1→V2 delta](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md)
- In the FIREX-AQ wildfire study, simulations show absorbing aerosols (dust and smoke) "dramatically" change at-sensor radiance, especially near 500 nm over bright surfaces. Under dense plumes the surface signal is weak at short wavelengths. Visible-band reflectance retrievals in smoke draw on a broad range of wavelengths (broad averaging kernels), while SWIR retrievals stay sharp. Reflectance uncertainty was lowest over vegetation and highest over bare ground. The water vapour retrieval relies on the 940, 1140 and 1480 nm features. — [Brodrick et al. 2022, JGR Atmospheres 127, e2021JD034905](https://pmc.ncbi.nlm.nih.gov/articles/PMC9286569/)
- EMIT on-orbit validation blanks "intervals in the shortwave infrared which are opaque due to atmospheric absorption" (deep water features at 1380 and 1880 nm). The largest remaining differences were at short wavelengths ("perhaps caused by aerosol interference") and at 1500 and 2100 nm (water vapour and CO2 modelling). — [Thompson et al. 2024, RSE 303, 113986](https://publikationen.bibliothek.kit.edu/1000170160/171003172)
- In the EMIT L2A product, deep atmospheric water features "where reflectance is not estimated" are set to −0.01. — [EMIT L2A User Guide v1 (JPL D-107863, 2022)](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/documents/EMITL2ARFL_User_Guide_v1.pdf)
- In the ACIX-III benchmark of seven processors, reflectance outliers cluster at the water absorption features around 950, 1200, 1450 and 1950 nm. Some processors also show outliers at the gas bands at 760, 840 and 2050 nm. Errors in the blue region are linked to Rayleigh scattering's sensitivity to surface-pressure (elevation) errors. Uncertainties are generally higher in the SWIR for all processors. — [Cremer et al. 2025, ACIX-III Land, Remote Sensing 17, 3790](https://doi.org/10.3390/rs17233790) (open PDF: [DLR elib](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf))
- Aerosol effects are "spectrally smooth", which makes them hard to separate from surface reflectance. Gas absorption retrievals are mature, while consistent aerosol estimation remains the main challenge. — DLR review, Retrieval of atmospheric parameters and surface reflectance from VSWIR imaging spectroscopy data, Surveys in Geophysics 2018, as summarised in search results (older) — [DLR elib PDF](https://elib.dlr.de/124222/1/2018_Surveys_Geophys_retrieval_atm_parameters.pdf)
- Adjacency effect: many classic codes (ATREM, ACORN, HATCH) merge the pixel reflectance and the surrounding-area reflectance into one variable, which neglects adjacency. This is acceptable for uniform scenes in clear air but "less successful under hazy conditions". FLAASH has an adjacency option. In one example, adjacency correction removed a false chlorophyll signal from soil spectra caused by scattering from nearby vegetation. (older; Gao, NRL) — [Gao, HyspIRI 2009 workshop slides](https://hyspiri.jpl.nasa.gov/downloads/2009_Workshop/day1/day1_PMA_8._pres_Gao_HyspIRI_L2_Refl_2009_V1rog.pdf); review: Gao, Montes, Davis & Goetz 2009, RSE ("Atmospheric correction algorithms for hyperspectral remote sensing data of land and ocean")
- Of the ACIX-III processors, PACO (EnMAP's operational L2A), MAGAC and HYPER SIAC correct adjacency; ACOLITE/DSF, ATREM, GeoNEX-AC and ImaACor do not. — [ACIX-III table of processors](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)

### Inferences
- For the student: haze and dust mainly add a bright "veil" and blur at blue and green wavelengths and slightly dim everything. The narrow water-vapour bands are a separate, permanent effect present in every scene, dusty or not. They are why some EMIT bands are always blank (−0.01).
- Adjacency (light from bright neighbours leaking into a pixel) grows with aerosol amount. It matters most for small or dark targets next to bright ones, such as lakes or narrow fields.

### Gaps
- No single source found giving a numeric table of "path radiance fraction vs AOD vs wavelength" for EMIT geometry. The ATBD figures show it graphically only.
- Whether EMIT V2 operationally corrects adjacency is not stated clearly in public docs.

---

## 2. How current processors correct the atmosphere, what they assume, and where they break down

### Takeaway
EMIT uses ISOFIT optimal estimation. It jointly retrieves surface reflectance, AOD550, water vapour and a CO2 proxy per superpixel, then interpolates to each pixel, with one fixed sulfate-like aerosol type. EnMAP and DESIS use DLR's PACO (ATCOR family), which estimates AOT from dark dense vegetation (DDV) and red/NIR dark pixels and falls back to defaults where none exist. PRISMA's ASI L2 processor uses a separate operational chain. In ACIX-III it is less well characterised, and PRISMA errors run about 1.5× EnMAP's. All break down in similar ways: heavy or absorbing aerosol of the wrong type, AOD beyond the look-up table, bright deserts with no dark pixels (for DDV methods), water and dark surfaces, and steep terrain or high sun angles.

### Cited Findings
**EMIT (ISOFIT, V002, current as of late 2026)**
- The state vector holds reflectance in all channels plus AOD550, CO2 (proxy, in ppm), H2O (g/cm²) and three EOF scale factors. The surface prior is "loose and heavily regularized", built from 7 multivariate Gaussian surface classes (soil, vegetation, snow, water, etc.). — [EMIT L2A ATBD V002](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)
- The full optimal estimation runs on "several thousand" superpixels per scene (segmentation size 40 pixels). The atmosphere is then interpolated with local regression, using 100 neighbours for AOD, 10 for H2O and 200 for CO2 (from June 2025 and in V2). AOD is therefore a smooth field and cannot follow sharp plume edges. — [EMIT ATBD](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md); [V1→V2 delta](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md)
- Aerosol model: one sulfate-derived, small, scattering, spherical particle type ("Type C"). It is not the soot (Type A) or continental dust (Type B) types. It is "demonstrated to work effectively across many different domains, including arid environments (Thompson et al., 2020)". — [EMIT ATBD §3.2.2](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)
- Look-up table range: AOD550 from about 0.05 (the MODTRAN minimum) to 0.9; H2O 0.2 to about 5.4 g/cm²; CO2 380–440 ppm. The RTM is the sRTMnet V2 emulator of MODTRAN 6 and 6S. — [EMIT ATBD §3.2.2](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)
- Change from V1 to V2: the AOD prior variance was tightened because the loose prior gave "erroneously high retrieved AOD values in bright scenes". This changes visible reflectance by about 2 %. Removing pressure elevation from the state vector changes reflectance by about 0.5 %, and adding CO2 by less than 0.5 %. — [V1→V2 delta (Aug 2026)](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md)
- Stated limits: the mission masks on AOD550, solar zenith angle and distance to clouds. Pixels beyond these are "outside the bounds of our modeling and analysis, and our performance assessments cannot apply". Retrieved AOD and water vapour "may not be validated against physical standards". Users are cautioned against reading them as physical atmospheric measurements, since they are tools to remove "atmosphere-like distortions". — [EMIT ATBD §5](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)
- The mission-level AOD550 acceptance threshold is 0.4, "beyond which a 'bad data' flag would be triggered". — [EMIT ATBD §4](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md). Note: the current public mask-generation code has an `--aerosol_threshold` argument defaulting to 0.5, which is not used in the visible mask logic. The V1 user guide defines the "Aggregate Flag" as bands 1–5 only (cloud, cirrus, water, spacecraft, dilated cloud), so AOD is not part of it. The ATBD "0.4" and the code "0.5" therefore disagree, and AOD screening appears to be left to the user. — [emit-sds-masks make_emit_masks.py](https://github.com/emit-sds/emit-sds-masks/blob/develop/make_emit_masks.py); [EMIT L2A User Guide v1](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/documents/EMITL2ARFL_User_Guide_v1.pdf)
- The ISOFIT approach in hazy, humid conditions was developed on the AVIRIS-NG India campaign (high aerosol and water vapour) (older, 2018/2019). — [Thompson et al., "Optimal estimation of spectral surface reflectance in challenging atmospheres", RSE 216, 355–373](https://airbornescience.nasa.gov/content/Optimal_Estimation_of_Spectral_Surface_Reflectance_in_Challenging_Atmospheres)
- The ATBD cites airborne ISOFIT AOD agreeing with MODIS AOD550 under "difficult hazy conditions" (r = 0.835) and with handheld sun photometers (r = 0.826) (older; Thompson et al. 2019c). — [EMIT ATBD §4](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)
- Smoke (airborne AVIRIS-C, FIREX-AQ, older 2022): optimal estimation retrieved AOD from about 0 to above 2 (Williams Flats fire), with a LUT up to AOD 3. A smoke aerosol model beat the sulfate model on a wildfire flight line and showed less bias against AERONET. A dust model gave near-zero AOD and was dropped. Limits included few AERONET matches (7), sensitivity to absolute calibration, poor water retrievals, no polarisation below 500 nm, and no handling of within-smoke variability. Under thick plumes, stronger priors from upwind clear terrain were needed. — [Brodrick et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9286569/)

**EnMAP and DESIS (PACO, DLR)**
- PACO has been the operational L2A processor for DESIS and EnMAP since November 2022. It outputs BOA reflectance plus AOT550 and water vapour maps and classification masks. AOT validation uses AERONET stations "with enough vegetated areas … so that the DDV-algorithm is applied". — [de los Reyes et al., IGARSS 2023](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)
- PACO aerosol retrieval is classed as "DDV + Red/NIR dark surfaces", with MODTRAN 5.4, adjacency correction and terrain correction. — [ACIX-III processor table](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- At the Gobabeb (Namibia) desert site, a biomass-burning episode gave in-situ AOT of about 0.3, which "is the default value applied in PACO for this particular arid site". There are no dark pixels at that site, so PACO used a default. — [de los Reyes et al. 2023](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)
- A DLR poster (2023) notes "low quality (no DDV) → Δρ_BOA ~ 2–3 %". This is preliminary and seen only via search summary. — [DLR LVPE 2023 poster](https://elib.dlr.de/199142/1/LVPE2023_DESIS_EnMAP_S2_L2A_delosReyes_v3.pdf)

**PRISMA (ASI L2)**
- ACIX-III attributes PRISMA's higher errors partly to residual geolocation offsets of 2–3 pixels in some scenes and spectral smile in the first ~10 bands. The smile affects haze estimation in processors that use blue bands. For one processor, AOD uncertainty went from 0.35 (EnMAP) to 0.92 (PRISMA). — [ACIX-III](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- PRISMA L2 (version 2.05) agreed well with the ImaACor tool at the Pignola land site. RadCalNet comparisons were noted as still needing study (older, 2022). — [Pignatti et al. 2022](https://iris.uniroma1.it/retrieve/e383532e-8f70-15e8-e053-a505fe0a3de9/Pignatti_PRISMA_2022.pdf) (seen via search summary)
- Over inland and coastal water, PRISMA L2d reflectance had median symmetric accuracy (MdSA) of about 33 % in the green to over 100 % in the blue and NIR. The authors conclude water-specific atmospheric correction is needed. — [Pellegrino et al. 2023, Remote Sensing 15, 2163](https://re.public.polimi.it/retrieve/1dc9db86-a503-40db-a1d1-d083291b1aec/remotesensing-15-02163-v2-1.pdf) (via search summary)

**General breakdown modes (cross-processor)**
- Dark-pixel (DDV) aerosol methods fail over bright deserts. Even the darkest pixels in a desert scene are still bright, directly or through adjacency, so AOD is overestimated and surface reflectance is overestimated with it. ACOLITE/DSF had no fallback and "strongly overestimated" aerosols over bright deserts. — [ACIX-III §4.3](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- For the smoke analogy: in MODIS correction, plumes could not be corrected near the source because of the extreme spatial variability of AOT there (older, multispectral). — [PMC3231113, "Aerosol optical retrieval and surface reflectance from airborne remote sensing data over land"](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3231113/) (via search summary)

### Inferences
- Dust source regions (EMIT's targets) are bright deserts, which is exactly where DDV-based methods (PACO and similar) have no dark pixels and fall back to defaults. EMIT's optimal estimation does not need dark pixels, but it did over-retrieve AOD on bright scenes in V1, which V2 fixed by tightening the prior. For the same desert scene, EnMAP and EMIT aerosol corrections can therefore behave differently.
- EMIT's AOD layer is a smooth field (100-neighbour interpolation). It will under-represent narrow smoke or dust plumes and should not be read as an air-quality product, as the ATBD says.
- Fixed aerosol type: EMIT always assumes a sulfate-like aerosol. Strongly absorbing smoke or dust is "wrong type". Optimal estimation partly absorbs the mismatch, but visible-band errors grow.

### Gaps
- No public ASI document found describing the current PRISMA L2 aerosol retrieval in detail.
- Tanager (Planet) and Hyperion: no current-source atmospheric-correction accuracy found in this pass. Hyperion is decommissioned (2017) and its data are mostly reprocessed with FLAASH, ATCOR or ISOFIT by users. No numbers were collected.
- No peer-reviewed EMIT-specific study of reflectance error inside wildfire smoke or dust storms was found.

---

## 3. Quantitative accuracy: clear vs high-aerosol conditions

### Takeaway
In clear conditions (AOD below about 0.2) and over bright, uniform validation sites, current processors reach about 1 % absolute reflectance for EMIT with simultaneous ground data, 0.7 % mean absolute difference at Railroad Valley, and 0.02–0.04 average uncertainty for EnMAP and PRISMA across seven processors. Almost all validation data are low-AOD desert sites. At AOD above about 0.2–0.4, published hyperspectral evidence is thin. What exists shows AOD errors of about 0.2–0.3 adding about 2–3 % reflectance error at short wavelengths, and some processors' AOD uncertainty rising above AOD 0.2. No study gives a clean "clear vs dusty" reflectance error table for spaceborne imaging spectrometers.

### Cited Findings
**EMIT**
- Accuracy assessment of the EMIT L2A product: standard error ±1.0 % absolute reflectance for temporally coincident ground observations. This rises to ±2.7 % when field spectra were taken on different dates or times of day, mostly from solar-geometry changes. No systematic calibration or reflectance errors were detected. Uncertainties in footprint, field spectroscopy and the EMIT-reported uncertainty explained discrepancies "in most cases". — [Coleman et al. 2024, RSE 315, 114450, USGS record](https://pubs.usgs.gov/publication/70273898) (abstract via search results; full text was blocked)
- Railroad Valley RadCalNet (near-simultaneous, AOD550 = 0.11 on the Black Rock calibration day, clear sky): mean absolute difference 0.7 % outside the 1380 and 1880 nm bands. At Smith Creek playa (field data about 2 days and 4 hours apart) it was 2.2 %. — [Thompson et al. 2024, RSE 303, 113986](https://publikationen.bibliothek.kit.edu/1000170160/171003172)
- Reprocessing note: products from build 010621 onward (after 4 Dec 2024) can differ by up to 0.8 % reflectance in extreme cases, "generally lower than 0.8 %", within estimated uncertainties. V2 changes to the AOD prior shift visible reflectance by about 2 %. — [NASA Earthdata EMITL2ARFL page (via search)](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2arfl-002); [V1→V2 delta](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md)

**ACIX-III Land (EnMAP and PRISMA, 7 processors, 90 scenes; published 21 Nov 2025; CEOS WGCV, ESA and NASA)**
- The benchmark used AERONET for AOD and water vapour, and RadCalNet, HYPERNETS and field campaigns for surface reflectance. — [Cremer et al. 2025](https://doi.org/10.3390/rs17233790)
- AOD (78 samples): accuracy (bias) ranged 0.039–0.371 (median 0.089), precision 0.017–0.079 (median 0.051), and uncertainty 0.059–0.382 (median 0.120). Only 2.6–35.9 % (median 30 %) of retrievals fell inside the specification ΔAOD = 0.15 × AOD + 0.05. Best were HYPER SIAC (0.059), PACO (0.080) and MAGAC (0.093); worst was ACOLITE/DSF (0.382). — [ACIX-III §3](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- Binned by AOD (0.05 bins): HYPER SIAC, MAGAC and PACO stayed "within or close to" specification for AOD < 0.2 and > 0.4, with slightly higher uncertainty in the 0.2–0.25 bin (PACO) and the 0.25–0.3 bin (HYPER SIAC, MAGAC). GeoNEX-AC and ImaACor uncertainties increased for AOD > 0.2. MAGAC degraded at moderate AOD 0.25–0.4. Several processors underestimated the highest AODs and overestimated the rest. — [ACIX-III](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- Water vapour uncertainty was 0.171–0.875 g/cm², with consistent offsets for almost all processors. MAGAC had a positive bias of about 0.29 g/cm². — [ACIX-III](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- Surface reflectance: average uncertainty 0.02–0.04 (absolute reflectance units), higher for PRISMA and at longer wavelengths. EnMAP ranged 0.017–0.06 and PRISMA up to 0.09. For MAGAC, HYPER SIAC and PACO, EnMAP stayed below about 0.03 while PRISMA approached 0.045 (1.5×). The reference specification is about ±2–3 % across the spectrum. Most processors met it on average, with uncertainty near the upper limit. — [ACIX-III](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- Bias of the test set: "Most scenes have an AOD < 0.2 and a WV < 2.0 g/cm²". Match-ups are dominated by bright desert RadCalNet sites (mainly Gobabeb). For HYPERNETS, 2 of 3 days had AOD > 0.2. The authors state results are "biased towards a limited selection of ground measurements over arid regions with low AOD". They propose synthetic scenes for a future ACIX-IV to cover more "aerosol loading". — [ACIX-III abstract and §4.2](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- ISOFIT itself did not take part as a processor in ACIX-III. MAGAC's aerosol retrieval is "multi-pixel optimal estimation, inspired by ISOFIT", and GeoNEX-AC is developing an ISOFIT-based inversion. — [ACIX-III table and §4.3](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)

**EnMAP and DESIS (PACO, DLR validation, 2023)**
- AOT vs AERONET: EnMAP RMSE about 0.06, relative uncertainty 14 %, uncertainty model U = 0.14·AOT + 0.04, r = 0.822. DESIS (VNIR only, no SWIR) RMSE about 0.15. Sentinel-2 with PACO had U = 0.29·AOT + 0.03. — [de los Reyes et al. 2023](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)
- Water vapour: under 10 % relative uncertainty vs AERONET for EnMAP and DESIS, with EnMAP U = 0.10·WV + 0.07 cm and r = 0.987. — [same](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)
- Surface reflectance vs RadCalNet: relative uncertainty under 5 % for ρ > 10 % (U < 0.05·ρ + 0.005). Below about 450 nm the error departs from this law "even for low sun and viewing angles (SZA < 30°, off-nadir < 10°)". At arid RadCalNet sites, AOT uncertainties of about 0.2–0.3 add about 2–3 % reflectance error at short wavelengths. The authors call for requirements defined "as a function of the AOT ranges" and more CalVal under large AOT. — [same](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)
- EnMAP's water-leaving reflectance requirement is explicitly AOD-binned (upper limit). At 400–450 nm it is 0.04 for AOT < 0.4 and 0.05 for AOT > 0.4. At 450–650 nm it is 0.02 and 0.03. At 650–800 nm it is 0.01 and 0.02. — [same, Table 2](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)
- A preliminary EnMAP land uncertainty model, U_BOA(1σ) = 0.04·ρ + 0.011, and "U_BOA < 5 % (AOT < 0.1, SZA < 30°, off-nadir < 10°)" at Gobabeb. — [DLR slides, via search summary](https://elib.dlr.de/201136/1/Brell_Session1.pdf)

**Airborne / older**
- ISOFIT with well-characterised aerosol gives about 2 % reflectance uncertainty. Unknown aerosol properties then become the dominant uncertainty. — [Thompson et al. 2018, "Optimal estimation for imaging spectrometer atmospheric correction" (RSE)](https://www.researchgate.net/publication/327992448_Optimal_estimation_for_imaging_spectrometer_atmospheric_correction) (via search summary; older)

### Inferences
- A defensible statement for the website: "Clear air (AOD550 below about 0.2): expect about 1–3 % absolute reflectance error, best in the NIR and SWIR windows. Hazy, dusty or smoky air (AOD above about 0.4): errors grow, especially below 550 nm, and the products are outside their validated range." The clear figure is well supported. The hazy figure is supported only qualitatively plus the DLR "+2–3 % at short wavelengths per 0.2–0.3 AOT error".
- Relative accuracy (spectral shape, absorption-feature depth) degrades much less than absolute visible reflectance. That is why mineral mapping in the SWIR survives moderate haze (see §4).

### Gaps
- No spaceborne hyperspectral study found that reports surface-reflectance RMSE binned by AOD across a wide range (for example 0–1+). ACIX-III bins only AOD retrieval error, and its reflectance match-ups are mostly at AOD below 0.2.
- No EMIT validation found at high-AOD (dust storm or smoke) match-ups.
- The full text of Coleman et al. 2024 (sites, per-site AOD) could not be fetched (HTTP 403).

---

## 4. The EMIT irony: mapping dust sources through dusty air

### Takeaway
EMIT ("Earth Surface Mineral Dust Source Investigation") maps the minerals of the ground that dust comes from, not the airborne dust itself. It does this from the depth and shape of mineral absorption features, mostly in the SWIR (clays, carbonates, sulfates near 2100–2400 nm) plus iron-oxide features in the VNIR. JPL's own simulation shows that iron-bearing airborne dust at the AOD 0.4 acceptance limit, deliberately modelled with the wrong aerosol type, changes the retrieved hematite band depth by less than 0.1 % relative. Moderate dust haze therefore does not meaningfully corrupt the mineral maps. Heavier dust is masked or flagged out of spec, and the mission plans acquisitions to avoid poor conditions.

### Cited Findings
- EMIT's prime mission was to map surface mineralogy of arid dust source regions (iron oxides, clays, sulfates, carbonates) between 52°N and 52°S. In the extended mission, acquisitions expand to all regions visible from the ISS. — [NASA CMR collection metadata, EMITL2ARFL V002](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002)
- Motivation: mineral dust radiative forcing is a major uncertainty. The range of iron-oxide abundance in dust source models even flips the sign of forcing (−0.15 to +0.21 W/m²). — [EMIT L2A Mask ATBD (V02, Dec 2025)](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- Dust-mismatch sensitivity study: the "true" atmosphere was iron-oxide-bearing CAM dust (strongly absorbing, not in the retrieval's aerosol palette) at AOD550 = 0.4 ("our mission-level acceptance threshold … beyond which a 'bad data' flag would be triggered"), with a hematite surface feature at the 2 % detection limit. Retrieved band depth was 19.626 % vs 19.608 % undistorted, a relative difference under 0.1 %. Some structured error appeared near the 940 and 1140 nm water features. Airborne dust mineral signatures are "muted relative to the (stark) mineralogical features visible at the surface", because minerals are embedded in larger particles. — [EMIT L2A ATBD §4](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)
- The ATBD acknowledges mineral absorption profiles are "occasionally visible in dust plumes imaged historically by spectrometers under extreme conditions" (Chudnovsky et al. 2009, GRL; older). This would be the damaging case: a "hallucinatory mineral-like change". The ATBD says such situations "would not be common in practice". — [EMIT ATBD §4](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)
- V2 loosened the NIR surface prior to let mineral (for example neodymium) features through and changed the soil prior mean "to remove mineral absorption artifacts that can bias retrievals". This shows prior design, not only aerosol, affects mineral maps. — [V1→V2 delta](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md)
- Even at the Smith Creek site with 2.2 % absolute difference, "the shortwave infrared mineral features of the playa surface are captured in the remote data". — [Thompson et al. 2024](https://publikationen.bibliothek.kit.edu/1000170160/171003172)

### Inferences
- Mineral identification uses relative band depth against a local continuum. Aerosols are spectrally smooth and mostly hit the visible, while key minerals sit in the SWIR where aerosol optical depth is small. That is why dust haze barely moves mineral maps even when absolute visible reflectance is off by several percent.
- Exceptions: iron-oxide features at 400–1000 nm are in the more aerosol-sensitive region. Thick dust plumes (AOD well above 0.4) are outside the validated regime and could imprint airborne-mineral signals.

### Gaps
- No published empirical study found comparing EMIT L2B mineral maps of the same site on a dusty day vs a clear day.

---

## 5. Uncertainty products and how users can judge pixel trustworthiness

### Takeaway
EMIT gives, for every pixel and band, a 1-σ posterior reflectance uncertainty (RFLUNCERT). The V2 reflectance file also carries AOD and water vapour variables, and the separate V2 mask product (EMITL2AMASK) has per-pixel AOD550, H2O, cloud, cirrus, water and SpecTf cloud-probability bands and an aggregate flag. EnMAP L2A ships AOT and water vapour maps plus classification masks. None of these scene-level aerosol values appear in the public CMR search metadata. Only CloudCover and solar zenith do.

### Cited Findings
- EMITL2ARFL V2 granule = two netCDF-4 files: reflectance (285 bands, 381–2493 nm, about 7.5 nm, 60 m) and reflectance uncertainty ("per-pixel, per-band, posterior standard deviations"). "Aerosol optical thickness and water vapor values are also included within their own separate variables" in V2. — [NASA CMR collection metadata](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002)
- The uncertainty is the square root of the posterior covariance diagonal. Covariance between bands is ignored. It is meant to be used "as error bars over the reflectance estimate". — [EMIT User Guide v1](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/documents/EMITL2ARFL_User_Guide_v1.pdf); [EMIT ATBD](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)
- Validation found EMIT's reported uncertainty, together with field and footprint uncertainty, explains EMIT vs ground differences in most cases, so the uncertainty product is roughly calibrated. — [Coleman et al. 2024](https://pubs.usgs.gov/publication/70273898)
- The V02 mask product (now separate from L2A reflectance) has 11 bands: Cloud, Cirrus, Water, Spacecraft, Dilated Cloud, AOD550, H2O (g/cm²), Aggregate Flag, SpecTf-Cloud Probability, SpecTf-Cloud Flag (threshold > 0.51), and SpecTf-Buffer Distance. — [EMIT L2A Mask ATBD](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- In V1, the Aggregate Flag was "aggregated binary flag of bands 1 through 5" (clouds, cirrus, water, spacecraft, dilated cloud), so it does not include AOD. The AOD and H2O bands are given at superpixel resolution, non-orthocorrected. — [EMIT User Guide v1](https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/documents/EMITL2ARFL_User_Guide_v1.pdf)
- SpecTf known weak spots: "scenes where there is a very fine haze" and "regions in India and the South Asian subcontinent that are high in vegetation and aerosols" (thin haze may be partly labelled as cloud). — [EMIT Mask ATBD §4](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md)
- Public CMR granule metadata for EMITL2ARFL V002 (checked 2026-12-05, no login) contains CloudCover (an integer percent), SOLAR_ZENITH, SOLAR_AZIMUTH, orbit and scene, and software build (for example 020005). It has no AOD or water vapour summary. Reflectance, uncertainty and mask netCDFs sit under `lp-prod-protected` (Earthdata login required). Browse PNGs are under `lp-prod-public`. — [CMR granule search (public API)](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=1&sort_key=-start_date)
- EnMAP L2A outputs BOA reflectance plus AOT550 and water vapour maps and pixel-classification masks. — [de los Reyes et al. 2023](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)
- The EMIT ATBD cautions that the AOD and H2O values are retrieval tools rather than validated atmospheric measurements. — [EMIT ATBD §5](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)

### Inferences
- A practical trust check for a pixel: (1) Aggregate Flag = 0 and SpecTf probability low; (2) AOD550 below 0.4, the ATBD acceptance threshold, ideally below 0.2, where validation data exist; (3) RFLUNCERT at the bands of interest small relative to the reflectance or the absorption depth sought; (4) solar zenith not extreme; (5) avoid bands near 940, 1140, 1380 and 1880 nm.

### Gaps
- The exact solar-zenith and cloud-distance thresholds EMIT uses for Level 3 screening were not found in the public docs read.
- Not confirmed whether the V2 Aggregate Flag now includes an AOD test (the 0.4 vs 0.5 discrepancy above).

---

## 6. Solved or still open (2025–2026)? Remaining limits

### Takeaway
Largely solved for the common case (clear to moderately hazy air over land, AOD below about 0.2–0.3): operational products meet a ±2–3 % specification on average, and EMIT reaches about 1 %. Still open for heavy or absorbing aerosol (smoke, dust storms), aerosol-type choice, bright-desert AOD retrieval for dark-pixel methods, water and dark targets, adjacency, and the near-total lack of high-AOD validation data. The community says so itself in 2025–2026.

### Cited Findings
- The ACIX-III conclusion (Nov 2025): the exercise "focusses on a limited range of land cover types and aerosol loading". A future ACIX-IV should include wider in-situ diversity and synthetic scenes with wider "aerosol loading, and WV". "Maximally 35 % of [AOD] retrievals were within the specification". — [ACIX-III §5](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- DLR: "Further CalVal acquisitions under large AOT conditions would provide enough statistics" to define accuracy requirements by AOT range (2023). — [de los Reyes et al. 2023](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)
- EMIT keeps changing its aerosol handling in 2025–2026. V2 (Aug 2026) tightened the AOD prior because of over-retrieval on bright scenes, changed AOD spatial smoothing (from June 2025) and swapped RTM emulators. These are evidence of active refinement, not a finished problem. — [V1→V2 delta](https://github.com/emit-sds/emit-sds-l2a/blob/develop/docs/EMITL2A_v1_v2_DELTA.md)
- HYPERNETS, the main new hyperspectral ground network, does not measure the SWIR above 1700 nm. Vegetation match-ups are rare because of cloud. — [ACIX-III §4.2](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)
- Over water, PRISMA L2 errors are 33 % to over 100 % (MdSA). FIREX-AQ optimal estimation was unstable over water. EnMAP's PACO is "optimized for land and limited in water". — [Pellegrino et al. 2023](https://re.public.polimi.it/retrieve/1dc9db86-a503-40db-a1d1-d083291b1aec/remotesensing-15-02163-v2-1.pdf); [Brodrick et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9286569/); DLR (via search summary) [EnMAP water evaluation](https://epic.awi.de/59771/1/Full_mission_evaluation_of_EnMAP_water_leaving_ref.pdf)
- Ongoing 2026 work includes new open atmospheric-correction tools (for example 6ABOS for EnMAP over water, arXiv March 2026, spectral angle under 10° at two reservoirs) and ML emulators of correction coefficients (arXiv May 2026). — [6ABOS, arXiv:2603.10856](https://arxiv.org/abs/2603.10856); [arXiv:2605.10958](https://arxiv.org/pdf/2605.10958)

### Inferences
- Summary for the student: "Not a show-stopper any more in normal conditions. The correction is good to about 1–3 %. But heavy dust, smoke or haze is still a real, partly unsolved limitation. Users should check per-scene aerosol and uncertainty and prefer clear days, especially for visible-wavelength work."

### Gaps
- No 2026 peer-reviewed EMIT high-aerosol validation found. An ACIX-style benchmark including EMIT/ISOFIT was not found.

---

## 7. Practical implications for the search website

### Takeaway
Yes, the site could help users pick clean scenes. The only no-login scene-level signals in CMR are CloudCover and solar zenith. AOD and water vapour, and the uncertainty file, sit in login-protected netCDFs and would need a backend step with the user's or project's Earthdata access, or an external AOD source. Showing "scene AOD (median)" or "haze: low/moderate/high" with thresholds tied to published numbers (0.2 / 0.4) is well grounded.

### Cited Findings
- CMR granule metadata exposes CloudCover, SOLAR_ZENITH and SOLAR_AZIMUTH for EMIT L2A and MASK granules, with no aerosol field. Browse PNGs are public. Data files (RFL, RFLUNCERT, MASK) are in the protected bucket and also reachable through OPeNDAP links (Earthdata login). — [CMR granule search](https://cmr.earthdata.nasa.gov/search/granules.umm_json?short_name=EMITL2ARFL&version=002&page_size=1&sort_key=-start_date)
- AOD and H2O are in the mask product (bands 6 and 7) and in the V2 reflectance file as separate variables. — [EMIT Mask ATBD](https://github.com/emit-sds/emit-sds-masks/blob/develop/docs/EMIT_L2A_Mask_ATBD.md); [CMR collection metadata](https://cmr.earthdata.nasa.gov/search/collections.umm_json?short_name=EMITL2ARFL&version=002)
- Thresholds with published backing: AOD550 0.4 = EMIT acceptance limit ([ATBD](https://github.com/emit-sds/emit-sds-l2a/blob/docs/docs/EMITL2A_ATBD.md)); AOD < 0.2 = where nearly all validation match-ups lie ([ACIX-III](https://elib.dlr.de/219859/1/remotesensing-17-03790-v3.pdf)); EnMAP's water requirement switches at AOT 0.4 ([DLR 2023](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)).
- EnMAP L2A delivers AOT and WV maps, so the same idea could extend to EnMAP if its metadata are reachable. — [de los Reyes et al. 2023](https://elib.dlr.de/199150/1/IGARSS2023_3396_L2A_EnMAP_DESIS_delosReyes.pdf)

### Inferences
- Possible features, for the project to decide on (not built):
  (a) Show CloudCover from CMR now, with no login.
  (b) Later, precompute per-scene AOD550 median or 90th percentile and median H2O from the mask file in the backend, and show a haze badge: AOD < 0.2 "clear", 0.2–0.4 "hazy", > 0.4 "very hazy: outside EMIT's validated range".
  (c) Optionally show the scene-median reflectance uncertainty at a few bands (for example 550 nm and 2200 nm).
  (d) An external, login-free AOD source such as satellite aerosol products could approximate haze per date and place, but that is a separate dataset and was not researched here.
- Caveat to show users: EMIT's AOD is a correction parameter, not a validated air-quality measurement, per the ATBD.
- Reading AOD requires downloading mask netCDFs (one per granule), which needs Earthdata credentials on the server. Per project constraints this was not tested here.

### Gaps
- Not checked whether OPeNDAP subsetting of the mask AOD band works without downloading the full file (requires login).
- Not checked whether EnMAP, PRISMA or Planet Tanager catalogues expose scene-level AOD in their public search metadata.
