# Hyperspectral Hub: backend

The Python backend for Hyperspectral Hub: a web API built with [FastAPI](https://fastapi.tiangolo.com). For what the project is and where it is going, see the [root README](../README.md).

So far it does one thing: it searches NASA's EMIT scenes around a place, for the website's search. In development, the website's dev server passes its `/api` requests on to this API at http://127.0.0.1:8000, so run the two side by side.

## Getting started

Requires Python 3.11 or newer. It is tested with 3.14. On a Mac, the built-in `/usr/bin/python3` is 3.9, which is too old, so create the environment with a newer Python, such as Anaconda's.

From this `backend` folder:

```bash
python3 -m venv .venv                                    # once: a Python environment for this folder
.venv/bin/python -m pip install -r requirements-dev.txt  # once, and whenever the requirements change
.venv/bin/uvicorn app.main:app --reload                  # start the API
```

Then open http://localhost:8000/docs, choose **POST /api/search**, click **Try it out**, and send a search such as:

```json
{ "location": { "lat": 37.52, "lon": -117.23 }, "radiusKm": 50 }
```

| Command                                   | What it does                                                          |
| ----------------------------------------- | --------------------------------------------------------------------- |
| `.venv/bin/uvicorn app.main:app --reload` | Start the API at http://localhost:8000, restarting when the code changes |
| `.venv/bin/python -m pytest`              | Run the tests. They use saved NASA records, so they work offline      |

## Structure

```
app/
├── main.py         # the web API: POST /api/search
├── models.py       # the data contract, mirroring frontend/src/types/observation.ts
├── search.py       # the filters, and the order of the results
├── emit.py         # EMIT scenes from NASA's CMR, mapped onto the common features
└── geo.py          # footprint centres and distances
tests/
├── fake_nasa.py    # answers like NASA's search service, from the saved records
└── fixtures/       # real CMR answers, cut down to six scenes
```

## The search

`POST /api/search` takes the website's `SearchQuery` and returns a list of `SearchResult`, both defined in [app/models.py](app/models.py). The JSON uses the same camelCase names as the TypeScript in [frontend/src/types/observation.ts](../frontend/src/types/observation.ts), so change the two together.

The scenes come from NASA's [Common Metadata Repository](https://cmr.earthdata.nasa.gov/search) (CMR), the public catalogue behind Earthdata Search. Searching it needs no login. The backend asks it for EMIT's surface reflectance scenes (`EMITL2ARFL`) that touch a circle around the search point, within the chosen dates (whole days in UTC), plus its mineral maps (`EMITL2BMIN`) and methane maps (`EMITL2BCH4ENH`) for the same scenes.

- **Two versions.** Version 002 is NASA's improved reprocessing and gets the new scenes. NASA is still reprocessing older scenes into it, so in December 2026 it had about 94% of version 001's scenes from 2022 to 2025, but only about 62% of those from January to August 2026. Version 001 covers August 2022 to August 2026, then stops. The backend searches both and keeps a scene found in both once, as version 002. Each result's `id` shows its version.
- **At most 100 scenes per search: the newest ones,** sorted closest first, then newest.
- **Exact radius and dates.** NASA's matches are checked again. A scene is dropped when its outline lies farther from the search point than the radius, or when its date (in UTC) is outside the chosen dates.
- **EMIT's instrument properties** are the same for every scene: 60 m pixels and 285 bands from 380 to 2500 nm.
- **No place names.** NASA's records don't have them, so `place` holds the coordinates of the scene's centre.
- **Time, cloud cover and sun angle.** `collectedAt` is the start time in UTC. `cloudCoverPercent` is NASA's `CloudCover` estimate for the whole scene, and `solarZenithDeg` is the record's `SOLAR_ZENITH`: the sun's angle from straight overhead. Either is `null` when the record lacks it or the value makes no sense.
- **Files.** `files` lists the scene's data files (the `GET DATA` https links), each with a plain label and its size from the record. Opening one at NASA needs an Earthdata login, which each user does with their own account; the backend never downloads them. `datasetUrl` is the dataset's DOI link.
- **Mineral and methane files.** Each product has its own version numbers (minerals: 002, then 001; methane: 003, then 002), and neither is generated for every scene: minerals need daylight and bare ground, and methane needs its own retrieval to succeed. A scene's extra files are whichever of the two exist for its exact start time, which both products share with the reflectance granule. A scene with neither keeps only its reflectance files.
- **Previews.** `previewUrl` is the https link to NASA's colour preview of the scene, a PNG that needs no login. The backend only passes the link on; the website loads the image straight from NASA. It is `null` when a record has no such link.
- **Other sensors find nothing.** A search limited to other sensors, smaller pixels or more bands returns an empty list without asking NASA.
- If NASA's service fails, the API answers with status 502 and a short message.

## NASA Earthdata token

Searching doesn't need a token, but downloading EMIT's data files will. The backend doesn't download anything yet. When it does, it will read the token from `backend/.env`:

1. Log in at [urs.earthdata.nasa.gov](https://urs.earthdata.nasa.gov) (accounts are free), open **Generate Token**, and generate one.
2. Copy `.env.example` to `.env` in this folder, and paste the token after `EARTHDATA_TOKEN=`.

An Earthdata Login token is long and starts with `eyJ`. A 40-character key from api.nasa.gov is a different kind of key, for NASA's open APIs, and won't work for EMIT data.

Git ignores `.env`. Keep the token there, and never in the frontend or a `VITE_` variable.

> **Heads-up on folder names:** the repo-root `.gitignore` is a Python template, so git silently ignores any directory named `lib/`, `build/`, `dist/`, `env/` and a few others, at any depth.
