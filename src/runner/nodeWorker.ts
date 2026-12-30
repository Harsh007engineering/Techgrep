import {
  runNodeSimulation,
  type HttpMethod,
  type NodeServerHandle,
  type NodeServerInfo,
} from './nodeEngine'

type WorkerReq =
  | { kind: 'run'; id: number; code: string; entry?: string; files?: Record<string, string> }
  | { kind: 'http'; id: number; method: HttpMethod; url: string; body?: string }

let activeServer: NodeServerHandle | undefined

self.onmessage = (event: MessageEvent<WorkerReq>) => {
  const msg = event.data
  if (msg.kind === 'run') {
    try {
      const res = runNodeSimulation(msg.code, { entry: msg.entry, files: msg.files })
      activeServer = res.server
      const serverInfo: NodeServerInfo | undefined = res.server
        ? { port: res.server.port, kind: res.server.kind, routes: res.server.routes }
        : undefined
      self.postMessage({
        id: msg.id,
        ok: true,
        kind: 'run',
        logs: res.logs,
        durationMs: res.durationMs,
        server: serverInfo,
      })
    } catch (err) {
      activeServer = undefined
      self.postMessage({
        id: msg.id,
        ok: false,
        kind: 'run',
        error: (err as Error).message || 'Node worker execution failed.',
      })
    }
    return
  }

  if (msg.kind === 'http') {
    if (!activeServer) {
      self.postMessage({
        id: msg.id,
        ok: false,
        kind: 'http',
        error: 'No active HTTP server in Worker. Run the server script first.',
      })
      return
    }
    try {
      const response = activeServer.request(msg.method, msg.url, msg.body)
      self.postMessage({ id: msg.id, ok: true, kind: 'http', response })
    } catch (err) {
      self.postMessage({
        id: msg.id,
        ok: false,
        kind: 'http',
        error: (err as Error).message || 'Request failed.',
      })
    }
  }
}
