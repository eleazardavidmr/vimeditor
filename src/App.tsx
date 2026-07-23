import { useCallback, useState } from 'react'
import { Header } from './components/Header'
import { TabsBar } from './components/TabsBar'
import { EditorContainer } from './components/EditorContainer'
import { RunPanel } from './components/RunPanel'
import { useDebouncedEffect } from './lib/useDebouncedEffect'
import { loadState, saveActiveTabId, saveTabs } from './lib/storage'
import { isRunnableLanguage } from './lib/runner'
import { LANGUAGE_EXTENSIONS, MAX_TABS } from './constants'
import type { EditorTab, LanguageId } from './types'

const initialState = loadState()

export default function App() {
  const [tabs, setTabs] = useState<EditorTab[]>(initialState.tabs)
  const [activeTabId, setActiveTabId] = useState<string>(initialState.activeTabId)
  const [isRunPanelOpen, setIsRunPanelOpen] = useState(false)
  const [runToken, setRunToken] = useState(0)

  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0]

  // Autoguardado debounced (~500ms tras dejar de escribir) de todo el
  // array de tabs y de cuál es la tab activa.
  useDebouncedEffect(
    () => {
      saveTabs(tabs)
      saveActiveTabId(activeTabId)
    },
    [tabs, activeTabId],
    500,
  )

  const handleContentChange = useCallback(
    (content: string) => {
      setTabs((prev) => prev.map((tab) => (tab.id === activeTabId ? { ...tab, content } : tab)))
    },
    [activeTabId],
  )

  const handleLanguageChange = useCallback(
    (language: LanguageId) => {
      setTabs((prev) => prev.map((tab) => (tab.id === activeTabId ? { ...tab, language } : tab)))
    },
    [activeTabId],
  )

  const handleSave = useCallback(() => {
    setTabs((current) => {
      saveTabs(current)
      return current
    })
    saveActiveTabId(activeTabId)
  }, [activeTabId])

  function handleClear() {
    if (!activeTab) return
    const confirmed = window.confirm(
      `¿Borrar el contenido de "${activeTab.name}"? Esta acción no se puede deshacer.`,
    )
    if (!confirmed) return

    setTabs((prev) => prev.map((tab) => (tab.id === activeTabId ? { ...tab, content: '' } : tab)))
  }

  function handleNewTab() {
    if (tabs.length >= MAX_TABS) return
    const nextIndex = tabs.length + 1
    const newTab: EditorTab = {
      id: crypto.randomUUID(),
      name: `untitled-${nextIndex}.${LANGUAGE_EXTENSIONS.javascript}`,
      language: 'javascript',
      content: '',
    }
    setTabs((prev) => [...prev, newTab])
    setActiveTabId(newTab.id)
  }

  function handleCloseTab(id: string) {
    setTabs((prev) => {
      if (prev.length <= 1) return prev
      const closingIndex = prev.findIndex((tab) => tab.id === id)
      const next = prev.filter((tab) => tab.id !== id)

      if (id === activeTabId) {
        const fallbackIndex = Math.min(closingIndex, next.length - 1)
        setActiveTabId(next[fallbackIndex].id)
      }

      return next
    })
  }

  function handleRenameTab(id: string, name: string) {
    setTabs((prev) => prev.map((tab) => (tab.id === id ? { ...tab, name } : tab)))
  }

  function handleRun() {
    setIsRunPanelOpen(true)
    setRunToken((token) => token + 1)
  }

  function handleCloseRunPanel() {
    setIsRunPanelOpen(false)
  }

  if (!activeTab) {
    return null
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0d0d0d] text-neutral-200">
      <Header
        language={activeTab.language}
        onLanguageChange={handleLanguageChange}
        onClear={handleClear}
        onRun={handleRun}
        canRun={isRunnableLanguage(activeTab.language)}
      />

      <TabsBar
        tabs={tabs}
        activeTabId={activeTab.id}
        onSelect={setActiveTabId}
        onClose={handleCloseTab}
        onNew={handleNewTab}
        onRename={handleRenameTab}
      />

      <div className="flex min-h-0 flex-1 flex-col">
        <EditorContainer
          key={activeTab.id}
          initialContent={activeTab.content}
          language={activeTab.language}
          onContentChange={handleContentChange}
          onSave={handleSave}
          onRun={handleRun}
        />

        {isRunPanelOpen && (
          <RunPanel
            key={activeTab.id}
            code={activeTab.content}
            language={activeTab.language}
            runToken={runToken}
            onClose={handleCloseRunPanel}
          />
        )}
      </div>
    </div>
  )
}
