import { find as mingoFind, aggregate as mingoAggregate } from 'mingo'

export type Doc = Record<string, unknown>
export type MongoDbState = Record<string, Doc[]>

export interface MongoRunResult {
  logs: { kind: 'cmd' | 'result' | 'info' | 'error'; text: string }[]
  dbName: string
  collections: MongoDbState
  durationMs: number
}

/** Pre-seeded school dataset used across the MongoDB handbook chapters. */
export function createSeedSchoolDb(): MongoDbState {
  return {
    teachers: [
      {
        _id: { $oid: '507f1f77bcf86cd799439011' },
        name: 'Dr. Kumar',
        subject: 'MongoDB',
        experience: 5,
      },
      {
        _id: { $oid: '507f1f77bcf86cd799439012' },
        name: 'Prof. Sharma',
        subject: 'Node.js',
        experience: 8,
      },
      {
        _id: { $oid: '507f1f77bcf86cd799439013' },
        name: 'Ms. Patel',
        subject: 'Express',
        experience: 3,
      },
    ],
    students: [
      {
        _id: { $oid: '64bd2e183dd4e6402f103881' },
        name: 'Ali',
        age: 22,
        course: 'MongoDB',
        enrolled: true,
        teacherId: { $oid: '507f1f77bcf86cd799439011' },
        grades: [85, 90, 88],
      },
      {
        _id: { $oid: '64bd2e183dd4e6402f103882' },
        name: 'Sara',
        age: 20,
        course: 'Node.js',
        enrolled: true,
        teacherId: { $oid: '507f1f77bcf86cd799439012' },
        grades: [92, 88, 95],
      },
      {
        _id: { $oid: '64bd2e183dd4e6402f103883' },
        name: 'Ahmed',
        age: 24,
        course: 'Express',
        enrolled: true,
        teacherId: { $oid: '507f1f77bcf86cd799439013' },
        grades: [78, 82, 85],
      },
      {
        _id: { $oid: '64bd2e183dd4e6402f103884' },
        name: 'Fatima',
        age: 21,
        course: 'MongoDB',
        enrolled: true,
        teacherId: { $oid: '507f1f77bcf86cd799439011' },
        grades: [95, 93, 97],
      },
      {
        _id: { $oid: '64bd2e183dd4e6402f103885' },
        name: 'Ravi',
        age: 23,
        course: 'Node.js',
        enrolled: false,
        teacherId: { $oid: '507f1f77bcf86cd799439012' },
        grades: [70, 75, 72],
      },
    ],
  }
}

let oidSeq = 100
function makeObjectId(hex?: string): { $oid: string } {
  if (typeof hex === 'string' && hex.trim()) return { $oid: hex.trim() }
  oidSeq += 1
  return { $oid: '65f00000000000000000' + String(oidSeq).padStart(4, '0') }
}

function normalizeForMatch(value: unknown): unknown {
  if (value && typeof value === 'object') {
    if (Array.isArray(value)) return value.map(normalizeForMatch)
    const obj = value as Record<string, unknown>
    if (Object.keys(obj).length === 1 && typeof obj.$oid === 'string') {
      return `__OID__:${obj.$oid}`
    }
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(obj)) out[k] = normalizeForMatch(v)
    return out
  }
  return value
}

function restoreDoc(value: unknown): unknown {
  if (typeof value === 'string' && value.startsWith('__OID__:')) {
    return { $oid: value.slice(8) }
  }
  if (Array.isArray(value)) return value.map(restoreDoc)
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = restoreDoc(v)
    }
    return out
  }
  return value
}

function formatMongo(value: unknown): string {
  return JSON.stringify(
    value,
    (_k, v) => {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const keys = Object.keys(v as Record<string, unknown>)
        if (keys.length === 1 && typeof (v as Record<string, unknown>).$oid === 'string') {
          return `ObjectId("${(v as Record<string, unknown>).$oid}")`
        }
      }
      return v
    },
    2,
  )
}

function deepEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(normalizeForMatch(a)) === JSON.stringify(normalizeForMatch(b))
}

function getPath(obj: Doc, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object') return (acc as Doc)[part]
    return undefined
  }, obj)
}

function setPath(obj: Doc, path: string, val: unknown) {
  const parts = path.split('.')
  let cur: Doc = obj
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i]
    if (!cur[p] || typeof cur[p] !== 'object') cur[p] = {}
    cur = cur[p] as Doc
  }
  cur[parts[parts.length - 1]] = val
}

function deletePath(obj: Doc, path: string) {
  const parts = path.split('.')
  let cur: Doc = obj
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i]
    if (!cur[p] || typeof cur[p] !== 'object') return
    cur = cur[p] as Doc
  }
  delete cur[parts[parts.length - 1]]
}

