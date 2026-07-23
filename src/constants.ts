import type { EditorTab, LanguageOption } from './types'

export const LANGUAGES: LanguageOption[] = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'python', label: 'Python' },
  { id: 'json', label: 'JSON' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'markdown', label: 'Markdown' },
  { id: 'shell', label: 'Bash' },
]

/** Extensión de archivo "sugerida" por lenguaje, solo para nombres de tabs nuevas. */
export const LANGUAGE_EXTENSIONS: Record<LanguageOption['id'], string> = {
  javascript: 'js',
  typescript: 'ts',
  python: 'py',
  json: 'json',
  html: 'html',
  css: 'css',
  markdown: 'md',
  shell: 'sh',
}

export const MAX_TABS = 6

export const STORAGE_KEYS = {
  tabs: 'vim-editor:tabs',
  activeTabId: 'vim-editor:active-tab-id',
} as const

export const DEFAULT_CONTENT = `// editor.edmr.dev
// Monaco + Vim keybindings reales (monaco-vim).
//
// Estás en modo NORMAL. Prueba: i para insertar, Esc para salir,
// :w para "guardar" (persiste en localStorage), dd, yy, p, /buscar, etc.

function fibonacci(n) {
  if (n <= 1) return n
  return fibonacci(n - 1) + fibonacci(n - 2)
}

console.log(fibonacci(10))
`

export function createDefaultTab(): EditorTab {
  return {
    id: crypto.randomUUID(),
    name: 'untitled-1.js',
    language: 'javascript',
    content: DEFAULT_CONTENT,
  }
}
