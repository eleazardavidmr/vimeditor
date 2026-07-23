import { useEffect, useRef } from 'react'
import Editor, { type BeforeMount, type OnMount } from '@monaco-editor/react'
import { initVimMode } from 'monaco-vim'
import type { VimAdapterInstance } from 'monaco-vim'
import type * as monaco from 'monaco-editor'
import { defineFireTheme, FIRE_THEME_NAME } from '../lib/monacoSetup'
import { registerVimSaveHandler, unregisterVimSaveHandler } from '../lib/vimSaveBridge'
import { StatusBar } from './StatusBar'
import type { LanguageId } from '../types'

interface EditorContainerProps {
  initialContent: string
  language: LanguageId
  onContentChange: (content: string) => void
  onSave: () => void
  onRun: () => void
}

export function EditorContainer({
  initialContent,
  language,
  onContentChange,
  onSave,
  onRun,
}: EditorContainerProps) {
  const statusBarRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null)
  const monacoRef = useRef<typeof monaco | null>(null)
  const vimAdapterRef = useRef<VimAdapterInstance | null>(null)

  // Mantenemos las callbacks "vivas" en refs para que el listener nativo de
  // Monaco (registrado una sola vez en onMount) siempre invoque la versión
  // más reciente sin necesitar re-crear el editor en cada render. La
  // actualización se hace en un efecto (no durante el render) para respetar
  // las reglas de refs de react-hooks.
  const onContentChangeRef = useRef(onContentChange)
  const onSaveRef = useRef(onSave)
  const onRunRef = useRef(onRun)
  useEffect(() => {
    onContentChangeRef.current = onContentChange
    onSaveRef.current = onSave
    onRunRef.current = onRun
  }, [onContentChange, onSave, onRun])

  // Referencia estable (misma identidad durante todo el ciclo de vida del
  // componente) para poder registrar y luego desregistrar exactamente el
  // mismo handler en vimSaveBridge.
  const stableSaveHandlerRef = useRef(() => onSaveRef.current())

  // Cambiar el lenguaje de una tab ya montada actualiza el modelo existente
  // (setModelLanguage) en vez de recrear el editor, así no se pierde el
  // contenido, el historial de undo, ni el estado de Vim.
  useEffect(() => {
    const editor = editorRef.current
    const monacoInstance = monacoRef.current
    const model = editor?.getModel()
    if (editor && monacoInstance && model) {
      monacoInstance.editor.setModelLanguage(model, language)
    }
  }, [language])

  useEffect(() => {
    const handler = stableSaveHandlerRef.current
    registerVimSaveHandler(handler)
    return () => {
      unregisterVimSaveHandler(handler)
    }
  }, [])

  const handleBeforeMount: BeforeMount = () => {
    defineFireTheme()
  }

  const handleMount: OnMount = (editor, monacoInstance) => {
    editorRef.current = editor
    monacoRef.current = monacoInstance

    vimAdapterRef.current = initVimMode(editor, statusBarRef.current)

    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyS, () => {
      onSaveRef.current()
    })

    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.Enter, () => {
      onRunRef.current()
    })

    editor.onDidChangeModelContent(() => {
      onContentChangeRef.current(editor.getValue())
    })

    editor.focus()
  }

  useEffect(() => {
    return () => {
      vimAdapterRef.current?.dispose()
      vimAdapterRef.current = null
    }
  }, [])

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <div className="min-h-0 flex-1">
        <Editor
          defaultLanguage={language}
          defaultValue={initialContent}
          theme={FIRE_THEME_NAME}
          beforeMount={handleBeforeMount}
          onMount={handleMount}
          options={{
            fontSize: 14,
            fontFamily:
              "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            renderLineHighlight: 'all',
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            padding: { top: 8 },
          }}
        />
      </div>
      <StatusBar ref={statusBarRef} />
    </div>
  )
}
