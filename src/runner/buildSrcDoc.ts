import { instrumentLoopGuard } from './loopGuard'

export type ConsoleEntry = {
  level: 'log' | 'info' | 'warn' | 'error' | 'alert' | 'system'
  args: string[]
  ts: number
  line?: number
}

const escapeScriptEnd = (code: string) => code.replace(/<\/script/gi, '<\\/script')

export function buildWebSrcDoc(opts: {
  runId: string
  html: string
  css: string
  js: string
  mode: 'web' | 'js'
  dark?: boolean
  initialStorage?: Record<string, string>
}): string {
  const { runId, html, css, js, mode, dark = false, initialStorage = {} } = opts
  const safeRunId = JSON.stringify(runId)
  const safeStorage = JSON.stringify(initialStorage)
  const isFullDoc = mode === 'web' && /<!doctype\s+html|<html[\s>]/i.test(html)

  // Instrument loops so accidental infinite loops abort safely instead of freezing the tab.
  // Wrap in Function only on syntax check failure? No — instrumentLoopGuard preserves line numbers
  // because it only inserts inline statements inside loop headers without adding newlines!
  const guardedJs = js.trim() ? instrumentLoopGuard(js, '__tgTick') : ''

  const bridgeScript = `
<script>
(function () {
  var RUN_ID = ${safeRunId};
  var __tgStart = Date.now();
  var __tgCount = 0;
  window.__tgTick = function () {
    __tgCount++;
    if (__tgCount > 250000 || Date.now() - __tgStart > 1200) {
      throw new Error('Execution halted: possible infinite loop (> 1.2s or 250k iterations).');
    }
  };
  window.__tgUserScriptLineOffset = 0;
  function send(type, payload) {
    try {
      parent.postMessage({ __techgrepRunner: true, runId: RUN_ID, type: type, payload: payload }, '*');
    } catch (e) {}
  }
  function extractLine(errOrEvent) {
    if (errOrEvent && typeof errOrEvent.lineno === 'number' && errOrEvent.lineno > 0) {
      var raw = errOrEvent.lineno;
      if (window.__tgUserScriptLineOffset && raw > window.__tgUserScriptLineOffset) {
        return raw - window.__tgUserScriptLineOffset;
      }
      return raw;
    }
    var stack = errOrEvent && errOrEvent.stack ? String(errOrEvent.stack) : '';
    var m = stack.match(/<anonymous>:(\\d+):\\d+/) || stack.match(/about:srcdoc:(\\d+):\\d+/);
    if (m) {
      var ln = parseInt(m[1], 10);
      if (ln > 2) return ln - 2;
    }
    return undefined;
  }
  function fmt(v, depth) {
    if (depth === undefined) depth = 0;
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';
    if (typeof v === 'string') return v;
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint') return String(v);
    if (typeof v === 'symbol') return v.toString();
    if (typeof v === 'function') return '[Function: ' + (v.name || 'anonymous') + ']';
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (typeof Node !== 'undefined' && v instanceof Node) {
      if (v.nodeType === 9) return '#document (' + (document.title || 'untitled') + ')';
      if (v.nodeType === 1) {
        var tag = v.tagName.toLowerCase();
        var id = v.id ? '#' + v.id : '';
        var cls = typeof v.className === 'string' && v.className.trim()
          ? '.' + v.className.trim().split(/\\s+/).join('.')
          : '';
        return '<' + tag + id + cls + '>';
      }
      return v.nodeName;
    }
    if (v === window) return '[Window innerWidth=' + window.innerWidth + ']';
    if (depth > 3) return '[Object]';
    if (Array.isArray(v)) {
      return '[' + v.map(function (x) {
        return typeof x === 'string' ? JSON.stringify(x) : fmt(x, depth + 1);
      }).join(', ') + ']';
    }
    try {
      return JSON.stringify(v, function (_k, val) {
        if (typeof val === 'bigint') return val.toString() + 'n';
        if (typeof val === 'function') return '[Function: ' + (val.name || 'anonymous') + ']';
        if (val instanceof Error) return val.name + ': ' + val.message;
        return val;
      }, 2);
    } catch (e) {
      return Object.prototype.toString.call(v);
    }
  }

  // In-memory storage shim for opaque sandboxed iframes (so localStorage examples run live)
  var memStore = {};
  var init = ${safeStorage};
  for (var k in init) { if (Object.prototype.hasOwnProperty.call(init, k)) memStore[k] = String(init[k]); }
  function makeStorage() {
    return {
      getItem: function (key) { return Object.prototype.hasOwnProperty.call(memStore, key) ? memStore[key] : null; },
      setItem: function (key, val) { memStore[String(key)] = String(val); send('storage', Object.assign({}, memStore)); },
      removeItem: function (key) { delete memStore[String(key)]; send('storage', Object.assign({}, memStore)); },
      clear: function () { memStore = {}; send('storage', {}); },
      key: function (i) { var keys = Object.keys(memStore); return keys[i] === undefined ? null : keys[i]; },
      get length() { return Object.keys(memStore).length; }
    };
  }
  try {
    var s = makeStorage();
    Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { return s; } });
    Object.defineProperty(window, 'sessionStorage', { configurable: true, get: function () { return s; } });
  } catch (e) {}

  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    var orig = console[level] ? console[level].bind(console) : function () {};
    console[level] = function () {
      var args = [];
      for (var i = 0; i < arguments.length; i++) args.push(fmt(arguments[i]));
      var line = undefined;
      if (level === 'error' && arguments[0] instanceof Error) {
        line = extractLine(arguments[0]);
      }
      send('console', { level: level, args: args, ts: Date.now(), line: line });
      try { orig.apply(console, arguments); } catch (e) {}
    };
  });

  window.alert = function (msg) {
    send('console', { level: 'alert', args: ['alert() -> ' + fmt(msg)], ts: Date.now() });
  };
  window.confirm = function (msg) {
    send('console', { level: 'alert', args: ['confirm() -> ' + fmt(msg) + ' (returned true)'], ts: Date.now() });
    return true;
  };
  window.prompt = function (msg, def) {
    send('console', { level: 'alert', args: ['prompt() -> ' + fmt(msg)], ts: Date.now() });
    return def || '';
  };

  window.addEventListener('error', function (e) {
    var msg = e.message || 'Runtime error';
    var line = extractLine(e);
    send('console', {
      level: 'error',
      args: [line ? 'Line ' + line + ': ' + msg : msg],
      ts: Date.now(),
      line: line
    });
  });
  window.addEventListener('unhandledrejection', function (e) {
    var reason = e.reason;
    var line = reason instanceof Error ? extractLine(reason) : undefined;
    send('console', {
      level: 'error',
      args: ['Unhandled Promise rejection: ' + fmt(reason)],
      ts: Date.now(),
      line: line
    });
  });

  // Track active timers so Stop clears intervals and pending timeouts cleanly
  var origSetInterval = window.setInterval.bind(window);
  var origSetTimeout = window.setTimeout.bind(window);
  var intervalIds = [];
  var timeoutIds = [];
  window.setInterval = function () {
    var id = origSetInterval.apply(window, arguments);
    intervalIds.push(id);
    return id;
  };
  window.setTimeout = function () {
    var id = origSetTimeout.apply(window, arguments);
    timeoutIds.push(id);
    return id;
  };
  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'clearTimers') {
      intervalIds.forEach(function (id) { clearInterval(id); });
      timeoutIds.forEach(function (id) { clearTimeout(id); });
      intervalIds = [];
      timeoutIds = [];
    }
  });

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.startsWith('#')) return;
    if (/^(mailto:|tel:)/i.test(href)) {
      e.preventDefault();
      send('console', { level: 'system', args: ['Link action: ' + href], ts: Date.now() });
      return;
    }
    if (!e.defaultPrevented && /^https?:|^about\\.html/i.test(href)) {
      e.preventDefault();
      send('console', {
        level: 'system',
        args: ['Navigation preview blocked inside sandbox -> ' + href + (a.target === '_blank' ? ' (target="_blank")' : '')],
        ts: Date.now()
      });
    }
  }, false);

  document.addEventListener('submit', function (e) {
    if (!e.defaultPrevented) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var obj = {};
      fd.forEach(function (val, key) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          obj[key] = Array.isArray(obj[key]) ? obj[key].concat(val) : [obj[key], val];
        } else {
          obj[key] = val;
        }
      });
      send('console', { level: 'system', args: ['Form submitted (prevented reload in sandbox): ' + JSON.stringify(obj)], ts: Date.now() });
    }
  }, false);

  window.__tgReportDone = function () {
    send('done', { durationMs: Date.now() - __tgStart });
  };
  send('ready', {});
})();
<\/script>`

  // Compute exact line offset for error messages by executing user JS via new Function or inline script
  const encodedJs = JSON.stringify(escapeScriptEnd(guardedJs))
  const userJsBlock = js.trim()
    ? `\n<script>\ntry {\n  var __tgUserFn = new Function(${encodedJs});\n  __tgUserFn();\n} catch (err) {\n  var __m = err && err.stack ? String(err.stack).match(/<anonymous>:(\\d+):\\d+/) : null;\n  var __ln = __m ? Math.max(1, parseInt(__m[1], 10) - 2) : undefined;\n  var __msg = err && err.message ? err.name + ': ' + err.message : String(err);\n  console.error(__ln ? 'Line ' + __ln + ': ' + __msg : __msg);\n} finally {\n  if (window.__tgReportDone) window.__tgReportDone();\n}\n<\/script>`
    : `\n<script>if (window.__tgReportDone) window.__tgReportDone();<\/script>`

  if (mode === 'js') {
    const bg = dark ? '#16191e' : '#ffffff'
    const fg = dark ? '#f4f6fa' : '#14181f'
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>body{margin:0;padding:12px;font-family:sans-serif;background:${bg};color:${fg};}</style>
${bridgeScript}
</head>
<body>
${userJsBlock}
</body>
</html>`
  }

  const styleTag = css.trim() ? `<style>\n${css.replace(/<\/style/gi, '<\\/style')}\n</style>` : ''

  if (isFullDoc) {
    let doc = html
    if (/<head[^>]*>/i.test(doc)) {
      doc = doc.replace(/<head[^>]*>/i, (m) => `${m}\n${bridgeScript}\n${styleTag}`)
    } else if (/<\/head>/i.test(doc)) {
      doc = doc.replace(/<\/head>/i, `${bridgeScript}\n${styleTag}\n</head>`)
    } else {
      doc = `${bridgeScript}\n${styleTag}\n${doc}`
    }
    if (/<\/body>/i.test(doc)) {
      doc = doc.replace(/<\/body>/i, `${userJsBlock}\n</body>`)
    } else {
      doc = `${doc}\n${userJsBlock}`
    }
    return doc
  }

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  body {
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
    line-height: 1.5;
    padding: 16px;
    margin: 0;
    color: #14181f;
    background: #ffffff;
  }
  img { max-width: 100%; height: auto; }
</style>
${bridgeScript}
${styleTag}
</head>
<body>
${html}
${userJsBlock}
</body>
</html>`
}