function applyUpdate(doc: Doc, update: Doc) {
  const keys = Object.keys(update)
  const hasOperators = keys.some((k) => k.startsWith('$'))
  if (!hasOperators) {
    throw new Error(
      'Update document requires atomic operators such as $set, $inc, $unset, $mul, $min, $max, $rename, $push, $pull, or $addToSet.',
    )
  }
  if (update.$set && typeof update.$set === 'object') {
    for (const [k, v] of Object.entries(update.$set as Doc)) setPath(doc, k, structuredClone(v))
  }
  if (update.$unset && typeof update.$unset === 'object') {
    for (const k of Object.keys(update.$unset as Doc)) deletePath(doc, k)
  }
  if (update.$inc && typeof update.$inc === 'object') {
    for (const [k, v] of Object.entries(update.$inc as Doc)) {
      const cur = Number(getPath(doc, k) ?? 0)
      setPath(doc, k, cur + Number(v))
    }
  }
  if (update.$mul && typeof update.$mul === 'object') {
    for (const [k, v] of Object.entries(update.$mul as Doc)) {
      const cur = Number(getPath(doc, k) ?? 0)
      setPath(doc, k, cur * Number(v))
    }
  }
  if (update.$min && typeof update.$min === 'object') {
    for (const [k, v] of Object.entries(update.$min as Doc)) {
      const cur = getPath(doc, k)
      if (cur === undefined || (v as number) < (cur as number)) setPath(doc, k, structuredClone(v))
    }
  }
  if (update.$max && typeof update.$max === 'object') {
    for (const [k, v] of Object.entries(update.$max as Doc)) {
      const cur = getPath(doc, k)
      if (cur === undefined || (v as number) > (cur as number)) setPath(doc, k, structuredClone(v))
    }
  }
  if (update.$rename && typeof update.$rename === 'object') {
    for (const [from, to] of Object.entries(update.$rename as Record<string, string>)) {
      const val = getPath(doc, from)
      if (val !== undefined) {
        deletePath(doc, from)
        setPath(doc, to, val)
      }
    }
  }
  if (update.$push && typeof update.$push === 'object') {
    for (const [k, v] of Object.entries(update.$push as Doc)) {
      const cur = getPath(doc, k)
      const arr = Array.isArray(cur) ? cur : []
      arr.push(structuredClone(v))
      setPath(doc, k, arr)
    }
  }
  if (update.$pull && typeof update.$pull === 'object') {
    for (const [k, v] of Object.entries(update.$pull as Doc)) {
      const cur = getPath(doc, k)
      if (Array.isArray(cur)) {
        setPath(
          doc,
          k,
          cur.filter((item) => !deepEqual(item, v)),
        )
      }
    }
  }
  if (update.$addToSet && typeof update.$addToSet === 'object') {
    for (const [k, v] of Object.entries(update.$addToSet as Doc)) {
      const cur = getPath(doc, k)
      const arr = Array.isArray(cur) ? cur : []
      if (!arr.some((item) => deepEqual(item, v))) arr.push(structuredClone(v))
      setPath(doc, k, arr)
    }
  }
}

interface StatementEntry {
  text: string
  line: number
}

function splitStatements(script: string): StatementEntry[] {
  const stmts: StatementEntry[] = []
  let cur = ''
  let startLine = 1
  let line = 1
  let paren = 0
  let brace = 0
  let bracket = 0
  let quote: string | null = null
  let inLineComment = false
  let inBlockComment = false

  const flush = () => {
    const trimmed = cur.trim()
    if (trimmed) stmts.push({ text: trimmed, line: startLine })
    cur = ''
  }

  for (let i = 0; i < script.length; i++) {
    const ch = script[i]
    const next = script[i + 1]
    if (!cur.trim()) startLine = line

    if (ch === '\n') line++

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        cur += ch
      }
      continue
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false
        i++
      }
      continue
    }
    if (quote) {
      cur += ch
      if (ch === '\\' && next !== undefined) {
        if (next === '\n') line++
        cur += next
        i++
      } else if (ch === quote) {
        quote = null
      }
      continue
    }
    if (ch === '/' && next === '/') {
      inLineComment = true
      i++
      continue
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true
      i++
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch
      cur += ch
      continue
    }

    if (ch === '(') paren++
    else if (ch === ')') paren = Math.max(0, paren - 1)
    else if (ch === '{') brace++
    else if (ch === '}') brace = Math.max(0, brace - 1)
    else if (ch === '[') bracket++
    else if (ch === ']') bracket = Math.max(0, bracket - 1)

    if (paren === 0 && brace === 0 && bracket === 0) {
      if (ch === ';') {
        flush()
        continue
      }
      if (ch === '\n') {
        const trimmed = cur.trim()
        const rest = script.slice(i + 1).trimStart()
        const continuesChain =
          rest.startsWith('.') || rest.startsWith(')') || rest.startsWith('}') || rest.startsWith(']')
        if (trimmed && !continuesChain && !/[=(,]$/.test(trimmed)) {
          flush()
          continue
        }
      }
    }
    cur += ch
  }
  flush()
  return stmts
}

