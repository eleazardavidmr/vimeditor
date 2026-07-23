import * as monaco from 'monaco-editor'
import { loader } from '@monaco-editor/react'

import EditorWorker from './workers/editor.worker.ts?worker'
import JsonWorker from './workers/json.worker.ts?worker'
import CssWorker from './workers/css.worker.ts?worker'
import HtmlWorker from './workers/html.worker.ts?worker'
import TsWorker from './workers/ts.worker.ts?worker'

/**
 * Monaco necesita Web Workers por lenguaje. Los empaquetamos localmente con
 * el sufijo `?worker` de Vite (cada worker vive en su propio módulo aislado
 * bajo `./workers/`, ver el comentario ahí) en vez de dejar que
 * @monaco-editor/react los baje de un CDN. Así el editor funciona 100%
 * self-hosted, algo importante al servirlo embebido en un iframe.
 */
self.MonacoEnvironment = {
  getWorker(_workerId: string, label: string) {
    switch (label) {
      case 'json':
        return new JsonWorker()
      case 'css':
      case 'scss':
      case 'less':
        return new CssWorker()
      case 'html':
      case 'handlebars':
      case 'razor':
        return new HtmlWorker()
      case 'typescript':
      case 'javascript':
        return new TsWorker()
      default:
        return new EditorWorker()
    }
  },
}

// Usa el paquete monaco-editor local en vez de ir a buscar el runtime a un
// CDN (comportamiento por defecto de @monaco-editor/react).
loader.config({ monaco })

export const FIRE_THEME_NAME = 'fire-dark'

/**
 * Tema oscuro basado en vs-dark, con acentos puntuales de la paleta
 * "dark fire red" (#270A08 → #C6352E) solo en: borde de status bar,
 * línea activa y highlight de selección. El resto del editor se mantiene
 * neutro para no saturar la lectura de código.
 */
export function defineFireTheme(): void {
  monaco.editor.defineTheme(FIRE_THEME_NAME, {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#0d0d0d',
      'editor.foreground': '#e6e1df',
      'editor.lineHighlightBackground': '#270A0855',
      'editor.lineHighlightBorder': '#78201C33',
      'editor.selectionBackground': '#A22C2255',
      'editor.inactiveSelectionBackground': '#A22C2222',
      'editorCursor.foreground': '#C6352E',
      'editorLineNumber.foreground': '#5a5654',
      'editorLineNumber.activeForeground': '#C6352E',
      'editorIndentGuide.background1': '#242424',
      'editorIndentGuide.activeBackground1': '#501611',
      'editor.wordHighlightBackground': '#78201C33',
      'editorGutter.background': '#0d0d0d',
      'scrollbarSlider.background': '#78201C44',
      'scrollbarSlider.hoverBackground': '#A22C2266',
      'scrollbarSlider.activeBackground': '#C6352E88',
    },
  })
}
