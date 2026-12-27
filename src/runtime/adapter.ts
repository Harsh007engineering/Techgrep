import pageURL from '../generated/page.txt?url'
import serverURL from '../generated/server.txt?url'
import type { Check, Report, RunnerAdapter, RunRequest } from '../types'

// No origin, cookies, filesystem, real API endpoints or access to app state.
// Only a private MessagePort carries outputs. Never evaluate learner code here.
const frameShell = `<!doctype html><html><head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; style-src 'unsafe-inline'; img-src blob: data:; worker-src blob:; form-action 'none'; base-uri 'none'">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><div id="lab"></div><script>
addEventListener('message',function init(e){
 if(e.source!==parent || !e.ports[0])return;
 removeEventListener('message',init);
 const {source,input,server}=e.data;
 const port=e.ports[0];
 const send=x=>port.postMessage(x);
 const fail=e=>{e.preventDefault?.();send({done:true,results:[],error:e.message||'Runtime initialization failed'})};
 addEventListener('error',fail,{once:true});
 try{
  if(server && input.runner!=='auth'){
    const worker=new Worker(URL.createObjectURL(new Blob([source],{type:'text/javascript'})));
    worker.onmessage=event=>send(event.data);
    worker.onerror=fail;
    port.onmessage=event=>worker.postMessage(event.data);
    worker.postMessage(input);
  }else{
    const script=document.createElement('script');
    script.textContent=source;
    document.head.append(script);
    removeEventListener('error',fail);
    port.onmessage=event=>window.requestLab?.(event.data);
    window.runLab(input,send);
  }
 }catch(err){fail(err)}
});
</script></body></html>`
const sources = new Map<string, Promise<string>>()
async function load(url: string) {
  if (!sources.has(url))
    sources.set(
      url,
      fetch(url)
        .then(async (r) => {
          if (!r.ok) throw Error('Failed to load local runtime')
          const source = await r.text()
          if (!source.length)
            throw Error('The local runtime is empty. Restart Techgrep to rebuild the missing asset.')
          return source
        })
        .catch((e) => {
          sources.delete(url)
          throw e
        }),
    )
  return sources.get(url)!
}
async function inFrame(
  req: RunRequest,
  server: boolean,
  width: number,
  checks: Check[],
  state?: unknown,
): Promise<Report> {
  const { mode, signal, container, lesson, code } = req
  const source =
    lesson.runner === 'mern'
      ? (await Promise.all([load(serverURL), load(pageURL)])).join('\n;\n')
      : await load(server ? serverURL : pageURL)
  signal?.throwIfAborted()
  return new Promise((resolve) => {
    const frame = document.createElement('iframe')
    frame.title = 'Live preview'
    frame.sandbox.add('allow-scripts', 'allow-forms')
    frame.referrerPolicy = 'no-referrer'
    // Programmatic focus is part of form, dialog and selection checks.
    // Scope this permission to the short-lived grading frame. The opaque
    // preview remains unable to pull focus away from the learner's editor.
    const focusPolicy = 'focus-without-user-activation'
    const policy = (document as Document & { featurePolicy?: { features(): string[] } }).featurePolicy
    if (mode === 'test' && !server && policy?.features().includes(focusPolicy)) {
      frame.allow = focusPolicy + ' *'
    }
    const previous = document.activeElement
    frame.style.cssText =
      mode === 'preview' && !server
        ? 'width:100%;height:100%;border:0;display:block'
        : 'position:fixed;left:0;top:0;opacity:0;z-index:-1;border:0;pointer-events:none;height:840px;width:' +
          width +
          'px'
    // Some engines throttle timers in offscreen frames. Keep the isolated
    // grader inside the viewport, invisible and outside keyboard navigation.
    if (mode === 'test' || server) {
      frame.tabIndex = -1
      frame.setAttribute('aria-hidden', 'true')
    }
    const { port1, port2 } = new MessageChannel()
    const logs: string[] = []
    const cleanup = () => {
      const restoreFocus = document.activeElement === frame
      frame.remove()
      if (restoreFocus && previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true })
      port1.close()
      signal?.removeEventListener('abort', cancel)
    }
    const finish = (report: Report) => {
      clearTimeout(timer)
      if (mode === 'test' || report.error) cleanup()
      else if (server) {
        if (req.request && req.onClient) req.onClient((request) => port1.postMessage(request))
        else cleanup()
      }
      resolve(report)
    }
    const cancel = () => {
      cleanup()
      finish({ results: [], logs, error: 'Run cancelled' })
    }
    const timer = window.setTimeout(
      () =>
        finish({
          results: [],
          logs,
          error: 'Time limit reached. Check pending requests, timers and loops.',
        }),
      9000,
    )
    signal?.addEventListener('abort', cancel, { once: true })
    port1.onmessage = ({ data }) => {
      if (typeof data.log === 'string') {
        logs.push(data.log)
        req.onLog?.(data.log)
      }
      if (data.response) req.onResponse?.(data.error)
      if (data.done) finish({ logs, results: data.results, error: data.error })
    }
    frame.addEventListener(
      'load',
      () => {
        const { runner, example, fixture } = lesson
        frame.contentWindow?.postMessage(
          {
            source,
            server,
            input: {
              code,
              runner,
              fixture,
              example,
              mode,
              checks,
              state,
              request: req.request,
            },
          },
          '*',
          [port2],
        )
      },
      { once: true },
    )
    frame.srcdoc = frameShell
    container.append(frame)
  })
}

