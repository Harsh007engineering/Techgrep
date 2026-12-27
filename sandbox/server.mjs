import { orderedIndex } from './ordered-index.mjs'
import { compose } from './compose.mjs'
import { workflow } from './workflow.mjs'
import express from 'express'
import * as stream from 'readable-stream'
import * as events from 'events'
import { Buffer } from 'buffer'
import * as path from 'node:path'
import { z } from 'zod'
import { aggregate, find, Query, update, updateOne, updateMany } from 'mingo'
import mongoose from '@mongoosejs/browser'
import * as jose from 'jose'
import bcrypt from 'bcryptjs'
import { parse } from 'yaml'
import { execute } from './shared.mjs'
import { send, openStream } from './http.mjs'

globalThis.setImmediate ||= (fn, ...args) => setTimeout(fn, 0, ...args)
globalThis.clearImmediate ||= clearTimeout
const modules = {
  'lab:index': { orderedIndex },
  express,
  'node:stream': stream,
  'node:stream/promises': stream.promises,
  'node:events': events,
  'node:path': path,
  'node:buffer': { Buffer },
  zod: { z },
  mingo: { aggregate, find, Query, update, updateOne, updateMany },
  mongoose,
  jose,
  bcryptjs: bcrypt,
}
const host = {
  modules,
  globals: { compose, workflow, Buffer, aggregate, find, Query, update, updateOne, updateMany, z },
  prepare(input, env) {
    if (['yaml', 'docker'].includes(input.runner)) env.module.exports = parse(input.code)
  },
  async mount(input, env, log, post) {
    env.stream = (path, headers) => openStream(env.api.default || env.api, { method: 'GET', path, headers })
    env.http = (method, path, body, headers) =>
      send(env.api.default || env.api, { method, path, body, headers })
    if (input.request) {
      const request = async ({ method, path, body, headers }) => {
        const out = await env.http(method, path, body, headers)
        const line = (value) =>
          post({
            log: (typeof value === 'string' ? value : JSON.stringify(value, null, 2)).slice(0, 12000),
          })
        line(method + ' ' + path + ' → ' + out.status)
        line(out.headers)
        line(out.body)
      }
      const next = (data) =>
        request(data).then(
          () => post({ response: true }),
          (err) => post({ response: true, error: err.message }),
        )
      if (typeof document === 'undefined') globalThis.onmessage = (e) => next(e.data)
      else globalThis.requestLab = next
      await request(input.request)
    }
  },
}
if (typeof document !== 'undefined') {
  globalThis.labModules = { ...modules, 'lab:http': { send, openStream } }
  globalThis.runLab = (input, post) => execute(input, post, host)
} else globalThis.onmessage = (e) => execute(e.data, (msg) => postMessage(msg), host)
