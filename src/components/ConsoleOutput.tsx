import { useEffect, useRef } from 'react'
import type { ConsoleMessage } from '../types'

const LEVEL_STYLES: Record<ConsoleMessage['level'], string> = {
  log: 'text-neutral-300',
  info: 'text-sky-400',
  debug: 'text-neutral-500',
  warn: 'text-amber-400',
  error: 'text-[#C6352E]',
}

const LEVEL_PREFIX: Record<ConsoleMessage['level'], string> = {
  log: '›',
  info: 'ℹ',
  debug: '•',
  warn: '⚠',
  error: '✕',
}

interface ConsoleOutputProps {
  messages: ConsoleMessage[]
  className?: string
}

export function ConsoleOutput({ messages, className = '' }: ConsoleOutputProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  return (
    <div className={`overflow-y-auto px-3 py-1 font-mono text-[12px] leading-5 ${className}`}>
      {messages.length === 0 && (
        <p className="py-2 text-neutral-600">Sin logs todavía. Corré el código (▶ Run) para ver el output acá.</p>
      )}
      {messages.map((msg) => (
        <pre
          key={msg.id}
          className={`m-0 whitespace-pre-wrap break-words border-b border-neutral-900/70 py-1 ${LEVEL_STYLES[msg.level]}`}
        >
          <span className="mr-1.5 select-none opacity-70">{LEVEL_PREFIX[msg.level]}</span>
          {msg.text}
        </pre>
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
