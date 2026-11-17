# Hyperspectral Hub: frontend

The web interface for Hyperspectral Hub. A React 19 + TypeScript single-page app, built with Vite 8 and styled with Tailwind CSS v4.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:5173.

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server with hot reload |
| `npm run build`   | Type-check, then build into `dist/`  |
| `npm run preview` | Serve the production build locally   |
| `npm run lint`    | Lint with Oxlint                     |

## Structure

```
src/
├── main.tsx          # entry point
├── App.tsx           # root component
├── index.css         # Tailwind import and global styles
└── pages/
    └── HomePage.tsx  # main screen (placeholder until the interface is built)
```

Import from `src` with the `@/` alias, for example `import { HomePage } from '@/pages/HomePage'`. It is declared in `tsconfig.app.json` and picked up by Vite through `resolve.tsconfigPaths`.

Add further folders as they are needed, for example `components/`, `hooks/`, `services/` and `types/`.

> **Heads-up on folder names:** the repo-root `.gitignore` is a Python template, so git silently ignores any directory named `lib/`, `build/`, `dist/`, `var/`, `env/`, `target/` and a few others, at any depth. Use `utils/` rather than `lib/`, for example.
