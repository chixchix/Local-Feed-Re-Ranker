import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/feed': 'http://127.0.0.1:8000' } },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
})
