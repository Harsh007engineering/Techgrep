import { runMongoScript, type MongoDbState } from './mongoEngine'

type MongoWorkerRequest = {
  id: number
  script: string
  state?: MongoDbState
  dbName?: string
}

self.onmessage = (event: MessageEvent<MongoWorkerRequest>) => {
  const { id, script, state, dbName } = event.data
  try {
    const result = runMongoScript(script, state, dbName || 'school')
    self.postMessage({ id, ok: true, result })
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: (err as Error).message || 'MongoDB worker execution failed.',
    })
  }
}
