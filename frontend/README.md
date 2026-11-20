# Hyperspectral Hub: frontend

The web interface for Hyperspectral Hub. A React 19 + TypeScript single-page app, built with Vite 8, styled with Tailwind CSS v4, and showing a Leaflet map on OpenStreetMap tiles. For what the project is and where it is going, see the [root README](../README.md).

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:5173. The map loads its tiles from the internet.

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
├── pages/
│   └── HomePage.tsx          # the main screen: filters, results and map
├── components/               # AppHeader, PlaceSearch, SearchPanel, ResultsList,
│                             # ObservationCard, ObservationMap, SensorBadge, LogoMark,
│                             # and the account pieces: AccountButton, AccountDialog, AuthForm
├── hooks/
│   ├── useSearchForm.ts      # form state, validation, and the query it produces
│   ├── useObservationSearch.ts  # runs the query and tracks loading and errors
│   └── useAccount.ts         # the signed-in account, or null
├── services/
│   ├── observations.ts       # searchObservations(): the only place observation data comes from
│   ├── places.ts             # findPlace(): place names to coordinates, via OpenStreetMap
│   └── auth.ts               # sign up, log in, log out (a browser-only stand-in for now)
├── data/                     # sample observations, sensor colours, example locations
├── types/
│   └── observation.ts        # the data contract: Observation, SearchQuery, SearchResult
└── utils/                    # geometry (distances, footprints) and formatting
```

Import from `src` with the `@/` alias, for example `import { HomePage } from '@/pages/HomePage'`. It is declared in `tsconfig.app.json` and picked up by Vite through `resolve.tsconfigPaths`.

## Where the data comes from

The interface gets its observation data from one function, `searchObservations` in [src/services/observations.ts](src/services/observations.ts). Today it filters the sample records in [src/data/sampleObservations.ts](src/data/sampleObservations.ts).

To connect a real backend, replace the body of that function with a request that returns `SearchResult[]`. [src/types/observation.ts](src/types/observation.ts) defines the shape, and nothing else in the interface needs to change. Scene footprints are polygons (corners as longitude and latitude, the GeoJSON order), because real scenes are tilted rather than axis-aligned boxes.

Accounts work the same way. The Account button in the header opens a log-in dialog with a link to create an account, and [src/services/auth.ts](src/services/auth.ts) keeps the accounts in the browser's `localStorage` until the backend exists. Passwords are stored only as salted hashes, but this is not real security: anyone using that browser can read or change what is stored. To connect real accounts, replace the bodies of `signUp`, `logIn` and `logOut` with requests to the backend, and let the server keep the session in a cookie.

The search bar sends the place name you type to OpenStreetMap's [Nominatim](https://nominatim.org) service, straight from the browser. Its [usage policy](https://operations.osmfoundation.org/policies/nominatim/) allows at most one request per second and does not allow search-as-you-type, so [src/services/places.ts](src/services/places.ts) searches only on Enter, spaces requests at least a second apart, and remembers answers. For heavier use, send these lookups through the backend or run your own Nominatim.

Keep API tokens on the backend. Anything in frontend code, including `VITE_` environment variables, ends up in public JavaScript.

> **Heads-up on folder names:** the repo-root `.gitignore` is a Python template, so git silently ignores any directory named `lib/`, `build/`, `dist/`, `var/`, `env/`, `target/` and a few others, at any depth. Use `utils/` rather than `lib/`, for example.
