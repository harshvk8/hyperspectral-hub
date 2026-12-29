# Hyperspectral Hub

A unified web platform for discovering and accessing hyperspectral Earth observation data across NASA, USGS, EnMAP, and other scientific repositories.

> **Status: early prototype.** The search works end to end on NASA's real EMIT scenes, through a Python backend. Other archives come later.

![Hyperspectral Hub search screen: filters on the left, matching observations in the middle, and a map with scene footprints on the right](docs/images/home-screen.jpg)

## Why

Hyperspectral imagery records hundreds of narrow wavelength bands for every pixel, which makes it useful for environmental monitoring, agriculture and mineral exploration. Satellites and aircraft collect it, but each archive keeps its own repository, file format and metadata layout. Finding out what exists for one place means searching several archives one at a time.

## The idea

Describe every observation with the same small set of features, and search them all through one geographic framework. The working hypothesis is that standardizing these features makes hyperspectral data easier to discover:

| Feature             | Question it answers                                                                  |
| ------------------- | ------------------------------------------------------------------------------------ |
| Location            | Where on Earth does the scene lie? (a footprint outline)                             |
| Collection date     | When was it captured?                                                                |
| Sensor              | Which instrument took it, for example EMIT, AVIRIS-NG, EnMAP, PRISMA or Hyperion?    |
| Spatial resolution  | How big is one pixel on the ground?                                                  |
| Spectral resolution | How many bands, covering which wavelengths?                                          |

Each scene also shows a simple preview image, so a researcher can judge whether it is relevant before downloading a large file.

## What works today

- Search around a place within a chosen radius. Type its name in the search bar, enter a latitude and longitude, or click the map.
- Filter by collection date, sensor, spatial resolution and spectral resolution.
- See the matches as a list and as footprints on the map, with each scene's cloud cover. Select one to see its preview image from NASA, its five features, the time it was taken, its cloud cover and the sun's height.
- Download a scene's data files from NASA, with each file's size shown. NASA asks for a free Earthdata login.
- Log in or create an account from the Account button, with a Google account or an email and password. Accounts run on Firebase Authentication.
- Works from a laptop down to a phone.

The scenes are **real NASA EMIT scenes**, which the Python backend finds in NASA's public catalogue. Other sensors aren't connected yet, so a search for them finds nothing. A search shows at most the 100 newest matching scenes.

## Roadmap

- [x] Frontend scaffold
- [x] Search screen on sample data
- [x] Python backend with a search endpoint, on NASA's EMIT scenes
- [x] Connect the website to the backend, so it shows real EMIT scenes
- [x] Previews from the archives' browse images (NASA's, for EMIT)
- [x] Scene details (time, cloud cover, sun height) and download links to NASA
- [ ] More archives, such as USGS and EnMAP
- [ ] A write-up of what can and cannot be standardized across platforms

## Try it

The website and the Python backend run side by side, each in its own terminal. The backend needs Python 3.11+, and the website needs Node.js 20.19+ or 22.12+.

Set up the backend once, as described in [backend/README.md](backend/README.md), then start it:

```bash
cd backend
.venv/bin/uvicorn app.main:app --reload
```

Then start the website in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and try one of the example locations, such as Cuprite, Nevada. The website sends every search to the backend, so if the backend isn't running, the results say they couldn't reach the search server. More commands are in [frontend/README.md](frontend/README.md).

Accounts need a Firebase project, which takes a one-time setup described under [Accounts in frontend/README.md](frontend/README.md#accounts). Everything else works without it.

## Repository layout

| Folder                | What it holds                                                      |
| --------------------- | ------------------------------------------------------------------ |
| [frontend/](frontend) | The web app: React, TypeScript, Vite, Tailwind CSS and Leaflet, with Firebase for accounts |
| [backend/](backend)   | The Python backend (FastAPI). The website sends its searches here, and it searches NASA's EMIT scenes |
| [docs/](docs)         | Images used in this README                                         |

## Credits and license

Basemap and place search © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, with place search by [Nominatim](https://nominatim.org). Released under the [MIT License](LICENSE).
