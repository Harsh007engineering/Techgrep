import type { HttpMethod, NodeServerInfo, SimulatedResponse } from './nodeEngine'

const TIMEOUT_MS = 2500

export interface NodeWorkerRunResult {
  logs: { level: 'log' | 'error' | 'info'; text: string }[]
  durationMs: number
  server?: NodeServerInfo
}

export class NodeWorkerClient {
  private worker: Worker | null = null
  private seq = 0
  private pending = new Map<
    number,
    { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: number }
  >()

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('./nodeWorker.ts', import.meta.url), { type: 'module' })
      this.worker.onmessage = (event: MessageEvent<Record<string, unknown>>) => {
        const msg = event.data
        const id = msg.id as number
        const entry = this.pending.get(id)
        if (!entry) return
        window.clearTimeout(entry.timer)
        this.pending.delete(id)
        if (!msg.ok) {
          entry.reject(new Error((msg.error as string) || 'Worker execution error.'))
          return
        }
        if (msg.kind === 'run') {
          entry.resolve({
            logs: msg.logs,
            durationMs: msg.durationMs,
            server: msg.server,
          } as NodeWorkerRunResult)
        } else {
          entry.resolve(msg.response as SimulatedResponse)
        }
      }
      this.worker.onerror = (err) => {
        this.failAll(new Error(err.message || 'Node.js worker crashed.'))
        this.dispose()
      }
    }
    return this.worker
  }

  run(code: string, entry: string, files: Record<string, string>): Promise<NodeWorkerRunResult> {
    // Restart worker cleanly before each script run so module cache & servers start fresh
    this.dispose()
    const worker = this.ensureWorker()
    const id = ++this.seq
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id)
        this.dispose()
        reject(new Error(`Execution timed out after ${TIMEOUT_MS}ms (worker terminated).`))
      }, TIMEOUT_MS)
      this.pending.set(id, { resolve: (v) => resolve(v as NodeWorkerRunResult), reject, timer })
      worker.postMessage({ kind: 'run', id, code, entry, files })
    })
  }

  request(method: HttpMethod, url: string, body?: string): Promise<SimulatedResponse> {
    const worker = this.ensureWorker()
    const id = ++this.seq
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id)
        this.dispose()
        reject(new Error(`HTTP request timed out after ${TIMEOUT_MS}ms (worker terminated).`))
      }, TIMEOUT_MS)
      this.pending.set(id, { resolve: (v) => resolve(v as SimulatedResponse), reject, timer })
      worker.postMessage({ kind: 'http', id, method, url, body })
    })
  }

  stop() {
    this.failAll(new Error('Execution stopped by user.'))
    this.dispose()
  }

  private failAll(err: Error) {
    for (const entry of this.pending.values()) {
      window.clearTimeout(entry.timer)
      entry.reject(err)
    }
    this.pending.clear()
  }

  dispose() {
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
  }
}
