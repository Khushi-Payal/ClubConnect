import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { 
    host: '0.0.0.0', 
    port: 5173,
    cors: true,
    headers: {
      "Access-Control-Allow-Origin": "*"
    },
    hmr: {
      host: "5173-ix6zap3ist677qh7891sf.e2b.app"
    },
    allow: ["localhost", "127.0.0.1", "0.0.0.0", "5173-ix6zap3ist677qh7891sf.e2b.app", "5174-ix6zap3ist677qh7891sf.e2b.app"]
  },
  preview: { 
    host: '0.0.0.0', 
    port: 5173 
  }
})
