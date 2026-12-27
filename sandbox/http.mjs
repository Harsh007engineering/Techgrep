// Express supplies its own request/response prototypes. Provide the stream
// and header behavior it would normally inherit from node:http, without TCP.
import { Readable } from 'readable-stream'
import { EventEmitter } from 'events'
export const METHODS = 'GET POST PUT DELETE PATCH HEAD OPTIONS CONNECT TRACE'.split(' ')
export const STATUS_CODES = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  500: 'Internal Server Error',
}
export class IncomingMessage extends Readable {
  constructor({ method, path, body, headers }) {
    super()
    this.method = method.toUpperCase()
    this.url = path
    this.socket = this.connection = {
      remoteAddress: '127.0.0.1',
      encrypted: true,
      readable: true,
      writable: true,
    }
    this.headers = { host: 'lab.local' }
    this.httpVersion = '1.1'
    if (body !== undefined) {
      const chunk = Buffer.from(JSON.stringify(body))
      this.headers['content-type'] = 'application/json'
      this.headers['content-length'] = String(chunk.length)
      this.push(chunk)
    }
    for (const [k, v] of Object.entries(headers || {})) this.headers[k.toLowerCase()] = v
    this.push(null)
    this.complete = true
  }
  _read() {}
}
export class ServerResponse extends EventEmitter {
  statusCode = 200
  headers = {}
  chunks = []
  finished = false
  headersSent = false
  setHeader(k, v) {
    this.headers[k.toLowerCase()] = v
    return this
  }
  getHeader(k) {
    return this.headers[k.toLowerCase()]
  }
  removeHeader(k) {
    delete this.headers[k.toLowerCase()]
  }
  getHeaders() {
    return { ...this.headers }
  }
  writeHead(code, headers) {
    this.statusCode = code
    for (const [k, v] of Object.entries(headers || {})) this.setHeader(k, v)
    this.headersSent = true
    return this
  }
  flushHeaders() {
    this.headersSent = true
  }
  write(chunk) {
    this.headersSent = true
    this.chunks.push(Buffer.from(chunk))
    return true
  }
  end(chunk) {
    if (this.finished) throw Error('Response already sent')
    if (chunk != null) this.write(chunk)
    this.finished = this.headersSent = true
    this.emit('finish')
    return this
  }
}
export function send(app, input) {
  return new Promise((resolve, reject) => {
    const req = new IncomingMessage(input)
    const res = new ServerResponse()
    const timer = setTimeout(
      () => reject(Error('Request stalled. Did middleware send a response or call next()?')),
      1100,
    )
    res.on('finish', () => {
      clearTimeout(timer)
      const text = Buffer.concat(res.chunks).toString()
      let body = text
      try {
        body = JSON.parse(text)
      } catch {}
      resolve({ status: res.statusCode, headers: res.getHeaders(), body, text })
      queueMicrotask(() => res.emit('close'))
    })
    app(req, res, (error) => {
      if (res.finished) return
      res.statusCode = error?.status || (error ? 500 : 404)
      res.end(error?.message || 'Route not found')
    })
    // A normal preview takes a finite sample of an otherwise open feed.
    if (String(res.getHeader('content-type')).includes('text/event-stream'))
      setTimeout(() => {
        if (!res.finished) res.end()
      }, 80)
  })
}

export function openStream(app, input) {
  const req = new IncomingMessage(input)
  const res = new ServerResponse()
  app(req, res, (err) => {
    res.statusCode = err ? 500 : 404
    res.end(err?.message || 'Not found')
  })
  return {
    get status() {
      return res.statusCode
    },
    get headers() {
      return res.getHeaders()
    },
    get text() {
      return Buffer.concat(res.chunks).toString()
    },
    get ended() {
      return res.finished
    },
    close() {
      req.emit('close')
      if (!res.finished) res.end()
      res.emit('close')
    },
  }
}
