import React from 'react'
import * as jsx from 'react/jsx-runtime'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { compile } from 'tailwindcss'
import base from 'tailwindcss/index.css'
import { execute, delay, budgeted } from './shared.mjs'

const $ = (s) => (typeof s === 'string' ? document.querySelector(s) : s)
const all = (s) => [...document.querySelectorAll(s)]
const click = async (s) => {
  $(s).click()
  await delay(15)
}
const type = async (s, text) => {
  const el = $(s)
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, text)
  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
  await delay(12)
}
// Synthetic mouse events cannot change :hover. Mirror the browser's parsed
// pseudo-class selectors onto data attributes, then measure the real cascade.
async function pseudo(target, kind, enabled = true) {
  if (!['hover', 'focus-visible'].includes(kind)) throw Error('Unknown lab state')
  const visit = (rules) => {
    for (const rule of rules) {
      if (rule instanceof CSSMediaRule && rule.conditionText === '(hover: hover)')
        rule.media.mediaText = 'all'
      if (rule instanceof CSSStyleRule && rule.selectorText.includes(':' + kind))
        rule.selectorText = rule.selectorText.replaceAll(':' + kind, '[data-lab-' + kind + ']')
      if (rule.cssRules) visit(rule.cssRules)
    }
  }
  for (const s of document.styleSheets) visit(s.cssRules)
  $(target).toggleAttribute('data-lab-' + kind, enabled)
  await delay(20)
}
// React commits and streaming results can arrive at different times across
// engines. Wait for an observable state rather than a fixed frame count.
function until(predicate, timeout = 850) {
  return new Promise((resolve) => {
    const finish = (value) => {
      observer.disconnect()
      clearTimeout(timer)
      resolve(value)
    }
    const check = () => {
      if (predicate()) finish(true)
    }
    const observer = new MutationObserver(check)
    const timer = setTimeout(() => finish(false), timeout)
    observer.observe(document.getElementById('lab'), {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    })
    check()
  })
}
function style(text) {
  const node = document.createElement('style')
  node.textContent = text
  document.head.append(node)
  return node
}
function memory() {
  const data = new Map()
  return {
    getItem: (key) => data.get(String(key)) ?? null,
    setItem: (key, val) => data.set(String(key), String(val)),
    removeItem: (key) => data.delete(String(key)),
    clear: () => data.clear(),
    get length() {
      return data.size
    },
    key: (i) => [...data.keys()][i] ?? null,
  }
}
const mountPoint = document.getElementById('lab')
const host = {
  modules: {
    ...window.labModules,
    react: React,
    'react/jsx-runtime': jsx,
    'react-dom/client': { createRoot },
    'react-dom': { flushSync },
  },
  globals: {
    React,
    $,
    all,
    click,
    type,
    pseudo,
    until,
    css: (s) => getComputedStyle($(s)),
    text: (s) => $(s).textContent.trim(),
    localStorage: memory(),
    sessionStorage: memory(),
  },
  async prepare(input, env) {
    const { runner, code, fixture } = input
    const html = runner === 'html' || runner === 'tailwind' ? code : fixture || ''
    const tw = ['tailwind', 'react', 'mern'].includes(runner)
    style(
      'body{font:15px/1.55 system-ui;color:#1c273b;background:#fff}body:has(#lab){margin:0}#lab{padding:16px}img{max-width:100%}button{cursor:pointer}',
    )
    if (!tw)
      style(
        'button,input,select{font:inherit;padding:6px 10px}button{border:1px solid #b7c9e2;border-radius:6px;background:#edf4ff}button:hover{background:#deebff}',
      )
    if (runner === 'css') style(code)
    mountPoint.innerHTML = html
    if (tw) {
      const theme = all('style[type="text/tailwindcss"]')
        .map((s) => s.textContent)
        .join('\n')
      const compiler = await compile(base + '\n' + theme)
      const sheet = style('')
      const refresh = () => {
        const utilities = all('#lab [class]').flatMap((el) => [...el.classList])
        sheet.textContent = compiler.build(utilities)
      }
      refresh()
      new MutationObserver(refresh).observe(mountPoint, {
        attributes: true,
        attributeFilter: ['class'],
        subtree: true,
        childList: true,
      })
    }
    if (['html', 'tailwind'].includes(runner)) {
      window.__loopBudget = env.__loopBudget
      for (const el of all('#lab *')) {
        for (const attr of el.getAttributeNames()) {
          if (attr.startsWith('on') && attr in el) el.setAttribute(attr, budgeted(el.getAttribute(attr)))
        }
      }
      for (const script of all('#lab script:not([src])')) {
        const kind = script.type.trim().toLowerCase()
        if (!['', 'text/javascript', 'application/javascript', 'module'].includes(kind)) continue
        const node = document.createElement('script')
        if (kind === 'module') node.type = kind
        node.textContent = budgeted(script.textContent, kind === 'module' ? 'module' : 'script')
        script.replaceWith(node)
      }
    }
  },
  async mount(input, env) {
    if (input.runner === 'react' || input.runner === 'mern') {
      if (input.runner === 'mern') {
        const { send, openStream } = env.require('lab:http')
        env.http = (method, path, body, headers) => send(env.api.app, { method, path, body, headers })
        env.stream = (path, headers) => openStream(env.api.app, { method: 'GET', path, headers })
      }
      const root = createRoot(mountPoint, {
        onUncaughtError: (e) => {
          window.dispatchEvent(new ErrorEvent('error', { error: e }))
        },
      })
      const App = env.api.default
      env.render = async (props = {}) => {
        flushSync(() => root.render(React.createElement(App, props)))
        await delay(20)
      }
      env.unmount = () => root.unmount()
      await env.render()
    }
    // Allow layout, effects and style mutation observers to settle.
    await delay(12)
  },
}
document.addEventListener('submit', (e) => e.preventDefault())
document.addEventListener('click', (e) => {
  if (e.target.closest?.('a[href]')) e.preventDefault()
})
window.runLab = (input, post) => execute(input, post, host)
