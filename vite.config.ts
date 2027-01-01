import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const headers = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
}
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { headers, watch: { ignored: ['**/.cache/**', '**/artifacts/**', '**/test-results/**'] } },
  preview: { headers },
  build: {
    target: 'es2022',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'curriculum', test: /curriculum[\\/]/ },
            { name: 'handbook', test: /src[\\/]handbook[\\/]content[\\/]/ },
          ],
        },
      },
    },
  },
})
