// Run from the source root with Node 24. See the spec for source dates and licences.
// --survey DIR reads the six public responses described below and prints the compact snapshot.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {insideWorld,inRing,winding,distSq} from '../../../../src/geo.ts'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {createLandmarks} from '../../../../src/things/landmark-register/index.ts'

const read=file=>JSON.parse(readFileSync(file,'utf8'))
const item='fairway-road-power-centre'
const hosts={
 '560':[2040395],
 '589 and pads':[2040755,2136110,2136111,2136112],
 '655':[2058233,2058234,2058235,2058236,2058237,2058238,2058239,2087795],
 '10 Manitou':[2143422,2143423,2143424,2143425],
 '385':[2040038,2040227,2137542],
 '225':[2134251,2159238],
 'King end':[2072175,2033308,2088299,2033374],
 'other register fronts':[2040282,2040598,2039606,2040300,2040587,2040560]
}
const ids=Object.values(hosts).flat()
const lots=[446928839,446928840,446928557,446928558,446928559,446928599,446928600,446928601,446928602,
 513344757,513344758,513344759,513344802,446924716,446924750,446924753,446924754,493739104,1280389340]
const lights=[725,726,727,728,713,729,808]
const groups=(rows,fn)=>Object.fromEntries(Object.entries(Object.groupBy(rows,fn)).map(([k,v])=>[k,v.length]))
const round=n=>Number(n.toFixed(3))
function survey(dir){
 // ArcGIS query, f=json, outSR=4326, all attributes below. For active.json (Building_Outlines)
 // and region.json (Region Roads), intersect EPSG:4326 envelope -80.4545,43.417,-80.429,43.4305.
 // Filter buildings by STATUS='ACTIVE' AND Shape__Area >= 100.
 // selected.json (Addresses) uses STREET='FAIRWAY RD S' OR (STREET='KING ST E' AND CIVIC_NO IN (2899,2960)).
 // pois.json is Overpass out meta geom for way[amenity=parking] in that envelope.
 // Include way[highway][name="Fairway Road South"] in pois.json. For routes.json use the
 // same envelope and out meta geom for node[entrance], way[highway=service] and way[highway=footway].
 // fcr.html is First Capital's Fairway Plaza leasing page. Use only numeric unit facts.
 function features(file){
  const result=read(join(dir,file+'.json'))
  assert(!result.exceededTransferLimit&&!result.error)
  return result.features
 }
 const buildings=features('active'),addresses=features('selected'),roads=features('region')
 const outlines=ids.map(id=>{
  const matches=buildings.filter(b=>b.attributes.BUILDINGID===id)
  assert.equal(matches.length,1,String(id))
  const {geometry:{rings},attributes:a}=matches[0]
  const hits=addresses.filter(({geometry:{x,y}})=>rings.filter(r=>inRing(x,y,r)).length%2)
  return {id,storeys:a.STORIES,area:round(a.Shape__Area),civics:groups(hits,f=>f.attributes.CIVIC_NO),
   rings:rings.map(r=>r.map(p=>point(...p)))}
 })
 const sections=roads.map(f=>f.attributes).filter(a=>a.FullStreetName==='Fairway Rd S')
  .map(a=>[a.RMWID,a.NumberofLanes,a.AADT]).sort()
 const osm=read(join(dir,'pois.json'))
 const routes=read(join(dir,'routes.json'))
 assert(!osm.remark&&!routes.remark)
 const roadNodes=new Set(osm.elements.filter(e=>e.tags.name==='Fairway Road South').flatMap(e=>e.nodes))
 const links=[],entrances=[]
 for(const e of routes.elements){
  if(e.type==='node'&&e.tags.entrance){
   const p=point(e.lon,e.lat)
   for(const b of outlines){
    const distances=b.rings.flatMap(r=>r.slice(1).map((q,i)=>Math.sqrt(distSq(...p,r[i],q))))
    const gap=Math.min(...distances)
    if(gap<8)entrances.push([e.id,b.id,p,round(gap)])
   }
  }else if(e.tags.highway==='service'){
   e.nodes.forEach((n,i)=>{
    const p=e.geometry[i]
    if(roadNodes.has(n))links.push([e.id,n,point(p.lon,p.lat),e.tags.oneway??null,e.tags.access??null])
   })
  }
 }
 const parking=lots.map(id=>{
  const g=osm.elements.find(e=>e.type==='way'&&e.id===id)
  assert.equal(g.tags.amenity,'parking')
  assert.equal(g.nodes[0],g.nodes.at(-1))
  return [id,g.version,round(Math.abs(winding(g.geometry.map(p=>point(p.lon,p.lat))))),g.tags.capacity??null,g.geometry.map(p=>point(p.lon,p.lat))]
 })
 const page=readFileSync(join(dir,'fcr.html'),'utf8')
 const units=[...page.matchAll(/data-spaceid="(2110\d-[A-Z0-9]+)"[^>]*>\s*([\d,]+)\s*SF/g)]
  .map(([,id,sf])=>[id,Number(sf.replaceAll(',',''))])
 const available=page.match(/class="spaceNumber highlightJS" data-spaceid="([^"]+)"[\s\S]*?>\s*([\d,]+)\s*SF/)
 units.push([available[1],Number(available[2].replaceAll(',',''))])
 return {credit:'Contains information licensed under the Open Government Licence of the City of Kitchener. Roads: Region of Waterloo. Parking and approaches: © OpenStreetMap contributors, ODbL (https://www.openstreetmap.org/copyright). Unit areas: First Capital.',date:'2026-12-26',osm:osm.osm3s.timestamp_osm_base,
  accessDate:routes.osm3s.timestamp_osm_base,outlines,sections,parking,links,entrances,units:units.sort(),available:available[1]}
}
if(process.argv[2]==='--survey'){
 console.log(JSON.stringify(survey(process.argv[3])).replaceAll('},{"id":','},\n{"id":'))
 process.exit(0)
}
const {outlines,sections,parking,units,available,links,entrances}=read(new URL('survey.json',import.meta.url))
const dir='public/assets/things/landmark-register/'
const {revision,counts}=read(dir+'placements/sites/manifest.json')
const register=createLandmarks(null,read(dir+revision+'.json'),counts.total,new AbortController().signal)
const records=register.forItem(item)
console.log('Catalogue',records.length,'parts',new Set(records.flatMap(p=>p.parts.map(s=>s.id))).size,
 'by civic',groups(records,p=>p.address.number),'dependants',load().filter(r=>r.deps.includes(item)).map(r=>r.id))
