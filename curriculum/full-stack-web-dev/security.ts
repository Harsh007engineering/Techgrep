import { lesson, scenario as s } from './author'

export const security = [
  lesson({
    day: 69,
    title: 'Repair legacy password storage',
    style: 'Attack & patch',
    runner: 'node',
    xray: 'http',
    preset: { method: 'POST', auth: 'guest', handshake: true },
    brief:
      'A legacy sign-in adapter stores a password alongside a user id. Replace that adapter with the existing bcrypt library and use only the supplied fictional test strings.',
    goal: 'Return {id, hash} from enroll(id, password) using async bcrypt with an independent salt and cost 10. Verify with bcrypt.compare. Reject enrollment beyond 72 UTF-8 bytes with RangeError and return false for an oversized candidate.',
    experiment:
      'Set identity to guest and send the request. Identify where sign-in must establish an identity before a protected route can proceed.',
    predict: [
      'Two people choose the same password. What should independent salted hashes look like?',
      'Identical for easier lookup',
      'Different, while both verify the correct input',
      1,
      'The library generates a new salt on each hash. Compare uses the stored record to evaluate the candidate with that same salt and cost.',
    ],
    under: [
      'A password verifier checks a candidate without storing the original. This legacy exercise uses bcrypt’s async API and accounts for its 72-byte input limit. For new systems evaluate Argon2id against current guidance.',
      'Compare encoded byte length with character count on non-ASCII text. Never log real passwords or use a personal password in a learning environment. A login comparison should return a boolean.',
      'Use established libraries, benchmark cost on production hardware and plan upgrades when users sign in. Password hashing is one layer alongside rate limits, reset policies and additional authentication factors.',
    ],
    hints: [
      'Which output does login actually need to retain?',
      'Use Buffer.byteLength(password, "utf8") for the limit and await bcrypt.hash(password, 10). Verify against the stored hash with bcrypt.compare.',
      'A numeric cost asks bcrypt to generate a salt. Returning only id and hash avoids carrying plaintext into downstream storage. Both paths enforce the byte boundary.',
    ],
    starter: `import bcrypt from 'bcryptjs'
import {Buffer} from 'node:buffer'
export async function enroll(id, password) {
  return {id, password}
}
export async function matches(record, candidate) {
  return record.password === candidate
}`,
    solution: [
      [
        '  return {id, password}',
        `  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new RangeError('Password exceeds legacy byte limit')
  }
  const hash = await bcrypt.hash(password, 10)
  return {id, hash}`,
      ],
      [
        '  return record.password === candidate',
        `  if (Buffer.byteLength(candidate, 'utf8') > 72) return false
  return bcrypt.compare(candidate, record.hash)`,
      ],
    ],
    example: `const p='fictional-sample-01';const r=await api.enroll(7,p);return {fields:Object.keys(r),matches:await api.matches(r,p)}`,
    checks: [
      s(
        'Stored records have a bcrypt verifier and no plaintext field',
        `const b=require('bcryptjs');const p='sample-only-A7';const r=await api.enroll(3,p);return eq(Object.keys(r).sort(),['hash','id'])&&r.id===3&&b.getRounds(r.hash)===10&&await b.compare(p,r.hash)`,
      ),
      s(
        'Repeated enrollment creates distinct salts and valid comparisons',
        `const p='demo-value-123';const a=await api.enroll(1,p),b=await api.enroll(2,p);return a.hash!==b.hash&&await api.matches(a,p)&&!(await api.matches(a,'unrelated-example'))`,
      ),
      s(
        'The byte limit applies to multibyte input on both paths',
        `const p='é'.repeat(37);try{await api.enroll(9,p);return false}catch(e){if(!(e instanceof RangeError))return false}const r=await api.enroll(1,'é'.repeat(36));return (await api.matches(r,p))===false`,
      ),
    ],
  }),
  lesson({
    day: 70,
    title: 'Rotate refresh cookies on every use',
    style: 'Attack & patch',
    runner: 'auth',
    xray: 'http',
    preset: { auth: 'expired', handshake: true },
    request: { method: 'POST', path: '/session', body: {} },
    brief:
      'The authentication service issues long-lived access tokens and reuses the same refresh credential. The simulated sign-in route already represents a verified user.',
    goal: 'Use jose to sign a 5-minute JWT for user u7. Issue a fresh opaque refresh cookie on session creation and rotation, scoped to /refresh with HttpOnly, Secure and SameSite=Strict. Consume it once, reject missing or expired values with 401 and revoke this session family on reuse.',
    experiment:
      'Choose an expired identity and send. Switch to cookie, toggle Include cookies and retry. Compare what the browser sends with what the server accepts.',
    predict: [
      'Does HttpOnly stop the browser sending a cookie with eligible requests?',
      'No, it restricts script access to the cookie',
      'Yes, the application must read and attach it',
      0,
      'The browser can attach an eligible cookie even though document.cookie cannot read it. Cookie scope, transport, same-site rules and request credentials still matter.',
    ],
    under: [
      'The short-lived access token identifies the subject. A separate random refresh handle points to a server-side session. Rotation consumes that handle and replaces it. This exercise models one family with a fixed lifetime.',
      'Compare the Set-Cookie attributes and access-token expiry after two requests. Use the lab’s Cookie request header to pass only the refresh name and value. A second use of a retired handle should close its family.',
      'Use an atomic consume-and-replace operation, revocation tracking, managed keys, audience and issuer checks, and a CSRF defense appropriate to the deployment. The per-run key and verified-user fixture exist only inside this local lab.',
    ],
    hints: [
      'Track active and spent handles separately. Closing one family should prevent later use of the replacement too.',
      'Create a UUID for each issue. In the refresh route check missing, spent, active and expiry cases before issuing. Use setIssuedAt, setExpirationTime("5m") and res.cookie options.',
      'Mark the current handle spent before awaiting signing. A repeated handle revokes the family, while an unknown value only returns 401. The JWT is returned in the body and the refresh handle stays in its cookie.',
    ],
    starter: `import express from 'express'
import { SignJWT, jwtVerify } from 'jose'
const app = express()
const key = crypto.getRandomValues(new Uint8Array(32))
export const family = {current:null, spent:new Set(), expires:0}
export const verify = token => jwtVerify(token, key, {
  algorithms:['HS256'], issuer:'techgrep-lab', audience:'reader'
})
async function issue(res) {
  family.current = 'same-example-value'
  const token = await new SignJWT({})
    .setProtectedHeader({alg:'HS256'})
    .setSubject('u7').setIssuer('techgrep-lab').setAudience('reader')
    .setIssuedAt().setExpirationTime('1d').sign(key)
  res.cookie('refresh', family.current)
  res.json({access:token})
}
app.post('/session', async (req,res) => {
  family.spent.clear()
  family.expires = Date.now() + 86400000
  await issue(res)
})
app.post('/refresh', async (req,res) => {
  const pair = (req.get('cookie') || '').split(';')
    .map(x => x.trim()).find(x => x.startsWith('refresh='))
  const handle = pair?.slice(8)
  if (handle !== family.current) return res.sendStatus(401)
  await issue(res)
})
export default app`,
    solution: [
      ["family.current = 'same-example-value'", 'family.current = crypto.randomUUID()'],
      ["setExpirationTime('1d')", "setExpirationTime('5m')"],
      [
        "  res.cookie('refresh', family.current)",
        `  res.cookie('refresh', family.current, {
    path:'/refresh', httpOnly:true, secure:true, sameSite:'strict',
    maxAge:Math.max(0, family.expires - Date.now())
  })`,
      ],
      [
        '  if (handle !== family.current) return res.sendStatus(401)',
        `  if (!handle) return res.sendStatus(401)
  if (family.spent.has(handle)) {
    family.current = null
    return res.sendStatus(401)
  }
  if (handle !== family.current || Date.now() >= family.expires) {
    return res.sendStatus(401)
  }
  family.spent.add(handle)
  family.current = null`,
      ],
    ],
    checks: [
      s(
        'Verified access claims expire in 300 seconds',
        `const r=await http('POST','/session',{});const {payload}=await api.verify(r.body.access);return payload.sub==='u7'&&eq(payload.exp-payload.iat,300)&&eq(Object.keys(r.body),['access'])`,
      ),
      s(
        'Refresh is a secure, scoped HttpOnly cookie',
        `const r=await http('POST','/session',{});const attrs=String(r.headers['set-cookie']).toLowerCase().split('; ');return ['httponly','secure','samesite=strict','path=/refresh'].every(attr=>attrs.includes(attr))`,
      ),
      s(
        'Each rotation replaces the handle and reuse closes the family',
        `const a=await http('POST','/session',{});const cookie=r=>String(r.headers['set-cookie']).split(';')[0];const rotate=r=>http('POST','/refresh',{}, {cookie:cookie(r)});const b=await rotate(a);const reuse=await rotate(a);const revoked=await rotate(b);return b.status===200&&cookie(a)!==cookie(b)&&reuse.status===401&&revoked.status===401`,
      ),
      s(
        'Missing and expired handles cannot mint a token',
        `const r=await http('POST','/session',{});api.family.expires=Date.now()-5;return (await http('POST','/refresh',{})).status===401&&(await http('POST','/refresh',{}, {cookie:String(r.headers['set-cookie']).split(';')[0]})).status===401`,
      ),
    ],
  }),
  lesson({
    day: 71,
    title: 'Enforce object ownership and roles',
    style: 'Attack & patch',
    runner: 'express',
    xray: 'http',
    preset: { auth: 'reader' },
    request: {
      method: 'POST',
      path: '/documents/read',
      headers: { 'x-demo-user': 'lee' },
      body: { id: 'a' },
    },
    brief:
      'An audit found that sign-in alone lets staff see another team’s records. The document filter also accepts structured input where a scalar id is required.',
    goal: 'Require a fixture identity on every route (401). Accept only {id:string} for POST /documents/read (400 otherwise). Scope reads by team to prevent IDOR (404 for missing or foreign). Require editor for DELETE /documents/:id (403 otherwise) and delete only within that team.',
    experiment:
      'Send a POST as reader and then editor. Locate the role decision. A permitted role must still pass a separate resource ownership check.',
    predict: [
      'Does a valid signed-in identity establish permission to every document id?',
      'Yes, authentication establishes all permissions',
      'No, the resource must also belong to an allowed scope',
      1,
      'Identity tells the service who is calling. Role and resource checks answer separate questions about what that identity may do and where.',
    ],
    under: [
      'IDOR occurs when access is based on a supplied object identifier without a corresponding resource authorization check. A strict scalar contract also keeps untrusted query structure out of a NoSQL predicate.',
      'Run the same read under two fictional identities. Compare foreign and absent responses. Send a wrong-shaped id and verify validation stops it before database access. x-demo-user selects a trusted test fixture only.',
      'Derive the tenant and permissions from authenticated server state, never a caller-chosen identity header in a real deployment. Apply the tenant constraint to reads, updates and deletes.',
    ],
    hints: [
      'There are three independent gates. Who is this, may they perform this action, and is the resource in scope?',
      'Select the actor from the provided map, validate a strict scalar id with Zod and build {id, team:actor.team}. Check role before trying to remove a row.',
      'The query predicate is built from a validated id and a trusted fixture team. Returning 404 for foreign records avoids revealing their existence. No failed guard mutates storage.',
    ],
    starter: `import express from 'express'
import {find} from 'mingo'
import {z} from 'zod'
const app = express()
app.use(express.json())
const users = new Map([
  ['lee',{team:1,role:'reader'}],
  ['ari',{team:1,role:'editor'}],
  ['bo',{team:2,role:'editor'}]
])
export const docs = [{id:'a',team:1},{id:'b',team:2}]
app.use((req,res,next) => {
  req.actor = users.get(req.get('x-demo-user'))
  next()
})
app.post('/documents/read', (req,res) => {
  const doc = find(docs, {id:req.body.id}).next()
  if (!doc) return res.sendStatus(404)
  res.json(doc)
})
app.delete('/documents/:id', (req,res) => {
  const i = docs.findIndex(d => d.id === req.params.id)
  if (i < 0) return res.sendStatus(404)
  docs.splice(i,1)
  res.status(204).end()
})
export default app`,
    solution: [
      [
        '  next()',
        `  if (!req.actor) return res.sendStatus(401)
  next()`,
      ],
      [
        '  const doc = find(docs, {id:req.body.id}).next()',
        `  const input = z.strictObject({id:z.string().min(1)}).safeParse(req.body)
  if (!input.success) return res.sendStatus(400)
  const doc = find(docs, {id:input.data.id, team:req.actor.team}).next()`,
      ],
      [
        '  const i = docs.findIndex(d => d.id === req.params.id)',
        `  if (req.actor.role !== 'editor') return res.sendStatus(403)
  const i = docs.findIndex(d =>
    d.id === req.params.id && d.team === req.actor.team
  )`,
      ],
    ],
    checks: [
      s(
        'Unknown identities cannot read records',
        `return eq((await http('POST','/documents/read',{id:'a'})).status,401)`,
      ),
      s(
        'Scalar ids are mandatory and caller-supplied filters are rejected',
        `for(const body of [{id:{value:'a'}},{id:['a']},{id:'a',team:1}]){const r=await http('POST','/documents/read',body,{'x-demo-user':'lee'});if(r.status!==400)return false}return true`,
      ),
      s(
        'A reader sees their own document only',
        `const get=id=>http('POST','/documents/read',{id},{'x-demo-user':'lee'});const a=await get('a');return eq(a.body,{id:'a',team:1})&&(await get('b')).status===404&&(await get('missing')).status===404`,
      ),
      s(
        'Role and team checks preserve unrelated records on delete',
        `const del=(user,id)=>http('DELETE','/documents/'+id,undefined,{'x-demo-user':user});return (await del('lee','a')).status===403&&(await del('ari','b')).status===404&&(await del('ari','a')).status===204&&eq(api.docs,[{id:'b',team:2}])`,
      ),
    ],
  }),
]
