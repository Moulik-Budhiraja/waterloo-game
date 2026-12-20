// Read-only comparison of the survey and the pre-adoption map. Run from the source root.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {distribution,conductors} from '../../../../src/streets-power.ts'
import {key} from '../../../../src/things/world-streaming/index.ts'
import {selection} from '../../../../src/things/street-furniture-survey/index.ts'

const family='utility-poles-and-wires'
const count=(rows,fn)=>Object.fromEntries(Object.entries(Object.groupBy(rows,fn)).map(([k,v])=>[k,v.length]))
const {date,streetPlan:plan,tiles}=JSON.parse(readFileSync('public/assets/campus.json'))
const grid=distribution(plan)
const posts=plan.posts.filter(p=>['power','utility'].includes(p[3]))
const pins=new Set(plan.cables.flat().map(p=>p.join()))
const poles=new Set(posts.map(([x,z])=>[x,z].join()))
const lines=grid.spans.flatMap(conductors)
const cross=grid.spans.filter(({a,b})=>key(...a)!==key(...b))
console.log({date,tiles:tiles.length,posts:plan.posts.length,hosts:count(posts,p=>p[3]),unique:poles.size,
 paired:posts.filter(p=>p[4]==='paired').length,inside:posts.filter(([x,z])=>insideWorld(x,z)).length,
 onTiles:posts.filter(([x,z])=>tiles.includes(key(x,z))).length,
 polesWithoutPin:[...poles].filter(p=>!pins.has(p)).length,pinsWithoutPole:[...pins].filter(p=>!poles.has(p)).length,
 profiles:count(plan.supplies,r=>r[1]),paths:plan.cables.length,pins:pins.size,
 wood:count(posts,([x,z])=>grid.at(x,z)?.wood??'unknown'),spans:grid.spans.length,lines:lines.length,
 lengths:[Math.min(...grid.spans.map(s=>s.d)),Math.max(...grid.spans.map(s=>s.d))],
 heavy:lines.filter(q=>q.heavy).length,acrossPages:cross.length,linesAcross:cross.flatMap(conductors).length,
 insideLines:grid.spans.filter(s=>insideWorld(...s.a)||insideWorld(...s.b)).flatMap(conductors).length})
for(const i of [14,64,68]){
 const s=grid.spans[i],w=conductors(s)
 console.log({i,a:s.a,b:s.b,keys:[key(...s.a),key(...s.b)],d:s.d,lines:w.length,upper:w[0],lower:w.at(-1)})
}
const joint=[652.04,-331.06]
const junction=grid.spans.filter(s=>[s.a,s.b].some(p=>p.join()===joint.join()))
console.log('University and Lester',{joint,tiers:grid.at(...joint).arms.length,ends:junction.map(s=>conductors(s).length)})

const survey='tools/things/street-furniture-survey/'
const {files,revision}=JSON.parse(readFileSync(survey+'atlas.json'))
const unpack=file=>JSON.parse(gunzipSync(readFileSync(file)))
function snapshot(name){
 const {family,digest}=files[name]
 const folder=family?'placements/'+family+'/':''
 return unpack(survey+folder+name+'-'+digest+'.json.gz')
}
for(const name of ['w-roads','k-roads','k-hydro-poles','k-traffic-poles']){
 const rows=snapshot(name).data.flatMap(p=>p.features).map(r=>r.attributes)
 const fields=name==='k-hydro-poles'?['MATERIAL','POLE_USE']:name==='k-traffic-poles'?['MOUNTING_TYPE']:[]
 console.log(name,rows.length,Object.fromEntries(fields.map(field=>[field,count(rows,r=>r[field])])))
 if(name==='k-roads')console.log('Aerial control',rows.find(r=>r.ROADSEGMENTID===8763))
}
const byId=new Map()
for(const f of selection(family)){
 const dir=survey+'placements/'+f+'/'
 const {survey:lock}=JSON.parse(readFileSync(dir+'family.json'))
 if(lock.atlas!==revision)throw Error('Different survey revisions for '+f)
 const ledger=new Map(unpack(dir+lock.file).filter(row=>row[0]==='osm').map(row=>[row[1],row[4]]))
 const hits=snapshot('osm-'+f).filter(r=>r.element.tags.power==='pole')
 console.log(f,count(hits,r=>r.areas.join()),count(hits,r=>ledger.get(r.element.type+'/'+r.element.id)))
 for(const {areas,element:e} of hits){
  const id=e.type+'/'+e.id
  if(byId.has(id))throw Error('Review duplicate '+id)
  const [x,z]=point(e.lon,e.lat)
  let d=Infinity
  for(const [u,v] of posts)d=Math.min(d,Math.hypot(x-u,z-v))
  byId.set(id,{...e.tags,areas,x,z,d})
 }
}
for(const city of ['W','K']){
 const rows=[...byId.values()].filter(r=>r.areas.includes(city))
 console.log({city,rows:rows.length,onTiles:rows.filter(r=>tiles.includes(key(r.x,r.z))).length,
  inside:rows.filter(r=>insideWorld(r.x,r.z)).length,within2m:rows.filter(r=>r.d<=2).length,
  ...Object.fromEntries(['material','transformer','line_attachment','traffic_sign','phases'].map(field=>[field,count(rows,r=>r[field]??'unknown')]))})
}
console.log('consumers',load().filter(i=>i.deps.includes(family)).map(i=>i.id))
