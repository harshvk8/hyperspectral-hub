import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Resolves the "@/..." alias declared in tsconfig.app.json ("paths")
    tsconfigPaths: true,
  },
  server: {
    // Passes the website's /api requests on to the Python backend (backend/), at uvicorn's default
    // address. The website and the API then share one address, so the browser needs no CORS.
    // `npm run preview` uses this setting too.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  build: {
    rolldownOptions: {
      output: {
        // Firebase (accounts) gets a file of its own. This keeps the main file under Vite's
        // 500 kB warning, and browsers can cache the two separately.
        codeSplitting: {
          groups: [{ name: 'firebase', test: /node_modules[\\/](firebase|@firebase)[\\/]/ }],
        },
      },
    },
  },
})
