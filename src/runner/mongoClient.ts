import type { MongoDbState, MongoRunResult } from './mongoEngine'

const TIMEOUT_MS = 2500

export class MongoWorkerClient {
  private worker: Worker | null = null
  private seq = 0
  private pending = new Map<
    number,
    { resolve: (r: MongoRunResult) => void; reject: (e: Error) => void; timer: number }
  >()

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('./mongoWorker.ts', import.meta.url), { type: 'module' })
      this.worker.onmessage = (event: MessageEvent<{ id: number; ok: boolean; result?: MongoRunResult; error?: string }>) => {
        const msg = event.data
        const entry = this.pending.get(msg.id)
        if (!entry) return
        window.clearTimeout(entry.timer)
        this.pending.delete(msg.id)
        if (msg.ok && msg.result) entry.resolve(msg.result)
        else entry.reject(new Error(msg.error || 'MongoDB query failed.'))
      }
      this.worker.onerror = (err) => {
        this.failAll(new Error(err.message || 'MongoDB worker crashed.'))
        this.dispose()
      }
    }
    return this.worker
  }

  run(script: string, state: MongoDbState, dbName = 'school'): Promise<MongoRunResult> {
    const worker = this.ensureWorker()
    const id = ++this.seq
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id)
        this.dispose()
        reject(new Error(`Execution timed out after ${TIMEOUT_MS}ms (worker terminated).`))
      }, TIMEOUT_MS)
      this.pending.set(id, { resolve, reject, timer })
      worker.postMessage({ id, script, state, dbName })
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
