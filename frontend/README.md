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
├── components/               # AppHeader, SearchPanel, ResultsList, ObservationCard,
│                             # ObservationMap, SensorBadge, LogoMark
├── hooks/
│   ├── useSearchForm.ts      # form state, validation, and the query it produces
│   └── useObservationSearch.ts  # runs the query and tracks loading and errors
├── services/
│   └── observations.ts       # searchObservations(): the only place data comes from
├── data/                     # sample observations, sensor colours, example locations
├── types/
│   └── observation.ts        # the data contract: Observation, SearchQuery, SearchResult
└── utils/                    # geometry (distances, footprints) and formatting
```

Import from `src` with the `@/` alias, for example `import { HomePage } from '@/pages/HomePage'`. It is declared in `tsconfig.app.json` and picked up by Vite through `resolve.tsconfigPaths`.

## Sample data and the backend

The interface gets its data from one function, `searchObservations` in [src/services/observations.ts](src/services/observations.ts). Today it filters the sample records in [src/data/sampleObservations.ts](src/data/sampleObservations.ts).

To connect a real backend, replace the body of that function with a request that returns `SearchResult[]`. [src/types/observation.ts](src/types/observation.ts) defines the shape, and nothing else in the interface needs to change. Scene footprints are polygons (corners as longitude and latitude, the GeoJSON order), because real scenes are tilted rather than axis-aligned boxes.

Keep API tokens on the backend. Anything in frontend code, including `VITE_` environment variables, ends up in public JavaScript.

> **Heads-up on folder names:** the repo-root `.gitignore` is a Python template, so git silently ignores any directory named `lib/`, `build/`, `dist/`, `var/`, `env/`, `target/` and a few others, at any depth. Use `utils/` rather than `lib/`, for example.
