import { forwardRef } from 'react'

/**
 * Contenedor de la barra de estado de Vim. El contenido interno (modo
 * NORMAL/INSERT/VISUAL, buffer de teclas, y el prompt de ":" comandos) lo
 * escribe monaco-vim directamente en este nodo vía `initVimMode(editor, node)`
 * — es la barra de estado REAL de monaco-vim, no una réplica visual. Este
 * componente solo aporta el contenedor y el estilo.
 */
export const StatusBar = forwardRef<HTMLDivElement>(function StatusBar(_props, ref) {
  return (
    <div
      ref={ref}
      className="vim-status-bar flex h-6 shrink-0 items-center border-t border-[#78201C]/60 bg-[#0d0d0d] px-3 font-mono text-[11px] leading-none text-neutral-400"
    />
  )
})
