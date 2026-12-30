// Run in a fresh Node 24 process from the printed source root.
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {readFamily} from '../../../things/placement-data/cli.mjs'
import {load} from '../../wishlist.mjs'
import {pommelPost} from '../../../../src/pommel-corner.ts'
import {dietzStop} from '../../../../src/dietz-corner.ts'
import {signAt} from '../../../../src/tatham-drive.ts'
import {key} from '../../../../src/things/world-streaming/index.ts'
import {CampusProps} from '../../../../src/site.ts'
import {readCatalogue} from '../../../../src/things/sign-face-generator/catalogue.ts'

function packed(family,prefix){
  const dir='tools/things/street-furniture-survey/placements/'+family+'/'
  const names=readdirSync(dir).filter(n=>n.startsWith(prefix+'-')&&n.endsWith('.json.gz'))
  if(names.length!==1)throw Error('Check snapshot selection for '+prefix)
  console.log(names[0])
  return JSON.parse(gunzipSync(readFileSync(dir+names[0])))
}
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const records=s=>s.data.flatMap(page=>page.features.map(x=>x.attributes))
const supports='sign-supports'
const traffic=packed(supports,'k-traffic-poles')
const poles=records(traffic)
const hydro=packed('light-supports','k-hydro-poles')
console.log('traffic edit',traffic.selection.edited,'hydro edit',hydro.selection.edited,'use',count(records(hydro),r=>r.POLE_USE))
const ids=new Set(poles.map(p=>p.TRAFFICPOLEID))
const faceSource=packed('regulatory-signs','k-traffic-signs')
console.log('sign edit',faceSource.selection.edited)
const signs=records(faceSource)
const related=signs.filter(s=>ids.has(s.REL_TRAFFICPOLEID))
console.log({rows:poles.length,ids:ids.size,status:count(poles,p=>p.STATUS),mount:count(poles,p=>p.MOUNTING_TYPE),
  installation:count(poles,p=>p.INSTALLATION_TYPE),missingDate:poles.filter(p=>p.INSTALLATION_DATE==null).length,
  directByMount:count(poles.filter(p=>p.INSTALLATION_TYPE==='DIRECT BURIED'),p=>p.MOUNTING_TYPE),
  sleeves:count(poles.filter(p=>p.INSTALLATION_TYPE==='SLEEVE'),p=>p.MOUNTING_TYPE),
  ledger:count(packed(supports,'ledger'),r=>r[4]),faces:signs.length,missingLink:signs.filter(s=>s.REL_TRAFFICPOLEID==null).length,related:related.length,
  linkedSupports:new Set(related.map(s=>s.REL_TRAFFICPOLEID)).size})
const current=readFamily('street-furniture-survey',supports)
console.log(current.revision,current.rows().map(r=>[r.id,r.anchor,r.variant,r.yaw,r.confidence]))
const accepted=current.rows()
const {faces}=readCatalogue(JSON.parse(readFileSync('public/assets/things/sign-face-generator/catalogue.json')))
console.log('faces',faces.length,'nonempty fasteners',faces.filter(f=>f.entry.fasteners.length).length)
for(const f of faces.filter(f=>['rules','pond-city','pond-developer','park-stack','trail-stop','stop-750','future-park'].includes(f.entry.id)))
  console.log(f.entry.id,f.levels.map(l=>Object.values(l.regions).reduce((n,r)=>n+r.triangles,0)))
const items=load()
for(const id of ['sign-posts-and-hardware','sign-face-generator']){
  const owners=items.filter(i=>i.deps.includes(id)).map(i=>i.id)
  console.log(id,owners.length,owners)
}

// Count registrations after construction filters. Restore the hook before reading the world.
const jobs=new Set(),original=CampusProps.prototype.add
CampusProps.prototype.add=function(x,z,draw,...rest){
  if(/\bsign\(m,site,kind,label\)/.test(String(draw)))jobs.add(JSON.stringify([x,z]))
  return original.call(this,x,z,draw,...rest)
}
const {site,data,phys}=await import('../../../../tests/world.mjs').finally(()=>{CampusProps.prototype.add=original})
const {posts,signals}=data.streetPlan
console.log('published in current terrain',accepted.filter(r=>data.tiles.includes(key(...r.anchor))).length)
const candidates=posts.filter(p=>['keep','bus','street','speed','stop'].includes(p[3]))
const installed=candidates.filter(([a,b,,kind])=>{
  const [x,z]=pommelPost(a,b)??(kind==='stop'?dietzStop(a,b)??signAt(a,b):[a,b])
  const hit=phys.outdoor.grid.at(x,z)?.some(w=>w.a[0]===x&&w.a[1]===z&&w.r===.054)
  return hit&&jobs.has(JSON.stringify([x,z]))
})
console.log({date:data.date,tiles:data.tiles.length,raw:count(data.props,p=>p[2]),posts:posts.length,
  kinds:count(posts,p=>p[3]),signals:signals.length,stopFaces:site.stopFaces.length,probe:posts[215],
  registered:count(installed,p=>p[3]),omitted:candidates.filter(p=>!installed.includes(p))})
