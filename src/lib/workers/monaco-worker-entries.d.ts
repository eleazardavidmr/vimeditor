// Los entry-points de monaco-editor bajo `esm/vs/**` no tienen extensión
// `.js` en el specifier y el campo "exports" del paquete no los cubre bien
// para el resolutor de módulos de TypeScript (aunque en runtime sí los
// resuelve Vite, vía el alias definido en vite.config.ts). Estos shims
// ambientales solo le dicen a `tsc` "este import existe", sin afectar el
// bundling real.
declare module 'monaco-editor/esm/vs/editor/editor.worker'
declare module 'monaco-editor/esm/vs/language/json/json.worker'
declare module 'monaco-editor/esm/vs/language/css/css.worker'
declare module 'monaco-editor/esm/vs/language/html/html.worker'
declare module 'monaco-editor/esm/vs/language/typescript/ts.worker'