export async function browserExecution(req: RunRequest, server = false, state?: unknown): Promise<Report> {
  try {
    if (req.mode === 'preview') {
      req.container.replaceChildren()
      return await inFrame(req, server, 800, [], state)
    }
    const widths = new Set(req.lesson.checks.map((c) => c.width || 900))
    const out: Report = { results: [], logs: [] }
    for (const w of widths) {
      const part = await inFrame(
        req,
        server,
        w,
        req.lesson.checks.filter((c) => (c.width || 900) === w),
        state,
      )
      out.results.push(...part.results)
      out.logs.push(...part.logs)
      if (part.error) return { ...out, error: part.error }
    }
    return out
  } catch (e) {
    return { logs: [], results: [], error: e instanceof Error ? e.message : String(e) }
  }
}

function browser(label: string, preview: RunnerAdapter['preview'], worker = false): RunnerAdapter {
  return { label, preview, execute: (req) => browserExecution(req, worker) }
}
export const RunnerRegistry: Record<string, RunnerAdapter> = {
  git: {
    label: 'Git & GitHub',
    preview: 'graph',
    execute: async (req) => (await import('./gitAdapter')).gitExecution(req),
  },
  html: browser('HTML', 'page'),
  css: browser('CSS', 'page'),
  tailwind: browser('Tailwind v4', 'page'),
  js: browser('JavaScript', 'console'),
  dom: browser('DOM', 'page'),
  react: browser('React 19', 'page'),
  auth: browser('Express · Web Crypto', 'http', true),
  node: browser('Node.js', 'console', true),
  express: browser('Express 5', 'http', true),
  mern: browser('MERN · Tailwind', 'page'),
  mongo: browser('MongoDB', 'console', true),
  yaml: browser('GitHub Actions', 'console', true),
  docker: browser('Compose model', 'console', true),
}

export async function run(req: RunRequest): Promise<Report> {
  const result = await RunnerRegistry[req.lesson.runner].execute(req)
  if (req.mode === 'test' && req.lesson.git) {
    const { checks, scenario } = req.lesson.git
    const git = await RunnerRegistry.git.execute({
      ...req,
      code: req.gitCode || '',
      lesson: { ...req.lesson, git: undefined, runner: 'git', preset: { scenario }, checks },
    })
    result.results.push(...git.results)
    result.logs.push(...git.logs)
    result.error ||= git.error
  }
  return result
}
export function passed(report: Report, req: Pick<RunRequest, 'lesson'>) {
  return (
    !report.error &&
    report.results.length > 0 &&
    report.results.length === req.lesson.checks.length + (req.lesson.git?.checks.length ?? 0) &&
    report.results.every((r) => r.pass)
  )
}
