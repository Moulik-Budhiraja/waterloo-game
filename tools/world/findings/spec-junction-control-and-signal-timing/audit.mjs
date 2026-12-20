// Reproduce the unconverted routes, lamp timings and traffic response from source with Node 24.
// Use --inventory for a per-path migration checklist. No live board or account access.
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {partition} from '../../../things/navigation/pack.mjs'
import {lanes} from '../../../things/navigation/lanes.mjs'
import {search,project} from '../../../../src/things/navigation/search.ts'
import {trafficLight} from '../../../../src/streets.ts'
import {insideWorld,segments} from '../../../../src/geo.ts'
import {Track,railCrossings} from '../../../../src/rail-line.ts'
import {createClock} from '../../../../src/things/game-clock/index.ts'
import {Traffic} from '../../../../src/traffic.ts'
import {Walker} from '../../../../src/physics.ts'
import {data,phys} from '../../../../tests/world.mjs'

const fix=n=>+n.toFixed(6)
const tally=(rows,fn)=>Object.fromEntries(Object.entries(Object.groupBy(rows,fn)).map(([k,v])=>[k,v.length]))
const {streets,drives,streetPlan:{signals}}=data
const walk=[...partition(streets,signals).values()].flat().filter(e=>e.gate)
const controls=new Map(walk.filter(e=>e.signal).map(e=>[e.row,e.signal]))
const difference=([x,z],[a,b])=>[x-a,z-b]
const det=([x,z],[a,b])=>x*b-z*a
// Count same-group centre-line intersections, never infer grant or grade from a plan hit.
const hits=[]
for(const [row,[g,o]] of controls){
 for(const [lane,d] of drives.entries()){
  if(!d.stops.some(([,group,offset])=>g===group&&o===offset))continue
  for(const [a,b] of segments(streets[row].p))for(const [c,e] of segments(d.p)){
   const u=difference(b,a),v=difference(e,c),w=difference(c,a),div=det(u,v)
   if(!div)continue
   const t=det(w,v)/div,s=det(w,u)/div
   if(t>=0&&t<=1&&s>=0&&s<=1)hits.push({row,lane,at:a.map((x,i)=>fix(x+u[i]*t))})
  }
 }
}
const row=1356,edgeList=walk.filter(e=>e.row===row)
const foot=([x,z])=>({x,z,support:'ground'})
const ladder=[]
for(const reverse of [false,true])for(const departure of [0,21.5,27,54.5,58,60]){
 const p=streets[row].p.slice()
 if(reverse)p.reverse()
 const req={actor:'A',trip:'a',start:foot(p[0]),goal:foot(p.at(-1)),profile:{mode:'walk',radius:.3,height:1.74},departure}
 const wait=overrides=>search(edgeList,req,overrides).sections.map(s=>fix(s.wait))
 ladder.push({reverse,departure,along:trafficLight(departure,1,39),across:trafficLight(departure,0,39),wait:wait([]),override:wait(['cross:1356'])})
}
const pages=new Map(),graph=lanes(data,pages)
const west=['0_2','-1_2'].flatMap(k=>pages.get(k))
const westTurns=west.filter(e=>e.kind==='turn'&&Math.hypot(...difference(e.a,[46,640]))<70).length
const pose=(i,s)=>{const [x,z]=graph[i].at(s);return {x,z,support:'lane:'+i}}
const westRoutes=[]
for(const [i,j,s] of [...Array.from({length:8},(_,i)=>[i+8,i+8]),[11,15,1860],[15,9,1920],[13,11,945]]){
 const at=graph[i].line.stops.find(r=>r[2]===29)[0]
 const start=pose(i,at-(s?60:2.958)),goal=pose(j,s??at+40),profile={mode:'drive'}
 assert.ok(project(west,start,profile)&&project(west,goal,profile))
 const result=search(west,{actor:'car',trip:'b',start,goal,profile,departure:0})
 westRoutes.push({i,j,s,metres:result?fix(result.metres):null})
}
// Keep the two nearby rail and road stops independent, including after the road green begins.
const drivers=[]
for(const [i,hour,until] of [[9,13,0],[9,17,0],[10,13,0],[17,13,0],[36,13,0],[36,13,10],[38,13,0],[38,13,3]]){
 const t=new Traffic(phys,hour,2),p=new Walker()
 Object.assign(p,{x:430,y:8.69,z:-208})
 for(const l of t.lanes)l.entering=999
 t.cars.length=0
 t.cells.cells.clear()
 t.rng=()=>0
 const lane=t.lanes[i],off=i<36?39:58,k=lane.line.stops.findIndex(r=>r[1]>=0&&r[2]===off)
 const [stop,group]=lane.line.stops[k]
 const limit=j=>Math.min(lane.line.stops[j][0]-2.958,(lane.entries[j]??Infinity)-.8)
 const start=i<36?limit(k):Math.min(limit(k),limit(k-1))
 const car=t.spawn(lane,start)
 car.velocity=0
 car.turn=undefined
 let tick=0
 while(tick<72*60&&car.s===start){
  p.elapsed=++tick/60
  t.advance(1/60,p.elapsed,p,{closed:n=>n===11&&p.elapsed<until})
 }
 assert.ok(car.s>start)
 drivers.push({i,hour,until,group,stop:fix(stop),start:fix(start),tick,delta:fix(car.s-start),colour:trafficLight(p.elapsed,group,off)})
}
const rail=[]
for(const side of [true,false]){
 const track=new Track(data,phys.plan.terrain,side)
 for(const {name,signalD} of railCrossings(track).filter(c=>c.signals)){
  const {x,z}=track.sample(signalD)
  rail.push({name,south:side,d:fix(signalD),x:fix(x),z:fix(z)})
 }
}
// Verify that the proposed schedule boundaries can be expressed by the real game clock.
const clock=createClock(Date.parse('2026-10-06T13:00:00-04:00'))
const release=clock.registerSchedule('junction','peak',{mask:[false,true,true,true,true,true,false],
 weekly:[{id:'am',start:420,end:540},{id:'pm',start:960,end:1080}],holiday:[]})
