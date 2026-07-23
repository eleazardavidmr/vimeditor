import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      // monaco-vim importa varios módulos internos de monaco-editor con
      // rutas profundas sin extensión (p.ej. "monaco-editor/esm/vs/editor/
      // editor.api"). El campo "exports" de monaco-editor no tiene un
      // comodín que cubra esas rutas correctamente (siempre duplica el
      // prefijo "esm/vs"), así que las resolvemos directamente al archivo
      // físico en disco para evitar el error de resolución en el build.
      {
        find: /^monaco-editor\/esm\/vs\/(.*)$/,
        replacement: path.join(import.meta.dirname, 'node_modules/monaco-editor/esm/vs/$1.js'),
      },
    ],
  },
  // Static build output, deployed as a plain static site (e.g. behind a
  // Cloudflare Tunnel). No server-side / hosting-provider specific config.
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
