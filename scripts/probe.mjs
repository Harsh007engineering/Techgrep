import { runtimePage } from './runtime-page.mjs'
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve('.cache/pw')
const browser = await chromium.launch()
try {
  const issues = []
  const page = await runtimePage(browser, issues)
  const cases = [
    ['html', '<button>Run</button>', "text('button')==='Run'"],
    ['css', 'p {padding:17px}', "css('p').padding==='17px'", '<p>Test</p>'],
    [
      'tailwind',
      '<style type="text/tailwindcss">@theme {--spacing-gap: 29px;}</style><div class="p-gap lg:grid">Grid</div>',
      "css('#lab div').padding==='29px'",
    ],
    ['js', 'export const sum = (a,b)=>a+b', 'api.sum(1,3)===4'],
    ['dom', 'document.querySelector("p").textContent="Hi"', "text('p')==='Hi'", '<p></p>'],
    [
      'react',
      'export default function App(){const [n,set]=React.useState(0);return <button className="p-4" onClick={()=>set(n+1)}>{n}</button>}',
      "(await click('button'),eq(text('button'),'1')&&eq(css('button').padding,'16px'))",
    ],
    [
      'node',
      'import { Readable } from "node:stream"; export const read=()=>Readable.from(["a","b"]).toArray()',
      "eq(await api.read(),['a','b'])",
    ],
    [
      'express',
      `import express from 'express'
const app=express()
app.use(express.json())
app.post('/echo/:id',async (req,res)=>res.status(201).json({id:req.params.id,msg:req.body.msg}))
app.get('/oops',async()=>{throw Error('test')})
app.use((err,req,res,next)=>res.status(418).json({msg:err.message}))
export default app`,
      `await (async()=>{const x=await http('POST','/echo/5',{msg:'hello'});console.log(x);return eq(x.status,201)&&eq(x.body,{id:'5',msg:'hello'})&&eq((await http('GET','/oops')).status,418)})()`,
    ],
    [
      'mongo',
      `import {aggregate} from "mingo";export const x=aggregate([{n:1},{n:2}],[{$group:{_id:null,total:{$sum:'$n'}}}])`,
      'eq(api.x,[{_id:null,total:3}])',
    ],
    [
      'mongo',
      `import mongoose from 'mongoose';const Order=mongoose.model('Order', new mongoose.Schema({n:{type:Number,min:1}}));export const ok=!new Order({n:2}).validateSync() && !!new Order({n:-1}).validateSync()`,
      'api.ok',
    ],
    [
      'auth',
      `import {SignJWT,jwtVerify} from 'jose';export const sign=async()=>{console.log(isSecureContext,!!crypto.subtle);const k=crypto.getRandomValues(new Uint8Array(32));const s=await new SignJWT({a:5}).setProtectedHeader({alg:'HS256'}).sign(k);return (await jwtVerify(s,k)).payload.a}`,
      'eq(await api.sign(),5)',
    ],
    ['yaml', 'name: test', 'api.name==="test"'],
    [
      'git',
      'git switch -c feature\nwrite note.md Done\ngit add .\ngit commit -m Done',
      `api.head==='feature'&&api.refs.feature!==api.refs.main&&api.tree['note.md']==='Done'`,
    ],
    [
      'docker',
      `services:
  web:
    build: .
    depends_on:
      mongo:
        condition: service_healthy
  mongo:
    image: mongo:8
    healthcheck:
      test: [CMD,mongosh]
`,
      `compose(api,{ready:false}).status==='waiting'&&compose(api).status==='running'`,
    ],
    [
      'mern',
      `import express from 'express'
import {send} from 'lab:http'
import {find} from 'mingo'
export const app=express()
app.get('/books',(req,res)=>res.json(find([{n:'HTML'},{n:'React'}],{n:'React'}).all()))
export default function App(){
  const [title,set]=React.useState('Loading')
  React.useEffect(()=>{send(app,{method:'GET',path:'/books'}).then(r=>set(r.body[0].n))},[])
  return <h1 className="p-2">{title}</h1>
}`,
      `eq(text('h1'),'React')&&eq(css('h1').padding,'8px')&&eq((await http('GET','/books')).body,[{n:'React'}])`,
    ],
  ]
  let failed = 0
  for (const test of cases) {
    const report = await page.evaluate(async ([runner, code, condition, fixture]) => {
      const { run } = await import('/adapter.js')
      return run({
        lesson: { runner, preset: {}, checks: [{ name: runner, run: 'return ' + condition }], fixture },
        mode: 'test',
        code,
        container: document.body,
      })
    }, test)
    if (!report.results[0]?.pass || report.error) {
      failed++
      console.log(test[0], report)
    } else console.log('PASS', test[0])
  }
  for (const [runner, code] of [
    ['js', 'let n=0; while(n<3000000)n++'],
    ['html', '<p>Guard</p><script>for(let i=0;i<3000000;i++){}</script>'],
    ['node', 'for(let i=0;i<2500;i++) for(let j=0;j<1000;j++){}'],
  ]) {
    const report = await page.evaluate(
      async ([runner, code]) => {
        const { run } = await import('/adapter.js')
        return run({
          lesson: { runner, preset: {}, checks: [{ name: 'loop', run: 'return true' }] },
          mode: 'test',
          code,
          container: document.body,
        })
      },
      [runner, code],
    )
    assert.match(report.error || '', /Loop limit exceeded/, runner + ' budget')
    console.log('PASS', runner, 'loop guard')
  }
  assert.deepEqual(issues, [])
  assert.equal(failed, 0)
  console.log(cases.length + ' runtime probes and 3 loop guard checks passed.')
} finally {
  await browser.close()
}