const windows=[419,420,539,540,780,959,960,1020,1079,1080].map(m=>{
 const [t]=clock.resolve('2026-10-06',m)
 return [m,clock.active('junction/peak',t).length]
})
const skip={owner:'junction',id:'1',reason:'survey',durationMs:14400000}
const before=clock.now().instant,preview=clock.preview(skip)
assert.equal(clock.now().instant,before)
const result=clock.skip({...skip,revision:preview.revision})
assert.equal(clock.now().instant,before+14400000)
const replay=clock.skip(skip)
assert.equal(clock.now().instant,before+14400000)
const civil={windows,minute:clock.now().minute,result:result.status,retry:replay.status}
release()
clock.stop()
const dir='tools/things/street-furniture-survey/'
const k=JSON.parse(gunzipSync(readFileSync(dir+readdirSync(dir).find(f=>f.startsWith('k-roads-')&&f.endsWith('.json.gz')))))
const atOntario=k.data.flatMap(b=>b.features).map(f=>f.attributes).filter(a=>/^(CHARLES|DUKE) ST/.test(a.STREET)&&a.STATUS==='ACTIVE'&&
 /ONTARIO/.test(a.FROM_STREET+a.TO_STREET)).map(a=>[a.ROADSEGMENTID,a.STREET,a.FLOW_DIRECTION])
const stops=drives.flatMap(d=>d.stops)
const world={date:data.date,tiles:data.tiles.length,drives:drives.length,stops:tally(stops,r=>r[1]),poles:signals.length,
 inBounds:signals.filter(s=>insideWorld(...s.p)).length,heads:signals.reduce((s,h)=>s+(h.span>6.1?3:2),0),
 offsets:tally(signals,s=>s.offset),laneOffsets:tally(stops.filter(s=>s[1]>=0),s=>s[2]),gates:new Set(walk.map(e=>e.gate)).size,
 signalled:controls.size,planHits:hits.length,affected:new Set(hits.map(r=>r.row)).size,ladderEdges:edgeList.length}
const patterns={
 signal:/\btrafficLight\b|streetPlan\b|\.signals\b|(?:\b(?:group|offset)\b.{0,28}(?:33|66)\b)|\b(?:144\.|trafficSignal|Signal|trafficDemand|signalD|CrossingLights|railCrossings)\b/,
 control:/\b(?:Crossings|Traffic|registerGate|holdingLimit|pedestrianLimit|navigationTraffic|navigationQA|Transit|Lrv|crossingUsers|traffic\.tick|traffic\.clock|registerNetwork)\b|things\/(?:navigation|game-clock)|\.stops\b/,
 render:/\bgfx\.time|\.elapsed\b|walk\.(?:freeze|go|update|render|info|chase|clockQA|navigation|traffic)|#(?:scene|loading|mini|chart)\b/,
 pack:/campus\.json|streets-|terrain-mask|ground-surfaces|world-streaming|(?:build|map|streets|graphics|site|traffic|survey|play|views|world|transit|ion|rail-line)\.(?:mjs|ts)/,
 lifetime:/localStorage|sessionStorage|pagehide|WeakMap|WeakSet|onCleanup|\b(?:cache|cached|generation|installed|dispose|setup|riderStart|onDuty)\b/
}
const files={}
for(const base of ['src','tests','tools']){
 for(const f of readdirSync(base,{recursive:true}).sort()){
  if(!/\.(?:ts|js|mjs|py|sh|html)$/.test(f)||/secret|claim|spec-junction-control-and-signal-timing|world\/(?:sign|access|client|api|repository)\.mjs/i.test(f))continue
  const path=base+'/'+f,code=readFileSync(path,'utf8')
  const groups=Object.keys(patterns).filter(k=>patterns[k].test(code))
  if(groups.some(k=>k!=='lifetime'))files[path]=groups
 }
}
const dependants=load().filter(t=>t.deps.includes('junction-control-and-signal-timing')).map(t=>t.id)
console.log(JSON.stringify({world,civil,rail,ladder,hits:hits.filter(r=>[1356,2922,2923].includes(r.row)),westTurns,westRoutes,drivers,
 roads:k.source,atOntario,dependants,inventory:tally(Object.keys(files),p=>p.split('/')[0]),files:process.argv.includes('--inventory')?files:undefined},null,2))
