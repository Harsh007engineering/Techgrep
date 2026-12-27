import { lesson, scenario as s } from './author'
import { beacon } from './projects'
const scenario = `const keys=[],sleeps=[],event={id:'api:7',type:'opened'};
const fixture=statuses=>api.createDispatcher(async(body,headers)=>{
 if(body.type!=='opened')throw Error('Expected incident payload')
 keys.push(headers['Idempotency-Key'])
 await delay(3)
 const status=statuses.shift()
 if(status===0)throw Error('offline')
 return {status,retryAfterMs:status===429?800:0}
},async ms=>sleeps.push(ms));`
export const notifications = [
  lesson({
    day: 88,
    project: beacon(5),
    title: 'Deliver incident webhooks once per event',
    style: 'Refactor',
    runner: 'node',
    xray: 'loop',
    preset: { scene: 1 },
    brief:
      'A transient outage drops webhook deliveries. Retrying blindly sends duplicate pages when the same incident arrives twice.',
    goal: 'Build createDispatcher(send, wait). Return an async dispatch(event) yielding true for delivery, false on failure. Use event.id as Idempotency-Key. Share concurrent work by id and remember successes. Retry transport errors, 429 and 5xx only, up to three attempts. Wait 100 then 200 ms, respecting a longer retryAfterMs. Never cache a final failure.',
    experiment:
      'Run the nested jobs trace slowly. Notice the microtask between timer callbacks. Decide when to store the pending promise so a duplicate call can join it.',
    predict: [
      'A receiver stores a notification, but the response gets lost. Which retry is least likely to page twice?',
      'Resend with the original idempotency key',
      'Create a different delivery key',
      0,
      'An unknown result may already have succeeded. A receiver that remembers successful keys can return the prior result on a retry. A fresh key loses that connection.',
    ],
    under: [
      'A dispatcher separates retryable failures from permanent ones. A pending map coordinates simultaneous callers. A success set remembers completed deliveries for the lifetime of this process. The lab supplies a simulated receiver and clock.',
      'Check the exact number of send calls and sleeps. There should be no sleep after the last attempt. If a later retry never starts, look for a failed promise retained in the pending map.',
      'True deduplication across crashes also requires a durable outbox and a receiver that honors the key. Add jitter, cap delays and monitor dead-letter queues when operating a real delivery service.',
    ],
    hints: [
      'A stable event id is useful in three places. Send it to the receiver, use it to find active work and remember completed deliveries.',
      'Write a three-attempt loop around send(event, headers). Treat 2xx as success. Convert a thrown transport error into a retryable outcome. On retries use Math.max with the receiver’s requested delay.',
      'Store the in-flight promise before a second dispatch can start. Add successful ids to the delivered set and remove the pending entry in finally. Separate dispatch calls can then recover after an exhausted budget.',
    ],
    offRails:
      'Persist a delivery outbox and replay it after a restart. Build a local receiver that can commit a message and then lose the reply. Prove the same id appears exactly once in the receiver’s database.',
    starter: `export function createDispatcher(send, wait) {
  return async function dispatch(event) {
    const result = await send(event,{})
    return result.status === 200
  }
}`,
    solution: `export function createDispatcher(send, wait) {
  const delivered = new Set()
  const pending = new Map()

  async function deliver(event) {
    for (let i = 0; i < 3; i++) {
      let r
      try {
        r = await send(event,{'Idempotency-Key':event.id})
      } catch {
        r = {status:503}
      }
      if (r.status >= 200 && r.status < 300) {
        delivered.add(event.id)
        return true
      }
      const transient = r.status === 429 ||
        (r.status >= 500 && r.status < 600)
      if (!transient || i === 2) return false
      await wait(Math.max(100 * 2 ** i,r.retryAfterMs ?? 0))
    }
  }

  return async function dispatch(event) {
    if (delivered.has(event.id)) return true
    if (!pending.has(event.id)) {
      const task = deliver(event).finally(() => pending.delete(event.id))
      pending.set(event.id,task)
    }
    return pending.get(event.id)
  }
}`,
    example:
      scenario +
      `const dispatch=fixture([503,429,204]);const delivered=await dispatch(event);return {delivered,keys,sleeps}`,
    checks: [
      s(
        'Transport and service failures back off with a stable receiver key',
        scenario +
          `const d=fixture([0,503,202]);return await d(event)===true&&eq(sleeps,[100,200])&&eq(keys,['api:7','api:7','api:7'])`,
      ),
      s(
        'The simulated receiver’s longer delay overrides the default',
        scenario +
          `const d=fixture([429,204]);return await d(event)===true&&eq(sleeps,[800])&&keys.length===2`,
      ),
      s(
        'A permanent rejection stops immediately without sleeping',
        scenario +
          `const d=fixture([422,200]);return await d(event)===false&&keys.length===1&&sleeps.length===0`,
      ),
      s(
        'An exhausted budget stops after three tries but a later call can retry',
        scenario +
          `const d=fixture([500,500,502,201]);if(await d(event)!==false||keys.length!==3||!eq(sleeps,[100,200]))return false;return await d(event)===true&&keys.length===4`,
      ),
      s(
        'Concurrent and completed deliveries deduplicate by id',
        scenario +
          `const d=fixture([200,204,200,200]);const results=await Promise.all([d(event),d({...event})]);results.push(await d(event),await d({...event,id:'docs:8'}));return eq(results,[true,true,true,true])&&eq(keys,['api:7','docs:8'])`,
      ),
    ],
  }),
]
