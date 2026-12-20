// Offline from the source root. The optional inventory lists matching callers and guards.
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {point} from '../../../elevation.mjs'
import {lanes} from '../../../things/navigation/lanes.mjs'
import {reconcile} from '../../../things/navigation/municipal.mjs'
import {search} from '../../../../src/things/navigation/search.ts'
import {insideWorld} from '../../../../src/geo.ts'
import proj4 from 'proj4'
const json=p=>JSON.parse(readFileSync(p,'utf8'))
const data=json('public/assets/campus.json')
const tally=(list,key)=>Object.fromEntries(Object.entries(Object.groupBy(list,key)).map(([k,v])=>[k,v.length]))
const dir='tools/things/street-furniture-survey/'
const municipal={}
for(const city of ['w','k']){
 const files=readdirSync(dir).filter(f=>f.startsWith(city+'-roads-')&&f.endsWith('.json.gz'))
 if(files.length!==1)throw Error('Check the pinned '+city+' survey')
 const records=JSON.parse(gunzipSync(readFileSync(dir+files[0]))).data.flatMap(p=>p.features)
 const id=f=>f.attributes.SEGMENT_ID??f.attributes.ROADSEGMENTID
 const groups=Object.groupBy(records,id)
 const duplicates=Object.entries(groups).filter(([,r])=>r.length>1).map(([key,rows])=>({
  key,oids:rows.map(f=>f.attributes.OBJECTID),geometries:new Set(rows.map(f=>JSON.stringify(f.geometry))).size
 }))
 const selected=city==='w'?[7181,7291,268]:[6668,602283,22645]
 const controls=selected.map(n=>{
  const p=groups[n][0].geometry.paths[0].map(a=>point(...a))
  return {id:n,first:p[0],last:p.at(-1),inside:p.some(a=>insideWorld(...a))}
 })
 municipal[city]={file:files[0],rows:records.length,ids:Object.keys(groups).length,duplicates,controls}
}
const pages=new Map(),roads=lanes(data,pages),r=roads[9],b=roads[16]
const pose=(i,s)=>{const [x,z]=roads[i].at(s);return {x,z,support:'lane:'+i}}
const trip=search([...pages.get('1_-1'),...pages.get('1_-2')],{
 actor:'test',trip:'a',departure:0,profile:{mode:'drive'},start:pose(9,868.434),goal:pose(16,32)
})
const stop=r.line.stops.findIndex(([s])=>s===874.3)
const port=trip.sections.find(e=>e.b[1]===-256)
const crossing=data.streets[1356].p
const picks=[[529,399],[631,587]].map(([u,v])=>point(...proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326',[537458.6+u/10,4813397-v/10])))
const delta=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const marks={crossing,picks,miss:picks.map((p,i)=>delta(p,crossing[i])),control:delta(municipal.w.controls[0].first,data.streets[4843].p[0])}
const streetRows=[1606,4842,4843,4940,5043].map(i=>{
 const s=data.streets[i]
 return [i,s.type,s.name,s.w,s.p[0],s.p.at(-1)]
})
const patterns={
 source:/\b(?:streets|drives|streetPlan|curbSections|streetCurbs|connectDrives|reconstructRoad|surveyGuide|sectionAt|merchantGrade|stationCurbs)\b|streets-|campus\.json|road[s]?\.json/,
 traffic:/\b(?:Drive|Lane|Traffic|trafficLight|Crossings|busShift|itinerary|fleetRoute|reconcile|carriageways|navigationTraffic|registerNetwork|registerGate|navigationPorts|navigationCosts)\b|\b(?:shift|traffic|fleet-route|municipal|lanes|navigation|paged)\.(?:ts|mjs)/,
 ground:/\b(?:Ground|Surfaces|Atlas|Terrain|Corridor|LocalGround|Physics|Plan|Aerial|Hud|drawMap|groundQA|groundAt|baseSurface|groundRegion|sweepGround|stageGround|stageTerrain|groundChanged|groundReady)\b|ground-surfaces|world-streaming|placement-data|level-of-detail|cover\.bin|ground\.bin/,
 harness:/\b(?:world|terrain-mask|build|map|play|views)\.mjs|\bwalk\.(?:go|freeze|chase|render|update|terrain|info|navigation|streaming|traffic)\b|#(?:mini|chart|full|scene|loading)\b/,
 lifetime:/\b(?:localStorage|sessionStorage|pagehide|WeakMap|WeakSet|onCleanup|installed|fitted|pinGeneration|cache|cached|programCacheKey)\b/
}
const inventory={},files={}
for(const base of ['src','tests','tools']){
 for(const f of readdirSync(base,{recursive:true}).sort()){
  if(!/\.(ts|js|mjs|py|sh|html)$/.test(f)||/claim|secret|spec-road-network-geometry/i.test(f))continue
  const name=base+'/'+f,code=readFileSync(name,'utf8')
  const tags=Object.keys(patterns).filter(k=>patterns[k].test(code))
  if(tags.length)inventory[name]=tags
 }
 files[base]=Object.keys(inventory).filter(n=>n.startsWith(base+'/')).length
}
const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).sort()
 .flatMap(f=>json('design/wishlist/'+f).filter(r=>r.deps.includes('road-network-geometry')).map(r=>r.id))
const {streets,drives,streetPlan}=data
console.log(JSON.stringify({date:data.date,tiles:new Set(data.tiles).size,streets:streets.length,types:tally(streets,s=>s.type),
 crossings:streets.filter(s=>s.type==='foot'&&s.cross).length,streetRows,marks,
 curbs:streetPlan.curbs.length,patches:streetPlan.patches.length,paint:streetPlan.paint.length,signals:streetPlan.signals.length,
 drives:drives.length,points:drives.flatMap(d=>d.p).length,from:drives.filter(d=>d.from).length,next:drives.filter(d=>d.next).length,
 loops:roads.slice(0,drives.length).filter(l=>l.loop).length,stops:tally(drives.flatMap(d=>d.stops),s=>s[1]),
 municipal,legacy:tally(reconcile(data),e=>e.reason),roads:roads.length,edges:tally([...pages.values()].flat(),e=>e.kind),
 junction:{stop:r.line.stops[stop],entry:r.entries[stop],turn:r.turns.find(t=>t.to===16),end:b.at(32),
  speeds:[r.line.speed,b.line.speed],port:[port.end,port.b],wait:trip.sections[0].wait,metres:trip.metres},
 direct:consumers.length,consumers,files,inventory:process.argv.includes('--inventory')?inventory:undefined},null,2))
