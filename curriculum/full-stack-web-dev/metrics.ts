import { lesson, check as c, scenario as s } from './author'
import { beacon } from './projects'
export const metrics = [
  lesson({
    day: 86,
    project: beacon(3),
    title: 'Calculate uptime and tail latency',
    style: 'Build from spec',
    runner: 'mongo',
    xray: 'mongo',
    preset: { stage: 2 },
    brief:
      'An average hides slow outliers and the status report quietly excludes failed probes. Customers need a precise reporting window and a reproducible latency calculation.',
    goal: 'In summarize(samples, from, to), use MongoDB aggregation over [from, to). Return one {monitor, checks, uptime, p95} per monitor sorted by monitor. Uptime is the unrounded percentage of checks with ok true. Include every numeric ms in the nearest-rank p95, excluding null timeouts. Return null for p95 if no durations exist.',
    experiment:
      'Compare the document counts after $unwind and $group. Edit the group to use _id "$shop" and inspect what information each group must retain for an ordered statistic.',
    predict: [
      'A group has 20 measured latencies. Which sorted value is its nearest-rank 95th percentile?',
      'The 19th smallest',
      'The 20th smallest',
      0,
      'Nearest rank is ceil(0.95 × 20), or 19. MongoDB arrays use zero-based indexes, so this is element 18. One extreme outlier can sit above that value.',
    ],
    under: [
      'Group by monitor after sorting numeric durations. The mean of a 1 or 0 success flag is the successful fraction. Duration and availability use separate denominators because a timed-out request still counts as a failed check.',
      'Use two adjacent windows and a sample on their shared boundary. Sort before $push. Count only numeric durations when computing the rank and explicitly handle an empty duration list. A latency of zero is valid.',
      'This lab computes exact nearest rank for a small window. Production systems often use approximate percentiles or histogram buckets to bound memory. Publish the method, check frequency and outage definition alongside each metric.',
    ],
    hints: [
      'Separate the decision to count a check from the decision to include its latency. Filtering null values at the start would inflate uptime.',
      'Use $match on at, then $sort on ms and $group with $sum, $avg of $cond and $push. $filter the array with $isNumber. The zero-based index is ceil(size × 0.95) − 1.',
      'Each group retains its full check count. The last projection multiplies the fraction by 100 and guards the empty latency list before $arrayElemAt. The half-open window prevents counting a boundary twice.',
    ],
    offRails:
      'Measure the memory used by exact p95 on a larger dataset. Compare it to an approximate percentile or fixed histogram and document the error on a workload with a long latency tail.',
    starter: `import {aggregate} from 'mingo'
export function summarize(samples, from, to) {
  return aggregate(samples, [
    {$match:{at:{$gte:from,$lte:to},ok:true}},
    {$group:{_id:'$monitor',checks:{$sum:1},p95:{$avg:'$ms'}}},
    {$project:{_id:0,monitor:'$_id',checks:1,p95:1,uptime:{$literal:100}}}
  ])
}`,
    solution: [
      [
        `    {$match:{at:{$gte:from,$lte:to},ok:true}},
    {$group:{_id:'$monitor',checks:{$sum:1},p95:{$avg:'$ms'}}},
    {$project:{_id:0,monitor:'$_id',checks:1,p95:1,uptime:{$literal:100}}}`,
        `    {$match:{at:{$gte:from,$lt:to}}},
    {$sort:{ms:1}},
    {$group:{
      _id:'$monitor',
      checks:{$sum:1},
      ratio:{$avg:{$cond:['$ok',1,0]}},
      raw:{$push:'$ms'}
    }},
    {$set:{times:{$filter:{
      input:'$raw', as:'time', cond:{$isNumber:'$$time'}
    }}}},
    {$set:{n:{$size:'$times'}}},
    {$project:{
      _id:0, monitor:'$_id', checks:1,
      uptime:{$multiply:['$ratio',100]},
      p95:{$cond:[
        {$gt:['$n',0]},
        {$arrayElemAt:['$times',{$subtract:[
          {$ceil:{$multiply:['$n',0.95]}},1
        ]}]},
        null
      ]}
    }},
    {$sort:{monitor:1}}`,
      ],
    ],
    example: `return api.summarize([{monitor:'api',at:1,ok:true,ms:48},{monitor:'api',at:2,ok:false,ms:null},{monitor:'docs',at:2,ok:true,ms:10}],1,3)`,
    checks: [
      s(
        'Both interval edges behave consistently across adjacent windows',
        `const rows=[0,1,2,3].map(at=>({at,monitor:'api',ok:at===2,ms:at}));return eq(api.summarize(rows,1,3),[{monitor:'api',checks:2,uptime:50,p95:2}])&&eq(api.summarize(rows,3,4),[{monitor:'api',checks:1,uptime:0,p95:3}])`,
      ),
      s(
        'Nearest rank ignores the highest of twenty reversed values',
        `const rows=Array.from({length:20},(_,i)=>({monitor:'a',at:i,ok:true,ms:i===0?9000:20-i}));const before=structuredClone(rows);return eq(api.summarize(rows,0,20),[{monitor:'a',checks:20,uptime:100,p95:19}])&&eq(rows,before)`,
      ),
      s(
        'Null timings count for availability while zero remains a latency',
        `const rows=[['b',null],['a',null],['b',0],['a',null]].map(([monitor,ms],at)=>({monitor,ms,at,ok:ms===0}));return eq(api.summarize(rows,0,8),[{monitor:'a',checks:2,uptime:0,p95:null},{monitor:'b',checks:2,uptime:50,p95:0}])`,
      ),
      s(
        'An unsuccessful HTTP response can still have a numeric duration',
        `const rows=[1,2,99].map((ms,at)=>({monitor:'docs',ms,at,ok:ms!==99}));const [r]=api.summarize(rows,0,3);return r.checks===3&&r.p95===99&&Math.abs(r.uptime-200/3)<1e-8`,
      ),
      c('An empty reporting period produces no invented statistics', `eq(api.summarize([],0,1),[])`),
    ],
  }),
]
