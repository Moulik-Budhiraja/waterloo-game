// Run from source after check.mjs 3. Keep raw PNGs and per-draw logs outside source.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const read=name=>JSON.parse(readFileSync(join(process.argv[2],name+'.json'),'utf8'))
const stress=read('stress')
const results={}
for(const stage of ['day','night']){
  const rows=read(stage+'-flight'),input=read(stage+'-input')
  assert.equal(rows.length,36)
  const poses=rows.filter(r=>r.samples.length).map(({view,samples,stats,coverage})=>{
    const pairs=[0,1,2].map(i=>[0,1].map(n=>samples.find(s=>s.i===i&&s.level===n)))
    const delta=k=>pairs.map(([a,b])=>b[k]-a[k]).sort((a,b)=>a-b)[1]
    assert(pairs.every(([a,b])=>a.times.length===20&&b.times.length===20&&a.calls===b.calls&&a.triangles===b.triangles))
    return {view,calls:samples[0].calls,triangles:samples[0].triangles,medianDelta:delta('median'),p95Delta:delta('p95'),
      instances:stats.length,changedChannelsWhenHidden:coverage.diff,indexBytes:[0,1].map(i=>stats.reduce((n,r)=>n+(r.bytes?.[i]??0),0))}
  })
  const tour=read('tour').filter(t=>t.stage===stage)
  results[stage]={poses,frames:rows.length,unstable:rows.filter(r=>r.stable.diff).length,
    flipped:rows.reduce((n,r)=>n+r.flipped,0),peak:Math.max(...rows.flatMap(r=>[r.auto.peak,r.reduced.peak])),
    tour:tour.length,tourUnstable:tour.filter(t=>t.changed).length,
    gripOffset:input.find(r=>r.grip)?.grip.offset,offers:input.filter(t=>t.aimed).map(t=>[t.u,t.v,t.aimed]),
    maximumOpening:Math.max(...input.map(t=>t.q??0)),crossed:input.some(t=>t.v<0),
    events:input.flatMap(t=>t.events??[]).filter(e=>['hand','miss','refusal','commit','cancel'].includes(e.event)).map(e=>[e.event,e.details??e.reason])}
}
console.log(JSON.stringify({results,stress:{...stress,ids:stress.ids.length}},null,2))
