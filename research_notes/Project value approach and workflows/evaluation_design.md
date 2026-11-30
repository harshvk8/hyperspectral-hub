# Evaluation design: testing whether common-feature, cross-agency search makes hyperspectral scenes easier to discover

Notes compiled 2026-11-29. Research covered evaluation methods only. Building the system, the portal comparison, significance, architecture, metadata mapping, grouping, previews and downloads are out of scope here. Source dates are given in brackets. Older sources are flagged where it matters: several standard usability references are 15 to 40 years old and remain the citations the field uses.

Repository observation (read-only, 2026-11-29): `backend/app/main.py` imports Python `logging` and only logs warnings (for example on upstream errors). Search requests, timings and front-end actions are not logged, and there is no study or test mode. This matters for the "what the site must support first" list below.

## Precedents: how have dataset search engines, geoportals and EO portals been evaluated?

### Takeaway
Dataset search has no accepted benchmark. The best-cited survey calls the lack of benchmarks "one of the most widely recognized problems". In practice, studies use (a) small task-based usability tests with SUS-type questionnaires and think-aloud (geoportals, NASA Earthdata Search), (b) interviews, diaries and log analysis (Koesten et al.), and (c) offline relevance-judged test collections (NTCIR Data Search). No published head-to-head user study was found that compares a federated or cross-archive EO scene search with separate agency portals, so this project's study would fill a real gap.

