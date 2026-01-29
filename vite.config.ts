import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // For GitHub Pages - update 'auto-docs' to your repo name
  base: process.env.NODE_ENV === 'production' ? '/auto-docs/' : '/',
})
