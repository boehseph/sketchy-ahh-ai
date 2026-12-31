import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative links let the site work from any address, such as name.github.io/project/.
  base: './',
  plugins: [react()],
})
