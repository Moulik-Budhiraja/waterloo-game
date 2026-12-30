// Read-only pre-migration measurements. Run from the source root in Node 24.
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group} from 'three'
import {readFamily} from '../../../things/placement-data/cli.mjs'
import {load} from '../../wishlist.mjs'
import {layersFor} from '../../../../src/things/street-furniture-survey/index.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {key} from '../../../../src/things/world-streaming/index.ts'
import {local,insideWorld} from '../../../../src/geo.ts'
import {distribution} from '../../../../src/streets-power.ts'
import {Air} from '../../../../src/horizon.ts'
import {CampusProps} from '../../../../src/site.ts'
import {Physics} from '../../../../src/physics.ts'
import {data,plan,labels} from '../../../../tests/world.mjs'

function count(rows,field){
  return Object.fromEntries(Object.entries(Object.groupBy(rows,field)).map(([k,v])=>[k,v.length]))
}

const survey='tools/things/street-furniture-survey/'
function snapshot(prefix,dir=survey+'placements/light-supports/'){
  const files=readdirSync(dir).filter(n=>n.startsWith(prefix+'-')&&n.endsWith('.json.gz'))
  if(files.length!==1)throw Error('Check survey snapshot for '+prefix)
  return JSON.parse(gunzipSync(readFileSync(dir+files[0])))
}

for(const city of ['w','k']){
  const roads=snapshot(city+'-roads',survey)
  console.log(city,'road rows',roads.selection.edited,roads.data.reduce((n,page)=>n+page.features.length,0))
}
const hydro=snapshot('k-hydro-poles')
const poles=hydro.data.flatMap(p=>p.features.map(f=>f.attributes))
const osm=snapshot('osm-light-supports')
const ledger=snapshot('ledger')
console.log('hydro',hydro.selection.edited,poles.length,new Set(poles.map(p=>p.G3E_FID)).size)
console.log('published support classes',poles.filter(p=>[964904,296448].includes(p.G3E_FID)).map(p=>[p.G3E_FID,p.CLASS]))
for(const name of ['OWNER','STATE','POLE_USE','MATERIAL','CLASS','HEIGHT'])console.log(name,count(poles,p=>p[name]))
console.log('OSM areas',count(osm,r=>r.areas.join()),'also power=pole',
  count(osm.filter(r=>r.element.tags.power==='pole'),r=>r.areas.join()))
for(const name of ['street_lamp','lamp:count','lamp_type'])console.log(name,count(osm,r=>r.element.tags[name]))
console.log('support ledger',ledger.length,count(ledger,r=>r[0]+'/'+r[4]))
for(const layer of layersFor('street-lights')){
  const [owner,family]=layer.split('/')
  const rows=readFamily(owner,family).rows()
  console.log(layer,rows.length,rows.slice(0,2).map(r=>[r.id,r.anchor,r.attributes.role,r.yaw,
    insideWorld(...r.anchor),data.tiles.includes(key(...r.anchor))]))
}
console.log('consumers',load().filter(t=>t.deps.includes('street-lights')).map(t=>t.id))

// Compare each expected head against actual Air.add calls after placement filters.
// Match in three dimensions and consume once. Do not use the halo list as a pole count.
const air=new Air(),add=air.add.bind(air),emissions=[]
air.add=(...args)=>{
  if(args[3]===19.6&&args[4]===.89&&args[5])emissions.push(args.slice(0,3))
  add(...args)
}
const phys=new Physics(plan)
const site=new CampusProps(phys,{...labels,air},new Group())
const grid=distribution(data.streetPlan),posts=data.streetPlan.posts
const lights=[],bare=[],missing=[],barriers=[]
const classify=r=>r.kind+(r.paired?'-pair':'')
const expected=emissions.length
for(const [id,[x,z,a,kind,label]] of posts.entries()){
  if(!['power','utility','single','double'].includes(kind))continue
  const circles=(phys.outdoor.grid.at(x,z)??[]).filter(c=>c.a[0]===x&&c.a[1]===z&&c.r===.174)
  if(circles.length!==1)barriers.push([id,circles.length])
  const row={id,x,z,kind,paired:label==='paired',wood:grid.at(x,z)?.wood,heads:[]}
  if(kind==='utility'&&!row.paired){bare.push(row);continue}
  lights.push(row)
  const sides=kind==='utility'?[1]:kind==='double'||row.paired?[-1,1]:[-1]
  for(const side of sides){
    const [u,v]=local(x,z,a-Math.PI/2,side*3.073,0)
    const h=plan.terrain.at(x,z)+(kind==='power'||kind==='utility'?8.483:8.704)+.973
    const i=emissions.findIndex(([e,y,s])=>Math.hypot(u-e,h-y,v-s)<.0001)
    if(i<0)missing.push([id,side])
    else row.heads.push(emissions.splice(i,1)[0])
  }
}
console.log({date:data.date,tiles:data.tiles.length,posts:posts.length,lit:lights.length,
  types:count(lights,classify),bare:bare.length,hydro:count(lights.filter(r=>r.kind==='power'),r=>r.wood),
  registeredHeads:expected,unmatched:emissions.length,missing,barriers,spans:grid.spans.length,
  outside:count(lights.filter(r=>!insideWorld(r.x,r.z)),classify),
  offTile:lights.filter(r=>!data.tiles.includes(key(r.x,r.z))).length,
  lotMasts:posts.filter(p=>p[3]==='mast').length,campusLamps:site.lamps.length,stopFaces:site.stopFaces.length})
for(const id of [136,155,166,167,168,169,170])console.log(lights.find(l=>l.id===id))
// A sensitivity check only, before any dated head evidence or field override.
const unknown=lights.filter(r=>r.kind==='power'&&r.wood&&!r.paired&&insideWorld(r.x,r.z))
console.log('eligible if all technologies unknown',unknown.length,'inferred sodium candidates',
  unknown.filter(r=>hash('posts:'+r.id,'arm-','sodium-v1')%256===0).map(r=>r.id))
