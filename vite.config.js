import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// HMR_HOST is optional. Set it only when the dev server is reached through a
// proxy or preview domain (e.g. HMR_HOST=5173-xxxx.e2b.app). On a local machine
// leave it unset so the browser connects to localhost.
const hmrHost = process.env.HMR_HOST

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    cors: true,
    allowedHosts: true,
    headers: {
      "Access-Control-Allow-Origin": "*"
    },
    hmr: hmrHost
      ? { host: hmrHost, protocol: 'wss', clientPort: 443 }
      : undefined
  },
  preview: {
    host: '0.0.0.0',
    port: 5173
  }
})
