// Entry point aislado para el Web Worker genérico de Monaco.
//
// Vive en su propio archivo (sin ningún otro import de la app) para que
// Vite lo empaquete como un chunk 100% independiente vía el sufijo
// `?worker`, sin arrastrar código del hilo principal (que usa `document`,
// inexistente dentro de un Worker) al bundle del worker.
import 'monaco-editor/esm/vs/editor/editor.worker'