function matchIndices(docs: Doc[], filter: Doc): Set<number> {
  const tagged = docs.map((d, idx) => ({ ...(normalizeForMatch(d) as Doc), __idx: idx }))
  const normFilter = (normalizeForMatch(filter || {}) as Doc) || {}
  const hits = mingoFind(tagged, normFilter, undefined, { scriptEnabled: false }).all() as Doc[]
  return new Set(hits.map((h) => h.__idx as number))
}

function projectDoc(doc: Doc, projection?: Doc): Doc {
  if (!projection || !Object.keys(projection).length) return doc
  const normDoc = normalizeForMatch(doc) as Doc
  const res = mingoFind([normDoc], {}, projection, { scriptEnabled: false }).all()
  return restoreDoc(res[0] || {}) as Doc
}

class MongoCursor {
  private docs: Doc[]
  private projection?: Doc
  private sortSpec?: Record<string, 1 | -1>
  private skipCount = 0
  private limitCount?: number

  constructor(docs: Doc[], projection?: Doc) {
    this.docs = docs
    this.projection = projection
  }
  sort(spec: Record<string, 1 | -1>) {
    this.sortSpec = spec
    return this
  }
  skip(n: number) {
    this.skipCount = Math.max(0, Number(n) || 0)
    return this
  }
  limit(n: number) {
    this.limitCount = Math.max(0, Number(n) || 0)
    return this
  }
  count(): number {
    return this.toArray().length
  }
  toArray(): Doc[] {
    let cursor = mingoFind(
      this.docs.map((d) => normalizeForMatch(d) as Doc),
      {},
      this.projection,
      { scriptEnabled: false },
    )
    if (this.sortSpec) cursor = cursor.sort(this.sortSpec)
    if (this.skipCount) cursor = cursor.skip(this.skipCount)
    if (this.limitCount !== undefined) cursor = cursor.limit(this.limitCount)
    return cursor.all().map((d) => restoreDoc(d) as Doc)
  }
}

