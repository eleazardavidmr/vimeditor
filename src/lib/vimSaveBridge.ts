import { VimMode } from 'monaco-vim'

/**
 * monaco-vim implementa `:w` delegando en `CodeMirror.commands.save(cm)`
 * (ver monaco-vim/src/cm/keymap_vim.ts, exCommands.write). `VimMode` es el
 * mismo objeto que ese "CodeMirror" interno, así que registrando un comando
 * `save` aquí conectamos el `:w` REAL de Vim con nuestro guardado en
 * localStorage, sin simular nada.
 *
 * Es un singleton a nivel de módulo (vive en una propiedad estática de
 * monaco-vim), por eso el handler activo se guarda en una variable mutable
 * que cada EditorContainer actualiza para apuntar siempre a la tab activa.
 */
type SaveHandler = () => void

let activeHandler: SaveHandler | null = null

// `commands` está tipado por monaco-vim con una forma fija (redo/undo/
// newlineAndIndent), pero en runtime es un objeto plano que exCommands.write
// consulta dinámicamente por nombre. Lo extendemos con un cast explícito.
type ExtendedVimCommands = typeof VimMode.commands & { save?: SaveHandler }
;(VimMode.commands as ExtendedVimCommands).save = () => {
  activeHandler?.()
}

export function registerVimSaveHandler(handler: SaveHandler): void {
  activeHandler = handler
}

export function unregisterVimSaveHandler(handler: SaveHandler): void {
  if (activeHandler === handler) {
    activeHandler = null
  }
}
