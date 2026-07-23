/**
 * `typescript` se importa dinámicamente (code-split aparte) para no inflar
 * el bundle principal en tabs que nunca ejecutan TypeScript. Es un
 * "strip types" simple (sin type-checking real, que ya lo hace el
 * ts.worker de Monaco para el intellisense) pensado solo para poder correr
 * el código en el runner.
 */
export async function transpileTypeScript(code: string): Promise<string> {
  const ts = await import('typescript')

  const result = ts.transpileModule(code, {
    compilerOptions: {
      module: ts.ModuleKind.None,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.React,
      isolatedModules: true,
    },
    reportDiagnostics: false,
  })

  return result.outputText
}