for(const [type,id] of [['way',39661761],['node',475477586],['way',144276553],['way',458503468]])
 console.log(type,id,register.bySource(type,id).map(p=>p.id))
assert.deepEqual(outlines.map(o=>o.id),ids)
assert.equal(new Set(ids).size,ids.length)
assert.deepEqual(parking.map(p=>p[0]),lots)
assert.equal(new Set(units.map(u=>u[0])).size,units.length)
const custom=outlines.filter(o=>!hosts['other register fronts'].includes(o.id))
console.log('Outlines',ids.length,'core',custom.length,'storeys',groups(outlines,b=>b.storeys),
 'inside',outlines.filter(o=>o.rings.flat().some(p=>insideWorld(...p))).length)
for(const o of outlines){
 const p=o.rings.flat(),xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
 assert(o.rings.every(r=>String(r.at(-1))===String(r[0])&&Math.abs(winding(r))>0))
 console.log(o.id,o.area,o.storeys,JSON.stringify(o.civics),Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs))
}
console.log('Space rows',groups(units,([id])=>id.slice(0,5)),units.length,'sf',units.reduce((n,u)=>n+u[1],0),
 'available',units.filter(([id])=>id===available),'nonshop',units.filter(([id])=>id.includes('-AT')||id.includes('-A02')))
console.log('Lots',parking.length,round(parking.reduce((n,p)=>n+p[2],0)),'capacities',parking.filter(p=>p[3]!==null).length)
for(const [id,,area,,ring] of parking){
 assert.equal(round(Math.abs(winding(ring))),area,'Parking way '+id)
}
console.log('Service links',links.length,'nodes',new Set(links.map(l=>l[1])).size,'entrances',entrances)
console.log('Sections',sections.length,groups(sections,s=>s[2]))
for(const [id,edges] of [[2040038,[4,12,14]],[2058236,[5,7,9]],[2040755,[5,7]],[2040395,[2]],[2134251,[44]],[2033374,[2]]]){
 const r=outlines.find(o=>o.id===id).rings[0]
 for(const i of edges){
  const [x,z]=r[i],[a,b]=r[i+1]
  console.log('Edge',id,i,Math.hypot(x-a,z-b).toFixed(2),'midpoint',(x+a)/2,(z+b)/2)
 }
}
for(const [id,edge] of [[2040038,12],[2058236,9],[2040755,5],[2040395,2],[2134251,44],[2033374,2]]){
 const r=outlines.find(o=>o.id===id).rings[0]
 const [x,z]=r[edge],[a,b]=r[edge+1],length=Math.hypot(a-x,b-z)
 const east=(x+a)/2+10*(b-z)/length,south=(z+b)/2+10*(x-a)/length
 assert(!outlines.some(o=>o.rings.filter(q=>inRing(east,south,q)).length%2))
 const hits=parking.filter(p=>inRing(east,south,p[4])).map(p=>p[0])
 console.log('Inspection pose',id,edge,round(east),round(south),Math.atan2(b-z,x-a).toFixed(6),hits)
}
const j=read('tools/things/junction-control-and-signal-timing/inventory.json')
const controllers=j.controllers.filter(r=>/Fairway Rd S/.test(r[3])).sort((a,b)=>a[5][0]-b[5][0])
assert.equal(controllers.length,lights.length)
controllers.forEach(([id,,,name,mode,[x,z]],i)=>{
 const [,number,,status,lon,lat]=j.lights.find(r=>r[1]===lights[i])
 const [a,b]=point(lon,lat)
 console.log(id,name,mode,x,z,number,status,round(Math.hypot(a-x,b-z)))
})
for(const aadt of [...new Set(sections.map(r=>r[2]))].sort())
 console.log('October 13:00',aadt,'Tuesday',round(aadt*1.073*1.04*1539/24308),'Saturday',round(aadt*.88*1.04*.082))
