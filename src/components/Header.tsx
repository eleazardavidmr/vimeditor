import { LanguageSelector } from './LanguageSelector'
import type { LanguageId } from '../types'

interface HeaderProps {
  language: LanguageId
  onLanguageChange: (language: LanguageId) => void
  onClear: () => void
  onRun: () => void
  canRun: boolean
}

export function Header({ language, onLanguageChange, onClear, onRun, canRun }: HeaderProps) {
  return (
    <header className="flex h-10 shrink-0 items-center justify-between border-b border-[#501611]/70 bg-[#0d0d0d] px-3">
      <div className="flex items-center gap-2 select-none">
        <span className="h-2 w-2 rounded-full bg-[#C6352E]" aria-hidden="true" />
        <span className="text-xs font-semibold tracking-wide text-neutral-300">
          editor<span className="text-[#C6352E]">.</span>edmr<span className="text-[#C6352E]">.</span>dev
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRun}
          disabled={!canRun}
          title={canRun ? 'Ejecutar (Ctrl+Enter)' : 'Este lenguaje no se puede ejecutar'}
          className="flex cursor-pointer items-center gap-1.5 rounded-md border border-[#78201C] bg-[#270A08] px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:bg-[#501611] disabled:cursor-not-allowed disabled:border-neutral-800 disabled:bg-neutral-900 disabled:text-neutral-600"
        >
          <span aria-hidden="true">▶</span> Run
        </button>

        <LanguageSelector value={language} onChange={onLanguageChange} />

        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer rounded-md border border-neutral-800 bg-neutral-900 px-2.5 py-1.5 text-xs text-neutral-300 transition-colors hover:border-[#A22C22] hover:text-[#C6352E]"
        >
          Clear
        </button>
      </div>
    </header>
  )
}
