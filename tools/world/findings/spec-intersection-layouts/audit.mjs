// Run at source root. This reads production road data and exercises the real navigation search.
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import proj4 from 'proj4'
import {profiles,stopLines} from '../../../streets-profile.mjs'
import {point} from '../../../elevation.mjs'
import {lanes} from '../../../things/navigation/lanes.mjs'
import {project,search} from '../../../../src/things/navigation/search.ts'
import {distSq,segments} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

const raw=readFileSync('public/assets/campus.json')
const data=JSON.parse(raw)
const {streetPlan:plan,streets,drives}=data
const pages=new Map(),graph=lanes(data,pages)
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const fix=n=>+n.toFixed(6)
const tally=(list,fn)=>Object.fromEntries(Object.entries(Object.groupBy(list,fn)).map(([k,v])=>[k,v.length]))
const route=(offset,i,j,station)=>{
 const lane=graph[i],k=lane.line.stops.findIndex(s=>s[2]===offset)
 const [s,g]=lane.line.stops[k]
 const at=lane.at(s),entry=lane.entries[k],hold=Math.min(s-2.368-.59,(entry??Infinity)-.8)
 const pose=(id,d)=>{const [x,z]=graph[id].at(d);return {x,z,support:'lane:'+id}}
 const start=pose(i,offset===29&&j!==i?s-60:hold),goal=pose(j,station??s+40)
 const keys=offset===39?['1_-1','1_-2']:['0_2','-1_2']
 const edges=keys.flatMap(k=>pages.get(k)),profile={mode:'drive'}
 for(const pose of [start,goal])assert.ok(project(edges,pose,profile),'Missing endpoint '+pose.support)
 const result=search(edges,{actor:'test',trip:'local',departure:0,profile,start,goal})
 const bars=plan.paint.flatMap((b,id)=>b.w===.457?[{id,d:Math.sqrt(distSq(...at,...b.p))}]:[]).sort((a,b)=>a.d-b.d)
 const mark=plan.paint[bars[0].id]
 return {i,j,s,g,offset,at:at.map(fix),entry,hold:fix(hold),start,goal,bar:bars[0].id,gap:fix(bars[0].d),length:fix(distance(...mark.p)),
  keys,route:result?{metres:fix(result.metres),wait:fix(result.sections.reduce((s,e)=>s+e.wait,0)),turns:result.sections.filter(e=>e.kind==='turn').map(e=>e.id)}:null}
}
const trips=[route(39,9,16,32),route(39,9,9),route(39,10,10),route(39,10,16,32),route(39,11,11),
 ...[8,9,10,11,12,13,14,15].map(i=>route(29,i,i)),route(29,11,15,1860),route(29,15,9,1920),route(29,13,11,945)]
