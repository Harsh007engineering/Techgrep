import { lesson, check as c, scenario as s } from './author'

// Parse the bytes received by each client. A partial final frame is not delivered.
const frames = `const read=r=>r.text.replaceAll('\\r\\n','\\n').split('\\n\\n').slice(0,-1).filter(row=>row&&!row.startsWith(':')).map(row=>{
  const f=Object.fromEntries(row.split('\\n').map(line=>[line.slice(0,line.indexOf(':')),line.slice(line.indexOf(':')+1).trimStart()]))
  return [Number(f.id),f.event,JSON.parse(f.data)]
});`
export const streaming = [
  lesson({
    day: 76,
    title: 'Replace polling with a secure event stream',
    style: 'Boss lab',
    runner: 'express',
    xray: 'http',
    preset: { method: 'GET', auth: 'cookie', handshake: true },
    request: { method: 'GET', path: '/events', headers: { 'x-demo-user': 'ada', 'Last-Event-ID': '1' } },
    brief:
      'The release console makes one request per second per open tab. The new feed must survive reconnects without mixing team updates or leaving listeners behind.',
    goal: 'Replace GET /events polling with authenticated SSE. Reject unknown users with 401. Set text/event-stream and Cache-Control no-cache. Replay and subscribe to newer updates for the user’s team only, starting after Last-Event-ID or 0. Emit id, event: update and data containing just {message} in each frame. Unsubscribe on close.',
    experiment:
      'Trace one credentialed GET. Disable credentials and send again. Find the earliest point where the server can decide to open a long-lived connection.',
    predict: [
      'A user disconnects after event 3 and reconnects with Last-Event-ID 3. What should the server replay?',
      'Every visible event with id greater than 3',
      'All events starting with event 3',
      0,
      'Event 3 has already arrived. A strict greater-than boundary lets the browser resume after that event, with the same authorization filter used for live delivery.',
    ],
    under: [
      'A server-sent event stream is one HTTP response that stays open. A blank line ends a frame. The browser can carry its last received id across a reconnect. The API client takes a short sample while tests keep independent streams open.',
      'Look for buffering or a missing second newline if frames arrive together. Log subscriber counts after closing a tab. Check that replay and live delivery both use the authenticated team before advancing the cursor.',
      'The demo header represents a previously verified identity. Use authenticated sessions and periodic reauthorization in production. For multiple workers, replace this local bus with a durable log and a coordinated replay-to-live handoff.',
    ],
    hints: [
      'Use one delivery function for the history loop and the live subscription. It owns one cursor per connected client.',
      'Resolve the user from the supplied session map before writing headers. Read req.get("Last-Event-ID"), flush the headers, write each matching frame with res.write and keep the response open.',
      'IDs advance only for delivered events. Removing exactly this listener on response close preserves other clients. JSON.stringify escapes line breaks inside the payload.',
    ],
    offRails:
      'Build a local EventSource page with a reconnect indicator. Add a bounded replay buffer and an explicit resync event when a requested cursor has expired. Measure listener counts while opening and closing several tabs.',
    starter: `import express from 'express'
import { EventEmitter } from 'node:events'
const app = express()
export const bus = new EventEmitter()
const sessions = new Map([['ada', 'blue'], ['lee', 'gold']])
const history = [
  {id:1, team:'blue', message:'Build queued'},
  {id:2, team:'gold', message:'Deploy finished'},
  {id:3, team:'blue', message:'Tests passed'}
]

app.get('/events', (req, res) => {
  // x-demo-user stands in for a verified session here.
  const team = sessions.get(req.get('x-demo-user'))
  res.json(history.filter(item => item.team === team))
})
export default app`,
    solution: [
      [
        '  res.json(history.filter(item => item.team === team))',
        `  if (!team) return res.sendStatus(401)
  let cursor = Number(req.get('Last-Event-ID')) || 0
  res.set('Content-Type', 'text/event-stream')
  res.set('Cache-Control', 'no-cache')
  res.flushHeaders()
  res.write(': ready\\n\\n')

  function deliver({id, team:scope, message}) {
    if (scope !== team || id <= cursor) return
    const payload = JSON.stringify({message})
    res.write('id: ' + id + '\\nevent: update\\ndata: ' + payload + '\\n\\n')
    cursor = id
  }
  history.forEach(deliver)
  bus.on('update', deliver)
  res.on('close', () => bus.off('update', deliver))`,
      ],
    ],
    checks: [
      c(
        'Unidentified clients receive 401 before any subscription',
        `(await http('GET','/events')).status===401&&(await http('GET','/events',null,{'x-demo-user':'absent'})).status===401&&api.bus.listenerCount('update')===0`,
      ),
      s(
        'A credentialed response stays open and cannot be cached',
        `const r=stream('/events',{'x-demo-user':'ada'});try{return r.status===200&&!r.ended&&r.headers['content-type'].startsWith('text/event-stream')&&r.headers['cache-control'].includes('no-cache')}finally{r.close()}`,
      ),
      s(
        'Replay skips the previous cursor and hides the other team',
        frames +
          `const r=stream('/events',{'x-demo-user':'ada','last-event-id':'1'});try{return eq(read(r),[[3,'update',{message:'Tests passed'}]])}finally{r.close()}`,
      ),
      s(
        'Live delivery isolates two teams and rejects duplicate ids',
        frames +
          `const a=stream('/events',{'x-demo-user':'ada','last-event-id':'3'}),b=stream('/events',{'x-demo-user':'lee','last-event-id':'3'});try{
    for(const event of [{id:4,team:'gold',message:'A'},{id:5,team:'blue',message:'B\\nC'},{id:5,team:'blue',message:'again'},{id:4,team:'blue',message:'late'}])api.bus.emit('update',event)
    return eq(read(a),[[5,'update',{message:'B\\nC'}]])&&eq(read(b),[[4,'update',{message:'A'}]])
  }finally{a.close();b.close()}`,
      ),
      s(
        'Disconnect releases one listener without interrupting its neighbor',
        frames +
          `const a=stream('/events',{'x-demo-user':'ada'}),b=stream('/events',{'x-demo-user':'ada'});a.close();try{
    api.bus.emit('update',{id:8,team:'blue',message:'live'})
    if(api.bus.listenerCount('update')!==1||!eq(read(b).map(row=>row[0]),[1,3,8]))return false
  }finally{b.close()}
  return api.bus.listenerCount('update')===0`,
      ),
    ],
  }),
]
