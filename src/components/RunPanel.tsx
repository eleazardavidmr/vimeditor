import { useEffect, useRef, useState } from 'react'
import { buildHtmlDocument, buildScriptDocument, isRunnableLanguage, transpileTypeScript } from '../lib/runner'
import { ConsoleOutput } from './ConsoleOutput'
import type { ConsoleMessage, LanguageId } from '../types'

interface RunPanelProps {
  code: string
  language: LanguageId
  /** Cada incremento dispara una nueva ejecución con el `code` actual. */
  runToken: number
  onClose: () => void
}

interface RunnerMessage {
  __vimEditorRunner: true
  runId: string
  type: 'console' | 'error'
  level?: ConsoleMessage['level']
  args?: string[]
  message?: string
  stack?: string
}

function isRunnerMessage(data: unknown): data is RunnerMessage {
  return typeof data === 'object' && data !== null && (data as { __vimEditorRunner?: unknown }).__vimEditorRunner === true
}

let runCounter = 0

export function RunPanel({ code, language, runToken, onClose }: RunPanelProps) {
  const [srcDoc, setSrcDoc] = useState('')
  const [runIndex, setRunIndex] = useState(0)
  const [messages, setMessages] = useState<ConsoleMessage[]>([])
  const [isBuilding, setIsBuilding] = useState(false)
  const currentRunIdRef = useRef('')

  const runnable = isRunnableLanguage(language)

  useEffect(() => {
    // Si el lenguaje no es ejecutable, no hay nada que construir: el JSX de
    // abajo ni siquiera renderiza el iframe/srcDoc en ese caso.
    if (!runnable) return

    let cancelled = false
    const runId = `run-${Date.now()}-${(runCounter += 1)}`

    async function execute() {
      setIsBuilding(true)
      setMessages([])

      let doc: string
      if (language === 'html') {
        doc = buildHtmlDocument(code, runId)
      } else if (language === 'typescript') {
        try {
          const transpiled = await transpileTypeScript(code)
          if (cancelled) return
          doc = buildScriptDocument(transpiled, runId)
        } catch (error) {
          if (cancelled) return
          const message = error instanceof Error ? error.message : String(error)
          setMessages([{ id: `${runId}-transpile-error`, level: 'error', text: `Error de TypeScript: ${message}` }])
          setIsBuilding(false)
          return
        }
      } else {
        doc = buildScriptDocument(code, runId)
      }

      if (cancelled) return
      currentRunIdRef.current = runId
      setSrcDoc(doc)
      setRunIndex((n) => n + 1)
      setIsBuilding(false)
    }

    void execute()

    return () => {
      cancelled = true
    }
    // El código/lenguaje que efectivamente se ejecuta es el vigente al
    // momento del click en "Run" (runToken), no en cada tecla presionada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runToken, runnable])

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (!isRunnerMessage(event.data)) return
      const data = event.data
      if (data.runId !== currentRunIdRef.current) return

      if (data.type === 'console') {
        setMessages((prev) => [
          ...prev,
          { id: `${data.runId}-${prev.length}`, level: data.level ?? 'log', text: (data.args ?? []).join(' ') },
        ])
      } else if (data.type === 'error') {
        setMessages((prev) => [
          ...prev,
          {
            id: `${data.runId}-${prev.length}`,
            level: 'error',
            text: data.stack ? `${data.message}\n${data.stack}` : data.message ?? 'Error',
          },
        ])
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  return (
    <div className="flex h-[38vh] shrink-0 flex-col border-t border-[#78201C]/60 bg-[#0a0a0a]">
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-neutral-900 px-3">
        <span className="text-[11px] font-medium uppercase tracking-wide text-neutral-500">
          {language === 'html' ? 'Preview + Console' : 'Console'}
          {isBuilding && <span className="ml-2 text-neutral-600">compilando…</span>}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar panel de ejecución"
          className="rounded px-1.5 text-sm text-neutral-500 hover:text-[#C6352E]"
        >
          ×
        </button>
      </div>

      {!runnable && (
        <div className="flex flex-1 items-center justify-center px-6 text-center text-xs text-neutral-500">
          Este lenguaje no se puede ejecutar en el navegador todavía. Usá JavaScript, TypeScript o HTML.
        </div>
      )}

      {runnable && language === 'html' && (
        <div className="flex min-h-0 flex-1 flex-col">
          <iframe
            key={runIndex}
            title="Preview HTML"
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            className="min-h-0 flex-[2] border-0 bg-white"
          />
          <ConsoleOutput messages={messages} className="min-h-0 flex-1 border-t border-neutral-900" />
        </div>
      )}

      {runnable && language !== 'html' && (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Iframe invisible: solo ejecuta el script, la salida real se ve en ConsoleOutput. */}
          <iframe key={runIndex} title="Runner" srcDoc={srcDoc} sandbox="allow-scripts" className="hidden" />
          <ConsoleOutput messages={messages} className="min-h-0 flex-1" />
        </div>
      )}
    </div>
  )
}
