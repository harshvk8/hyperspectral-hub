# Hyperspectral Hub: frontend

The web interface for Hyperspectral Hub. A React 19 + TypeScript single-page app, built with Vite 8, styled with Tailwind CSS v4, and showing a Leaflet map on OpenStreetMap tiles. Accounts run on Firebase Authentication. For what the project is and where it is going, see the [root README](../README.md).

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:5173. Searches go to the Python backend, so start that too, as described in [backend/README.md](../backend/README.md). The map loads its tiles from the internet. Accounts also need a Firebase project's settings in `.env.local`, as described under [Accounts](#accounts).

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server with hot reload |
| `npm run build`   | Type-check, then build into `dist/`  |
| `npm run preview` | Serve the production build locally   |
| `npm run lint`    | Lint with Oxlint                     |

## Structure

```
src/
├── main.tsx                  # entry point
├── App.tsx                   # root component
├── index.css                 # Tailwind import and global styles
├── vite-env.d.ts             # types for the settings in .env.local
├── pages/
│   └── HomePage.tsx          # the main screen: filters, results and map
├── components/               # AppHeader, PlaceSearch, SearchPanel, ResultsList,
│                             # ObservationCard, ScenePreview, ObservationMap, SensorBadge, LogoMark,
│                             # and the account pieces: AccountButton, AccountDialog, AuthForm
├── hooks/
│   ├── useSearchForm.ts      # form state, validation, and the query it produces
│   ├── useObservationSearch.ts  # runs the query and tracks loading and errors
│   └── useAccount.ts         # the signed-in account, or null
├── services/
│   ├── observations.ts       # searchObservations(): asks the backend, the only source of observations
│   ├── places.ts             # findPlace(): place names to coordinates, via OpenStreetMap
│   └── auth.ts               # sign up, log in (email or Google), log out, through Firebase
├── data/                     # sensor colours and example locations
├── types/
│   └── observation.ts        # the data contract: Observation, SearchQuery, SearchResult
└── utils/                    # distances and formatting
```

Import from `src` with the `@/` alias, for example `import { HomePage } from '@/pages/HomePage'`. It is declared in `tsconfig.app.json` and picked up by Vite through `resolve.tsconfigPaths`.

## Where the data comes from

The interface gets its observation data from one function, `searchObservations` in [src/services/observations.ts](src/services/observations.ts). It sends the query to the Python backend's `POST /api/search`, which searches NASA's EMIT scenes and answers with `SearchResult[]`. [src/types/observation.ts](src/types/observation.ts) defines the shape, and [backend/app/models.py](../backend/app/models.py) mirrors it, so change the two together. Scene footprints are polygons (corners as longitude and latitude, the GeoJSON order), because real scenes are tilted rather than axis-aligned boxes.

Each result's `previewUrl` links to the archive's preview image. For EMIT it is a public PNG of about 2 MB at NASA, which the browser loads straight from NASA without any login. [src/components/ScenePreview.tsx](src/components/ScenePreview.tsx) shows it only when a result is opened, so a search downloads no images. The image is in the sensor's view, so north may not be up, and it can be taller than it is wide.

An opened result also lists the scene's data `files`, with their sizes, as links to the archive. The website never downloads them itself: clicking one opens the archive's own download, which for NASA asks the user to log in with their own free Earthdata account. `collectedAt`, `cloudCoverPercent` and `solarZenithDeg` give the time, cloud cover and sun height shown in the card, and `datasetUrl` the "About this dataset" link.

In development, Vite passes every request for `/api` on to the backend at http://127.0.0.1:8000 (`server.proxy` in [vite.config.ts](vite.config.ts)), and `npm run preview` does the same. The website and the backend then share one address, so the browser needs no CORS. A search waits until the filters have stayed the same for 0.4 seconds, because typing coordinates or dragging the radius slider changes them many times a second, and each search asks NASA's catalogue twice.

The search bar sends the place name you type to OpenStreetMap's [Nominatim](https://nominatim.org) service, straight from the browser. Its [usage policy](https://operations.osmfoundation.org/policies/nominatim/) allows at most one request per second and does not allow search-as-you-type, so [src/services/places.ts](src/services/places.ts) searches only on Enter, spaces requests at least a second apart, and remembers answers. For heavier use, send these lookups through the backend or run your own Nominatim.

Keep API tokens, such as NASA Earthdata credentials, on the backend. Anything in frontend code, including `VITE_` environment variables, ends up in public JavaScript. Firebase's web settings are the one exception, as explained under [Accounts](#accounts).

## Accounts

The Account button in the header opens a dialog for logging in or creating an account, with a Google account or with an email and password. [src/services/auth.ts](src/services/auth.ts) handles both through [Firebase Authentication](https://firebase.google.com/docs/auth), and it is the only file that talks to Firebase.

To run accounts on your own copy, set up a Firebase project once:

1. In the [Firebase console](https://console.firebase.google.com), create a project and register a web app with the `</>` icon.
2. Under **Security → Authentication → Sign-in method**, switch on **Email/Password** and **Google**.
3. Under **Authentication → Settings → Authorized domains**, check that `localhost` is listed. Projects created after 28 April 2025 don't include it by default, and Google sign-in fails without it.
4. Copy `.env.example` to `.env.local`, fill in the four values from **Project settings → General → Your apps**, then restart `npm run dev`.

Without these settings the app still runs, and the Account dialog says that accounts aren't set up.

The values in `.env.local` are not secrets. Firebase [designs them to be public](https://firebase.google.com/docs/projects/api-keys): they only say which project to use, and they end up in the JavaScript sent to every visitor. Git ignores `.env.local` so each copy can use its own project.

Google sign-in opens in a pop-up window rather than redirecting the page, because the redirect method [breaks in browsers that block third-party storage](https://firebase.google.com/docs/auth/web/redirect-best-practices) unless the site is served from Firebase Hosting. Firebase takes about 10 seconds to notice when someone closes the pop-up, so the form stays usable while it is open.

> **Heads-up on folder names:** the repo-root `.gitignore` is a Python template, so git silently ignores any directory named `lib/`, `build/`, `dist/`, `var/`, `env/`, `target/` and a few others, at any depth. Use `utils/` rather than `lib/`, for example.
