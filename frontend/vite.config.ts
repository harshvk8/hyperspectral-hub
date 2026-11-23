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