const ring=[[18,1157],[24,1192],[25,1203]].map(([i,id])=>{
 const l=graph[i],s=l.line.stops.filter(r=>r[1]===-1).at(-1)[0]
 const p=plan.paint[id].p
 return {i,id,s,at:l.at(s).map(fix),p,length:fix(distance(...p)),gap:fix(Math.sqrt(distSq(...l.at(s),...p)))}
})
const pockets=profiles.university.turns.filter(([side,a,b])=>[356,485,1318,1465.9].includes(a)).map(([side,a,b,kind])=>{
 const span=b-a,bar=side===1?b:a
 const dashed=Math.min(span*.53,Math.max(12,span-27))
 return {side,a,b,kind,span:fix(span),dashed:fix(dashed),solid:fix(span-dashed),bar,adjusted:stopLines.university[bar]}
})
const lines=[3185,3186,1356,2922,2923,2929,601,602,603,2744,1319,2745,792,801,1320,2746].map(i=>{
 const {p,w,type}=streets[i]
 return {i,type,w,from:p[0],to:p.at(-1),length:fix([...segments(p)].reduce((s,r)=>s+r[2],0))}
})
const grid=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
// Upper-left pixel-edge coordinates. Each manual cue is approximate. No registration or survey correction.
const picks=[
 ['Phillip',1356,529,399,0],['Phillip',1356,631,587,1],
 ['Phillip',140,255,677],['Phillip',144,669,463],['Phillip',null,562,752],
 ['Westmount',2744,349,718,2],['Westmount',1319,682,874,2],['Westmount',2745,821,554,2],
 ['Westmount',null,720,815],['Westmount',null,774,582],['Westmount',null,380,659]
].map(([site,id,u,v,index])=>{
 const [x,y]=site==='Phillip'?[537458.6,4813397]:[537034.5,4812532]
 const at=point(...grid.forward([x+u/10,y-v/10]))
 const pair=streets[id]?.p
 const game=id===null?null:index===undefined?plan.symbols[id].slice(0,2):index===2?pair[0].map((p,i)=>(p+pair[1][i])/2):pair[index]
 return {site,id,u,v,at,game,delta:game&&fix(distance(at,game))}
})
const dir='tools/things/street-furniture-survey/'
const pinned=prefix=>{
 const files=readdirSync(dir).filter(f=>f.startsWith(prefix+'-')&&f.endsWith('.json.gz'))
 assert.equal(files.length,1)
 const file=files[0]
 return {file,...JSON.parse(gunzipSync(readFileSync(dir+file)))}
}
const municipal={}
for(const city of ['w','k']){
 const {file,data}=pinned(city+'-roads'),endpoints=new Map(),seen=new Set()
 for(const {attributes:a,geometry:g} of data.flatMap(p=>p.features)){
  if(city==='k'&&a.STATUS!=='ACTIVE'||city==='w'&&a.STATUS_PHYSICAL!=='BUILT')continue
  const key=JSON.stringify([a.SEGMENT_ID??a.ROADSEGMENTID,g.paths])
  if(seen.has(key))continue
  seen.add(key)
  for(const line of g.paths)for(const v of [line[0],line.at(-1)]){
   const k=v.join(',')
   endpoints.set(k,(endpoints.get(k)??0)+1)
  }
 }
 assert.ok(seen.size>0)
 municipal[city]={file,distinct:seen.size,degree:tally([...endpoints.values()],v=>v)}
}
const ways=pinned('ways-w')
const links=ways.elements.filter(e=>[143668958,143668960,143668963].includes(e.id)).map(e=>{
 const p=e.geometry.map(({lon,lat})=>point(lon,lat))
 const closest=[601,602,603].map(i=>{
  const gap=p.map(a=>Math.min(...[...segments(streets[i].p)].map(([b,c])=>Math.sqrt(distSq(...a,b,c)))))
  return {i,max:fix(Math.max(...gap)),first:fix(gap[0]),last:fix(gap.at(-1))}
 }).sort((a,b)=>a.max-b.max)[0]
 return {way:e.id,version:e.version,date:e.timestamp,oneway:e.tags.oneway,start:p[0],end:p.at(-1),closest}
})
const westTurns=[...pages.values()].flat().filter(e=>e.kind==='turn'&&distance(e.a,[46,640])<70).length
const malformed=plan.patches.flatMap((p,i)=>p.p.flat().every(Number.isFinite)?[]:[i])
const byGroup=tally(drives.flatMap(d=>d.stops),s=>s[1])
const consumers=load().filter(t=>t.deps.includes('intersection-layouts')).map(t=>t.id)
const files={},counts={}
const patterns={
 geometry:/\b(?:streetPlan|Paint|Signal|universityDrive|universityCurb|universityPaint|cornerBars|connectDrives|curbSections|circles|rotary|zebra|trafficLight|Crossings|junctions|Lane|Traffic|drives)\b|streets-|\.cross\b|\.turns\b|\.signals\b/,
 navigation:/things\/navigation|\b(?:navigation|navigationTraffic|busShift|itinerary|fleetRoute|carriageways|registerNetwork|registerGate|routes|Guidance|Paths|Stroll)\b/,
 build:/campus\.json|streets\.mjs|ground-surfaces|world-streaming|placement-data|terrain-mask|(?:build|map|aerial|graphics|streets|junctions|traffic|terrain|hud|site|world|play|views)\.(?:ts|mjs)/,
 capture:/\b(?:walk\.(?:go|freeze|chase|render|update|info|traffic|terrain)|groundQA|materialQA|registerCapture)\b|#(?:scene|loading|full|mini|chart)\b/,
 life:/localStorage|sessionStorage|pagehide|WeakMap|WeakSet|onCleanup|\b(?:installed|fitted|cached|cache|dispose|generation|installedProps|setup)\b/
}
for(const base of ['src','tests','tools']){
 for(const f of readdirSync(base,{recursive:true}).sort()){
  if(!/\.(?:ts|js|mjs|py|sh|html)$/.test(f)||/secret|claim|spec-intersection-layouts/i.test(f))continue
  const path=base+'/'+f,code=readFileSync(path,'utf8')
  const tags=Object.keys(patterns).filter(k=>patterns[k].test(code))
  if(tags.some(k=>k!=='life'))files[path]=tags
 }
 counts[base]=Object.keys(files).filter(k=>k.startsWith(base+'/')).length
}
console.log(JSON.stringify({date:data.date,sha256:createHash('sha256').update(raw).digest('hex'),tiles:data.tiles.length,
 signals:plan.signals.length,byGroup,patches:plan.patches.length,malformed,westTurns,ring,pockets,trips,lines,picks,municipal,
 osm:{file:ways.file,date:ways.timestamp_osm_base,links},consumers,counts,files:process.argv.includes('--inventory')?files:undefined},null,2))
