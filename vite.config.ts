import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages: https://guttyanneruuuuuu.github.io/jgjj/
export default defineConfig({
  base: '/jgjj/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    allowedHosts: true,
  },
})