### Cited Findings
**Dataset search, general**
- Chapman, Simperl, Koesten, Konstantinidis, Ibáñez, Kacprzak and Groth, "Dataset search: a survey", *The VLDB Journal* 29(1):251–272 [2020; arXiv preprint Jan 2019]. They write that "One of the most widely recognized problems of dataset search is the lack of benchmarks". They suggest that online IR metrics such as "session abandonment rate, session success rate and zero result rate" appear relevant, that offline metrics (precision, recall, fall-out, DCG) "are obviously still necessary", and that "completeness" could be a new dataset-specific metric: whether the right *set* of datasets is returned, since many tasks need several datasets together. — [arXiv 1901.00735](https://www.arxiv.org/pdf/1901.00735); [dblp record](https://dblp.uni-trier.de/rec/journals/vldb/ChapmanSKKIKG20.html)
- The same survey says a benchmark must "highlight the relationships that exist between the user, the task at hand and the properties of the dataset or its metadata". It notes that for dataset search "the user and the specific task requirements must be satisfied" and that result lists must be "understandable and explorable". — [arXiv 1901.00735](https://www.arxiv.org/pdf/1901.00735)
- Koesten, Kacprzak, Tennison and Simperl [2017] combined in-depth interviews with 20 data professionals with search-log analysis of a large open-data portal. A later data-summarisation work [2020] used a diary study with 69 students and a summary-writing study with 80 data-literate participants covering 25 datasets. — [arXiv 1801.04971](https://arxiv.org/pdf/1801.04971v2); [arXiv 1810.12423](https://arxiv.org/pdf/1810.12423); [Koesten PhD thesis, Southampton, 2019](https://eprints.soton.ac.uk/438583)
- An observational study of 12 social scientists searching for research data in their own work setting (recorded sessions plus semi-structured interviews; *International Journal on Digital Libraries*, 2021) found literature search and dataset search more intertwined than earlier work suggested. — [Springer, IJDL, DOI 10.1007/s00799-021-00303-0](https://link.springer.com/doi/10.1007/s00799-021-00303-0)
- Google Dataset Search was evaluated through corpus and usage analysis rather than a user experiment. Benjelloun, Chen and Noy, "Google Dataset Search by the Numbers" (ISWC 2020 In-Use track), analysed where datasets come from, their topics and formats, and what searchers look for. The corpus grew from about 500K to almost 30M schema.org-described datasets. Google's blog (Aug 2020) gave more than 31M datasets from more than 4,600 domains and said geosciences and social sciences make up about 45% together. — [arXiv 2006.06894](https://arxiv.org/abs/2006.06894v1); [Google Research blog](https://research.google/blog/an-analysis-of-online-datasets-using-dataset-search-published-in-part-as-a-dataset/)
- NTCIR-15 Data Search [2020] was a shared task on ad-hoc retrieval of government statistical data (Japan's e-Stat and US Data.gov). The English collection holds 46,615 datasets and 92,930 files, with 96 training and 96 test queries and 6,240 English test relevance judgments (qrels). The test collection paper (SIGIR 2021, DOI 10.1145/3404835.3463261) built its judgments by pooling datasets retrieved by 74 search systems. NTCIR-16 ran a second round. — [NTCIR-15 overview](https://research.nii.ac.jp/ntcir/workshop/OnlineProceedings15/pdf/ntcir/01-NTCIR15-OV-DATA-KatoM.pdf); [Crossref record](https://api.crossref.org/works/10.1145%2F3404835.3463261); [NTCIR-16 tasks](https://research.nii.ac.jp/ntcir/ntcir-16/tasks.html)

**Geoportals and spatial data infrastructures (SDIs)**
- He, Persson and Östman, "Geoportal Usability Evaluation", *International Journal of Spatial Data Infrastructures Research* 7:88–106 [2012; older, but the main template]. They tested the beta Swedish national geoportal (Geodataportalen) under ISO 9241-11 (effectiveness, efficiency, satisfaction) with 14 registered data users and 11 tasks based on the portal's basic functions. — [core.ac.uk PDF](https://core.ac.uk/download/229314368.pdf). The study design comes from search excerpts; the full text could not be fetched (HTTP 403).
- Król [2024]: a retrospective usability analysis of three versions of a municipal geoportal by 14 experts, on desktop and mobile, combining a scenario, an inspection method and SUS, and comparing SUS with performance measurements. — [Król 2024 PDF](https://rid.urk.edu.pl/d/oDHEFQT49XRA6Nz4rVA0CB0RuRRYtBy9cKBtKdHxWQAMWPRIRa3VIH2xEdSYFaFVHGCBcFCsWGVoiG0oyNw8HQ1UgGkYjNF1RdEogNgVeQ04PbhlVKQ0eQylLBBksFwMIEgwBXA4gXRE-Sm07BEJRG0o_UAU8CxNQbgNSADcVDBtVf1deNDNREhEBM21MBgYOXHQHCg/krol_retrospective_analysis_of_municipal_geoportal_usability_2024.pdf)
- "How Well Do Current Geoportals Support Geodata Discovery? An Empirical Study", *ISPRS IJGI* 15(2):82 (online 14 Feb 2026; TU Dresden and Namibia University of Science and Technology). A usability study in Germany and Namibia with retrospective think-aloud interviews plus structured questionnaires. The authors say that understanding end-user issues "beyond a single geoportal" in geodata discovery "is still lacking". This is the closest recent precedent for a study that spans several portals. — [MDPI IJGI 15/2/82](https://www.mdpi.com/2220-9964/15/2/82); [Crossref](https://api.crossref.org/works/10.3390%2FIJGI15020082). Full text blocked (403), so its sample size and results are not verified.
- The Brazilian INDE geoportal was assessed with SUS after adaptation (ICC 2015). — [ICA ICC 2015](https://icaci.org/files/documents/ICC_proceedings/ICC2015/papers/13/855.html)
- A geoportal study with 85 volunteers used the UEQ (User Experience Questionnaire) instead of SUS (arXiv, 2025). — [arXiv 2503.14251](https://arxiv.org/pdf/2503.14251)

**EO-specific portals**
- NASA's Earthdata Search Client went through focused usability testing [2016; older]: ESIP Summer Meeting and AGU presentations by NASA Goddard, Element84 and Raytheon staff. Sessions used think-aloud scenarios with participants from data centers (NSIDC, LP DAAC, ORNL). Each finding became a JIRA ticket, and the team argued for repeated rather than one-off testing. A related ESIP talk said relevance ranking problems "became increasingly clear" through these studies. — [NTRS 20160009281](https://ntrs.nasa.gov/citations/20160009281); [NTRS 20160014646](https://ntrs.nasa.gov/citations/20160014646); [Earthdata wiki usability pages](https://wiki.earthdata.nasa.gov/x/Ior4Bw)
- One NSIDC Earthdata Search session recorded each participant's estimated task-completion time (minutes) on three tasks. — [Earthdata wiki](https://wiki.earthdata.nasa.gov/x/bQ0zB)
- No published usability study of USGS EarthExplorer itself was found. Its user guide says a free account is required to download data. — [EarthExplorer user guide (USFS GTAC copy)](https://fsapps.nwcg.gov/gtac/CourseDownloads/Training/Remote_Sensing/ORSI/Tutorial/story_content/external_files/EarthExplorer_UG.pdf)

### Inferences
- The measures most used in comparable work are task success, time on task, SUS and think-aloud problem lists, under the ISO 9241-11 effectiveness, efficiency and satisfaction framing. Recall and precision against ground truth come from IR test collections (NTCIR), not geoportal studies. Combining the two traditions (a user study whose tasks carry IR-style ground truth) would be a methodological contribution.
- Chapman et al.'s "completeness" metric fits this project directly: "find *all* hyperspectral scenes over site X in period Y" is a set-retrieval task, so recall over the set matters more than ranking.
- Geoportal precedents run with 11 to 14 participants, so small samples are normal and accepted in this venue.

### Gaps
- No peer-reviewed study was found that compares a federated or cross-archive EO scene search with the agencies' own portals on the same tasks. Searches covered Earthdata, EarthExplorer and geoportal terms; ESA, CEOS FedEO and Copernicus-specific evaluations were not searched within the call budget.
- Full texts of He et al. 2012 and the IJGI 2026 study could not be retrieved, so their exact metrics and results are unverified.
- Kelly's monograph *Methods for Evaluating Interactive Information Retrieval Systems with Users* (Foundations and Trends in IR 3(1–2), 2009; older but standard) covers experimental designs and sampling. — [now publishers](https://nowpublishers.com/article/Details/INR-012). Its text could not be fetched, so specific guidance (for example Latin squares or simulated work tasks) is not quoted here.

## User-study design: baseline, tasks with ground truth, within or between subjects, recruiting, sample size, tests, remote or in person

### Takeaway
A within-subjects comparison fits best: each participant does matched tasks once with the prototype and once with the agency portals used one by one, with condition order and task-set assignment counterbalanced. With about 16 to 24 remote-sensing students and researchers, it can detect large effects (d ≥ 0.8) on time and recall. The baseline's account requirements (EnMAP needs an approved, institution-linked account) need careful handling: either avoid tasks that need a download, or count "accounts needed" as an analytic measure rather than making participants register.

### Cited Findings
- ISO 9241-11 splits usability into effectiveness, efficiency and satisfaction, the framework used by He et al. (2012) for a geoportal. — [core.ac.uk](https://core.ac.uk/download/229314368.pdf)
- SUS benchmarks: the average (50th percentile) SUS is 68 (MeasuringU, Sauro). Bangor, Kortum and Miller (*Journal of Usability Studies* 4(3), May 2009) linked about 1,000 SUS scores to an adjective scale: above about 85 is "Excellent", about 71 "Good", about 51 "OK". Sauro and Lewis's curved grading scale, built from 241 studies, puts 68 at the centre of a "C". Bangor et al. (2008) treat above about 70 as acceptable and below 50 as unacceptable. — [Bangor et al. 2009 PDF](https://uxpajournal.org/wp-content/uploads/sites/7/pdf/JUS_Bangor_May2009.pdf); [MeasuringU](https://measuringu.com/?p=495); [Bentley UX Center caution that 68 ≠ "passing grade"](https://www.bentley.edu/centers/user-experience-center/what-every-client-should-know-about-sus-scores)
- Tullis and Stetson (UPA 2004; older) compared questionnaires on telling which of two websites was more usable. SUS did best, and none of the questionnaires was reliable at n=6. A secondary paper reads the results as needing at least 12 participants for summative SUS studies. — [Brooke/Rosenfeld summary](https://rosenfeldmedia.com/?p=184437); [Wikipedia SUS](https://en.wikipedia.org/wiki/System_usability_scale). This comes from secondary sources; the original was not retrieved.
- NASA-TLX: Hart, "NASA-Task Load Index (NASA-TLX); 20 Years Later", *Proc. HFES* 50:904–908 [2006; older, standard]. A multidimensional workload scale given during or right after a task. Many researchers drop the pairwise weighting ("Raw TLX"), and subscales can be dropped if irrelevant. Raw and weighted scores can differ in some cases. — [Hart 2006 PDF](https://humansystems.arc.nasa.gov/publications/HFES_2006_Paper.pdf); [Wikipedia NASA-TLX](https://en.wikipedia.org/wiki/NASA-TLX); [arXiv 2509.24643 (2025) on TLX use in visualization studies](https://arxiv.org/html/2509.24643v1); original scale: [Hart & Staveland 1988](https://humansystems.arc.nasa.gov/publications/Hart_Staveland_ORIGINAL_1.pdf)
- Faulkner, "Beyond the five-user assumption", *Behav. Res. Methods, Instruments & Computers* 35(3):379–383 [2003; older]. From 60 participants, random groups of 5 found on average about 85% of the problems, but as few as 55%. No group of 20 found fewer than 95%. Groups of 10 averaged about 95% (secondary summary). This applies to *formative* problem finding, not to statistical comparison. — [PubMed 14587545](https://pubmed.ncbi.nlm.nih.gov/14587545/); [Human Factors International commentary](https://www.humanfactors.com/newsletters/enough_is_enough.html)
- Baseline account burden (relevant to the "accounts needed" metric and to feasibility): EnMAP data access needs registration on the Instrument Planning Portal and then a role-specific EOWEB GeoPortal account. The EOWEB link appears only after a reviewer approves the role, and a standard EOWEB account does not work for EnMAP. A 2025 DLR presentation says L0 quicklooks need no registration but L2A data needs an account linked to an authorized institution. — [EnMAP-Box docs, data access](https://enmap-box.readthedocs.io/en/latest/general/data_access.html); [EnMAP FAQ](https://www.enmap.org/data/doc/EnMAP_FAQ.pdf); [DLR 2025 presentation](https://elib.dlr.de/219524/1/01_01_EnMAP_UWS_2025_LaPorta_Krieger.pdf)
- EarthExplorer requires a free account to download (searching works without one). — [EarthExplorer UG](https://fsapps.nwcg.gov/gtac/CourseDownloads/Training/Remote_Sensing/ORSI/Tutorial/story_content/external_files/EarthExplorer_UG.pdf)

**Sample-size arithmetic (my own calculation, not a cited source).** This is a two-sided t-test at α = .05 and power = .80, using the normal approximation n ≈ ((z₀.₉₇₅ + z₀.₈₀)/d)² + small-sample correction. The figures agree with standard G*Power tables.

| Effect size (Cohen's d) | Within-subjects (paired), total N | Between-subjects, N per group |
|---|---|---|
| 0.5 (medium) | ≈ 34 | ≈ 64 (128 total) |
| 0.8 (large) | ≈ 15 | ≈ 26 (52 total) |
| 1.0 | ≈ 10 | ≈ 17 (34 total) |

### Inferences
**Design choice**
- Within-subjects is the right default. Remote-sensing participants are scarce, and between-subjects needs roughly 3 to 4 times as many people for the same power (table above). The cost is learning and carry-over: a participant who has found the scenes once will find them faster the second time. Mitigations:
  - Use two *parallel task sets* (A and B) with different sites and periods but matched difficulty, for example the same number of ground-truth scenes and archives involved.
  - Counterbalance with a 2×2 Latin square, crossing condition order (prototype first or baseline first) with task-set pairing (A with prototype or B with prototype), giving 4 groups. Use N in multiples of 4 (16, 20, 24).
- Use between-subjects only if tasks cannot be made parallel, or if carry-over is judged severe in piloting.

**Baseline definition**
- The baseline is "the agencies' own portals, one by one": Earthdata Search for EMIT, EarthExplorer for Hyperion, EOWEB for EnMAP, and the ASI PRISMA portal. Today the prototype only covers EMIT, so a fair comparison now is EMIT only (prototype vs Earthdata Search). That tests interface and common-feature effects but not the cross-agency claim. The cross-agency hypothesis can only be tested once at least two or three archives are integrated.
- Register researcher-held test accounts in advance for portals that need login (EOWEB/EnMAP, possibly PRISMA). Do not ask participants to register, and keep tasks to *finding* scenes, not downloading them. Then report "accounts needed" analytically, as a count per task, alongside the user data.

**Tasks with ground truth**
- Use 4 to 6 tasks per condition (about 8 to 12 total, close to the 11 used by He et al.). Each task should be a realistic "simulated work task", for example: "For a mineral-mapping study of [site], list every hyperspectral scene covering [point/polygon] between [date range] with ≤ 30 m pixels. Record scene IDs."
- Build ground truth by querying each archive's API or catalogue exhaustively, by script, for the exact footprint and time window. Freeze the list at study time, since archives keep growing. Then have one team member check it by hand in each agency portal. Include some tasks where an archive has zero matches, because the zero-result rate is one of Chapman et al.'s suggested metrics.
- Mix task types: (1) exhaustive set retrieval (recall and precision); (2) "find the one best scene" under constraints (success and time); (3) a comparison task, such as "which sensor offers finer spectral sampling over site X in 2024?", to test whether the common features help comparison.

**Metrics per task**
- Success (binary, or graded against the set)
- Scene-level recall and precision against ground truth
- Time on task (with a cap, for example 10 min)
- Number of sites, tabs and portals visited
- Number of query reformulations or steps (from logs or screen recording)
- Accounts or logins needed
- A one-item difficulty rating such as SEQ (not verified in this research; flagged)

**Metrics per condition**
- SUS (10 items)
- Raw NASA-TLX (6 subscales)
- A short perceived-usefulness scale. TAM (Davis 1989) is the usual source, but it was not verified in this research.
- Final preference plus interview

**Analysis**
- Paired t-test or Wilcoxon signed-rank on each participant's per-condition means for time, recall, SUS and TLX.
- Time is usually skewed, so log-transform it or use a non-parametric test.
- Better: a mixed-effects model (condition fixed, participant and task random) with logistic regression for success. This uses all task-level data and handles task difficulty. Report effect sizes and 95% CIs, not only p-values.
- Pre-register a small set of primary outcomes (for example recall and time) to avoid multiple-comparison fishing. Treat the rest as secondary.

**Recruitment**
- Remote-sensing MSc and PhD students and researchers, through departmental mailing lists, a remote-sensing society student chapter, and conference or summer-school contacts.
- Screen for prior use of at least one agency portal, and record experience with each portal as a covariate. Prior Earthdata Search familiarity would favour the baseline.

**Remote or in person**
- Moderated remote sessions (video call with screen sharing and recording) are feasible and widen recruitment. They are standard practice, but this was not verified with a source in this research.
- In-person sessions give cleaner timing and control of browser state, such as clearing cached logins.
- Recommendation: moderated remote sessions with the researcher's browser profile prepared in advance (test accounts logged in), or participants on their own browser with a short setup checklist. Unmoderated remote sessions risk unverifiable task answers.

### Gaps
- No source was found giving typical effect sizes for "federated vs separate portals" tasks, so the power table rests on assumed effect sizes. A pilot (n = 3 to 4) should be used to estimate variance.
- PRISMA portal registration rules were not found within this research; another researcher's portal comparison may cover them.
- No source was verified for SEQ, TAM or perceived-usefulness scales, or for remote-moderated vs in-person validity. These are named as options only.

## System-level evaluations without users: coverage completeness, metadata mapping accuracy, response time and reliability, feature consistency across missions

### Takeaway
A scripted offline benchmark of 30 to 50 test queries (site × period × constraints), scored against archive-derived ground truth, can measure coverage or recall per archive, precision, latency and reliability. It needs no participants or ethics approval and gives the strongest evidence a small team can produce early. It mirrors the IR test-collection tradition (NTCIR) and answers Chapman et al.'s call for set "completeness" metrics.

### Cited Findings
- IR offline metrics (precision, recall, fall-out, DCG) and online metrics (session success, abandonment, zero-result rate) were proposed as starting points for dataset search, with "completeness" as a dataset-specific extra. — [Chapman et al. 2020](https://www.arxiv.org/pdf/1901.00735)
- NTCIR Data Search built relevance judgments by pooling results from 74 systems, with 96 test queries per language. This is a precedent for query-set sizes and pooled ground truth. — [NTCIR-15 overview](https://research.nii.ac.jp/ntcir/workshop/OnlineProceedings15/pdf/ntcir/01-NTCIR15-OV-DATA-KatoM.pdf); [Crossref](https://api.crossref.org/works/10.1145%2F3404835.3463261)
- NASA's Earthdata Search usability work found relevance ranking a recurring user problem [2016]. — [Earthdata wiki / ESIP](https://wiki.earthdata.nasa.gov/x/Ior4Bw)

### Inferences
Proposed system-level measures. They are inferred designs, not cited practice:

1. **Coverage completeness, or recall per archive.**
   - Define 30 to 50 test queries, stratified by archive, region (polar, tropics, antimeridian, small and large areas) and period.
   - Ground truth for each query is the set of scene IDs the archive's own API or catalogue returns for the same footprint and window. It is cross-checked by hand on a subsample in the agency portal UI, because API and portal results may differ.
   - Measures: recall = |prototype ∩ truth| / |truth|, precision = |prototype ∩ truth| / |prototype|, reported per archive and pooled, with the cases where they differ shown separately.
   - Edge cases to include, since they are where cross-archive footprint handling usually fails: antimeridian, poles, footprints touching only the query edge, time zone or UTC boundaries, and version duplicates (the project memory notes EMIT versions 001 and 002).
2. **Metadata mapping accuracy.**
   - For a random sample of scenes per archive (for example 30 each), compare the prototype's five common features against the source record and the mission's documentation.
   - Score each field as correct, wrong, or missing. Report accuracy per field per archive, plus inter-rater agreement (Cohen's κ) if two people code it.
   - The mapping design is out of scope here; only its *measurement* is proposed.
3. **Response time and reliability.**
   - Replay the test-query set at fixed intervals over 1 to 2 weeks.
   - Record end-to-end latency (median, p95) for the prototype and, separately, each upstream archive call. Also record error and timeout rate, and the share of queries where one archive failed while others succeeded (partial results).
   - Compare with the time the same query takes through the agency portals' public APIs, where they exist.
4. **Consistency of common features across missions.**
   - For each feature (footprint, date, sensor, spatial resolution, spectral resolution), tabulate how each archive represents it: units, nominal vs actual GSD, FWHM vs sampling interval, footprint geometry type, and time standard.
   - Report the share of scenes where the value is native, derived, or a mission-level constant.
   - This doubles as an evidence base for the planned write-up on what can and cannot be standardized.

Effort: about 1 to 2 person-weeks to script and run once the archives are integrated. EMIT-only can start now.

### Gaps
- No published EO-specific federated-search benchmark was found to borrow queries or scoring from. CEOS, FedEO and OpenSearch evaluations were not searched within the budget.
- Whether each agency's API and its web portal return identical result sets for the same query is unverified, and should be checked during ground-truth construction.

## Ethics and reporting: what usually applies to usability studies with adult researchers, and how should results be reported?

### Takeaway
Usability studies with adult professionals that only use tasks, surveys and interviews usually qualify for the *lowest* review tier: "exempt" under the US Common Rule category 46.104(d)(2), or the equivalent low-risk or minimal-risk review elsewhere. But the institution's ethics office, not the researcher, makes that call, so the application must be filed before recruiting. Screen and voice recordings and identifiable data raise the bar. Reporting should follow standard HCI practice: design, participants, tasks, counterbalancing, full metric distributions, effect sizes, and limitations.

### Cited Findings
- US Common Rule exemption 45 CFR 46.104(d)(2) covers research involving only educational tests, surveys, interviews or observation of public behavior (including visual or auditory recording) if (i) information is recorded so subjects cannot readily be identified, or (ii) disclosure would not reasonably place subjects at risk of criminal or civil liability or damage their financial standing, employability, educational advancement or reputation. A third condition, limited IRB review, also exists. — [eCFR 45 CFR 46.104](https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-A/part-46/subpart-A/section-46.104); [Cornell LII](https://www.law.cornell.edu/cfr/text/45/46.104); [HHS "ABCs of 104 exemptions"](https://www.hhs.gov/sites/default/files/abcs-of-104-exemptions.pdf)
- University of Michigan HRPP guidance (Oct 2024): if data are truly anonymous, "almost any survey or interview project could qualify for Exemption #2". Linking data to other sources generally requires informed consent. — [UMich exemption 2 tips](https://hrpp.umich.edu/wp-content/uploads/sites/4/2024/10/exemption_2_-_tips_and_examples.pdf)
- Exemption determinations under the revised Common Rule (effective 2019) are made by the institution, not the investigator (Ohio University summary). — [Ohio University exempt categories](https://www.ohio.edu/sites/default/files/sites/research/compliance/Exempt-Categories-revised-Common-Rule-2019.pdf). This comes from search listing; the exact wording was not fetched.

### Inferences
**Typical requirements (general; the team's own institution governs)**
- Participant information sheet and consent: purpose, duration (about 60 to 75 min), voluntary participation and right to withdraw, recording, data storage and retention, and contact details.
- Ethics or IRB application before any recruitment, including pilots used as data.
- Pseudonymous participant IDs. Store recordings securely and delete or transcribe them by a set date.
- Do not use participants' own agency-portal credentials. Use researcher-held test accounts. The project's Firebase login should get study-only accounts, so participants' emails never enter the prototype's user store.
- If participants are the team's own students, avoid coercion: a non-teaching recruiter, and no link to grades.
- Compensation (for example a gift voucher) must be declared.

**Outside the US**
- In the UK and EU, GDPR applies to recordings and emails, and universities usually have a low-risk or "light-touch" ethics route for such studies.
- No UK, EU or other specific sources were retrieved, so this is flagged as general knowledge.

**Reporting (thesis or paper)**
- State the hypothesis and pre-registered primary outcomes.
- Describe participants (N, role, years of remote-sensing experience, prior portal use).
- Describe the apparatus (versions and dates of every portal and the prototype commit, because portals change).
- Report tasks in full (appendix), how ground truth was built and frozen, and the counterbalancing scheme.
- Give per-condition descriptive statistics (median and IQR, not only means), the test or model used, effect sizes with 95% CIs, and SUS with Bangor and Sauro-Lewis benchmarks for interpretation.
- Add a qualitative think-aloud or interview theme summary.
- Address threats to validity: learning effects, experimenter-built system bias (participants may favour the researcher's system), portal familiarity, and EMIT-only coverage at study time.
- Release the task set, ground-truth lists and offline benchmark scripts, so they can serve as a small reusable benchmark, the gap Chapman et al. highlight.

### Gaps
- No source was retrieved on UK, EU or other national ethics rules, or on journal-specific reporting checklists for HCI. A consolidated HCI reporting standard comparable to CONSORT was not found within this research.
- Whether demand characteristics ("experimenter's system" bias) have been quantified in usability studies was not researched; this is flagged as a known threat only.

## Recommendation: comparison of designs and a feasible plan with timeline, effort and prerequisites

### Takeaway
The recommended design is a two-part mixed-methods evaluation. Part 1 is a scripted offline benchmark (coverage, recall and precision, mapping accuracy, latency and reliability, feature consistency), which can start now on EMIT. Part 2 is a counterbalanced within-subjects lab study (N = 16 to 24, moderated remote) comparing the prototype with the agency portals used one by one, on parallel tasks with frozen ground truth. Primary outcomes are scene-level recall and time on task; secondary outcomes are SUS, Raw NASA-TLX, sites and accounts needed, and think-aloud themes. Run Part 2 only once at least two archives are integrated, otherwise the cross-agency claim cannot be tested.

### Cited Findings
- Small task-based geoportal studies with 11 to 14 participants and about 11 tasks are accepted in the geospatial literature (He et al. 2012; Król 2024). — [core.ac.uk](https://core.ac.uk/download/229314368.pdf); [Król 2024](https://rid.urk.edu.pl/d/oDHEFQT49XRA6Nz4rVA0CB0RuRRYtBy9cKBtKdHxWQAMWPRIRa3VIH2xEdSYFaFVHGCBcFCsWGVoiG0oyNw8HQ1UgGkYjNF1RdEogNgVeQ04PbhlVKQ0eQylLBBksFwMIEgwBXA4gXRE-Sm07BEJRG0o_UAU8CxNQbgNSADcVDBtVf1deNDNREhEBM21MBgYOXHQHCg/krol_retrospective_analysis_of_municipal_geoportal_usability_2024.pdf)
- Summative SUS comparisons need at least about 12 participants (secondary reading of Tullis & Stetson 2004). — [Rosenfeld/Brooke](https://rosenfeldmedia.com/?p=184437)
- The lack of benchmarks in dataset search (Chapman et al. 2020) makes a released task and ground-truth set a contribution in its own right. — [arXiv 1901.00735](https://www.arxiv.org/pdf/1901.00735)

### Inferences
**Options compared** (effort is my estimate for a 1 to 3 person student team)

| Design | Answers the hypothesis? | Metrics | Baseline | N / sample | Ethics | Effort | Main weakness |
|---|---|---|---|---|---|---|---|
| A. Offline system benchmark | Partly: shows the prototype *can* find what portals hold, faster and with fewer sites, but not that people find it easier | Recall and precision per archive, zero-result rate, latency p50/p95, error rate, field accuracy, sites and accounts per query (analytic) | Each archive's own API or catalogue results | 30–50 queries; 30 scenes per archive for mapping audit | None | 1–2 person-weeks | No human evidence |
| B. Expert review (heuristic evaluation, cognitive walkthrough) of prototype vs portals | Weakly | Problem counts and severity | Agency portals | 3–5 evaluators | Usually none or minimal | 1 person-week | Expert opinion; not discovery outcomes |
| C. Within-subjects comparative user study (**recommended**) | Yes, directly | Recall and precision, success, time, sites and steps, SUS, Raw TLX, preference, think-aloud | Earthdata Search, EarthExplorer, EOWEB, PRISMA portal one by one | 16–24 (detects d ≈ 0.8 at N ≈ 15) | Exempt or low-risk application | 6–8 person-weeks incl. ethics wait | Learning effects; experimenter bias; needs ≥2 archives |
| D. Between-subjects user study | Yes | Same as C | Same | ≈ 52 total for d = 0.8 | Same | 10+ person-weeks | Recruitment infeasible for niche population |
| E. Formative think-aloud only (5–8 users, prototype only) | No (no baseline) | Problem list, SUS | None | 5–8 (~85% of problems on average at 5, Faulkner 2003) | Exempt or low-risk | 2–3 person-weeks | Improves the site but cannot test the claim |
| F. Field deployment with log analysis plus survey | Partly; ecological | Sessions, zero-result rate, abandonment, repeat use, survey usefulness | None or a before/after comparison | Depends on real users; likely few | Logging consent and privacy notice | Months | Too few users for a new research prototype; no control |
| G. Interviews or diary study (Koesten-style) | Indirectly: needs and pain points | Qualitative themes | Current practice | 8–15 | Exempt or low-risk | 3–4 person-weeks | Motivates rather than tests |

**Recommended design: A + C, with a small E as pilot**
1. **Hypotheses.**
   - H1 (effectiveness): with the prototype, participants find a higher share of ground-truth scenes (recall), with no loss of precision.
   - H2 (efficiency): lower time on task and fewer sites, steps and accounts.
   - H3 (satisfaction and workload): higher SUS and lower Raw TLX.
2. **Conditions.** Prototype vs baseline portals, each used alone. Two parallel task sets of 4 to 5 tasks each. 2×2 Latin square over order and task-set pairing. 10-minute cap per task.
3. **Participants.** 16 minimum and 24 target (multiples of 4), remote-sensing MSc, PhD, postdoc or staff. Prior experience of each portal is recorded.
4. **Sessions.** About 75 minutes, moderated remote, recorded screen and audio, concurrent think-aloud. Concurrent think-aloud slows timing, so either use retrospective think-aloud (as in the IJGI 2026 study) or keep think-aloud optional and treat timing as relative.
   - Order: consent → background questionnaire → tutorial on each condition (2 to 3 min each) → condition 1 tasks → SUS + Raw TLX → condition 2 tasks → SUS + Raw TLX → preference and short interview.
5. **Analysis.** Mixed-effects models (condition plus order, with participant and task random effects), with paired Wilcoxon tests as a robustness check. Report effect sizes and CIs. Code interview themes.
6. **Pilot.** 3 to 4 people (who may be lab-mates and are not counted) to fix tasks and estimate variance and timing.

**What the site must support first (prerequisites)**
- **More than one archive.** At least EMIT plus one of Hyperion, EnMAP or PRISMA before Part C. Part A can run on EMIT now.
- **A study mode or session ID.** For example a URL parameter `?pid=P07` that tags requests with a pseudonymous participant ID, and no personal data.
- **Interaction and search logging in the back end.** Timestamp, query parameters, number of results per archive, latency per upstream call, errors and partial failures. Front-end events: result clicked or expanded, scene ID copied or selected. Currently the back end only logs warnings.
- **An answer-capture mechanism.** A "select scene / add to my list" button or a simple export of chosen scene IDs, so recall and precision can be scored automatically. Otherwise participants paste IDs into a form.
- **A frozen, reproducible state.** Pin the deployed commit during the study. Optionally a "snapshot date" cut-off so results do not change mid-study as archives add scenes.
- **Test accounts.** Study-only Firebase accounts for the prototype (or let study mode skip login), plus researcher-held accounts for EOWEB/EnMAP and any other baseline portal that needs login.
- **A ground-truth harness.** Scripts that query each archive API for the test queries and save the scene-ID lists with a timestamp. This is shared by Parts A and C.

These are staged additions the study needs, named here rather than built, in line with the project's build-only-what-is-asked approach.

**Timeline**

Estimates assume 1 to 2 students part-time (about 10 to 15 h per week each). Ethics review time varies by institution, so 3 to 6 weeks is an assumption.

| Weeks | Work | Effort |
|---|---|---|
| 1–2 | Write protocol, tasks and hypotheses; submit ethics application; build ground-truth harness; add logging and study mode | ~2 person-weeks |
| 2–4 | Part A offline benchmark on EMIT (repeat when new archives land) | ~1–2 person-weeks |
| 3–6 | Wait for ethics approval; integrate second archive (outside this scope); prepare parallel task sets and freeze ground truth | (in parallel) |
| 6–7 | Pilot 3–4 sessions; revise tasks, timings and logging | ~0.5 person-week |
| 7–10 | Run 16–24 sessions (about 1.5 h each including setup; 4–6 per week) | ~1.5–2 person-weeks |
| 10–12 | Analysis (quantitative and qualitative), write-up of thesis chapter or paper; release task set and ground truth | ~2 person-weeks |

Total: about 12 calendar weeks and about 7 to 9 person-weeks of effort, excluding archive integration.

**Fallback if only EMIT is integrated by the deadline**
- Run Part A in full, plus a reduced Part C (prototype vs Earthdata Search on EMIT-only tasks). Frame it as testing the *common-feature description* effect only.
- Report "sites and accounts needed" for cross-agency tasks analytically, by counting the portals, accounts and steps each ground-truth task would need in the baseline. Do not claim the cross-agency effect was tested with users.

### Gaps
- Effort and timeline figures are my estimates, not sourced. Ethics turnaround depends on the institution.
- The effect sizes behind N = 16 to 24 are assumed (large effects), not drawn from prior federated-search studies. None were found. The pilot should check them.
- Whether the target venue (for example a geospatial journal vs an HCI venue) expects pre-registration was not researched.
