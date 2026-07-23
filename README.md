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
- **Run (▶ / `Ctrl+Enter`)**: ejecuta JavaScript, TypeScript o HTML dentro de un `<iframe sandbox="allow-scripts">` aislado (sin acceso al DOM/localStorage de la app). Un panel inferior tipo VSCode muestra:
  - Para **JS/TS**: la consola (`console.log/info/warn/error`, errores no capturados y promesas rechazadas), con TypeScript transpilado en el momento (`typescript.transpileModule`, cargado en un chunk separado solo cuando se usa).
  - Para **HTML**: el preview visual renderizado (con su propio `<style>`/`<script>` inline funcionando) + la consola de ese mismo documento.
  - Python, JSON, CSS suelto, Markdown y Bash no son ejecutables en el navegador sin un runtime adicional (WASM tipo Pyodide, o un backend), así que el botón Run queda deshabilitado para esos lenguajes.

## Despliegue

El proyecto es un sitio estático puro. `npm run build` genera `./dist`, listo para servirse con cualquier servidor estático (nginx, Caddy, `serve`, etc.) detrás de tu propio dominio (p. ej. vía Cloudflare Tunnel a `editor.edmr.dev`). No hay backend, ni configuración específica de Vercel/Netlify.

Para que funcione embebido en un `<iframe>` desde otros dominios, asegúrate de que el servidor que sirve `./dist` **no** envíe headers `X-Frame-Options` ni una `Content-Security-Policy` con `frame-ancestors` restrictivo (eso se configura en tu servidor/Cloudflare, no en este proyecto).
