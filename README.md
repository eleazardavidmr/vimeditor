# editor.edmr.dev

Editor de código minimalista basado en **Monaco Editor** con soporte completo de **Vim** (keybindings reales vía `monaco-vim`, no una simulación). 100% client-side, pensado para embeberse en un `<iframe>` sin restricciones de `X-Frame-Options`.

## Stack

- Vite + React + TypeScript (estricto)
- Tailwind CSS v4
- `@monaco-editor/react` + `monaco-editor` (workers empaquetados localmente, sin CDN)
- `monaco-vim`

## Desarrollo

```bash
npm install
npm run dev      # servidor de desarrollo
npm run lint     # eslint
npm run build    # tsc -b && vite build -> genera ./dist
npm run preview  # sirve ./dist localmente para probar el build de producción
```

## Funcionalidad

- Editor Monaco a pantalla completa con modo Vim real (`NORMAL` / `INSERT` / `VISUAL`, comandos `:`, etc.).
- Selector de lenguaje (JS, TS, Python, JSON, HTML, CSS, Markdown, Bash) que no destruye el contenido al cambiar.
- Autoguardado en `localStorage` (debounced ~500ms) + restauración al cargar.
- Tabs de archivos (hasta 6), con crear / cerrar / renombrar (doble click).
- `Ctrl+S` / `Cmd+S` y `:w` disparan el mismo guardado forzado en `localStorage` (sin diálogo nativo del navegador).
- Tema oscuro con acentos puntuales en paleta "dark fire red".

## Despliegue

El proyecto es un sitio estático puro. `npm run build` genera `./dist`, listo para servirse con cualquier servidor estático (nginx, Caddy, `serve`, etc.) detrás de tu propio dominio (p. ej. vía Cloudflare Tunnel a `editor.edmr.dev`). No hay backend, ni configuración específica de Vercel/Netlify.

Para que funcione embebido en un `<iframe>` desde otros dominios, asegúrate de que el servidor que sirve `./dist` **no** envíe headers `X-Frame-Options` ni una `Content-Security-Policy` con `frame-ancestors` restrictivo (eso se configura en tu servidor/Cloudflare, no en este proyecto).
