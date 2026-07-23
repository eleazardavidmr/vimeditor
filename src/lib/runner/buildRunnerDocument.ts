import type { LanguageId } from '../../types'

export type RunnableLanguage = 'javascript' | 'typescript' | 'html'

export function isRunnableLanguage(language: LanguageId): language is RunnableLanguage {
  return language === 'javascript' || language === 'typescript' || language === 'html'
}

/**
 * `</script` dentro del código del usuario cerraría prematuramente nuestro
 * <script> contenedor a nivel del parser HTML (esto pasa ANTES de que el
 * texto se interprete como JS). Insertar una barra invertida es inocuo en
 * JS (`<\/script` evalúa exactamente igual que `</script`) pero rompe la
 * secuencia que el parser HTML busca.
 */
function escapeClosingScriptTag(code: string): string {
  return code.replace(/<\/script/gi, '<\\/script')
}

/**
 * Script inyectado en el <head> del documento que corre dentro del iframe
 * sandboxeado. Reenvía console.log/warn/error/info/debug y errores no
 * capturados al padre vía postMessage, para poder mostrarlos en el panel
 * de Output/Console de la app (sin acceso directo al DOM del iframe, ya
 * que corre con sandbox="allow-scripts" sin "allow-same-origin").
 */
function buildConsoleShim(runId: string): string {
  return `(function () {
  var RUN_ID = ${JSON.stringify(runId)};

  function serialize(value) {
    if (typeof value === 'string') return value;
    if (value instanceof Error) return value.stack || (value.name + ': ' + value.message);
    if (typeof value === 'function') return value.toString();
    if (typeof value === 'undefined') return 'undefined';
    if (value === null) return 'null';
    if (typeof value === 'bigint') return value.toString() + 'n';
    try {
      var seen = [];
      return JSON.stringify(value, function (key, val) {
        if (typeof val === 'object' && val !== null) {
          if (seen.indexOf(val) !== -1) return '[Circular]';
          seen.push(val);
        }
        return val;
      }, 2);
    } catch (err) {
      try {
        return String(value);
      } catch (err2) {
        return '[unserializable value]';
      }
    }
  }

  function post(type, payload) {
    try {
      parent.postMessage(
        Object.assign({ __vimEditorRunner: true, runId: RUN_ID, type: type }, payload),
        '*',
      );
    } catch (err) {
      // El padre puede no estar disponible (p.ej. el iframe fue removido); ignorar.
    }
  }

  ['log', 'info', 'warn', 'error', 'debug'].forEach(function (level) {
    var original = console[level] ? console[level].bind(console) : function () {};
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments).map(serialize);
      post('console', { level: level, args: args });
      try {
        original.apply(console, arguments);
      } catch (err) {
        // no-op
      }
    };
  });

  window.addEventListener('error', function (event) {
    post('error', {
      message: event.message || 'Error',
      stack: event.error && event.error.stack ? event.error.stack : '',
    });
  });

  window.addEventListener('unhandledrejection', function (event) {
    var reason = event.reason;
    post('error', {
      message: 'Unhandled promise rejection: ' + serialize(reason),
      stack: reason && reason.stack ? reason.stack : '',
    });
  });
})();`
}

const RUNNER_BASE_STYLES = `html,body{margin:0;background:#0d0d0d;color:#e6e1df;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}`

/** Documento para correr JavaScript/TypeScript (ya transpilado) "puro". */
export function buildScriptDocument(code: string, runId: string): string {
  const safeCode = escapeClosingScriptTag(code)
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>${RUNNER_BASE_STYLES}</style>
  </head>
  <body>
    <script>${buildConsoleShim(runId)}</script>
    <script>${safeCode}</script>
  </body>
</html>`
}

/**
 * Documento para el modo HTML: el HTML del usuario se usa tal cual (con su
 * propio <style>/<script> inline funcionando), solo le insertamos el shim
 * de consola dentro del <head> para poder ver sus console.log en el panel.
 */
export function buildHtmlDocument(userHtml: string, runId: string): string {
  const shimTag = `<script>${buildConsoleShim(runId)}</script>`

  if (/<head[^>]*>/i.test(userHtml)) {
    return userHtml.replace(/<head[^>]*>/i, (match) => `${match}\n${shimTag}`)
  }
  if (/<html[^>]*>/i.test(userHtml)) {
    return userHtml.replace(/<html[^>]*>/i, (match) => `${match}\n<head>${shimTag}</head>`)
  }
  return `<!doctype html><html><head>${shimTag}</head><body>${userHtml}</body></html>`
}
