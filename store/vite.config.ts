import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Requests to /api go to the Express server (compose.yml sets API_URL).
    proxy: {
      '/api': process.env.API_URL ?? 'http://localhost:3000',
    },
  },
})
