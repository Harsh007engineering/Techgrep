import type { Lesson } from '../../src/types'

export const days69to76: Lesson[] = [
  {
    day: 69,
    title: 'Secure password hashing with bcrypt & salts',
    kind: 'Foundation',
    topics: ['Password hashing', 'Salts & work factor', 'bcryptjs async API', 'UTF-8 byte limits'],
    minutes: 25,
    overview:
      "When a database leaks, password storage decides whether an incident stays contained or compromises every user account across the web. In this foundation lesson, you will learn why plaintext and fast hashes fail, how salted slow hashing works under the hood, and how to replace a legacy password adapter using async bcrypt with a strict 72 UTF-8 byte boundary.",
    objectives: [
      'Explain the difference between plaintext, encryption, fast hashes, and slow password hashes.',
      'Describe how random per-password salts and bcrypt cost factors slow down offline attacks.',
      'Use async bcrypt.hash and bcrypt.compare safely without blocking the Node.js event loop.',
      'Enforce bcrypt\'s 72 UTF-8 byte limit using Buffer.byteLength on both enrollment and login.',
    ],
    prerequisites:
      'Basic familiarity with JavaScript async/await, Node.js modules, and HTTP POST requests from earlier phases.',
    sections: [
      {
        heading: 'Why plaintext and fast hashes fail',
        body: [
          "Storing a user's password as plaintext means anyone who reads a backup, log file, or SQL dump immediately owns every account. Because people reuse passwords across websites, a single leak turns into credential stuffing attacks elsewhere.",
          "Encryption does not solve this either. Encryption is two-way: given the secret key, anyone can decrypt the ciphertext back to the original password. Your login server never needs to know what a user's password is—it only needs to verify whether a candidate matches what was registered.",
          "A fast cryptographic hash like SHA-256 is one-way, yet still dangerous for passwords. Modern GPUs compute billions of SHA-256 hashes per second. Worse, if two users pick the same password without a salt, both rows store the exact same hash, letting attackers crack common words once via precomputed rainbow tables.",
        ],
        table: {
          columns: ['Approach', 'Reversible?', 'Speed', 'Safe for passwords?'],
          rows: [
            ['Plaintext string', 'Yes (already visible)', 'Instant', 'Never'],
            ['Encryption (AES)', 'Yes (with key)', 'Very fast', 'No—key leak exposes all'],
            ['Fast hash (SHA-256)', 'No', 'Billions/sec on GPU', 'No—too cheap to brute-force'],
            ['Slow salted hash (bcrypt)', 'No', 'Tuned milliseconds', 'Legacy-safe; prefer Argon2id for new apps'],
          ],
        },
      },
      {
        heading: 'Salts, cost factors, and what bcrypt stores',
        body: [
          "A salt is a fresh, random string generated for every single password before hashing. Even if two fictional users both pick 'demo-value-123', independent random salts guarantee their stored hashes look completely different. That defeats rainbow tables and hides which accounts share a password.",
          "A work factor (also called cost or rounds) makes the algorithm intentionally slow. In bcrypt, cost 10 runs 2^10 (1,024) key-expansion iterations, and cost 11 doubles that time. You tune the cost on real production hardware so legitimate logins take roughly 100–300 ms while offline cracking becomes prohibitively expensive.",
          "You do not need a separate database column for the salt. bcrypt packs the algorithm version, cost factor, 22-character base64-encoded salt, and 31-character hash into one self-contained string. For greenfield production systems, evaluate Argon2id because it is also memory-hard against GPU and ASIC attacks.",
        ],
        code: {
          label: 'Anatomy of a bcrypt hash string (fictional sample)',
          language: 'text',
          source: `$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
|  |  |                      |
|  |  +-- 22-char random salt (128 bits)
|  +----- cost factor 10 (2^10 = 1,024 iterations)
+-------- algorithm version ($2a / $2b)`,
          explanation:
            'When you call bcrypt.compare(candidate, storedHash), the library extracts the version, cost, and salt from storedHash, recomputes the hash of candidate with those exact settings, and compares the result using constant-time equality.',
        },
      },
      {
        heading: 'Using async bcryptjs safely in Node.js',
        body: [
          "Because password hashing is intentionally slow, synchronous calls like hashSync freeze the single-threaded Node.js event loop and stall every other user's HTTP request. Always prefer the async API with await so hashing does not block unrelated I/O.",
          "Passing a number like 10 as the second argument to bcrypt.hash(password, 10) instructs the library to generate a cryptographically random salt automatically. Returning only { id, hash } ensures plaintext never leaks into database records, caches, or logs.",
          "Never use personal passwords in local demos or commit real credentials to code. Use obviously fictional test strings, and remember that hashing is just one layer alongside rate limits (Day 73), password reset policies, and multi-factor authentication.",
        ],
        code: {
          label: 'Async hashing and verification with bcryptjs',
          language: 'js',
          source: `import bcrypt from 'bcryptjs'

const COST = 10
const sample = 'sample-only-A7'

const hashA = await bcrypt.hash(sample, COST)
const hashB = await bcrypt.hash(sample, COST)

console.log('same hash?', hashA === hashB)
console.log('rounds:', bcrypt.getRounds(hashA))
console.log('match:', await bcrypt.compare(sample, hashA))
console.log('wrong:', await bcrypt.compare('unrelated-example', hashA))`,
          explanation:
            'Each call to bcrypt.hash picks a fresh random salt, so hashA and hashB differ even though the input string is identical. Verification still returns true for the matching candidate and false otherwise.',
          output: `same hash? false
rounds: 10
match: true
wrong: false`,
        },
      },
      {
        heading: 'Watch out for bcrypt\'s 72 UTF-8 byte limit',
        body: [
          "Classic bcrypt silently truncates inputs after 72 bytes. If a user submits a 90-byte passphrase, bcrypt ignores everything past byte 72, meaning two different long passphrases with the same prefix unexpectedly pass comparison.",
          "Even trickier: JavaScript's string.length counts UTF-16 code units, not UTF-8 bytes. An ASCII character like 'a' takes 1 UTF-8 byte, whereas an accented character like 'é' takes 2 bytes, and an emoji can take 4 bytes. Calling 'é'.repeat(37) reports .length === 37, yet encodes to 74 UTF-8 bytes—already over the limit.",
          "Use Node's Buffer.byteLength(value, 'utf8') on both enrollment and login verification. Reject oversized enrollments explicitly with a RangeError so users know to shorten or change the password, and return false for oversized login candidates without leaking internal details.",
        ],
        points: [
          'Always measure Buffer.byteLength(input, \'utf8\') > 72 rather than input.length > 72.',
          'Reject oversized passwords on enrollment with RangeError so nothing is silently truncated.',
          'Return false (never throw an unhandled error) when an oversized candidate arrives at login.',
          'Plan periodic cost upgrades by checking bcrypt.getRounds(record.hash) after a valid login and rehashing when rounds < targetCost.',
        ],
      },
    ],
    workedExample: {
      title: 'Repair a legacy password storage adapter',
      scenario:
        "A legacy adapter stores { id, password } in memory and compares strings with ===. Replace both functions using async bcryptjs with cost 10 and strict 72 UTF-8 byte validation on fictional test strings only.",
      steps: [
        {
          label: 'Inspect the vulnerable starter',
          detail:
            'Both enroll and matches expose or compare raw plaintext. Neither generates a salt nor checks byte length.',
          code: `export async function enroll(id, password) {
  return { id, password }
}
export async function matches(record, candidate) {
  return record.password === candidate
}`,
          language: 'js',
        },
        {
          label: 'Guard enrollment with Buffer.byteLength',
          detail:
            'Import Buffer from node:buffer and throw a RangeError when the UTF-8 encoding exceeds 72 bytes, catching multibyte characters like accented letters.',
          code: `if (Buffer.byteLength(password, 'utf8') > 72) {
  throw new RangeError('Password exceeds legacy byte limit')
}`,
          language: 'js',
        },
        {
          label: 'Hash asynchronously and drop plaintext',
          detail:
            'Generate a salted cost-10 verifier and return only { id, hash } so downstream storage never receives the original password.',
          code: `const hash = await bcrypt.hash(password, 10)
return { id, hash }`,
          language: 'js',
        },
        {
          label: 'Guard and compare on login',
          detail:
            'Return false immediately if the candidate exceeds 72 UTF-8 bytes; otherwise delegate constant-time verification to bcrypt.compare.',
          code: `if (Buffer.byteLength(candidate, 'utf8') > 72) return false
return bcrypt.compare(candidate, record.hash)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete repaired password adapter',
        language: 'js',
        source: `import bcrypt from 'bcryptjs'
import { Buffer } from 'node:buffer'

export async function enroll(id, password) {
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new RangeError('Password exceeds legacy byte limit')
  }
  const hash = await bcrypt.hash(password, 10)
  return { id, hash }
}

export async function matches(record, candidate) {
  if (Buffer.byteLength(candidate, 'utf8') > 72) return false
  return bcrypt.compare(candidate, record.hash)
}`,
      },
      result:
        "enroll(7, 'fictional-sample-01') returns { id: 7, hash: '$2b$10$...' } with no password field, repeated calls produce unique hashes, 'é'.repeat(37) (74 bytes) throws RangeError on enroll and returns false on matches, while 'é'.repeat(36) (72 bytes) succeeds.",
    },
    mistakes: [
      {
        title: 'Using SHA-256 or MD5 for passwords',
        why: 'General-purpose hashes are engineered to be fast, allowing attackers with GPUs to guess billions of candidates per second.',
        wrong: `import crypto from 'node:crypto'
const hash = crypto.createHash('sha256').update(password).digest('hex')`,
        right: `import bcrypt from 'bcryptjs'
const hash = await bcrypt.hash(password, 10)`,
        language: 'js',
        fix: 'Use a slow, salted password-hashing function (bcrypt for legacy compatibility, or Argon2id for new systems).',
      },
      {
        title: 'Checking password.length instead of UTF-8 byte length',
        why: "Non-ASCII text takes 2–4 bytes per character in UTF-8, so 'é'.repeat(37).length is 37 while its byte length is 74.",
        wrong: `if (password.length > 72) {
  throw new RangeError('Too long')
}`,
        right: `if (Buffer.byteLength(password, 'utf8') > 72) {
  throw new RangeError('Password exceeds legacy byte limit')
}`,
        language: 'js',
        fix: "Always measure UTF-8 bytes with Buffer.byteLength(value, 'utf8') before passing input to bcrypt.",
      },
      {
        title: 'Saving or reusing a hardcoded global salt',
        why: 'A shared salt lets attackers crack every user who chose the same password in one pass and breaks bcrypt\'s uniqueness guarantee.',
        wrong: `const FIXED_SALT = '$2b$10$0000000000000000000000'
const hash = await bcrypt.hash(password, FIXED_SALT)`,
        right: `const hash = await bcrypt.hash(password, 10)`,
        language: 'js',
        fix: 'Pass the numeric cost factor directly so bcrypt generates a fresh random salt per password.',
      },
    ],
    recap: [
      'Never store plaintext passwords or reversible encrypted copies; verification only needs a one-way verifier.',
      'Fast hashes like SHA-256 allow rapid brute-force cracking; use slow password-hashing functions (bcrypt here, Argon2id for new systems).',
      'Per-password random salts ensure identical passwords produce distinct hashes, embedded directly in the bcrypt output string.',
      'Always use async bcrypt.hash and bcrypt.compare in Node.js so slow hashing does not block the event loop.',
      "Enforce bcrypt's 72 UTF-8 byte limit using Buffer.byteLength on both enrollment (RangeError) and login (false).",
    ],
    tasks: [
      {
        title: 'Verify distinct salts on identical fictional inputs',
        prompt:
          "Write a short async script that enrolls two fictional users (id 1 and id 2) with the same password 'demo-value-123' and confirms their hashes differ while both verify true and an unrelated string returns false.",
        steps: [
          'Call enroll(1, p) and enroll(2, p) using the repaired adapter.',
          'Assert Object.keys(a).sort() equals ["hash", "id"] and no password property exists.',
          'Check a.hash !== b.hash and bcrypt.getRounds(a.hash) === 10.',
          "Confirm matches(a, p) is true and matches(a, 'unrelated-example') is false.",
        ],
        expected:
          'Console prints { distinct: true, rounds: 10, right: true, wrong: false } with no plaintext stored.',
        reference: {
          label: 'Salt uniqueness verification check',
          language: 'js',
          source: `import bcrypt from 'bcryptjs'
import { enroll, matches } from './passwordAdapter.js'

const sample = 'demo-value-123'
const a = await enroll(1, sample)
const b = await enroll(2, sample)

console.log({
  fields: Object.keys(a).sort(),
  distinct: a.hash !== b.hash,
  rounds: bcrypt.getRounds(a.hash),
  right: await matches(a, sample),
  wrong: await matches(a, 'unrelated-example'),
})`,
          note: 'Always run experiments with obviously fictional strings—never enter or log a real password.',
        },
      },
      {
        title: 'Test the multibyte boundary at 72 vs 74 bytes',
        prompt:
          "Write a quick check proving 'é'.repeat(36) is accepted while 'é'.repeat(37) throws RangeError during enrollment and returns false during matching.",
        steps: [
          "Compute Buffer.byteLength('é'.repeat(36), 'utf8') and confirm it equals 72.",
          "Enroll id 1 with 'é'.repeat(36) and save the returned record.",
          "Try enrolling id 9 with 'é'.repeat(37) inside try/catch and confirm RangeError.",
          "Call matches(record, 'é'.repeat(37)) and confirm it resolves to false.",
        ],
        expected:
          'The 72-byte input enrolls cleanly; the 74-byte input throws RangeError on enroll and returns false on matches.',
        reference: {
          label: 'Multibyte UTF-8 boundary test',
          language: 'js',
          source: `import { Buffer } from 'node:buffer'
import { enroll, matches } from './passwordAdapter.js'

const exact72 = 'é'.repeat(36)
const over74 = 'é'.repeat(37)
console.log('bytes:', Buffer.byteLength(exact72, 'utf8'), Buffer.byteLength(over74, 'utf8'))

const record = await enroll(1, exact72)
let threwRangeError = false
try {
  await enroll(9, over74)
} catch (err) {
  threwRangeError = err instanceof RangeError
}
console.log({ threwRangeError, overMatches: await matches(record, over74) })`,
          note: 'In production apps with long passphrases, prefer Argon2id so users are not restricted to 72 bytes.',
        },
      },
    ],
    questions: [
      {
        question: 'Two users register with the exact same fictional password. What should independent salted bcrypt hashes look like?',
        options: [
          'Identical strings so the database can index them quickly',
          'Different strings, while bcrypt.compare returns true for both',
          'The same prefix followed by the user id appended at the end',
          'Encrypted strings that your login handler decrypts before comparing',
        ],
        correct: 1,
        explanation:
          'bcrypt generates a fresh random salt per hash and embeds it inside the returned string. Identical inputs therefore yield completely different hashes, yet bcrypt.compare reads the embedded salt to verify each one accurately.',
      },
      {
        question: "Why does 'é'.repeat(37) fail bcrypt's limit even though its JavaScript .length is 37?",
        options: [
          'JavaScript doubles every string length inside async functions',
          'bcrypt only accepts ASCII characters and bans Unicode letters',
          "Each 'é' encodes to 2 UTF-8 bytes, making the input 74 bytes long",
          'Node.js pads every password to a multiple of 64 bytes',
        ],
        correct: 2,
        explanation:
          "JavaScript's .length counts UTF-16 code units, whereas bcrypt operates on UTF-8 bytes and truncates beyond 72 bytes. Thirty-seven 'é' characters take 74 UTF-8 bytes, so Buffer.byteLength(password, 'utf8') is required.",
      },
      {
        question: 'Which statement best describes password hashing guidance for a brand-new production system?',
        options: [
          'Use SHA-256 without a salt because modern CPUs verify it quickly',
          'Use bcrypt with cost 4 so login stays under 1 millisecond',
          'Use reversible AES encryption with a hardcoded key in source code',
          'Evaluate Argon2id against current guidance, benchmark cost, and layer rate limits',
        ],
        correct: 3,
        explanation:
          'bcrypt is important for repairing legacy systems, but new deployments should evaluate memory-hard Argon2id, tune cost on real hardware, and combine hashing with rate limiting, MFA, and safe reset flows.',
      },
    ],
    nextPreview:
      'Now that you can verify passwords safely at sign-in, Day 70 explores how to keep users logged in using short-lived JWT access tokens and rotating HttpOnly refresh cookies.',
    xray: 'http',
    xrayNote:
      'Open the HTTP x-ray and send a POST request as guest. Sign-in is the gate that verifies a credential and establishes identity before any protected route can run.',
  },
  {
    day: 70,
    title: 'JWTs & rotating HttpOnly refresh cookies',
    kind: 'Concept',
    topics: ['Access JWTs with jose', 'Opaque refresh tokens', 'HttpOnly cookie flags', 'Token rotation & reuse'],
    minutes: 28,
    overview:
      "After verifying a password, your server needs a safe way to remember who the user is across requests. Storing one long-lived token everywhere makes theft devastating. In this lesson, you will pair a 5-minute signed JWT access token (built with jose) with a rotating, single-use opaque refresh handle inside a hardened HttpOnly cookie.",
    objectives: [
      'Construct and verify short-lived access JWTs with sub, iss, aud, iat, and exp claims using jose.',
      'Configure refresh cookies with HttpOnly, Secure, SameSite=Strict, and Path=/refresh.',
      'Implement one-time refresh token rotation and revoke the whole session family on token reuse.',
      'Distinguish classroom simplifications (in-memory family, local key) from production session architecture.',
    ],
    prerequisites:
      'Day 69 (password hashing and sign-in verification) plus basic knowledge of HTTP headers and Express routes.',
    sections: [
      {
        heading: 'Short-lived access JWTs with standard claims',
        body: [
          "A JSON Web Token (JWT) has three Base64URL-encoded parts separated by dots: header, payload, and signature. Because the payload is only encoded—not encrypted—anyone holding a JWT can read its claims, so never put secrets or passwords inside it. The signature simply proves the token was minted by a holder of the signing key and has not been altered.",
          "Access tokens should expire quickly (for example, 5 minutes, or 300 seconds) so a leaked token has a small blast window. Always set and verify standard claims: sub (subject/user id), iss (issuer—who minted it), aud (audience—which service may accept it), iat (issued at), and exp (expiration).",
          "In JavaScript, jose is a modern, well-maintained library built on Web Crypto. Passing algorithms: ['HS256'], issuer, and audience to jwtVerify stops attackers from swapping algorithms or replaying a token intended for a different service.",
        ],
        code: {
          label: 'Signing and verifying a 5-minute JWT with jose',
          language: 'js',
          source: `import { SignJWT, jwtVerify } from 'jose'

const key = crypto.getRandomValues(new Uint8Array(32))

const token = await new SignJWT({})
  .setProtectedHeader({ alg: 'HS256' })
  .setSubject('u7')
  .setIssuer('techgrep-lab')
  .setAudience('reader')
  .setIssuedAt()
  .setExpirationTime('5m')
  .sign(key)

const { payload } = await jwtVerify(token, key, {
  algorithms: ['HS256'],
  issuer: 'techgrep-lab',
  audience: 'reader',
})
console.log(payload.sub, payload.exp - payload.iat)`,
          explanation:
            'setExpirationTime("5m") makes payload.exp exactly 300 seconds after payload.iat. In production, load signing keys from a secrets manager or KMS and prefer rotating asymmetric keys (such as EdDSA or RS256) when multiple services verify tokens.',
          output: `u7 300`,
        },
      },
      {
        heading: 'Opaque refresh cookies and browser security flags',
        body: [
          "If access tokens expire every 5 minutes, users would constantly log back in unless you also issue a refresh credential. Unlike the JWT, a refresh token should be an opaque random handle—such as crypto.randomUUID()—that carries zero user data itself and merely points to a server-side session record.",
          "Store that refresh handle in a cookie instead of localStorage so JavaScript running on the page cannot steal it during a cross-site scripting (XSS) attack. Each cookie attribute narrows the attack surface in a distinct way.",
          "Note one common misconception: HttpOnly does NOT stop the browser from sending the cookie on matching requests. It only hides the cookie from document.cookie scripts; the browser still attaches it automatically when the URL, scheme, path, and SameSite rules match.",
        ],
        table: {
          columns: ['Cookie attribute', 'What it enforces', 'Why it matters'],
          rows: [
            ['HttpOnly', 'Blocks JavaScript access via document.cookie', 'Limits XSS theft of the refresh handle'],
            ['Secure', 'Browser sends cookie over HTTPS only', 'Prevents plaintext interception on public networks'],
            ['SameSite=Strict', 'Withholds cookie on cross-site requests', 'Strongly reduces CSRF risk on refresh'],
            ['Path=/refresh', 'Only attaches cookie to /refresh requests', 'Avoids leaking the refresh handle on every API call'],
            ['maxAge', 'Bounds browser cookie lifetime to session expiry', 'Clears stale handles promptly'],
          ],
        },
      },
      {
        heading: 'One-time rotation and session family revocation',
        body: [
          "A static refresh token that works repeatedly gives an attacker silent access until it expires. Rotation fixes that: every time POST /refresh succeeds, the server marks the presented handle as spent, clears it as the active handle, mints a brand-new UUID, and returns a fresh access JWT plus the new Set-Cookie header.",
          "Even more importantly, track a set of spent handles for each session family. If someone presents an already-spent handle, that is a strong signal the cookie was stolen and replayed by either an attacker or the legitimate user after theft. Respond with 401 and revoke the entire session family by clearing family.current—forcing both parties to re-authenticate.",
          "Order of operations matters during async work. Mark the current handle spent and set family.current = null BEFORE awaiting SignJWT(...).sign(key). That closes a race window where two concurrent refresh requests could both pass validation before either finishes signing.",
        ],
        code: {
          label: 'State transitions inside one session family',
          language: 'text',
          source: `POST /session  ->  current = UUID-1, spent = {},       returns JWT-1 + Cookie(UUID-1)
POST /refresh  ->  (UUID-1) valid -> spent={UUID-1}, current=UUID-2, returns JWT-2 + Cookie(UUID-2)
POST /refresh  ->  (UUID-1) REUSED! -> revoke family (current = null) -> 401
POST /refresh  ->  (UUID-2) family revoked! -> 401`,
          explanation:
            'An unknown random string returns 401 without disrupting a legitimate session. Only reuse of a previously issued spent handle triggers family-wide revocation.',
        },
      },
      {
        heading: 'Classroom lab vs. production session systems',
        body: [
          "In a single-process learning lab, storing family in memory and generating an ephemeral key at startup keeps the focus strictly on token mechanics. In real deployments, multiple server replicas share traffic and restart frequently.",
          "Production refresh flows store session rows in a durable shared store (such as Postgres or Redis) and perform consume-and-replace inside an atomic transaction or Lua script so concurrent requests cannot double-spend a handle. They also pair SameSite=Strict with explicit CSRF checks where cross-site flows exist, log security events without raw token values, and let users view or revoke active devices.",
        ],
        points: [
          'Return only { access: token } in the JSON body; keep the refresh handle exclusively in the cookie.',
          'Never skip expiry checks (Date.now() >= family.expires) even if the handle string matches.',
          'Treat unknown cookies with 401 only, so random noise cannot denial-of-service a real user.',
          'Keep signing keys outside code in a secrets manager or KMS and enforce algorithms explicitly on verify.',
        ],
      },
    ],
    workedExample: {
      title: 'Fix long-lived tokens and static refresh cookies',
      scenario:
        "An Express auth service issues 1-day JWTs, reuses a fixed refresh string 'same-example-value', sets no cookie flags, and accepts old handles forever. Patch it so /session and /refresh rotate UUID handles inside a 5-minute JWT + hardened cookie flow.",
      steps: [
        {
          label: 'Generate an opaque handle and shorten the JWT',
          detail:
            'Replace the hardcoded refresh string with crypto.randomUUID() and change the JWT expiry from 1d to 5m (300 seconds).',
          code: `family.current = crypto.randomUUID()
const token = await new SignJWT({})
  .setProtectedHeader({ alg: 'HS256' })
  .setSubject('u7').setIssuer('techgrep-lab').setAudience('reader')
  .setIssuedAt().setExpirationTime('5m').sign(key)`,
          language: 'js',
        },
        {
          label: 'Lock down the refresh cookie attributes',
          detail:
            'Scope the cookie to /refresh and enable httpOnly, secure, sameSite: "strict", and remaining maxAge.',
          code: `res.cookie('refresh', family.current, {
  path: '/refresh',
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  maxAge: Math.max(0, family.expires - Date.now()),
})`,
          language: 'js',
        },
        {
          label: 'Check missing, reused, mismatched, and expired handles',
          detail:
            'Handle reuse revokes family.current so even the newer handle stops working. Missing, unknown, or expired handles simply return 401.',
          code: `if (!handle) return res.sendStatus(401)
if (family.spent.has(handle)) {
  family.current = null
  return res.sendStatus(401)
}
if (handle !== family.current || Date.now() >= family.expires) {
  return res.sendStatus(401)
}`,
          language: 'js',
        },
        {
          label: 'Consume the handle before awaiting signing',
          detail:
            'Record handle in family.spent and clear family.current before calling await issue(res) so concurrent requests cannot reuse it.',
          code: `family.spent.add(handle)
family.current = null
await issue(res)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete rotating refresh service',
        language: 'js',
        source: `import express from 'express'
import { SignJWT, jwtVerify } from 'jose'

const app = express()
const key = crypto.getRandomValues(new Uint8Array(32))
export const family = { current: null, spent: new Set(), expires: 0 }

export const verify = token => jwtVerify(token, key, {
  algorithms: ['HS256'], issuer: 'techgrep-lab', audience: 'reader',
})

async function issue(res) {
  family.current = crypto.randomUUID()
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject('u7').setIssuer('techgrep-lab').setAudience('reader')
    .setIssuedAt().setExpirationTime('5m').sign(key)
  res.cookie('refresh', family.current, {
    path: '/refresh',
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: Math.max(0, family.expires - Date.now()),
  })
  res.json({ access: token })
}

app.post('/session', async (req, res) => {
  family.spent.clear()
  family.expires = Date.now() + 86400000
  await issue(res)
})

app.post('/refresh', async (req, res) => {
  const pair = (req.get('cookie') || '').split(';')
    .map(x => x.trim()).find(x => x.startsWith('refresh='))
  const handle = pair?.slice(8)
  if (!handle) return res.sendStatus(401)
  if (family.spent.has(handle)) {
    family.current = null
    return res.sendStatus(401)
  }
  if (handle !== family.current || Date.now() >= family.expires) {
    return res.sendStatus(401)
  }
  family.spent.add(handle)
  family.current = null
  await issue(res)
})

export default app`,
      },
      result:
        'POST /session returns a 300-second JWT for u7 and sets a scoped HttpOnly Secure SameSite=Strict cookie. Rotating once yields a new UUID handle and 200; replaying the first handle returns 401 and invalidates the replacement handle too.',
    },
    mistakes: [
      {
        title: 'Omitting issuer, audience, or algorithms on jwtVerify',
        why: 'Accepting any signed JWT lets tokens issued by another app or with an unintended algorithm pass verification.',
        wrong: `const { payload } = await jwtVerify(token, key)`,
        right: `const { payload } = await jwtVerify(token, key, {
  algorithms: ['HS256'], issuer: 'techgrep-lab', audience: 'reader',
})`,
        language: 'js',
        fix: 'Always pin allowed algorithms, expected issuer, and expected audience during verification.',
      },
      {
        title: 'Leaving old refresh tokens valid or forgetting family revocation',
        why: 'If a stolen token keeps working—or if reusing it only returns 401 without closing the family—an attacker keeps silent access.',
        wrong: `if (handle !== family.current) return res.sendStatus(401)
await issue(res)`,
        right: `if (family.spent.has(handle)) {
  family.current = null
  return res.sendStatus(401)
}
if (handle !== family.current || Date.now() >= family.expires) {
  return res.sendStatus(401)
}
family.spent.add(handle)
family.current = null
await issue(res)`,
        language: 'js',
        fix: 'Consume each handle before awaiting signing, and clear the active family if a spent handle reappears.',
      },
      {
        title: 'Sending the refresh handle in JSON alongside the JWT',
        why: 'Returning a refresh token in JSON encourages frontend code to save it in localStorage, exposing it to any XSS script.',
        wrong: `res.json({ access: token, refresh: family.current })`,
        right: `res.cookie('refresh', family.current, {
  path: '/refresh', httpOnly: true, secure: true, sameSite: 'strict',
  maxAge: Math.max(0, family.expires - Date.now()),
})
res.json({ access: token })`,
        language: 'js',
        fix: 'Keep the refresh handle inside an HttpOnly cookie scoped to /refresh and return only the short-lived access JWT in JSON.',
      },
    ],
    recap: [
      'Pair short-lived access JWTs (5 minutes) with opaque random refresh handles rather than one long-lived token.',
      'Always set and validate sub, iss, aud, iat, exp, and allowed algorithms with jose.',
      'HttpOnly hides cookies from document.cookie scripts, yet browsers still send them automatically on matching requests.',
      'Combine HttpOnly, Secure, SameSite=Strict, Path=/refresh, and maxAge to shrink cookie exposure.',
      'Consume each refresh handle once before signing a replacement, and revoke the entire family if a spent handle is reused.',
    ],
    tasks: [
      {
        title: 'Trace a rotation and replay attack against /session and /refresh',
        prompt:
          'Write a quick fetch or test script against the lab app that creates a session, rotates once successfully, replays the first cookie, and confirms the second cookie is now revoked.',
        steps: [
          'Call POST /session and extract the first refresh name=value pair from Set-Cookie.',
          'Call POST /refresh with that first cookie and assert status 200 and a different cookie value.',
          'Replay the first cookie against POST /refresh and assert status 401.',
          'Call POST /refresh with the second cookie and assert status 401 (family revoked).',
        ],
        expected:
          'The first rotation succeeds with a fresh UUID cookie; both the replay and the follow-up call using the newer cookie return 401.',
        reference: {
          label: 'Rotation and reuse sequence check',
          language: 'js',
          source: `const pair = r => String(r.headers.get('set-cookie')).split(';')[0]
const a = await fetch('/session', { method: 'POST' })
const b = await fetch('/refresh', { method: 'POST', headers: { cookie: pair(a) } })
const reuse = await fetch('/refresh', { method: 'POST', headers: { cookie: pair(a) } })
const revoked = await fetch('/refresh', { method: 'POST', headers: { cookie: pair(b) } })
console.log({ rotateStatus: b.status, rotated: pair(a) !== pair(b), reuse: reuse.status, revoked: revoked.status })`,
          note: 'In production, ensure an atomic database transaction performs consume-and-replace across multiple servers.',
        },
      },
      {
        title: 'Inspect JWT claims without confusing encoding for encryption',
        prompt:
          'Decode the middle segment of a freshly minted access JWT using Base64URL and confirm it carries sub, iss, aud, iat, and exp with a 300-second lifetime.',
        steps: [
          'Split the access token on "." and take index 1 (the payload).',
          'Decode it with Buffer.from(segment, "base64url").toString("utf8") and JSON.parse.',
          'Print the parsed object and calculate payload.exp - payload.iat.',
          'Verify no password, cookie, or private secret appears in the payload.',
        ],
        expected:
          'Decoded payload shows { sub: "u7", iss: "techgrep-lab", aud: "reader", iat: ..., exp: ... } with exp - iat === 300.',
        reference: {
          label: 'Decoding the JWT payload segment',
          language: 'js',
          source: `const segment = accessToken.split('.')[1]
const payload = JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'))
console.log(payload, 'ttl:', payload.exp - payload.iat)`,
          note: 'Decoding never verifies authenticity! Always trust claims only after jwtVerify succeeds.',
        },
      },
    ],
    questions: [
      {
        question: 'Does the HttpOnly flag stop the browser from sending a refresh cookie on matching requests?',
        options: [
          'Yes—JavaScript must manually read the cookie and set an Authorization header',
          'No—it blocks document.cookie script access while the browser still attaches eligible cookies',
          'Yes—unless the server also sends Access-Control-Allow-Origin: *',
          'Only when the cookie is also given a Path=/refresh attribute',
        ],
        correct: 1,
        explanation:
          'HttpOnly prevents client-side scripts from reading the cookie via document.cookie, reducing XSS exfiltration. The browser still automatically attaches it to requests matching its domain, path, Secure, and SameSite rules.',
      },
      {
        question: 'Why should POST /refresh revoke the entire session family when a spent handle is presented?',
        options: [
          'Because UUID strings expire permanently after one HTTP request across all users',
          'To save memory in the Node.js event loop',
          'Because reuse of a rotated handle signals likely cookie theft, so both old and new handles must be invalidated',
          'Because JWTs cannot be signed twice for the same user id',
        ],
        correct: 2,
        explanation:
          'Under normal single-use rotation, a legitimate client only sends the latest handle. If an older spent handle shows up again, either an attacker replayed a stolen cookie or the victim used an old one after theft—revoking the family forces fresh sign-in.',
      },
      {
        question: 'Why does the refresh route clear family.current and record the spent handle BEFORE awaiting SignJWT.sign?',
        options: [
          'To avoid a race window where two concurrent requests spend the same handle before signing completes',
          'Because jose refuses to sign a JWT if family.current is non-null',
          'To shorten the JWT lifetime from 1 day to 5 minutes',
          'Because Express deletes cookies after the first await expression',
        ],
        correct: 0,
        explanation:
          'While Node.js awaits async signing, another incoming request can run. Marking the handle spent and clearing family.current synchronously beforehand prevents two parallel requests from both minting replacement tokens.',
      },
    ],
    nextPreview:
      'Knowing who the caller is (authentication) only solves half the puzzle. On Day 71, you will enforce roles, tenant ownership, and strict input validation to stop IDOR and query injection.',
    xray: 'http',
    xrayNote:
      'Try switching identity to expired and sending a request in the HTTP x-ray, then toggle cookie and Include cookies to compare what the browser sends against what the server accepts.',
  },
  {
    day: 71,
    title: 'Authorization, roles, ownership & preventing IDOR',
    kind: 'Concept',
    topics: ['401 vs 403 status codes', 'RBAC roles', 'Tenant ownership & IDOR', 'Zod input validation'],
    minutes: 26,
    overview:
      "A valid login cookie tells your server who is calling—never what they may touch. One of the most common real-world web vulnerabilities happens when an authenticated user swaps a document ID and reads another team's data. In this lesson, you will implement three independent security gates: authentication (401), role authorization (403), and tenant-scoped ownership with strict Zod validation (400 / 404).",
    objectives: [
      'Distinguish authentication (401 Unauthorized) from authorization (403 Forbidden).',
      'Explain Insecure Direct Object Reference (IDOR) and prevent it with server-side tenant checks.',
      'Return 404 for both missing and foreign-team records to avoid leaking record existence.',
      'Reject non-scalar object, array, and extra-property query inputs using z.strictObject before database lookup.',
    ],
    prerequisites:
      'Day 70 (identity verification concepts), Express middleware, and basic JSON request handling.',
    sections: [
      {
        heading: 'Three independent gates: identity, role, and scope',
        body: [
          "Security bugs multiply when developers collapse every check into a single 'is logged in' middleware. Every protected endpoint actually has to answer three separate questions in order.",
          "First, authentication asks: Who are you? If no verified identity exists, stop immediately with 401 Unauthorized. Second, role-based access control (RBAC) asks: May your role perform this action? If a 'reader' tries to delete a document, stop with 403 Forbidden.",
          "Third, resource ownership (or tenant scoping) asks: Does this specific record belong to your team? Even an 'editor' on Team 1 must never read or delete Team 2's document. Passing the role gate does not bypass the ownership gate.",
        ],
        table: {
          columns: ['Question', 'Gate type', 'HTTP status on failure', 'Example in lab'],
          rows: [
            ['Who is calling?', 'Authentication', '401 Unauthorized', 'No matching actor found'],
            ['Are inputs valid?', 'Schema validation', '400 Bad Request', '{ id: ["a"] } or extra team key'],
            ['May this role do this?', 'Role (RBAC)', '403 Forbidden', 'reader calls DELETE /documents/a'],
            ['Is this record in scope?', 'Ownership / tenant', '404 Not Found', 'ari (team 1) accesses doc b (team 2)'],
          ],
        },
      },
      {
        heading: 'What IDOR is—and why 404 beats 403 for foreign records',
        body: [
          "Insecure Direct Object Reference (IDOR) occurs when an endpoint looks up a record directly using a caller-supplied identifier—like { id: req.body.id } or /documents/:id—without checking whether the authenticated user belongs to that record's team or owns it.",
          "Using unguessable UUIDs slows down casual scraping, but it never replaces an authorization check; IDs routinely appear in URLs, support tickets, logs, or shared links. Always attach the trusted server-side scope (such as team: req.actor.team) directly to every read, update, and delete predicate.",
          "Notice what to return when a user in Team 1 asks for Team 2's document: return 404 Not Found—the exact same response as a document that does not exist. Returning 403 would confirm to an attacker that the foreign record ID is real (an existence oracle), leaking metadata across tenants.",
        ],
        code: {
          label: 'Scoping reads and deletes by trusted team',
          language: 'js',
          source: `// Read: query combines validated id + server-derived team
const doc = find(docs, { id: input.data.id, team: req.actor.team }).next()
if (!doc) return res.sendStatus(404)

// Delete: check role first, then match BOTH id and team
if (req.actor.role !== 'editor') return res.sendStatus(403)
const i = docs.findIndex(d => d.id === req.params.id && d.team === req.actor.team)
if (i < 0) return res.sendStatus(404)`,
          explanation:
            'Because both missing and cross-team lookups fail the combined predicate, foreign records behave identically to missing ones and no failed request mutates docs.',
        },
      },
      {
        heading: 'Blocking non-scalar inputs with Zod strictObject',
        body: [
          "In document databases and query libraries like mingo (which mimics MongoDB query syntax), passing an unvalidated object or array inside a filter predicate is dangerous. A caller sending { id: { $ne: '' } } or { id: ['a', 'b'] } can alter query logic—a class of bug known as NoSQL operator injection.",
          "Likewise, if an endpoint copies req.body directly or allows extra keys like { id: 'a', team: 2 }, a caller might try to override server-controlled fields (mass assignment). You want a strict scalar contract: only an object containing exactly one key, id, whose value is a non-empty string.",
          "Zod's z.strictObject({ id: z.string().min(1) }).safeParse(req.body) solves both problems in one line. It rejects nested objects like { id: { value: 'a' } }, arrays like { id: ['a'] }, empty strings, and unexpected properties like { id: 'a', team: 1 }—returning 400 before the database predicate ever runs.",
        ],
        code: {
          label: 'Testing strict Zod validation against bad payloads',
          language: 'js',
          source: `import { z } from 'zod'

const readSchema = z.strictObject({ id: z.string().min(1) })

const samples = [
  { id: 'a' },
  { id: { value: 'a' } },
  { id: ['a'] },
  { id: 'a', team: 1 },
]

for (const body of samples) {
  const result = readSchema.safeParse(body)
  console.log(JSON.stringify(body), '->', result.success)
}`,
          explanation:
            'Unlike z.object() (which silently strips unknown keys by default), z.strictObject() actively rejects unexpected fields like team: 1 with a validation failure.',
          output: `{"id":"a"} -> true
{"id":{"value":"a"}} -> false
{"id":["a"]} -> false
{"id":"a","team":1} -> false`,
        },
      },
      {
        heading: 'Classroom fixture vs. production identity',
        body: [
          "In the lab below, req.actor is resolved from an x-demo-user header pointing to a fictional Map of users: lee (team 1, reader), ari (team 1, editor), and bo (team 2, editor). That fixture lets you switch actors quickly while testing routes.",
          "In a real deployment, NEVER trust a caller-supplied identity or team header such as x-demo-user or x-team-id. Derive user id, role, and tenant exclusively from a verified server session or signed token (Days 69–70), and apply row-level tenant checks across every endpoint, background job, and export query.",
        ],
        points: [
          'Gate order matters: require req.actor (401) before running role checks (403) or data lookups (404).',
          'Never trust client-provided team, role, or ownerId fields during reads, updates, or deletes.',
          'Validate both path/query params and JSON bodies to ensure IDs are scalars before building database queries.',
        ],
      },
    ],
    workedExample: {
      title: 'Enforce authentication, RBAC, ownership, and scalar input checks',
      scenario:
        "An audit finds that POST /documents/read accepts arbitrary JSON objects and returns any team's document, while DELETE /documents/:id deletes any document regardless of identity, role, or team. Patch both routes without breaking legitimate reads or deletes.",
      steps: [
        {
          label: 'Require a known identity on every route',
          detail:
            'Stop unknown callers in the middleware immediately with 401 so unauthenticated traffic never reaches route handlers.',
          code: `app.use((req, res, next) => {
  req.actor = users.get(req.get('x-demo-user'))
  if (!req.actor) return res.sendStatus(401)
  next()
})`,
          language: 'js',
        },
        {
          label: 'Validate strictly with Zod before querying mingo',
          detail:
            'Accept only { id: non-empty string } with no extra properties; return 400 on failure.',
          code: `const input = z.strictObject({ id: z.string().min(1) }).safeParse(req.body)
if (!input.success) return res.sendStatus(400)`,
          language: 'js',
        },
        {
          label: 'Add server-derived team scope to reads',
          detail:
            'Combine the validated scalar id with req.actor.team inside the query predicate; missing or foreign documents return 404.',
          code: `const doc = find(docs, { id: input.data.id, team: req.actor.team }).next()
if (!doc) return res.sendStatus(404)
res.json(doc)`,
          language: 'js',
        },
        {
          label: 'Enforce editor role and team scope on delete',
          detail:
            'Block readers with 403 first, then locate the target matching both id and actor team so editors cannot delete another team\'s records.',
          code: `if (req.actor.role !== 'editor') return res.sendStatus(403)
const i = docs.findIndex(d => d.id === req.params.id && d.team === req.actor.team)
if (i < 0) return res.sendStatus(404)
docs.splice(i, 1)
res.status(204).end()`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Hardened documents service',
        language: 'js',
        source: `import express from 'express'
import { find } from 'mingo'
import { z } from 'zod'

const app = express()
app.use(express.json())

// Fictional test fixtures only — derive from verified sessions in production.
const users = new Map([
  ['lee', { team: 1, role: 'reader' }],
  ['ari', { team: 1, role: 'editor' }],
  ['bo', { team: 2, role: 'editor' }],
])
export const docs = [{ id: 'a', team: 1 }, { id: 'b', team: 2 }]

app.use((req, res, next) => {
  req.actor = users.get(req.get('x-demo-user'))
  if (!req.actor) return res.sendStatus(401)
  next()
})

app.post('/documents/read', (req, res) => {
  const input = z.strictObject({ id: z.string().min(1) }).safeParse(req.body)
  if (!input.success) return res.sendStatus(400)
  const doc = find(docs, { id: input.data.id, team: req.actor.team }).next()
  if (!doc) return res.sendStatus(404)
  res.json(doc)
})

app.delete('/documents/:id', (req, res) => {
  if (req.actor.role !== 'editor') return res.sendStatus(403)
  const i = docs.findIndex(d =>
    d.id === req.params.id && d.team === req.actor.team
  )
  if (i < 0) return res.sendStatus(404)
  docs.splice(i, 1)
  res.status(204).end()
})

export default app`,
      },
      result:
        'Unidentified calls return 401; malformed or extra-field payloads return 400; lee sees only doc a and gets 404 on doc b and missing; lee gets 403 on DELETE; ari gets 404 deleting doc b and 204 deleting doc a, leaving Team 2 untouched.',
    },
    mistakes: [
      {
        title: 'Checking role without checking resource ownership',
        why: 'Allowing any editor to delete any document id creates a cross-tenant IDOR hole across teams.',
        wrong: `if (req.actor.role !== 'editor') return res.sendStatus(403)
const i = docs.findIndex(d => d.id === req.params.id)`,
        right: `if (req.actor.role !== 'editor') return res.sendStatus(403)
const i = docs.findIndex(d =>
  d.id === req.params.id && d.team === req.actor.team
)`,
        language: 'js',
        fix: 'Pair every RBAC role check with a server-side tenant or ownership filter.',
      },
      {
        title: 'Passing unvalidated req.body fields into query predicates',
        why: 'An attacker can submit objects, arrays, or query operators instead of a scalar string, manipulating the filter.',
        wrong: `const doc = find(docs, { id: req.body.id, team: req.actor.team }).next()`,
        right: `const input = z.strictObject({ id: z.string().min(1) }).safeParse(req.body)
if (!input.success) return res.sendStatus(400)
const doc = find(docs, { id: input.data.id, team: req.actor.team }).next()`,
        language: 'js',
        fix: 'Parse input with z.strictObject before passing values to any database or filter helper.',
      },
      {
        title: 'Returning 403 when a foreign-team document exists',
        why: 'Returning 403 for foreign records and 404 for absent records tells attackers which document IDs exist in other teams.',
        wrong: `const doc = find(docs, { id: input.data.id }).next()
if (!doc) return res.sendStatus(404)
if (doc.team !== req.actor.team) return res.sendStatus(403)`,
        right: `const doc = find(docs, { id: input.data.id, team: req.actor.team }).next()
if (!doc) return res.sendStatus(404)`,
        language: 'js',
        fix: 'Include the tenant filter directly in the query and return 404 for both missing and foreign records.',
      },
    ],
    recap: [
      'Separate three distinct gates: authentication (401), action/role RBAC (403), and resource ownership (404).',
      'IDOR happens whenever access trusts a supplied record ID without verifying server-derived ownership or team scope.',
      'Return 404 for both missing and cross-tenant documents to avoid leaking whether foreign IDs exist.',
      'Use z.strictObject to enforce scalar ID types and block extra caller-supplied fields before querying.',
      'Never trust caller-chosen identity or tenant headers in production; x-demo-user is a classroom fixture only.',
    ],
    tasks: [
      {
        title: 'Write a cross-tenant permission matrix test',
        prompt:
          'Exercise POST /documents/read and DELETE /documents/:id across unknown caller, lee (team 1 reader), ari (team 1 editor), and bo (team 2 editor) to confirm every gate returns its exact status code.',
        steps: [
          'Verify missing x-demo-user returns 401 on both routes.',
          "Verify lee reading 'a' returns 200, reading 'b' returns 404, and reading 'missing' returns 404.",
          "Verify lee deleting 'a' returns 403 and ari deleting 'b' returns 404.",
          "Verify ari deleting 'a' returns 204 and docs still contains { id: 'b', team: 2 }.",
        ],
        expected:
          'Every check matches [401, 200, 404, 404, 403, 404, 204] with Team 2 data intact.',
        reference: {
          label: 'Permission matrix assertions',
          language: 'js',
          source: `const read = (user, id) =>
  http('POST', '/documents/read', { id }, user ? { 'x-demo-user': user } : {})
const del = (user, id) =>
  http('DELETE', '/documents/' + id, undefined, user ? { 'x-demo-user': user } : {})

const statuses = [
  (await read(null, 'a')).status,
  (await read('lee', 'a')).status,
  (await read('lee', 'b')).status,
  (await read('lee', 'missing')).status,
  (await del('lee', 'a')).status,
  (await del('ari', 'b')).status,
  (await del('ari', 'a')).status,
]
console.log(statuses, docs)`,
          note: 'Always run destructive delete checks last or reset fixtures between test cases.',
        },
      },
      {
        title: 'Add a scalar check to malformed read payloads',
        prompt:
          'Send three invalid bodies—nested object, array, and extra team field—as lee and verify every single one returns 400 before touching docs.',
        steps: [
          "Prepare [{ id: { value: 'a' } }, { id: ['a'] }, { id: 'a', team: 1 }].",
          "Send POST /documents/read for each body with { 'x-demo-user': 'lee' }.",
          'Confirm every response has HTTP status 400.',
        ],
        expected: 'All three malformed requests fail early with 400 Bad Request.',
        reference: {
          label: 'Malformed payload test loop',
          language: 'js',
          source: `const badBodies = [
  { id: { value: 'a' } },
  { id: ['a'] },
  { id: 'a', team: 1 },
]
for (const body of badBodies) {
  const res = await http('POST', '/documents/read', body, { 'x-demo-user': 'lee' })
  console.log(body, '->', res.status)
}`,
          note: 'Validate path parameters like :id with Zod too if your production database requires numeric or UUID IDs.',
        },
      },
    ],
    questions: [
      {
        question: 'Does a valid signed-in identity guarantee permission to read any document ID?',
        options: [
          'Yes—once authenticated, a user can access every document in the app',
          'No—the server must separately verify role permissions and resource ownership/scope',
          'Yes—as long as the document ID is a long random UUID',
          'Only for POST requests; GET requests require extra checks',
        ],
        correct: 1,
        explanation:
          'Authentication proves who the caller is, not what they may access. Role checks decide allowed actions, and ownership/tenant checks decide which specific records belong in scope.',
      },
      {
        question: 'Why return 404 instead of 403 when Team 1 requests Team 2\'s document?',
        options: [
          '403 is only valid for unauthenticated requests with no cookie',
          'Browsers refuse to parse JSON alongside a 403 status',
          'Returning 404 for both foreign and missing IDs avoids confirming that another team\'s record exists',
          'Express automatically retries 403 requests three times',
        ],
        correct: 2,
        explanation:
          'If missing IDs return 404 while foreign IDs return 403, attackers can enumerate valid record IDs owned by other tenants. Returning 404 hides existence.',
      },
      {
        question: 'Why is z.strictObject({ id: z.string().min(1) }) safer than z.object({ id: z.any() }) here?',
        options: [
          'It ensures id is a non-empty scalar string and actively rejects unexpected fields like team',
          'It encrypts the request body automatically inside Express',
          'It converts arrays of IDs into comma-separated strings for mingo',
          'It authenticates the x-demo-user header against the database',
        ],
        correct: 0,
        explanation:
          'z.strictObject rejects nested query-operator objects, arrays, empty strings, and unexpected caller-supplied keys like team: 1 before the query library ever runs.',
      },
    ],
    nextPreview:
      'On Day 72, you will cross the browser boundary and learn how origins, CORS allowlists, Vary: Origin, and cookie-free OPTIONS preflights interact with authentication.',
    xray: 'http',
    xrayNote:
      'In the HTTP x-ray, send a POST as reader and then as editor. Notice how the role gate and the resource ownership gate answer two independent questions.',
  },
  {
    day: 72,
    title: 'CORS, origins & preflight requests',
    kind: 'Concept',
    topics: ['Same-origin policy', 'Origins & CORS headers', 'OPTIONS preflight', 'Allowlists & credentials'],
    minutes: 25,
    overview:
      "When a frontend at https://studio.local calls an API on another host or port, browsers enforce strict cross-origin rules before letting JavaScript read the response. Misconfigured APIs either break legitimate apps by demanding cookies on OPTIONS preflights or open huge holes with Access-Control-Allow-Origin: *. In this lesson, you will separate CORS capability checks from session authentication properly.",
    objectives: [
      'Define an origin precisely (scheme + host + port) and explain the same-origin policy.',
      'Handle OPTIONS preflight requests with 204 before session checks without leaking allow headers to foreign origins.',
      'Combine exact origin allowlists, Access-Control-Allow-Credentials, and Vary: Origin safely.',
      'Explain why CORS is a browser reading rule and NOT authentication or CSRF defense.',
    ],
    prerequisites:
      'Days 70–71 (session cookies and authentication gates) plus familiarity with HTTP methods and headers.',
    sections: [
      {
        heading: 'Origins and the same-origin policy',
        body: [
          "An origin is the exact triple of scheme, hostname, and port. Two URLs share the same origin only when all three match verbatim. http://studio.local and https://studio.local differ in scheme; https://studio.local and https://api.studio.local differ in host; https://studio.local:3000 and https://studio.local:4000 differ in port.",
          "By default, browsers enforce the same-origin policy: JavaScript loaded from https://other.local cannot read HTTP responses returned by https://api.local. Cross-Origin Resource Sharing (CORS) is a set of response headers that lets a server explicitly relax that rule for specific, trusted origins.",
          "Crucially, CORS is enforced by browsers—not by servers against curl, Python scripts, or attackers' servers. That is why CORS never replaces authentication (Day 70) or authorization (Day 71).",
        ],
        table: {
          columns: ['Compared against https://studio.local', 'Same origin?', 'Reason'],
          rows: [
            ['https://studio.local/dashboard', 'Yes', 'Same scheme, host, and default port 443'],
            ['http://studio.local/dashboard', 'No', 'Different scheme (http vs https)'],
            ['https://other.local/dashboard', 'No', 'Different hostname'],
            ['https://studio.local:8443/dashboard', 'No', 'Different port (8443 vs 443)'],
          ],
        },
      },
      {
        heading: 'How OPTIONS preflight works under the hood',
        body: [
          "For non-simple cross-origin requests—such as a POST carrying Content-Type: application/json or custom headers—the browser sends a preliminary OPTIONS request called a preflight before sending the real request. It includes Origin and Access-Control-Request-Method.",
          "Browsers deliberately omit cookies and Authorization headers from preflight OPTIONS requests. The preflight is only asking: 'May this origin send a POST with Content-Type here?' If your Express middleware checks session cookies first and returns 401 on OPTIONS, the browser aborts immediately and never sends the actual authenticated POST.",
          "The clean solution is to split the two gates cleanly: inspect Origin and answer OPTIONS with 204 No Content and the allowed method/header headers BEFORE the session authentication check runs.",
        ],
        code: {
          label: 'Raw preflight exchange on /settings',
          language: 'text',
          source: `--> OPTIONS /settings HTTP/1.1
    Origin: https://studio.local
    Access-Control-Request-Method: POST
    Access-Control-Request-Headers: content-type
    (note: no Cookie header is sent on preflight!)

<-- HTTP/1.1 204 No Content
    Vary: Origin
    Access-Control-Allow-Origin: https://studio.local
    Access-Control-Allow-Credentials: true
    Access-Control-Allow-Methods: POST
    Access-Control-Allow-Headers: Content-Type`,
          explanation:
            'After receiving 204 with matching headers, the browser proceeds to send the real POST /settings with credentials included.',
        },
      },
      {
        heading: 'Exact allowlists, credentials, and Vary: Origin',
        body: [
          "You might be tempted to set Access-Control-Allow-Origin: * to stop CORS errors. That wildcard breaks credentialed requests: browsers flatly forbid combining Access-Control-Allow-Origin: * with Access-Control-Allow-Credentials: true, because any website could otherwise read private logged-in responses.",
          "Instead, compare the incoming Origin header against a strict allowlist (here, exactly https://studio.local). If an unrecognized origin arrives, return 403 and DO NOT emit any Access-Control-Allow-* header. If the origin matches, echo that exact origin string and set Access-Control-Allow-Credentials: true.",
          "Always call res.vary('Origin') as well. That writes Vary: Origin, telling CDNs and shared proxy caches that the response headers differ depending on the caller's Origin. Without it, a cached response generated for https://studio.local could accidentally be served to https://other.local (or vice versa).",
        ],
        points: [
          'Never reflect req.get("origin") blindly without validating it against an exact allowlist.',
          'Never check string.includes("studio.local")—an attacker can register https://studio.local.evil.test.',
          'Remember: requests with NO Origin header (like curl or server-to-server jobs) still hit the session check and return 401 without valid credentials.',
        ],
      },
      {
        heading: 'What CORS does not protect against',
        body: [
          "Because non-browser HTTP clients ignore CORS headers completely, an attacker using curl can send POST /settings without any Origin header. Your session authentication middleware must therefore stay mandatory on every actual state-changing route, whether Origin is present or absent.",
          "Furthermore, CORS is not a complete CSRF defense for simple form posts or legacy browser quirks. Pair exact origin allowlists with SameSite cookies, CSRF tokens where needed, and server-side authorization. In this classroom lab, x-session: 'lab' stands in for verified server-side session state—never use a static header as authentication in production.",
        ],
      },
    ],
    workedExample: {
      title: 'Separate CORS preflight from session authentication',
      scenario:
        "On /settings, a single middleware checks x-session first (causing browser preflight OPTIONS requests to fail with 401) and then sets Access-Control-Allow-Origin: *. Rewrite it so only https://studio.local receives credentialed CORS headers, OPTIONS succeeds with 204 without a session, and POST still requires x-session: 'lab'.",
      steps: [
        {
          label: 'Always vary cache by Origin and reject foreign origins',
          detail:
            'Read Origin first, call res.vary("Origin"), and block any unexpected Origin with 403 before adding allow headers.',
          code: `const origin = req.get('origin')
res.vary('Origin')
if (origin && origin !== 'https://studio.local') {
  return res.sendStatus(403)
}`,
          language: 'js',
        },
        {
          label: 'Reflect the exact allowed origin with credentials',
          detail:
            'Only emit allow headers when an approved Origin is present—never emit a wildcard alongside credentials.',
          code: `if (origin) {
  res.set('Access-Control-Allow-Origin', origin)
  res.set('Access-Control-Allow-Credentials', 'true')
}`,
          language: 'js',
        },
        {
          label: 'Answer OPTIONS preflight with 204 before auth',
          detail:
            'Expose only the required method (POST) and header (Content-Type), and end the response immediately with no body.',
          code: `if (req.method === 'OPTIONS') {
  res.set('Access-Control-Allow-Methods', 'POST')
  res.set('Access-Control-Allow-Headers', 'Content-Type')
  return res.status(204).end()
}`,
          language: 'js',
        },
        {
          label: 'Keep session authentication mandatory on actual requests',
          detail:
            'After the preflight early return, enforce x-session === "lab" on every POST regardless of whether Origin is present.',
          code: `if (req.get('x-session') !== 'lab') return res.sendStatus(401)
next()`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Separated CORS and auth middleware',
        language: 'js',
        source: `import express from 'express'

const app = express()
const ALLOWED_ORIGIN = 'https://studio.local'

app.use('/settings', (req, res, next) => {
  const origin = req.get('origin')
  res.vary('Origin')

  if (origin && origin !== ALLOWED_ORIGIN) {
    return res.sendStatus(403)
  }
  if (origin) {
    res.set('Access-Control-Allow-Origin', origin)
    res.set('Access-Control-Allow-Credentials', 'true')
  }
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods', 'POST')
    res.set('Access-Control-Allow-Headers', 'Content-Type')
    return res.status(204).end()
  }

  // Classroom fixture stand-in for verified server-side session state.
  if (req.get('x-session') !== 'lab') return res.sendStatus(401)
  next()
})

app.post('/settings', (req, res) => res.json({ saved: true }))
export default app`,
      },
      result:
        'Allowed OPTIONS returns 204 with empty body and allow headers (no session needed); allowed POST with session returns 200 with exact ACAO, ACAC: true, and Vary: Origin; foreign origins get 403 with no allow header; unauthenticated POST returns 401 with or without Origin.',
    },
    mistakes: [
      {
        title: 'Using wildcard * with credentialed requests',
        why: 'Browsers reject Access-Control-Allow-Origin: * whenever credentials (cookies or auth headers) are included.',
        wrong: `res.set('Access-Control-Allow-Origin', '*')
res.set('Access-Control-Allow-Credentials', 'true')`,
        right: `res.vary('Origin')
if (origin === 'https://studio.local') {
  res.set('Access-Control-Allow-Origin', origin)
  res.set('Access-Control-Allow-Credentials', 'true')
}`,
        language: 'js',
        fix: 'Validate Origin against an exact allowlist and echo the matched origin value.',
      },
      {
        title: 'Checking session cookies before handling OPTIONS',
        why: 'Browser preflights omit cookies, so auth-first middleware blocks legitimate cross-origin requests with 401.',
        wrong: `if (req.get('x-session') !== 'lab') return res.sendStatus(401)
if (req.method === 'OPTIONS') return res.status(204).end()`,
        right: `if (req.method === 'OPTIONS') {
  res.set('Access-Control-Allow-Methods', 'POST')
  res.set('Access-Control-Allow-Headers', 'Content-Type')
  return res.status(204).end()
}
if (req.get('x-session') !== 'lab') return res.sendStatus(401)`,
        language: 'js',
        fix: 'Answer allowed preflight capability checks before session verification, while keeping actual methods protected.',
      },
      {
        title: 'Forgetting Vary: Origin behind caches',
        why: 'Without Vary: Origin, a proxy or CDN may cache an allowed-origin response and accidentally serve those headers to another origin.',
        wrong: `res.set('Access-Control-Allow-Origin', origin)`,
        right: `res.vary('Origin')
res.set('Access-Control-Allow-Origin', origin)`,
        language: 'js',
        fix: 'Call res.vary("Origin") whenever response headers depend on the request Origin.',
      },
    ],
    recap: [
      'An origin is the exact combination of scheme, hostname, and port.',
      'CORS preflight OPTIONS requests carry no cookies and ask capability permission; answer approved ones with 204 before auth.',
      'Never pair Access-Control-Allow-Origin: * with credentials; echo only exact allowlisted origins.',
      'Set Vary: Origin so shared caches never mix responses across different origins.',
      'CORS is a browser reading policy, not authentication; keep session checks mandatory on actual requests with or without Origin.',
    ],
    tasks: [
      {
        title: 'Verify allowed and foreign preflight responses',
        prompt:
          'Send OPTIONS /settings with https://studio.local and again with https://other.local, inspecting status codes and raw headers.',
        steps: [
          "Send OPTIONS with origin: 'https://studio.local' and access-control-request-method: 'POST'.",
          'Confirm status is 204, body is empty, Vary contains Origin, and Allow-Methods/Headers include POST and Content-Type.',
          "Repeat with origin: 'https://other.local'.",
          'Confirm status is 403 and Access-Control-Allow-Origin is absent.',
        ],
        expected:
          'Allowed preflight succeeds with 204 and exact CORS headers; foreign origin receives 403 with no allow header.',
        reference: {
          label: 'Preflight verification check',
          language: 'js',
          source: `const good = await http('OPTIONS', '/settings', undefined, {
  origin: 'https://studio.local',
  'access-control-request-method': 'POST',
})
const bad = await http('OPTIONS', '/settings', undefined, {
  origin: 'https://other.local',
  'access-control-request-method': 'POST',
})
console.log({
  goodStatus: good.status,
  acao: good.headers['access-control-allow-origin'],
  vary: good.headers.vary,
  badStatus: bad.status,
  badAcao: bad.headers['access-control-allow-origin'] ?? null,
})`,
          note: 'In production apps with multiple trusted frontends, check a Set of exact origins.',
        },
      },
      {
        title: 'Confirm CORS never substitutes for authentication',
        prompt:
          'Send POST /settings without x-session both with an allowed Origin header and with no Origin header, then repeat with x-session: lab.',
        steps: [
          'Send POST /settings with no headers and confirm status 401.',
          "Send POST /settings with origin: 'https://studio.local' and no session; confirm 401.",
          "Send POST /settings with origin: 'https://studio.local' and x-session: 'lab'; confirm 200 and { saved: true }.",
        ],
        expected:
          'Unauthenticated POST fails with 401 in every case; authenticated POST succeeds with exact origin + credentials headers.',
        reference: {
          label: 'Auth independence check',
          language: 'js',
          source: `const noOrigin = await http('POST', '/settings', {})
const noSession = await http('POST', '/settings', {}, {
  origin: 'https://studio.local',
})
const ok = await http('POST', '/settings', {}, {
  origin: 'https://studio.local',
  'x-session': 'lab',
})
console.log([noOrigin.status, noSession.status, ok.status], ok.body)`,
          note: 'Remember non-browser tools ignore CORS entirely—server-side auth must always hold.',
        },
      },
    ],
    questions: [
      {
        question: 'Should a credentialed cross-origin OPTIONS preflight require the user\'s session cookie?',
        options: [
          'Yes—every HTTP method on a protected path must reject missing cookies with 401',
          'No—preflights omit cookies and only discover CORS permissions; authenticate the actual method separately',
          'Yes—unless Access-Control-Allow-Origin is set to *',
          'Only when Vary: Origin is missing from the response',
        ],
        correct: 1,
        explanation:
          'Browsers do not attach cookies to OPTIONS preflights. Demanding a session on preflight prevents the browser from ever sending the real authenticated POST request.',
      },
      {
        question: 'Which URL shares the exact same origin as https://studio.local?',
        options: [
          'http://studio.local/settings',
          'https://studio.local:8443/settings',
          'https://api.studio.local/settings',
          'https://studio.local/account/settings',
        ],
        correct: 3,
        explanation:
          'An origin is scheme + host + port. Only https://studio.local/account/settings matches scheme (https), host (studio.local), and default port (443).',
      },
      {
        question: 'Why must a server never rely on CORS alone to protect POST /settings?',
        options: [
          'CORS only allows GET requests in modern browsers',
          'Non-browser clients like curl ignore CORS headers and can omit Origin altogether',
          'CORS headers automatically strip cookies after 5 minutes',
          'Browsers ignore Access-Control-Allow-Origin on port 443',
        ],
        correct: 1,
        explanation:
          'CORS is a browser-enforced reading rule, not server authentication. Direct HTTP clients can hit endpoints without Origin, so session validation and authorization must always run on actual requests.',
      },
    ],
    nextPreview:
      'Next on Day 73, you will protect expensive routes with per-account fixed-window rate limits (429 + Retry-After) and prove your tests catch real bugs through mutation testing.',
    xray: 'http',
    xrayNote:
      'Run Preflight in the HTTP x-ray with both available origins, then switch back to the allowed origin, select POST with cookie, and toggle Include cookies to observe how headers behave.',
  },
  {
    day: 73,
    title: 'Rate limiting & writing effective tests',
    kind: 'Concept',
    topics: ['Fixed-window buckets', 'HTTP 429 & Retry-After', 'Injectable clocks', 'Mutation testing basics'],
    minutes: 26,
    overview:
      "Without a rate budget, a single busy account or brute-force script can exhaust your login endpoint, report queue, or cloud bill. Even worse, a weak test suite can stay green when someone accidentally deletes the limiter. In this lesson, you will build a deterministic fixed-window per-account rate limiter returning HTTP 429 with Retry-After, and verify your tests catch broken implementations using mutation testing.",
    objectives: [
      'Implement a per-account fixed-window limiter using Math.floor(ms / 1000) and a Map.',
      'Return 429 Too Many Requests with a Retry-After header when a caller exceeds their budget.',
      'Inject time (ms) as a parameter so boundary tests run instantaneously and deterministically.',
      'Apply mutation testing thinking to prove tests fail against unlimited, shared, and non-resetting bugs.',
    ],
    prerequisites:
      'Day 71 (identity resolution before route work), JavaScript Map objects, and basic unit test assertions.',
    sections: [
      {
        heading: 'Fixed-window per-account rate buckets',
        body: [
          "A rate limiter counts how many expensive actions an identity performs inside a time window. A fixed-window limiter divides time into neat buckets using integer division: Math.floor(ms / windowMs). For a 1,000 ms window, timestamps 0, 1, and 999 all land in bucket 0, while timestamp 1,000 lands cleanly in bucket 1.",
          "Track state per account in a Map keyed by account id, storing { bucket, used }. When a request arrives, if the stored bucket matches the current bucket, keep its used count; otherwise reset used to 0. If used >= limit, reject immediately WITHOUT incrementing used—only admitted requests consume budget.",
          "Keep one real-world tradeoff in mind: fixed windows permit boundary bursts. A caller could fire 2 requests at 999 ms and 2 more at 1,000 ms—4 requests within 2 milliseconds. Production systems that need smoother traffic often add sliding windows or token buckets, and enforce limits across replicas using atomic Redis commands.",
        ],
        table: {
          columns: ['Call', 'Bucket Math.floor(ms/1000)', 'Stored before', 'Decision', 'Stored after'],
          rows: [
            ["allow('a', 0)", '0', 'none (0)', 'true (1/2)', '{ bucket: 0, used: 1 }'],
            ["allow('a', 1)", '0', '{ bucket: 0, used: 1 }', 'true (2/2)', '{ bucket: 0, used: 2 }'],
            ["allow('a', 999)", '0', '{ bucket: 0, used: 2 }', 'false (limit hit)', '{ bucket: 0, used: 2 }'],
            ["allow('b', 999)", '0', 'none (0)', 'true (1/2)', '{ bucket: 0, used: 1 }'],
            ["allow('a', 1000)", '1', '{ bucket: 0, used: 2 }', 'true (reset! 1/2)', '{ bucket: 1, used: 1 }'],
          ],
        },
      },
      {
        heading: 'HTTP 429 Too Many Requests and Retry-After',
        body: [
          "Returning 400 Bad Request for a throttled client sends the wrong signal—the request payload was fine; the caller just moved too fast. HTTP defines 429 Too Many Requests specifically for rate limits, paired with the Retry-After header telling polite clients how many seconds to wait before retrying.",
          "Always apply the rate limit after resolving who is calling and before kicking off expensive work like report generation, emails, or bcrypt password verification. On POST /reports, accepted jobs respond with 202 Accepted ({ queued: true }), while throttled requests stop immediately with Retry-After: 1 and status 429.",
        ],
        code: {
          label: 'Express handler enforcing a per-account report budget',
          language: 'js',
          source: `app.post('/reports', (req, res) => {
  // Classroom fixture header — derive from verified auth state in production.
  const id = req.get('x-lab-account') || 'demo'
  if (!allow(id, clock)) {
    return res.set('Retry-After', '1').sendStatus(429)
  }
  res.status(202).json({ queued: true })
})`,
          explanation:
            'Rejected requests never enqueue work, and the Retry-After header gives clients a clear backoff hint in seconds.',
        },
      },
      {
        heading: 'Injectable clocks for deterministic boundary tests',
        body: [
          "If your limiter calls Date.now() directly inside the function, testing a 1-second reset forces your test suite to sleep with setTimeout. Sleeping tests are slow, flaky on busy CI machines, and almost impossible to aim exactly at the 999 ms vs 1,000 ms boundary.",
          "Passing ms as an argument—allow(account, ms)—turns time into plain data. Your production route simply passes a live clock (Date.now()), while tests call allow('a', 999) and allow('a', 1000) in microseconds with 100% repeatability.",
        ],
        points: [
          'Pass clock timestamps into pure policy functions instead of reading Date.now() deep inside logic.',
          'Test the exact edges: last millisecond of the old bucket (999) and first millisecond of the new bucket (1000).',
          'Never leave idle keys in an unbounded production Map without TTL expiration or eviction.',
        ],
      },
      {
        heading: 'Mutation testing: testing your tests',
        body: [
          "A test that only checks allow('a', 0) === true passes for a working limiter—and also passes for () => true! That gives you zero confidence that rate limiting actually works.",
          "Mutation testing checks the strength of your test suite by feeding it deliberately broken versions (mutants) of your code and verifying that at least one assertion fails for every mutant. Here, three classic mutants expose weak tests immediately: an unlimited limiter that always returns true, a shared global counter that mixes accounts together, and a non-resetting limiter that ignores timestamps.",
        ],
        code: {
          label: 'Audit function that kills three common limiter mutants',
          language: 'js',
          source: `export function audit(factory) {
  const allow = factory()
  return (
    allow('a', 0) &&
    allow('a', 1) &&
    !allow('a', 999) &&
    allow('b', 999) &&
    allow('a', 1000)
  )
}`,
          explanation:
            "Each clause catches a distinct regression: !allow('a', 999) kills the unlimited mutant, allow('b', 999) kills the shared global counter mutant, and allow('a', 1000) kills the non-resetting mutant.",
        },
      },
    ],
    workedExample: {
      title: 'Enforce and audit a 2-per-second report rate budget',
      scenario:
        "A busy account drains the shared /reports queue. The starter uses one global counter, responds with 400 when exhausted, and has an audit test that only calls allow('a', 0). Fix the limiter, the HTTP status/header, and the audit function.",
      steps: [
        {
          label: 'Replace global counter with per-account Map buckets',
          detail:
            'Compute bucket = Math.floor(ms / 1000), reset used when the bucket changes, and only increment when allowing the request.',
          code: `const users = new Map()
return (account, ms) => {
  const bucket = Math.floor(ms / 1000)
  const old = users.get(account)
  const used = old?.bucket === bucket ? old.used : 0
  if (used >= 2) return false
  users.set(account, { bucket, used: used + 1 })
  return true
}`,
          language: 'js',
        },
        {
          label: 'Return 429 with Retry-After: 1 on exhaustion',
          detail:
            'Replace sendStatus(400) so clients recognize rate throttling and know how long to back off.',
          code: `if (!allow(id, clock)) {
  return res.set('Retry-After', '1').sendStatus(429)
}`,
          language: 'js',
        },
        {
          label: 'Expand audit(factory) to test all four policy rules',
          detail:
            'Verify two allowed requests, rejection at 999 ms, isolation for account b at 999 ms, and reset for account a at 1,000 ms.',
          code: `export function audit(factory) {
  const allow = factory()
  return allow('a', 0) && allow('a', 1) &&
    !allow('a', 999) && allow('b', 999) && allow('a', 1000)
}`,
          language: 'js',
        },
        {
          label: 'Keep production warnings clear',
          detail:
            'Remember x-lab-account is only a test fixture. Production APIs derive account identity from verified auth tokens and store counters atomically across replicas.',
          language: 'text',
          code: `Classroom: in-memory Map + injectable clock + x-lab-account header
Production: shared Redis atomic script + TTL eviction + verified user/tenant id`,
        },
      ],
      solution: {
        label: 'Repaired rate limiter, HTTP route, and mutation audit',
        language: 'js',
        source: `import express from 'express'

export function limiter() {
  const users = new Map()
  return (account, ms) => {
    const bucket = Math.floor(ms / 1000)
    const old = users.get(account)
    const used = old?.bucket === bucket ? old.used : 0
    if (used >= 2) return false
    users.set(account, { bucket, used: used + 1 })
    return true
  }
}

export function audit(factory) {
  const allow = factory()
  return allow('a', 0) && allow('a', 1) &&
    !allow('a', 999) && allow('b', 999) && allow('a', 1000)
}

const allow = limiter()
const app = express()
export let clock = 0
export function advance(ms) { clock += ms }

app.post('/reports', (req, res) => {
  const id = req.get('x-lab-account') || 'demo'
  if (!allow(id, clock)) {
    return res.set('Retry-After', '1').sendStatus(429)
  }
  res.status(202).json({ queued: true })
})

export default app`,
      },
      result:
        'Requests 1 and 2 return 202; request 3 returns 429 with Retry-After: 1; account b stays unaffected; advancing clock to 1,000 admits account a again; audit returns true for valid limiters and false for unlimited, shared, and stale mutants.',
    },
    mistakes: [
      {
        title: 'Using one shared counter instead of keying by account',
        why: 'One noisy caller immediately locks every other user out of the service.',
        wrong: `let used = 0
return (account, ms) => ++used <= 2`,
        right: `const users = new Map()
return (account, ms) => {
  const bucket = Math.floor(ms / 1000)
  const old = users.get(account)
  const used = old?.bucket === bucket ? old.used : 0
  if (used >= 2) return false
  users.set(account, { bucket, used: used + 1 })
  return true
}`,
        language: 'js',
        fix: 'Store { bucket, used } per account (or per tenant/IP depending on the endpoint).',
      },
      {
        title: 'Writing only happy-path tests',
        why: 'Testing only allow("a", 0) passes even if someone deletes the entire limiter.',
        wrong: `export function audit(factory) {
  const allow = factory()
  return allow('a', 0)
}`,
        right: `export function audit(factory) {
  const allow = factory()
  return allow('a', 0) && allow('a', 1) &&
    !allow('a', 999) && allow('b', 999) && allow('a', 1000)
}`,
        language: 'js',
        fix: 'Assert exhaustion, cross-account isolation, and window reset explicitly—then confirm mutants fail.',
      },
      {
        title: 'Returning 400 without Retry-After',
        why: '400 implies malformed input and leaves clients guessing when they may safely retry.',
        wrong: `if (!allow(id, clock)) return res.sendStatus(400)`,
        right: `if (!allow(id, clock)) {
  return res.set('Retry-After', '1').sendStatus(429)
}`,
        language: 'js',
        fix: 'Return HTTP 429 Too Many Requests with a Retry-After header indicating the wait interval.',
      },
    ],
    recap: [
      'A fixed-window limiter groups requests by account id and Math.floor(ms / 1000) time bucket.',
      'Only admitted requests consume budget; rejected ones stop immediately before expensive work runs.',
      'Respond to throttled traffic with 429 Too Many Requests and a Retry-After header.',
      'Inject time (ms) into limiter logic so boundary tests (999 ms vs 1,000 ms) are instant and deterministic.',
      'Mutation testing ensures your assertions actually fail on unlimited, shared-counter, and non-resetting bugs.',
    ],
    tasks: [
      {
        title: 'Run your audit against three broken mutants',
        prompt:
          'Invoke audit(factory) with a valid limiter, an always-true limiter, a shared-counter limiter, and a non-resetting limiter, confirming only the valid one returns true.',
        steps: [
          'Pass () => () => true to audit and expect false.',
          'Pass a shared closure counter (ignoring account) and expect false.',
          'Pass a per-account Map counter (ignoring ms) and expect false.',
          'Pass your repaired limiter factory and expect true.',
        ],
        expected: 'Output logs { valid: true, unlimited: false, shared: false, stale: false }.',
        reference: {
          label: 'Mutation check script',
          language: 'js',
          source: `import { audit, limiter } from './rateLimit.js'

const unlimited = () => () => true
const shared = () => {
  let n = 0
  return () => ++n <= 2
}
const stale = () => {
  const m = new Map()
  return id => {
    const n = (m.get(id) || 0) + 1
    m.set(id, n)
    return n <= 2
  }
}

console.log({
  valid: audit(limiter),
  unlimited: audit(unlimited),
  shared: audit(shared),
  stale: audit(stale),
})`,
          note: 'Whenever you fix a production bug, keep a regression test that fails against the pre-fix version.',
        },
      },
      {
        title: 'Verify HTTP 429 and Retry-After across window reset',
        prompt:
          'Send three POST /reports calls at clock 0, verify the third returns 429 with Retry-After: 1, then call advance(1000) and verify the next request succeeds with 202.',
        steps: [
          'Send three POST /reports requests with header x-lab-account: a.',
          'Assert statuses [202, 202, 429] and Retry-After === "1" on the third response.',
          'Call advance(1000) to cross cleanly into bucket 1.',
          'Send one more POST /reports and verify status 202.',
        ],
        expected: 'Exact sequence [202, 202, 429, 202] with Retry-After: 1 on the 429 response.',
        reference: {
          label: 'HTTP throttling boundary check',
          language: 'js',
          source: `const send = () => http('POST', '/reports', {}, { 'x-lab-account': 'a' })
const r1 = await send()
const r2 = await send()
const r3 = await send()
advance(1000)
const r4 = await send()
console.log([r1.status, r2.status, r3.status, r4.status], r3.headers['retry-after'])`,
          note: 'Remember: in multi-replica deployments, replace the in-memory Map with shared atomic storage.',
        },
      },
    ],
    questions: [
      {
        question: 'A test only checks allow("a", 0) === true and passes for both a correct limiter and () => true. What is missing?',
        options: [
          'A larger JSON body on POST /reports',
          'Assertions that exercise exhaustion, another account, and the next window reset',
          'A longer setTimeout delay before running the first call',
          'A random UUID passed as the account header',
        ],
        correct: 1,
        explanation:
          'Happy-path checks cannot distinguish a working limiter from a stub that allows everything. Exercising the rejected third call, an unrelated account, and the 1,000 ms reset catches all three regression classes.',
      },
      {
        question: 'Why pass ms as a parameter to allow(account, ms) instead of calling Date.now() inside it?',
        options: [
          'Node.js blocks Date.now() inside Express middleware',
          'Injecting time lets tests hit exact window boundaries (999 vs 1,000) instantly and reliably',
          'Math.floor only works on manually supplied integers',
          'It automatically synchronizes clocks across multiple server replicas',
        ],
        correct: 1,
        explanation:
          'An injectable clock removes flakiness and waiting from tests. Production passes real timestamps while tests deterministically probe boundary conditions in microseconds.',
      },
      {
        question: 'What is a known weakness of simple fixed-window rate limiters in production?',
        options: [
          'They cannot return HTTP status 429',
          'They can allow double-sized bursts right across adjacent window boundaries',
          'They always block different users together in one bucket',
          'They require HTTPS cookies to compute Math.floor',
        ],
        correct: 1,
        explanation:
          'With a 2-per-second fixed window, a caller can send 2 requests at 999 ms and 2 more at 1,000 ms—4 requests within 2 milliseconds. Sliding windows or token buckets smooth those boundary bursts.',
      },
    ],
    nextPreview:
      'Until now every route followed request-response HTTP. On Day 74, you will explore persistent real-time messaging with WebSockets, JSON validation, sequence deduplication, and safe cleanup.',
    xray: 'http',
    xrayNote:
      'Send the same request under reader and editor in the HTTP x-ray to pinpoint where a per-account budget belongs: after identity resolution and before expensive work.',
  },
  {
    day: 74,
    title: 'Real-time communication with WebSockets',
    kind: 'Concept',
    topics: ['Polling vs SSE vs WebSockets', 'Validating JSON frames', 'Sequence deduplication', 'ReadyState & cleanup'],
    minutes: 26,
    overview:
      "Standard HTTP works well when the client asks and the server answers once, but live dashboards, chats, and price tickers need messages pushed the instant data changes. In this lesson, you will compare polling, Server-Sent Events, and WebSockets, then build a resilient WebSocket consumer that validates untrusted JSON, deduplicates replayed sequence numbers, acknowledges safely, and cleans up its own listener.",
    objectives: [
      'Compare HTTP polling, Server-Sent Events (SSE), and bidirectional WebSockets.',
      'Parse and validate untrusted incoming JSON frames without letting malformed input corrupt state.',
      'Deduplicate duplicate or out-of-order messages using a monotonic integer sequence number.',
      'Check readyState === 1 before sending acknowledgments and detach listeners without closing shared sockets.',
    ],
    prerequisites:
      'Comfort with JavaScript closures, try/catch, EventTarget listeners, and JSON serialization.',
    sections: [
      {
        heading: 'Choosing between polling, SSE, and WebSockets',
        body: [
          "Apps have three common ways to receive live updates. With HTTP polling, the browser repeatedly asks 'anything new?' every second—simple to build, yet wasteful when nothing changed and laggy between ticks. Server-Sent Events (SSE, Day 76) keep one normal HTTP response open so the server pushes text frames one way.",
          "WebSockets upgrade an HTTP connection into a persistent, full-duplex TCP channel where both client and server send messages anytime over the same socket. Whenever the browser also needs to send low-latency frames back—such as chat messages, cursor positions, or { ack: seq } receipts—WebSockets shine.",
        ],
        table: {
          columns: ['Transport', 'Direction', 'Protocol', 'Best fit'],
          rows: [
            ['HTTP polling', 'Client pulls repeatedly', 'Separate HTTP requests', 'Rare updates or legacy proxies'],
            ['SSE (EventSource)', 'Server -> Client only', 'Single long-lived HTTP response', 'Live feeds, deploy logs, notifications'],
            ['WebSocket', 'Bidirectional (full duplex)', 'Upgraded persistent socket', 'Chat, collaboration, tickers with acks'],
          ],
        },
      },
      {
        heading: 'Treating incoming WebSocket frames as untrusted JSON',
        body: [
          "The WebSocket transport only delivers raw message frames via message events; it does not enforce your data schema, ordering, or delivery guarantees. Bugs, proxy issues, or hostile clients can send truncated JSON like '{', string numbers like 'bad', or floating-point sequence values like 1.5.",
          "Wrap JSON.parse(event.data) in try/catch so a corrupt frame cannot crash the listener. Next, validate fields before updating any state or calling UI callbacks: verify Number.isInteger(tick?.seq) and Number.isFinite(tick.price). Note that Number.isFinite('bad') returns false (unlike global isFinite), and Number.isInteger(1.5) returns false.",
        ],
        code: {
          label: 'Defensive parsing and type validation',
          language: 'js',
          source: `let tick
try {
  tick = JSON.parse(event.data)
} catch {
  return
}
if (!Number.isInteger(tick?.seq) || tick.seq <= last ||
    !Number.isFinite(tick.price)) {
  return
}`,
          explanation:
            'Because tick?.seq uses optional chaining, even JSON literals like null or 42 safely fail the Number.isInteger check without throwing a TypeError.',
        },
      },
      {
        heading: 'Monotonic sequence deduplication and acknowledgments',
        body: [
          "When networks hiccup and reconnect, servers routinely replay recently sent events. Without deduplication, a live price ticker shows the same tick twice or jumps backward in time.",
          "Keep a private closure variable let last = 0 inside attach(socket, onTick). Accept a tick only when tick.seq > last (starting valid sequences at 1 or higher). Critically, advance last = tick.seq ONLY after validation succeeds—so a malformed message like { seq: 4, price: 'bad' } never burns sequence 4 and never blocks a later valid seq 2.",
          "After notifying onTick(tick), send back JSON.stringify({ ack: last }) so the server knows which sequence arrived. That lets the server resume smoothly after reconnects or send a fresh snapshot when a gap grows too large.",
        ],
        points: [
          'Keep last inside attach(...) so two independent attachments never overwrite each other.',
          'Advance last strictly after both JSON parsing and field validation pass.',
          'A valid price of 0 passes Number.isFinite(0) === true—never write if (!tick.price)!',
        ],
      },
      {
        heading: 'Checking readyState and detaching without closing shared sockets',
        body: [
          "Calling socket.send() on a closing or closed WebSocket throws errors or silently drops data. Standard WebSocket readyState values are 0 (CONNECTING), 1 (OPEN), 2 (CLOSING), and 3 (CLOSED). Guard every outgoing ack with if (socket.readyState === 1).",
          "Equally important is ownership during cleanup. One WebSocket connection is often shared by several UI widgets on the same page. Returning () => socket.removeEventListener('message', receive) cleanly unsubscribes this single consumer using the exact same function reference, without calling socket.close() and breaking unrelated widgets. In production, also enforce origin checks on upgrade, authenticated subscriptions, heartbeats, and bounded send buffers.",
        ],
      },
    ],
    workedExample: {
      title: 'Bridge a deduplicating WebSocket price ticker',
      scenario:
        "A ticker attaches to a WebSocket-style EventTarget carrying JSON { seq, price } messages. The starter forwards invalid or duplicate ticks, never sends { ack: seq }, and returns a no-op cleanup. Implement attach(socket, onTick) to match the contract.",
      steps: [
        {
          label: 'Store per-attachment sequence state',
          detail:
            'Declare let last = 0 inside attach so each consumer tracks its own accepted watermark starting before seq 1.',
          code: `export function attach(socket, onTick) {
  let last = 0`,
          language: 'js',
        },
        {
          label: 'Parse and validate strictly before advancing last',
          detail:
            'Ignore malformed JSON, non-integer seq, seq <= last, and non-finite prices so bad frames never consume sequence numbers.',
          code: `let tick
try { tick = JSON.parse(event.data) } catch { return }
if (!Number.isInteger(tick?.seq) || tick.seq <= last ||
    !Number.isFinite(tick.price)) return
last = tick.seq`,
          language: 'js',
        },
        {
          label: 'Emit the tick and ack only while open',
          detail:
            'Forward the validated tick to onTick, then send { ack: last } only when socket.readyState === 1 (OPEN).',
          code: `onTick(tick)
if (socket.readyState === 1) {
  socket.send(JSON.stringify({ ack: last }))
}`,
          language: 'js',
        },
        {
          label: 'Remove the listener on cleanup without closing the socket',
          detail:
            'Return a disposer referencing the exact receive handler so other consumers keep working.',
          code: `return () => socket.removeEventListener('message', receive)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete resilient WebSocket adapter',
        language: 'js',
        source: `export function attach(socket, onTick) {
  let last = 0

  function receive(event) {
    let tick
    try {
      tick = JSON.parse(event.data)
    } catch {
      return
    }
    if (!Number.isInteger(tick?.seq) || tick.seq <= last ||
        !Number.isFinite(tick.price)) {
      return
    }
    last = tick.seq
    onTick(tick)
    if (socket.readyState === 1) {
      socket.send(JSON.stringify({ ack: last }))
    }
  }

  socket.addEventListener('message', receive)
  return () => socket.removeEventListener('message', receive)
}`,
      },
      result:
        'Sequence [1, 3, 3, 2, 7] delivers and acks only [1, 3, 7]. Malformed JSON, string prices, and float seqs are ignored without advancing last (so a subsequent valid seq 2 with price 0 still arrives). Setting readyState = 3 suppresses sends, and calling dispose() stops future callbacks while leaving the socket open.',
    },
    mistakes: [
      {
        title: 'Using truthiness (!tick.price) instead of Number.isFinite',
        why: 'A valid numeric price of 0 is falsy in JavaScript, so !tick.price wrongly discards it, while "bad" is truthy and sneaks through.',
        wrong: `if (!tick.seq || !tick.price) return`,
        right: `if (!Number.isInteger(tick?.seq) || tick.seq <= last ||
    !Number.isFinite(tick.price)) return`,
        language: 'js',
        fix: 'Validate exact numeric types with Number.isInteger and Number.isFinite.',
      },
      {
        title: 'Sending acknowledgments without checking readyState',
        why: 'Calling send() while CONNECTING (0), CLOSING (2), or CLOSED (3) throws or drops outgoing messages.',
        wrong: `socket.send(JSON.stringify({ ack: last }))`,
        right: `if (socket.readyState === 1) {
  socket.send(JSON.stringify({ ack: last }))
}`,
        language: 'js',
        fix: 'Check socket.readyState === 1 (WebSocket.OPEN) before every send call.',
      },
      {
        title: 'Calling socket.close() inside a single consumer cleanup',
        why: 'If multiple components share one WebSocket, closing the socket disconnects every other listener on the page.',
        wrong: `return () => socket.close()`,
        right: `return () => socket.removeEventListener('message', receive)`,
        language: 'js',
        fix: 'Detach only this consumer\'s listener; let the socket owner decide when to close the connection.',
      },
    ],
    recap: [
      'Use WebSockets for bidirectional low-latency frames; use SSE when only the server pushes updates.',
      'Always catch JSON.parse errors and validate field types with Number.isInteger and Number.isFinite.',
      'Track a private monotonic watermark (last) and advance it only after validation succeeds.',
      'Check socket.readyState === 1 before sending { ack: last }.',
      'Cleanup removes the exact listener reference rather than closing a potentially shared socket.',
    ],
    tasks: [
      {
        title: 'Test sequence deduplication and invalid-frame isolation',
        prompt:
          'Create an in-memory EventTarget mock socket, dispatch valid, duplicate, out-of-order, and malformed frames, and inspect seen ticks and sent acks.',
        steps: [
          'Create a mock EventTarget with readyState: 1 and a send handler that pushes JSON.parse(msg) to acks.',
          'Emit malformed "{", { seq: 4, price: "bad" }, and { seq: 1.5, price: 2 }.',
          'Emit { seq: 1, price: 15 }, { seq: 1, price: 17 }, { seq: 3, price: 0 }, { seq: 2, price: 18 }.',
          'Confirm only seq 1 and seq 3 (price 0) appear in seen and acks.',
        ],
        expected: 'seen equals [{ seq: 1, price: 15 }, { seq: 3, price: 0 }] and acks equals [{ ack: 1 }, { ack: 3 }].',
        reference: {
          label: 'Mock WebSocket verification harness',
          language: 'js',
          source: `import { attach } from './wsBridge.js'

const seen = []
const acks = []
const socket = Object.assign(new EventTarget(), {
  readyState: 1,
  send: msg => acks.push(JSON.parse(msg)),
})
const emit = raw => socket.dispatchEvent(new MessageEvent('message', { data: raw }))
const dispose = attach(socket, t => seen.push(t))

emit('{')
emit(JSON.stringify({ seq: 4, price: 'bad' }))
emit(JSON.stringify({ seq: 1.5, price: 2 }))
for (const x of [{ seq: 1, price: 15 }, { seq: 1, price: 17 }, { seq: 3, price: 0 }, { seq: 2, price: 18 }]) {
  emit(JSON.stringify(x))
}
dispose()
console.log({ seen, acks })`,
          note: 'In browsers, real WebSocket instances use WebSocket.OPEN (numeric value 1).',
        },
      },
      {
        title: 'Verify closed-socket suppression and post-dispose silence',
        prompt:
          'Confirm that setting readyState = 3 suppresses outgoing acks, and calling dispose() stops subsequent ticks from reaching onTick.',
        steps: [
          'Attach to a mock socket and set socket.readyState = 3.',
          'Dispatch { seq: 1, price: 1 } and verify acks remains empty.',
          'Call dispose(), then dispatch { seq: 2, price: 4 }.',
          'Verify seen did not grow after dispose().',
        ],
        expected: 'acks.length === 0 and seen contains only the tick emitted before dispose().',
        reference: {
          label: 'Lifecycle guard check',
          language: 'js',
          source: `socket.readyState = 3
emit(JSON.stringify({ seq: 1, price: 1 }))
const beforeDispose = seen.length
dispose()
emit(JSON.stringify({ seq: 2, price: 4 }))
console.log({ acksCount: acks.length, grewAfterDispose: seen.length !== beforeDispose })`,
          note: 'In production apps, pair reconnect logic with exponential backoff and server-side sequence resync.',
        },
      },
    ],
    questions: [
      {
        question: 'Which transport lets the client send { ack: seq } back over the exact same connection?',
        options: [
          'EventSource (Server-Sent Events)',
          'WebSocket',
          'A static JSON file served over GET',
          'HTTP Cache-Control: no-cache',
        ],
        correct: 1,
        explanation:
          'WebSockets are full-duplex (bidirectional). EventSource receives a server-to-client HTTP stream only, so acknowledgments from the browser would require a separate HTTP request.',
      },
      {
        question: 'Why must last = tick.seq happen AFTER validating seq and price?',
        options: [
          'So malformed messages like { seq: 4, price: "bad" } cannot consume sequence numbers and drop later valid ticks',
          'Because JSON.parse resets last back to 0 on every call',
          'Because EventTarget forbids updating numbers before dispatching events',
          'So float sequence numbers like 1.5 get rounded down to 1 automatically',
        ],
        correct: 0,
        explanation:
          'Advancing the watermark before validation lets one corrupt frame skip ahead and silently discard valid messages with lower sequence numbers.',
      },
      {
        question: 'Why should attach return () => socket.removeEventListener("message", receive) instead of socket.close()?',
        options: [
          'socket.close() only works when readyState is 3',
          'Other components may share the same socket, so removing one consumer should not disconnect them',
          'removeEventListener automatically sends a final { ack } frame',
          'JavaScript garbage collects sockets only after close() throws',
        ],
        correct: 1,
        explanation:
          'Detaching a consumer and closing a transport connection are different ownership decisions. Removing the exact listener cleanly unsubscribes one widget while keeping shared connections alive.',
      },
    ],
    nextPreview:
      'Now that your backend security and real-time code behave cleanly locally, Day 75 introduces automated CI pipelines with GitHub Actions and YAML so every pull request is checked before merge.',
    xray: 'loop',
    xrayNote:
      'Run Nested jobs in the event loop x-ray to watch discrete callbacks fire independently across turns—just like incoming WebSocket message events sharing a private closure variable.',
  },
  {
    day: 75,
    title: 'CI pipelines with GitHub Actions & YAML',
    kind: 'Concept',
    topics: ['YAML syntax & indentation', 'Pull-request triggers', 'Least-privilege permissions', 'Fail-fast step ordering'],
    minutes: 25,
    overview:
      "Manual 'works on my machine' checks fail the moment a team grows. Continuous Integration (CI) automatically tests every proposed change on a clean virtual machine before it reaches main. In this lesson, you will read and write GitHub Actions YAML, target pull requests properly, apply least-privilege permissions, and order steps so broken tests always block builds and Docker images.",
    objectives: [
      'Write valid GitHub Actions YAML using 2-space indentation, mappings, and sequences.',
      'Explain why on.pull_request.branches: [main] filters the PR target (base) branch rather than the feature branch.',
      'Apply least-privilege permissions (contents: read) and clean ephemeral runner prerequisites.',
      'Order pipeline steps fail-fast so install or test failures stop downstream build and image steps.',
    ],
    prerequisites:
      'Basic Git branch/pull-request workflow, npm scripts (ci, lint, test, build), and conceptual familiarity with Docker builds.',
    sections: [
      {
        heading: 'YAML basics and indentation rules',
        body: [
          "GitHub Actions workflows live in .github/workflows/*.yml and are written in YAML—a human-friendly data format where whitespace defines hierarchy. Always indent with spaces (2 spaces per level), never tabs. A single misaligned space can silently nest a key inside the wrong parent or fail parsing completely.",
          "Three building blocks cover nearly every workflow file: mappings (key: value pairs), sequences (- item list entries), and inline lists ([main]). Strings usually need no quotes unless they contain special characters like colons or start with symbols.",
        ],
        code: {
          label: 'YAML structure anatomy',
          language: 'yaml',
          source: `name: Review                # mapping: string value
on:
  pull_request:             # nested mapping under "on"
    branches: [main]        # inline sequence (list)
permissions:
  contents: read            # least-privilege token scope
jobs:
  checks:
    runs-on: ubuntu-latest  # clean ephemeral VM per run
    steps:                  # block sequence of step mappings
      - uses: actions/checkout@v4`,
          explanation:
            'Every list item under steps begins with a hyphen (-) and a space. Properties like with: or run: belonging to that step align under the key name, two spaces past the hyphen.',
        },
      },
      {
        heading: 'Pull-request triggers target the base branch',
        body: [
          "A common beginner mistake is reading on.pull_request.branches: [main] as 'only run for branches named main.' That is backwards! For pull_request events, branches filters the BASE (target) branch the PR wants to merge INTO—not the head (source) branch holding your new commits.",
          "So branches: [main] runs automatically for feature/login, fix/cors-typo, or any contributor branch opening a PR targeting main, while skipping PRs targeting unrelated branches like docs. By contrast, a push trigger runs only AFTER code is already merged—too late to block broken commits.",
        ],
        table: {
          columns: ['PR opened', 'Matches branches: [main]?', 'Why'],
          rows: [
            ['feature/auth -> main', 'Yes (runs)', 'Target/base branch is main'],
            ['fix/rate-limit -> main', 'Yes (runs)', 'Target/base branch is main'],
            ['typo -> docs', 'No (skipped)', 'Target/base branch is docs, not main'],
          ],
        },
      },
      {
        heading: 'Least privilege and clean runner prerequisites',
        body: [
          "Every workflow receives an automatic GITHUB_TOKEN. Declaring permissions: contents: read at the workflow or job level enforces least privilege: the job can check out source code, yet cannot push commits, close issues, or publish releases if a dependency or script is compromised.",
          "Each job starts on a brand-new, empty ubuntu-latest runner. Your steps must build prerequisites in strict order before running checks: actions/checkout@v4 fetches repository files, actions/setup-node@v4 installs Node 24, and npm ci performs a clean, deterministic install directly from package-lock.json (failing immediately if package.json and lockfile drifted—unlike npm install).",
        ],
        points: [
          'Prefer npm ci over npm install in CI for reproducible builds that respect the exact lockfile.',
          'Pin third-party actions to full commit SHAs in high-security production repositories.',
          'Keep secrets out of untrusted pull-request jobs, especially when accepting forks (avoid pull_request_target misuse).',
        ],
      },
      {
        heading: 'Fail-fast ordering: stop builds when tests fail',
        body: [
          "GitHub Actions executes steps sequentially and stops the job immediately on the first non-zero exit code (unless overridden). That gives you fail-fast protection—provided you put cheap validation gates BEFORE expensive packaging steps.",
          "If a starter workflow runs npm run build before npm test, a broken PR wastes runner time building artifacts and falsely looks halfway healthy. Placing checkout -> setup-node -> npm ci -> npm run lint -> npm test -> npm run build -> docker build -t app . guarantees that a failed install skips lint and test, and a failed test skips both the production bundle and the Docker image build.",
        ],
      },
    ],
    workedExample: {
      title: 'Repair a broken pull-request CI pipeline',
      scenario:
        "The starter workflow triggers on push (skipping PRs), grants default token permissions, omits Node setup and npm ci, runs build before test, and never builds the Docker image. Repair it into a fail-fast PR pipeline targeting main.",
      steps: [
        {
          label: 'Switch trigger to pull_request on main and restrict permissions',
          detail:
            'Run checks before merge against any PR targeting main, and scope GITHUB_TOKEN to contents: read.',
          code: `name: Review
on:
  pull_request:
    branches: [main]
permissions:
  contents: read`,
          language: 'yaml',
        },
        {
          label: 'Prepare the clean runner with checkout, Node 24, and npm ci',
          detail:
            'Fetch the repo, install Node 24 with actions/setup-node@v4, and install locked dependencies.',
          code: `    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npm ci`,
          language: 'yaml',
        },
        {
          label: 'Run lint and test before any build step',
          detail:
            'Fail fast on formatting/lint errors or broken tests so broken code never reaches packaging.',
          code: `      - run: npm run lint
      - run: npm test`,
          language: 'yaml',
        },
        {
          label: 'Package the app and Docker image last',
          detail:
            'Build only after lint and test pass, and keep each command in its own clear run step.',
          code: `      - run: npm run build
      - run: docker build -t app .`,
          language: 'yaml',
        },
      ],
      solution: {
        label: 'Complete repaired GitHub Actions workflow',
        language: 'yaml',
        source: `name: Review
on:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
      - run: docker build -t app .`,
      },
      result:
        'A PR targeting main runs checkout -> node -> install -> lint -> test -> build -> image and passes. A PR targeting docs is skipped. A test failure stops the job before build and image run; an install failure stops before lint and test.',
    },
    mistakes: [
      {
        title: 'Triggering on push instead of pull_request',
        why: 'push runs only after commits have already landed on main instead of gating broken PRs before merge.',
        wrong: `on:
  push:
    branches: [main]`,
        right: `on:
  pull_request:
    branches: [main]`,
        language: 'yaml',
        fix: 'Use pull_request with branches: [main] to run required checks on incoming PRs targeting main.',
      },
      {
        title: 'Running npm run build before npm test',
        why: 'Packaging broken code wastes CI minutes and obscures test failures behind build steps.',
        wrong: `      - run: npm run build
      - run: npm test`,
        right: `      - run: npm run lint
      - run: npm test
      - run: npm run build
      - run: docker build -t app .`,
        language: 'yaml',
        fix: 'Run fast checks (lint, test) before expensive build and Docker image steps.',
      },
      {
        title: 'Using tabs or misaligned indentation in YAML',
        why: 'Tabs are illegal in YAML indentation, and misaligned keys like with: break action inputs.',
        wrong: `      - uses: actions/setup-node@v4
      with:
        node-version: 24`,
        right: `      - uses: actions/setup-node@v4
        with:
          node-version: 24`,
        language: 'yaml',
        fix: 'Use 2 spaces consistently so nested properties line up directly under their parent key.',
      },
    ],
    recap: [
      'YAML uses spaces (never tabs) for structure: mappings, sequences (-), and inline lists ([main]).',
      'on.pull_request.branches: [main] filters the PR target (base) branch, not the source feature branch.',
      'Set permissions: contents: read to enforce least privilege for GITHUB_TOKEN.',
      'Prepare clean runners in order: checkout -> setup-node (Node 24) -> npm ci.',
      'Order lint and test before build and docker build so sequential fail-fast stops broken releases automatically.',
    ],
    tasks: [
      {
        title: 'Trace a simulated failure through every step',
        prompt:
          'Walk through your repaired YAML for three scenarios: a passing PR to main, a PR targeting docs, and a PR to main where npm test exits 1.',
        steps: [
          'List all 7 tasks executed for a passing PR to main in exact order.',
          'Confirm a PR with base docs produces status skipped.',
          'Trace fail: "test" and identify which steps pass, which fails, and which are skipped.',
          'Trace fail: "install" and confirm lint, test, build, and image are all skipped.',
        ],
        expected:
          'Passing PR executes all 7 steps; docs base is skipped; test failure skips build and image; install failure skips lint, test, build, and image.',
        reference: {
          label: 'Expected pipeline execution trace',
          language: 'text',
          source: `PR -> main (healthy): checkout, node, install, lint, test, build, image [passed]
PR -> docs (any):     skipped (base branch does not match [main])
PR -> main (fail=test):
  passed:  checkout, node, install, lint
  failed:  test
  skipped: build, image
PR -> main (fail=install):
  passed:  checkout, node
  failed:  install
  skipped: lint, test, build, image`,
          note: 'In GitHub settings, add branch protection requiring the "checks" job to pass before merge.',
        },
      },
      {
        title: 'Harden the workflow checklist for production',
        prompt:
          'Review your YAML and Dockerfile context against three production rules: reproducibility, secret safety, and container runtime privilege.',
        steps: [
          'Confirm dependencies install with npm ci (not npm install) and actions are reviewed/pinned.',
          'Confirm no deployment secrets are exposed to untrusted pull_request runs.',
          'Note a .dockerignore entry (like node_modules and .git) and a non-root USER in your Dockerfile.',
        ],
        expected:
          'A short documented checklist covering lockfile reproducibility, secret isolation, and non-root container builds.',
        reference: {
          label: 'Production hardening notes',
          language: 'text',
          source: `1. Reproducibility: npm ci + pinned Node 24 + commit-SHA pinned actions
2. Secret safety: permissions: contents: read; no deploy secrets on PR jobs
3. Docker hygiene: narrow .dockerignore, multi-stage build, non-root USER`,
          note: 'The classroom YAML console simulates step ordering without running real shell or Docker commands.',
        },
      },
    ],
    questions: [
      {
        question: 'For pull_request with branches: [main], what does main identify?',
        options: [
          'The target (base) branch the PR proposes merging into',
          'The source (head) branch containing the author\'s feature commits',
          'The Docker image tag pushed after the build succeeds',
          'The GitHub username allowed to approve the PR',
        ],
        correct: 0,
        explanation:
          'For pull_request triggers, branches filters the base branch. Any feature branch targeting main triggers the workflow, while a PR targeting docs is skipped.',
      },
      {
        question: 'Why should npm test run before npm run build and docker build -t app .?',
        options: [
          'npm test compiles the Dockerfile before Node runs',
          'Because sequential steps stop on failure, a broken test prevents building bad app bundles and images',
          'GitHub Actions skips npm test if it appears after npm run build',
          'npm run build deletes node_modules automatically',
        ],
        correct: 1,
        explanation:
          'Sequential fail-fast halts the job at the first failing step. Putting lint and test ahead of builds prevents wasting runner time and keeps broken artifacts from being produced.',
      },
      {
        question: 'What is the purpose of declaring permissions: contents: read?',
        options: [
          'It allows the job to push directly to main without review',
          'It tells npm ci which packages are allowed in package-lock.json',
          'It applies least privilege so GITHUB_TOKEN can read code without write access if compromised',
          'It lets Docker skip reading the Dockerfile during builds',
        ],
        correct: 2,
        explanation:
          'Restricting GITHUB_TOKEN to contents: read limits the blast radius of any bug or compromised action while still allowing actions/checkout to clone the repository.',
      },
    ],
    nextPreview:
      'Day 76 is the Phase 5 integration lesson: bringing authentication, team isolation, real-time streaming, deduplication, and cleanup together in one secure Server-Sent Events (SSE) endpoint.',
    xray: 'git',
    xrayNote:
      'In the Git x-ray, publish a feature branch, open a PR targeting main, and request changes. Compare human code review with the automated PR pipeline you just designed.',
  },
  {
    day: 76,
    title: 'Integrating Phase 5: authenticated Server-Sent Events',
    kind: 'Integration',
    topics: ['SSE wire format', 'Auth before streaming', 'Last-Event-ID replay', 'EventEmitter cleanup'],
    minutes: 30,
    overview:
      "Every skill in Phase 5—verifying identity (Days 69–70), isolating teams (Day 71), handling credentials (Day 72), respecting resources (Day 73), choosing the right real-time transport (Day 74), and verifying releases in CI (Day 75)—comes together in one integration build. You will replace 1-second polling on GET /events with an authenticated, team-isolated Server-Sent Events (SSE) stream that replays missed events via Last-Event-ID and cleans up listeners when tabs close.",
    objectives: [
      'Format valid SSE frames using id:, event:, data:, JSON serialization, and a terminating blank line.',
      'Authenticate callers with 401 BEFORE flushing streaming headers or attaching EventEmitter listeners.',
      'Unify history replay and live delivery under one team-scoped cursor helper starting strictly after Last-Event-ID.',
      'Prevent memory leaks by removing the exact listener on res.on("close") without disrupting neighboring clients.',
    ],
    prerequisites:
      'Days 69–75—especially tenant isolation (Day 71), real-time transport tradeoffs (Day 74), and Node.js EventEmitter basics.',
    sections: [
      {
        heading: 'SSE wire format: one HTTP response that stays open',
        body: [
          "Server-Sent Events (SSE) turn a standard HTTP GET response into a one-way push stream. The server responds with Content-Type: text/event-stream and Cache-Control: no-cache (preventing proxies from buffering or caching live updates), calls res.flushHeaders() so headers reach the client right away, and writes text frames over time without calling res.end().",
          "Each SSE frame is a set of field: value lines ended by a BLANK line (\\n\\n). Comment lines start with a colon (like : ready\\n\\n) and act as keep-alive or handshake markers that browsers ignore. Setting id: tells the browser's built-in EventSource what cursor to send back automatically in the Last-Event-ID header if the connection drops.",
          "Always encode payloads with JSON.stringify({ message }) so any embedded newline inside message (like 'B\\nC') is escaped as \\n inside a single data: line instead of accidentally breaking the frame boundary.",
        ],
        code: {
          label: 'Raw SSE wire frames on GET /events',
          language: 'text',
          source: `: ready

id: 3
event: update
data: {"message":"Tests passed"}

id: 5
event: update
data: {"message":"B\\nC"}

`,
          explanation:
            'Every delivered event ends with a blank line (\\n\\n). A partial final frame without that blank line is not considered complete by SSE parsers.',
        },
      },
      {
        heading: 'Authenticate first, flush headers second, subscribe third',
        body: [
          "Once res.flushHeaders() sends HTTP 200 and text/event-stream, you can no longer change your mind and send 401 Unauthorized. Always resolve the caller's identity and team BEFORE touching response headers, writing bytes, or registering a listener on bus.",
          "Checking if (!team) return res.sendStatus(401) right at the top guarantees unknown callers are rejected cleanly and bus.listenerCount('update') remains 0. In this lab, x-demo-user maps to a fictional session table (ada -> blue, lee -> gold); in production, verify a signed token or HttpOnly session cookie (Days 70–71) and periodically re-authorize long-lived streams.",
        ],
        table: {
          columns: ['Step order', 'Action', 'Why order matters'],
          rows: [
            ['1', 'Resolve team; return 401 if absent', 'Never leak headers or attach listeners for guests'],
            ['2', 'Read cursor = Number(req.get("Last-Event-ID")) || 0', 'Handle missing or non-numeric headers safely'],
            ['3', 'Set SSE headers, flushHeaders(), write : ready\\n\\n', 'Begin streaming immediately without buffering'],
            ['4', 'Replay history.forEach(deliver), then bus.on("update", deliver)', 'One helper owns filtering and cursor updates'],
            ['5', 'res.on("close", () => bus.off("update", deliver))', 'Release this client only when the tab disconnects'],
          ],
        },
      },
      {
        heading: 'One deliver() helper for replay, isolation, and deduplication',
        body: [
          "When a client disconnects after event 3 and reconnects with Last-Event-ID: 3, event 3 has already arrived—so the server must replay only visible events with id strictly GREATER than 3. Writing history replay and live EventEmitter handling separately invites subtle bugs where one branch forgets the team filter or sends duplicates.",
          "Defining a single deliver({ id, team: scope, message }) closure inside the GET /events handler keeps every rule in one place: reject if scope !== team OR id <= cursor, serialize { message }, write the complete SSE frame, and advance cursor = id strictly AFTER filtering passes. Then history.forEach(deliver) catches the client up, and bus.on('update', deliver) seamlessly takes over for live updates.",
        ],
        code: {
          label: 'Single delivery closure handling both replay and live pushes',
          language: 'js',
          source: `function deliver({ id, team: scope, message }) {
  if (scope !== team || id <= cursor) return
  const payload = JSON.stringify({ message })
  res.write('id: ' + id + '\\nevent: update\\ndata: ' + payload + '\\n\\n')
  cursor = id
}`,
          explanation:
            'Because cursor advances only for matching events delivered to this client, team gold events never advance team blue\'s cursor, and duplicate or late ids (like 5 repeated or 4 arriving after 5) are silently skipped.',
        },
      },
      {
        heading: 'Listener cleanup and scaling beyond one Node process',
        body: [
          "Every open browser tab holds one live listener on bus. Without res.on('close', () => bus.off('update', deliver)), closing tabs leaves dead listeners attached forever—leaking memory, wasting CPU, and eventually crashing the process. Passing the exact deliver function reference to bus.off removes only the closed tab while keeping neighboring subscribers alive.",
          "On the client side, the browser's built-in EventSource('/events') handles parsing, auto-reconnect, and resending Last-Event-ID automatically (though custom headers aren't supported, making HttpOnly cookies from Day 70 a natural fit). Across multiple backend servers in production, replace the single-process EventEmitter with a durable ordered log (such as Redis Streams or Postgres), bound the replay buffer, and emit an explicit resync event if a client's Last-Event-ID is too old.",
        ],
      },
    ],
    workedExample: {
      title: 'Replace polling with authenticated, team-isolated SSE',
      scenario:
        "GET /events currently dumps JSON history once per second per open tab. Upgrade it to an authenticated SSE stream with team isolation (blue vs gold), Last-Event-ID replay, embedded-newline safety, duplicate protection, and disconnect cleanup.",
      steps: [
        {
          label: 'Reject unidentified callers before streaming or subscribing',
          detail:
            'Look up the verified team and return 401 right away so no headers are flushed and bus listenerCount stays 0.',
          code: `const team = sessions.get(req.get('x-demo-user'))
if (!team) return res.sendStatus(401)
let cursor = Number(req.get('Last-Event-ID')) || 0`,
          language: 'js',
        },
        {
          label: 'Open the uncached event stream immediately',
          detail:
            'Set text/event-stream and Cache-Control: no-cache, flush headers immediately, and send a : ready comment frame.',
          code: `res.set('Content-Type', 'text/event-stream')
res.set('Cache-Control', 'no-cache')
res.flushHeaders()
res.write(': ready\\n\\n')`,
          language: 'js',
        },
        {
          label: 'Create the team-scoped, cursor-guarded deliver helper',
          detail:
            'Filter both team and strict id > cursor, JSON-stringify { message }, emit id/event/data + blank line, and advance cursor.',
          code: `function deliver({ id, team: scope, message }) {
  if (scope !== team || id <= cursor) return
  const payload = JSON.stringify({ message })
  res.write('id: ' + id + '\\nevent: update\\ndata: ' + payload + '\\n\\n')
  cursor = id
}`,
          language: 'js',
        },
        {
          label: 'Replay history, attach live bus listener, and clean up on close',
          detail:
            'Hand off seamlessly from history to EventEmitter and detach only this client\'s deliver function when the response closes.',
          code: `history.forEach(deliver)
bus.on('update', deliver)
res.on('close', () => bus.off('update', deliver))`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete authenticated SSE endpoint',
        language: 'js',
        source: `import express from 'express'
import { EventEmitter } from 'node:events'

const app = express()
export const bus = new EventEmitter()

// Fictional session fixture — verify real cookies/JWTs in production.
const sessions = new Map([['ada', 'blue'], ['lee', 'gold']])
const history = [
  { id: 1, team: 'blue', message: 'Build queued' },
  { id: 2, team: 'gold', message: 'Deploy finished' },
  { id: 3, team: 'blue', message: 'Tests passed' },
]

app.get('/events', (req, res) => {
  const team = sessions.get(req.get('x-demo-user'))
  if (!team) return res.sendStatus(401)

  let cursor = Number(req.get('Last-Event-ID')) || 0
  res.set('Content-Type', 'text/event-stream')
  res.set('Cache-Control', 'no-cache')
  res.flushHeaders()
  res.write(': ready\\n\\n')

  function deliver({ id, team: scope, message }) {
    if (scope !== team || id <= cursor) return
    const payload = JSON.stringify({ message })
    res.write('id: ' + id + '\\nevent: update\\ndata: ' + payload + '\\n\\n')
    cursor = id
  }

  history.forEach(deliver)
  bus.on('update', deliver)
  res.on('close', () => bus.off('update', deliver))
})

export default app`,
      },
      result:
        'Unidentified calls return 401 with zero bus listeners. ada with Last-Event-ID: 1 receives only [3, "Tests passed"] (skipping 1 and team gold\'s 2). Live events isolate teams, escape embedded newlines ("B\\nC"), drop duplicate/late ids, and closing one stream leaves its neighbor intact until both close (listenerCount === 0).',
    },
    mistakes: [
      {
        title: 'Using < instead of <= when skipping replayed events',
        why: 'Replaying with id < cursor resends the exact last event the client already received, duplicating items on every reconnect.',
        wrong: `if (scope !== team || id < cursor) return`,
        right: `if (scope !== team || id <= cursor) return`,
        language: 'js',
        fix: 'Use a strict boundary (skip when id <= cursor) so delivery resumes at the first unseen event.',
      },
      {
        title: 'Forgetting the blank line (\\n\\n) or raw JSON escaping',
        why: 'Missing the second newline glues frames together so browsers never emit events, and raw newlines inside message split the data: field.',
        wrong: `res.write('id: ' + id + '\\nevent: update\\ndata: ' + message + '\\n')`,
        right: `const payload = JSON.stringify({ message })
res.write('id: ' + id + '\\nevent: update\\ndata: ' + payload + '\\n\\n')`,
        language: 'js',
        fix: 'JSON.stringify the payload and end every SSE frame with \\n\\n.',
      },
      {
        title: 'Forgetting bus.off on response close (or calling removeAllListeners)',
        why: 'Omitting cleanup leaks a listener per closed tab, while removeAllListeners() disconnects every other active user.',
        wrong: `bus.on('update', deliver)
res.on('close', () => bus.removeAllListeners('update'))`,
        right: `bus.on('update', deliver)
res.on('close', () => bus.off('update', deliver))`,
        language: 'js',
        fix: 'Always remove exactly this request\'s deliver reference inside res.on("close").',
      },
    ],
    recap: [
      'SSE frames carry id:, event:, and JSON-escaped data: lines separated by a blank line (\\n\\n).',
      'Set Content-Type: text/event-stream, Cache-Control: no-cache, and call res.flushHeaders() only AFTER returning 401 for unauthenticated users.',
      'Reuse a single deliver helper for history replay and live EventEmitter pushes to prevent team leaks and duplicate IDs.',
      'Skip events with scope !== team or id <= cursor so reconnects resume strictly after Last-Event-ID.',
      'Detach exactly this client\'s listener on res.on("close") to avoid memory leaks while keeping other tabs online.',
    ],
    tasks: [
      {
        title: 'Trace replay, team isolation, and duplicate filtering',
        prompt:
          'Open two simulated SSE streams—ada (blue) and lee (gold)—starting at Last-Event-ID: 3, emit mixed team, multiline, duplicate, and late events, and verify each stream sees only its own valid frame.',
        steps: [
          "Open stream a for ada ('blue') and stream b for lee ('gold'), both with last-event-id: '3'.",
          "Emit { id: 4, team: 'gold', message: 'A' }, { id: 5, team: 'blue', message: 'B\\nC' }, duplicate id 5 (blue), and late id 4 (blue).",
          'Confirm stream a parses [[5, "update", { message: "B\\nC" }]].',
          'Confirm stream b parses [[4, "update", { message: "A" }]].',
        ],
        expected:
          'Both teams remain completely isolated, multiline text survives intact, and duplicate/late events are ignored.',
        reference: {
          label: 'Team-isolation and multiline frame check',
          language: 'js',
          source: `const a = stream('/events', { 'x-demo-user': 'ada', 'last-event-id': '3' })
const b = stream('/events', { 'x-demo-user': 'lee', 'last-event-id': '3' })
try {
  for (const ev of [
    { id: 4, team: 'gold', message: 'A' },
    { id: 5, team: 'blue', message: 'B\\nC' },
    { id: 5, team: 'blue', message: 'again' },
    { id: 4, team: 'blue', message: 'late' },
  ]) {
    api.bus.emit('update', ev)
  }
  console.log({ blue: a.text, gold: b.text })
} finally {
  a.close()
  b.close()
}`,
          note: 'Notice how JSON.stringify turns the newline inside "B\\nC" into an escaped sequence inside one data: line.',
        },
      },
      {
        title: 'Verify disconnect cleanup and neighbor survival',
        prompt:
          'Open two concurrent streams for ada, close the first, emit event id 8 for blue, verify listenerCount drops from 2 to 1 and the second stream still receives [1, 3, 8], then close the second and confirm listenerCount reaches 0.',
        steps: [
          'Open streams a and b for ada without Last-Event-ID.',
          'Call a.close() and confirm api.bus.listenerCount("update") === 1.',
          "Emit { id: 8, team: 'blue', message: 'live' } and verify b received ids [1, 3, 8].",
          'Call b.close() and confirm api.bus.listenerCount("update") === 0.',
        ],
        expected: 'Listener count tracks active tabs cleanly (2 -> 1 -> 0) and b never loses live delivery.',
        reference: {
          label: 'Listener leak test',
          language: 'js',
          source: `const a = stream('/events', { 'x-demo-user': 'ada' })
const b = stream('/events', { 'x-demo-user': 'ada' })
a.close()
try {
  api.bus.emit('update', { id: 8, team: 'blue', message: 'live' })
  console.log('after a.close():', api.bus.listenerCount('update'))
} finally {
  b.close()
}
console.log('after b.close():', api.bus.listenerCount('update'))`,
          note: 'On a real browser page, pair EventSource with a reconnect banner and a bounded server replay buffer that sends a resync event when a cursor expires.',
        },
      },
    ],
    questions: [
      {
        question: 'A user disconnects after event 3 and reconnects with Last-Event-ID: 3. What should the server replay?',
        options: [
          'Every visible event for their team with id strictly greater than 3',
          'All events starting at id 3 including event 3 again',
          'Every event from every team since id 0',
          'Nothing until the client manually sends a POST request',
        ],
        correct: 0,
        explanation:
          'Event 3 was already received by the client. A strict greater-than boundary (skipping id <= cursor) plus the team authorization filter resumes cleanly with no duplicates or cross-team leaks.',
      },
      {
        question: 'Why must the server verify identity and return 401 BEFORE calling res.flushHeaders() and bus.on()?',
        options: [
          'flushHeaders() automatically adds the user to team blue',
          'Once 200 streaming headers flush you can no longer return 401, and early rejection prevents leaking EventEmitter listeners',
          'EventEmitter refuses to accept listeners until status 200 is sent',
          'Cache-Control: no-cache blocks 401 responses on Express routes',
        ],
        correct: 1,
        explanation:
          'HTTP headers can only be sent once. Authenticating first keeps unauthorized traffic from opening a 200 stream or consuming memory with event subscriptions.',
      },
      {
        question: 'Why does the server wrap message in JSON.stringify({ message }) before writing data:?',
        options: [
          'SSE forbids plain ASCII letters in data fields',
          'It encrypts the payload end-to-end between server and browser',
          'It escapes embedded newlines so a multiline message stays safely inside one data: line without splitting the SSE frame',
          'EventSource requires base64 encoding on every event',
        ],
        correct: 2,
        explanation:
          'In SSE, newlines end lines and blank lines end frames. JSON.stringify escapes embedded line breaks cleanly so parsers reconstruct the exact string intact.',
      },
    ],
    nextPreview:
      'Congratulations on finishing Phase 5! From here, you can build a local EventSource demo with a reconnect badge and bounded replay buffer, then move on to Phase 6 to turn these backend and delivery foundations into production-grade architecture.',
    xray: 'http',
    xrayNote:
      'Trace one credentialed GET /events in the HTTP x-ray, then disable credentials and send again. Spot the earliest gate where the server must reject unauthorized callers before opening a long-lived stream.',
  },
]
