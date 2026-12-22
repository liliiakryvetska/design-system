import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: { fs: { allow: ['..'] } },
  build: { outDir: '../prototype-dist', emptyOutDir: true }
})
