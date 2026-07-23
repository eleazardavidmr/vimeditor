/** Identificadores de lenguaje soportados por el selector de sintaxis. */
export type LanguageId =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'json'
  | 'html'
  | 'css'
  | 'markdown'
  | 'shell'

export interface LanguageOption {
  id: LanguageId
  label: string
}

/** Un archivo/pestaña independiente del editor. */
export interface EditorTab {
  id: string
  name: string
  language: LanguageId
  content: string
}
