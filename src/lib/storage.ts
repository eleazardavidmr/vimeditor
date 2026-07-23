import { createDefaultTab, STORAGE_KEYS } from '../constants'
import type { EditorTab, LanguageId } from '../types'

const VALID_LANGUAGES = new Set<string>([
  'javascript',
  'typescript',
  'python',
  'json',
  'html',
  'css',
  'markdown',
  'shell',
])

function isLanguageId(value: unknown): value is LanguageId {
  return typeof value === 'string' && VALID_LANGUAGES.has(value)
}

function isEditorTab(value: unknown): value is EditorTab {
  if (typeof value !== 'object' || value === null) return false
  const tab = value as Record<string, unknown>
  return (
    typeof tab.id === 'string' &&
    typeof tab.name === 'string' &&
    typeof tab.content === 'string' &&
    isLanguageId(tab.language)
  )
}

export interface LoadedState {
  tabs: EditorTab[]
  activeTabId: string
}

/**
 * Carga las tabs guardadas en localStorage. Si no hay nada guardado, o el
 * contenido está corrupto, devuelve un estado inicial con una única tab por
 * defecto.
 */
export function loadState(): LoadedState {
  try {
    const rawTabs = localStorage.getItem(STORAGE_KEYS.tabs)
    const parsed: unknown = rawTabs ? JSON.parse(rawTabs) : null
    const tabs =
      Array.isArray(parsed) && parsed.length > 0 && parsed.every(isEditorTab)
        ? parsed
        : [createDefaultTab()]

    const rawActiveId = localStorage.getItem(STORAGE_KEYS.activeTabId)
    const activeTabId =
      rawActiveId && tabs.some((tab) => tab.id === rawActiveId) ? rawActiveId : tabs[0].id

    return { tabs, activeTabId }
  } catch {
    const fallbackTab = createDefaultTab()
    return { tabs: [fallbackTab], activeTabId: fallbackTab.id }
  }
}

export function saveTabs(tabs: EditorTab[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.tabs, JSON.stringify(tabs))
  } catch {
    // localStorage puede fallar en modo privado o si se llena la cuota.
    // No es crítico para el funcionamiento del editor, así que lo ignoramos.
  }
}

export function saveActiveTabId(activeTabId: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.activeTabId, activeTabId)
  } catch {
    // Ver comentario en saveTabs.
  }
}
