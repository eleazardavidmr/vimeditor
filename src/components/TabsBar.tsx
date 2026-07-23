import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { MAX_TABS } from '../constants'
import type { EditorTab } from '../types'

interface TabsBarProps {
  tabs: EditorTab[]
  activeTabId: string
  onSelect: (id: string) => void
  onClose: (id: string) => void
  onNew: () => void
  onRename: (id: string, name: string) => void
}

export function TabsBar({ tabs, activeTabId, onSelect, onClose, onNew, onRename }: TabsBarProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingValue, setEditingValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingId) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editingId])

  function startRename(tab: EditorTab) {
    setEditingId(tab.id)
    setEditingValue(tab.name)
  }

  function commitRename() {
    if (editingId) {
      const trimmed = editingValue.trim()
      if (trimmed) {
        onRename(editingId, trimmed)
      }
    }
    setEditingId(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      commitRename()
    } else if (event.key === 'Escape') {
      setEditingId(null)
    }
  }

  function handleClose(event: MouseEvent, id: string) {
    event.stopPropagation()
    onClose(id)
  }

  const canAddTab = tabs.length < MAX_TABS

  return (
    <div className="flex h-9 shrink-0 items-stretch gap-px overflow-x-auto border-b border-neutral-900 bg-[#0a0a0a] px-1 pt-1">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId
        const isEditing = editingId === tab.id

        return (
          <div
            key={tab.id}
            onClick={() => onSelect(tab.id)}
            onDoubleClick={() => startRename(tab)}
            role="tab"
            aria-selected={isActive}
            title={tab.name}
            className={`group flex min-w-[96px] max-w-[180px] cursor-pointer items-center gap-2 rounded-t-md border px-2.5 text-xs transition-colors ${
              isActive
                ? 'border-[#78201C] bg-[#1a1a1a] text-neutral-100'
                : 'border-transparent bg-transparent text-neutral-500 hover:bg-neutral-900 hover:text-neutral-300'
            }`}
          >
            {isEditing ? (
              <input
                ref={inputRef}
                value={editingValue}
                onChange={(e) => setEditingValue(e.target.value)}
                onBlur={commitRename}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()}
                className="w-full min-w-0 bg-transparent text-xs text-neutral-100 outline-none"
              />
            ) : (
              <span className="min-w-0 flex-1 truncate select-none">{tab.name}</span>
            )}

            <button
              type="button"
              onClick={(e) => handleClose(e, tab.id)}
              aria-label={`Cerrar ${tab.name}`}
              className="shrink-0 rounded-sm px-1 text-neutral-500 opacity-0 transition-opacity hover:text-[#C6352E] group-hover:opacity-100 data-[active=true]:opacity-100"
              data-active={isActive}
            >
              ×
            </button>
          </div>
        )
      })}

      <button
        type="button"
        onClick={onNew}
        disabled={!canAddTab}
        title={canAddTab ? 'Nueva tab' : `Máximo ${MAX_TABS} tabs`}
        className="ml-1 flex h-7 w-7 shrink-0 self-center items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-900 hover:text-[#C6352E] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-neutral-500"
      >
        +
      </button>
    </div>
  )
}
