import { lesson, check as c, scenario as s } from './author'
import { beacon } from './projects'
export const charts = [
  lesson({
    day: 89,
    project: beacon(6),
    title: 'Draw a live, accessible status page',
    style: 'Build from spec',
    runner: 'react',
    xray: 'layout',
    preset: { viewport: 380, layout: 'grid', utilities: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
    brief:
      'A public status page needs to work during an incident, including on a narrow phone and with a screen reader. A burst of samples currently loses data and every bar is the same height.',
    goal: 'Show the latest eight samples per service in separate cards. Accept only increasing seq values for that service. Scale each SVG bar to 100 × ms / peak, align bars to y=100, label each chart by service and announce “Operational” or “Degraded” in role=status. Stack cards below 768px, then display two columns.',
    experiment:
      'Drag the viewport through 768px and watch the active utility change. Make the container narrower than the viewport and consider how a fluid SVG fits a card.',
    predict: [
      'How does a fixed SVG viewBox help on a phone?',
      'It gives the drawing a coordinate system that scales to the displayed size',
      'It forces the browser to render that many physical pixels',
      0,
      'A viewBox maps drawing coordinates into the available viewport. A width of 100% lets the same chart shrink with its parent without recalculating the data.',
    ],
    under: [
      'The stream supplies an ordered series for each service. A bounded window limits DOM size. Each bar’s height encodes a latency ratio and its origin sits at the bottom of the plot. A live text summary conveys the state independently of color.',
      'Deliver several samples synchronously to expose stale setters. Test a zero-only window and guard against division by zero. For the SVG, compare the sum of y and height to the baseline.',
      'A relative scale is useful for trends within one service. Comparing two charts requires consistent axes or explicit peak labels. Public dashboards should disclose missing samples and the time of their last update.',
    ],
    hints: [
      'Each card subscribes to the same source. Inside the listener decide which service the sample belongs to before touching the state.',
      'Use a functional update that rejects seq at or below prev.at(-1).seq. Append then slice(-8). Compute a peak of at least 1, and use y={100-height}. Use md:grid-cols-2, role="img" and a meaningful aria-label.',
      'Each service card owns a short history and one subscription. A high-water mark prevents a delayed packet from replacing the latest status. The screen reader receives text while the SVG shows the latency window.',
    ],
    offRails:
      'Extend the chart with a keyboard-accessible table of timestamps and durations. Add a shared-axis toggle and compare whether the visual conclusion changes when the services have different peak latency.',
    starter: `import {useEffect,useState} from 'react'
export const bus = new EventTarget()
let seq = 2
export function push(service,ms,ok) {
  bus.dispatchEvent(new CustomEvent('sample',{
    detail:{service,seq:++seq,ms,ok}
  }))
}
function Card({name}) {
  const [rows,set] = useState([
    {seq:1,ms:20,ok:true},{seq:2,ms:40,ok:true}
  ])
  useEffect(() => {
    function receive(e) {
      set([...rows,e.detail])
    }
    bus.addEventListener('sample',receive)
    return () => bus.removeEventListener('sample',receive)
  },[name])
  const peak = Math.max(1,...rows.map(r => r.ms))
  return <article data-service={name} className="rounded-xl border border-slate-200 p-4">
    <h2 className="font-bold">{name}</h2>
    <p>Operational</p>
    <svg className="my-3 w-full" viewBox="0 0 320 100">
      {rows.map((r,i) => {
        const height = 30
        return <rect key={r.seq} x={i*40} y={0} rx="3" width="32" height={height}
          fill={r.ok?'#047857':'#b91c1c'} />
      })}
    </svg>
    <small>Peak {peak} ms · Last {rows.at(-1).ms} ms</small>
  </article>
}
export default function Status() {
  return <main>
    <h1 className="mb-3 text-xl font-bold">BeaconWatch</h1>
    <div className="grid grid-cols-2 gap-4">
      <Card name="API" />
      <Card name="Docs" />
    </div>
    <button className="mt-3 mr-2 rounded-lg bg-slate-100 p-2"
      onClick={() => push('API',175,false)}>Slow API</button>
    <button className="mt-3 rounded-lg bg-slate-100 p-2"
      onClick={() => push('API',25,true)}>Recover</button>
  </main>
}`,
    solution: [
      [
        '      set([...rows,e.detail])',
        `      const row = e.detail
      if (row.service !== name) return
      set(prev => row.seq <= prev.at(-1).seq
        ? prev
        : [...prev,row].slice(-8))`,
      ],
      ['    <p>Operational</p>', `    <p role="status">{rows.at(-1).ok ? 'Operational' : 'Degraded'}</p>`],
      ['<svg className=', `<svg role="img" aria-label={name+' latency in milliseconds'} className=`],
      ['const height = 30', 'const height = r.ms / peak * 100'],
      ['y={0}', 'y={100-height}'],
      ['grid-cols-2', 'grid-cols-1 md:grid-cols-2'],
    ],
    checks: [
      s(
        'Chart names and live text identify each service independently',
        `return all('article').length===2&&all('article').every(a=>a.querySelector('svg[role=img]')?.getAttribute('aria-label')?.includes(a.dataset.service)&&a.querySelector('[role=status]')?.textContent==='Operational')`,
      ),
      s(
        'Each SVG bar has the correct magnitude and baseline',
        `const bars=all('[data-service=API] rect');return eq(bars.map(r=>r.height.baseVal.value),[50,100])&&bars.every(r=>r.y.baseVal.value+r.height.baseVal.value===100)`,
      ),
      s(
        'A burst stays bounded and does not overwrite a different service',
        `require('react-dom').flushSync(()=>{for(let i=1;i<=12;i++)api.push('API',i,i!==12)});const bars=all('[data-service=API] rect');return bars.length===8&&all('[data-service=Docs] rect').length===2&&text('[data-service=API] [role=status]')==='Degraded'&&Math.abs(bars[0].height.baseVal.value-500/12)<.01&&bars.at(-1).getBBox().x+bars.at(-1).getBBox().width<=320`,
      ),
      s(
        'Late events cannot replace the current status or peak',
        `const card='[data-service=API]';const before=text(card);require('react-dom').flushSync(()=>api.bus.dispatchEvent(new CustomEvent('sample',{detail:{service:'API',seq:1,ms:850,ok:true}})));return eq(text(card),before)`,
      ),
      s(
        'All-zero data stays finite and the service recovers',
        `require('react-dom').flushSync(()=>{for(let i=0;i<8;i++)api.push('API',0,true)});return text('[data-service=API] [role=status]')==='Operational'&&all('[data-service=API] rect').every(r=>Number(r.getAttribute('height'))===0&&r.y.baseVal.value===100)`,
      ),
      c(
        'Phone charts stay within stacked cards',
        `all('article')[1].offsetTop>all('article')[0].offsetTop&&all('svg').every(svg=>svg.getBoundingClientRect().width<=svg.parentElement.clientWidth)&&document.documentElement.scrollWidth<=innerWidth`,
        360,
      ),
      c(
        'Desktop cards share one row',
        `all('article')[1].offsetLeft>all('article')[0].offsetLeft&&all('article')[0].offsetTop===all('article')[1].offsetTop`,
        768,
      ),
    ],
  }),
]
