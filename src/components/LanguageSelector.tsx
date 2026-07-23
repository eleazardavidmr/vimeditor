import type { ChangeEvent } from 'react'
import { LANGUAGES } from '../constants'
import type { LanguageId } from '../types'

interface LanguageSelectorProps {
  value: LanguageId
  onChange: (language: LanguageId) => void
}

export function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    onChange(event.target.value as LanguageId)
  }

  return (
    <select
      value={value}
      onChange={handleChange}
      aria-label="Lenguaje de syntax highlighting"
      className="cursor-pointer rounded-md border border-neutral-800 bg-neutral-900 px-2.5 py-1.5 text-xs text-neutral-300 outline-none transition-colors hover:border-[#78201C] focus:border-[#C6352E] focus:ring-1 focus:ring-[#C6352E]/40"
    >
      {LANGUAGES.map((lang) => (
        <option key={lang.id} value={lang.id}>
          {lang.label}
        </option>
      ))}
    </select>
  )
}
