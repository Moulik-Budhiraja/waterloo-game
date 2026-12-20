// Offline census and actual route projections from the printed source. Pass --inventory for paths.
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {partition} from '../../../things/navigation/pack.mjs'
import {search,project} from '../../../../src/things/navigation/search.ts'
import {intervals} from '../../../../src/streets-paint.ts'
import {insideWorld,segments} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

const raw=readFileSync('public/assets/campus.json')
const {drives,streets,streetPlan:{paint,signals},tiles,date}=JSON.parse(raw)
const fitted=JSON.parse(readFileSync('tools/streets-crossings.json'))
const tally=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).map(([k,g])=>[k,g.length]))
const fix=n=>+n.toFixed(6)
const pages=partition(streets,signals)
const edges=[...pages.values()].flat().filter(e=>e.gate)
const gates=new Map(edges.map(e=>[e.row,e.signal??null]))
const crosses=streets.flatMap((s,i)=>s.cross?[i]:[])
const absent=crosses.filter(i=>!gates.has(i))
const inventory={date,sha256:createHash('sha256').update(raw).digest('hex'),tiles:tiles.length,
 crossingRows:crosses.length,types:tally(crosses,i=>streets[i].type),marks:tally(crosses,i=>streets[i].markings??'absent'),
 inBounds:crosses.filter(i=>streets[i].p.every(p=>insideWorld(...p))).length,
 edges:edges.length,gates:gates.size,signalled:[...gates.values()].filter(Boolean).length,absent,
 paint:tally(paint,p=>p.kind),fits:Object.keys(fitted).length,
 flags:Object.fromEntries(['lines','rows','ride','brick','rainbow','hatch','worn'].map(k=>[k,Object.values(fitted).filter(r=>r[k]).length]))}
const routes=[1356,2922,2923,2929,2744,1319,2745,792,801,1320,2746,3185,3186,2796,2797,1686,1863,1865].map(i=>{
 const {p,w,markings}=streets[i],profile={mode:'walk',radius:.3,height:1.74}
 const list=edges.filter(e=>e.row===i)
 const trips=[p,p.slice().reverse()].map(ps=>{
  const pose=([x,z])=>({x,z,support:'ground'}),start=pose(ps[0]),goal=pose(ps.at(-1))
  const projections=[start,goal].map(q=>!!project(list,q,profile))
  const r=list.length&&search(list,{actor:'walker',trip:'street',departure:0,profile,start,goal})
  return {projections,metres:r?fix(r.metres):null,wait:r?fix(r.sections.reduce((s,e)=>s+e.wait,0)):null}
 })
 const length=fix([...segments(p)].reduce((s,v)=>s+v[2],0))
 return {i,p,w,markings,length,edges:list.length,signal:gates.get(i),trips}
})
const paintControls=paint.flatMap((v,i)=>[925,926,927,2668,2669,2670].includes(i)||v.kind.startsWith('pride')?
 [{i,...v,intervals:[...intervals(v)].map(({a,b,parts})=>({a,b,length:fix(Math.hypot(a[0]-b[0],a[1]-b[1])),count:parts.length,last:parts.at(-1).map(fix)}))}]:[])
// Intersections in plan only. Test both neighbours at each pole before treating a head as WALK.
const det=([x,z],[u,v])=>x*v-z*u
const minus=(a,b)=>a.map((x,i)=>x-b[i])
const hits=[]
for(const {i,p,signal} of routes){
 if(!signal)continue
 for(const [lane,d] of drives.entries()){
  const stop=d.stops.find(s=>s[2]===signal[1])
  if(!stop)continue
  for(const [a,b] of segments(p))for(const [c,e] of segments(d.p)){
   const u=minus(b,a),v=minus(e,c),w=minus(c,a),div=det(u,v)
   if(!div)continue
   const t=det(w,v)/div,r=det(w,u)/div
   if(t>=0&&t<=1&&r>=0&&r<=1)hits.push({i,lane,signal,stop,at:a.map((x,k)=>fix(x+t*u[k]))})
  }
 }
}
const consumers=load().filter(t=>t.deps.includes('crosswalks')).map(t=>t.id)
const patterns={
 source:/\.cross\b|crossing:markings|\b(?:zebra|crosswalks?|crossride|streetPlan|universityPaint|pride0|divider|crossingUsers)\b|streets-(?:detail|crossings|paint|source|junctions)/i,
 motion:/\b(?:pedestrianLimit|holdingLimit|walkKey|pathKey|companionSeed|Stroll|pathways|Crossings|trafficLight|registerGate|registerNetwork|navigationQA|crossingUsers|walks\.grid)\b|things\/navigation/,
 pipeline:/campus\.json|ground-surfaces|world-streaming|terrain-mask|(?:map|streets|aerial|build|streets-verify|streets-trees|traffic|world|play|views)\.(?:mjs|ts)/,
 qa:/walk\.(?:go|freeze|update|render|info|chase)|groundQA|materialQA|#(?:scene|loading|mini|chart)\b/,
 lifecycle:/localStorage|sessionStorage|pagehide|WeakMap|WeakSet|onCleanup|\b(?:cache|cached|installed|generation|dispose|setup|riderStart)\b/
}
const files={},counts={}
for(const base of ['src','tests','tools']){
 for(const name of readdirSync(base,{recursive:true}).sort()){
  if(!/\.(?:ts|js|mjs|py|sh|html)$/.test(name)||/secret|claim|spec-crosswalks|world\/(?:sign|access|client|api|repository)\.mjs/i.test(name))continue
  const path=base+'/'+name,code=readFileSync(path,'utf8')
  const groups=Object.keys(patterns).filter(k=>patterns[k].test(code))
  if(groups.some(g=>g!=='lifecycle'))files[path]=groups
 }
 counts[base]=Object.keys(files).filter(p=>p.startsWith(base+'/')).length
}
console.log(JSON.stringify({inventory,routes,hits,paintControls,consumers,counts,files:process.argv.includes('--inventory')?files:undefined},null,2))
