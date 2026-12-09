import { globalAgent as httpsAgent } from 'node:https'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '^/api/(conferences(/[0-9]+)?|auth/(register|login|profile)|papers(/[0-9]+)?|registrations(/(fees|my-registration))?|payments(/my-payments)?|refunds(/my-refunds)?)$': {
        target: 'https://springer-conference-backend-production.up.railway.app',
        agent: httpsAgent,
        changeOrigin: true,
        proxyTimeout: 15000,
      },
    },
  },
})
