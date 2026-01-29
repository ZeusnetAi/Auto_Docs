import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // GitHub Pages: base precisa bater com o nome do repo (case-sensitive)
  // https://zeusnetai.github.io/Auto_Docs/
  base: command === 'build' ? '/Auto_Docs/' : '/',
}))