export function runMongoScript(
  script: string,
  prevState?: MongoDbState,
  prevDb = 'school',
): MongoRunResult {
  const start = performance.now()
  const collections: MongoDbState = prevState ? structuredClone(prevState) : createSeedSchoolDb()
  let dbName = prevDb
  const logs: MongoRunResult['logs'] = []

  const getCollection = (name: string) => {
    if (!collections[name]) collections[name] = []
    return {
      insertOne(doc: Doc) {
        const copy: Doc = { _id: doc._id ?? makeObjectId(), ...structuredClone(doc) }
        collections[name].push(copy)
        return { acknowledged: true, insertedId: copy._id }
      },
      insertMany(docs: Doc[]) {
        if (!Array.isArray(docs)) throw new Error('insertMany expects an array of documents.')
        const insertedIds: Record<number, unknown> = {}
        docs.forEach((doc, i) => {
          const copy: Doc = { _id: doc._id ?? makeObjectId(), ...structuredClone(doc) }
          collections[name].push(copy)
          insertedIds[i] = copy._id
        })
        return { acknowledged: true, insertedCount: docs.length, insertedIds }
      },
      find(filter: Doc = {}, projection?: Doc) {
        const idxs = matchIndices(collections[name], filter)
        const matched = collections[name].filter((_, i) => idxs.has(i))
        return new MongoCursor(matched, projection)
      },
      findOne(filter: Doc = {}, projection?: Doc) {
        const idxs = matchIndices(collections[name], filter)
        const hit = collections[name].find((_, i) => idxs.has(i))
        return hit ? projectDoc(hit, projection) : null
      },
      updateOne(filter: Doc = {}, update: Doc = {}) {
        const idxs = matchIndices(collections[name], filter)
        const hitIndex = collections[name].findIndex((_, i) => idxs.has(i))
        if (hitIndex === -1) return { acknowledged: true, matchedCount: 0, modifiedCount: 0 }
        applyUpdate(collections[name][hitIndex], update)
        return { acknowledged: true, matchedCount: 1, modifiedCount: 1 }
      },
      updateMany(filter: Doc = {}, update: Doc = {}) {
        const idxs = matchIndices(collections[name], filter)
        let count = 0
        collections[name].forEach((doc, i) => {
          if (idxs.has(i)) {
            applyUpdate(doc, update)
            count++
          }
        })
        return { acknowledged: true, matchedCount: count, modifiedCount: count }
      },
      replaceOne(filter: Doc = {}, replacement: Doc = {}) {
        const idxs = matchIndices(collections[name], filter)
        const hitIndex = collections[name].findIndex((_, i) => idxs.has(i))
        if (hitIndex === -1) return { acknowledged: true, matchedCount: 0, modifiedCount: 0 }
        const oldId = collections[name][hitIndex]._id
        collections[name][hitIndex] = { _id: oldId, ...structuredClone(replacement) }
        return { acknowledged: true, matchedCount: 1, modifiedCount: 1 }
      },
      deleteOne(filter: Doc = {}) {
        const idxs = matchIndices(collections[name], filter)
        const hitIndex = collections[name].findIndex((_, i) => idxs.has(i))
        if (hitIndex === -1) return { acknowledged: true, deletedCount: 0 }
        collections[name].splice(hitIndex, 1)
        return { acknowledged: true, deletedCount: 1 }
      },
      deleteMany(filter: Doc = {}) {
        const idxs = matchIndices(collections[name], filter)
        const before = collections[name].length
        collections[name] = collections[name].filter((_, i) => !idxs.has(i))
        return { acknowledged: true, deletedCount: before - collections[name].length }
      },
      countDocuments(filter: Doc = {}) {
        return matchIndices(collections[name], filter).size
      },
      aggregate(pipeline: Doc[] = []) {
        if (!Array.isArray(pipeline)) throw new Error('aggregate expects an array pipeline.')
        const normDocs = collections[name].map((d) => normalizeForMatch(d) as Doc)
        const normPipe = pipeline.map((stage) => normalizeForMatch(stage) as Doc)
        const res = mingoAggregate(normDocs, normPipe, { scriptEnabled: false })
        return res.map((d) => restoreDoc(d) as Doc)
      },
      drop() {
        const existed = Object.prototype.hasOwnProperty.call(collections, name)
        delete collections[name]
        return existed
      },
    }
  }

  const db = new Proxy(
    {},
    {
      get(_t, prop) {
        if (prop === 'getCollectionNames') return () => Object.keys(collections)
        if (prop === 'getName') return () => dbName
        if (prop === 'createCollection') {
          return (name: string) => {
            if (!collections[name]) collections[name] = []
            return { ok: 1 }
          }
        }
        if (typeof prop === 'string') return getCollection(prop)
        return undefined
      },
    },
  )

  const stmts = splitStatements(script)
  if (!stmts.length) {
    logs.push({ kind: 'info', text: 'Write a mongosh command like db.students.find({}) and click Run.' })
    return { logs, dbName, collections, durationMs: Math.round(performance.now() - start) }
  }

  for (const { text: stmt, line } of stmts) {
    logs.push({
      kind: 'cmd',
      text: `${dbName}> ${stmt.replace(/\s+/g, ' ').slice(0, 120)}${stmt.length > 120 ? '…' : ''}`,
    })
    const useMatch = stmt.match(/^use\s+([A-Za-z0-9_-]+)$/)
    if (useMatch) {
      dbName = useMatch[1]
      logs.push({ kind: 'info', text: `switched to db ${dbName}` })
      continue
    }
    if (/^show\s+dbs$/i.test(stmt)) {
      logs.push({ kind: 'result', text: `${dbName}\nadmin\nconfig\nlocal` })
      continue
    }
    if (/^show\s+collections$/i.test(stmt)) {
      logs.push({ kind: 'result', text: Object.keys(collections).join('\n') || '(no collections)' })
      continue
    }
    try {
      // Shadow sensitive host/worker globals while running query expressions inside the Worker
      const fn = new Function(
        'db',
        'ObjectId',
        'console',
        'window',
        'document',
        'self',
        'globalThis',
        'fetch',
        'XMLHttpRequest',
        'WebSocket',
        'importScripts',
        'indexedDB',
        'localStorage',
        `"use strict"; return (${stmt});`,
      )
      const out = fn(
        db,
        makeObjectId,
        {
          log: (...args: unknown[]) =>
            logs.push({
              kind: 'info',
              text: args.map((a) => (typeof a === 'string' ? a : formatMongo(a))).join(' '),
            }),
        },
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      )
      if (out instanceof MongoCursor) {
        const docs = out.toArray()
        logs.push({
          kind: 'result',
          text: docs.length ? formatMongo(docs) : '[]  // 0 documents matched',
        })
      } else if (out !== undefined) {
        logs.push({ kind: 'result', text: typeof out === 'string' ? out : formatMongo(out) })
      }
    } catch (e) {
      logs.push({ kind: 'error', text: `Line ${line}: ${(e as Error).message}` })
    }
  }

  return { logs, dbName, collections, durationMs: Math.round(performance.now() - start) }
}
