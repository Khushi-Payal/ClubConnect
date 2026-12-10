import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The dev server runs behind the Arena preview proxy, so it is reached as
// https://{port}-{sandboxId}.e2b.app rather than on localhost.
//
// The port must match the one in that hostname — otherwise Vite advertises
// asset and HMR URLs for the wrong origin and the browser cannot connect.
// Override it with PREVIEW_PORT when serving on a different port.
const PORT = Number(process.env.PREVIEW_PORT || 5173)
const SANDBOX_ID = process.env.E2B_SANDBOX_ID
const PREVIEW_HOST = process.env.PREVIEW_HOST || (SANDBOX_ID ? `${PORT}-${SANDBOX_ID}.e2b.app` : null)
const ORIGIN = PREVIEW_HOST ? `https://${PREVIEW_HOST}` : null

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: PORT,
    // `allowedHosts` is the real Vite option — a top-level `allow` array is
    // silently ignored and leaves the dev server rejecting non-localhost hosts.
    allowedHosts: true,
    // Behind a TLS-terminating proxy the dev server must be told the public
    // origin, otherwise it generates ws:// asset URLs that the browser cannot
    // connect to.
    ...(ORIGIN ? { origin: ORIGIN } : {}),
    cors: true,
    hmr: {
      clientPort: 443,
      protocol: 'wss',
      ...(PREVIEW_HOST ? { host: PREVIEW_HOST } : {}),
    },
  },
  preview: {
    host: '0.0.0.0',
    port: PORT,
    allowedHosts: true,
    ...(ORIGIN ? { origin: ORIGIN } : {}),
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    css: false,
  },
})
