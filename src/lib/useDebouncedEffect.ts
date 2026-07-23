import { useEffect } from 'react'

/**
 * Ejecuta `effect` `delayMs` después del último cambio en `deps`, cancelando
 * cualquier ejecución pendiente anterior. Se usa para el autoguardado en
 * localStorage (~500ms tras dejar de escribir).
 */
export function useDebouncedEffect(effect: () => void, deps: unknown[], delayMs: number): void {
  useEffect(() => {
    const timer = window.setTimeout(effect, delayMs)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
