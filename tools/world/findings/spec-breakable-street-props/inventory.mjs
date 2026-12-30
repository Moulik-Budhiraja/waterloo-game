// Read-only. Run in a fresh Node 24 process from the source root.
import {existsSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {CampusProps} from '../../../../src/site.ts'
import {pommelPost} from '../../../../src/pommel-corner.ts'
import {Air} from '../../../../src/horizon.ts'

const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const consumers=load().filter(row=>row.deps.includes('breakable-street-props')).map(row=>row.id)
console.log('consumers',consumers.length,consumers)
for(const id of ['fire-hydrants','light-supports','street-lights','utility-poles-and-wires','newspaper-boxes',
  'bus-shelters-and-stop-amenities','chain-link-fences','dumpsters-and-donation-bins','sign-supports']){
  const path='public/assets/things/street-furniture-survey/placements/'+id+'/manifest.json'
  if(!existsSync(path)){console.log(id,'no manifest');continue}
  const {counts:{total,city,confidence,status}}=JSON.parse(readFileSync(path,'utf8'))
  console.log(id,total,city,confidence,status)
}

// Distinguish actual registrations from rows rejected by the construction filters.
// Each callback in streets.ts includes several branches. Match its post as well.
const barriers=[],span=CampusProps.prototype.streetSpan
let current
CampusProps.prototype.streetSpan=function(s){
  current=s.line.type
  try{return span.call(this,s)}finally{current=undefined}
}
const jobs=new Set(),shelters=new Set(),add=CampusProps.prototype.add
CampusProps.prototype.add=function(x,z,draw,...rest){
  const code=String(draw),key=JSON.stringify([x,z])
  if(code.includes('hydrant(m,')&&code.includes('lamp(m,'))jobs.add(key)
  if(code.includes('s*half,1.096'))shelters.add(key)
  if(code.includes('if(hedge)')&&code.includes('0x414948'))barriers.push(current)
  return add.call(this,x,z,draw,...rest)
}
const {data,site,phys}=await import('../../../../tests/world.mjs').finally(()=>{CampusProps.prototype.add=add;CampusProps.prototype.streetSpan=span})
const {posts,signals}=data.streetPlan
console.log(data.date,data.tiles.length,data.props.length,count(data.props,p=>p[2]),posts.length,
  count(posts,p=>p[3]),signals.length,site.stopFaces.length,site.lamps.length)
const names=['power','utility','single','double','hydrant','shelter']
const controls=posts.filter(p=>names.includes(p[3]))
const installed=controls.filter(([a,b,,kind])=>{
  const [x,z]=pommelPost(a,b)??[a,b],key=JSON.stringify([x,z])
  if(kind==='shelter')return shelters.has(key)
  return jobs.has(key)&&phys.outdoor.grid.at(x,z)?.some(w=>w.a[0]===x&&w.a[1]===z&&w.r===(kind==='hydrant'?.175:.174))
})
console.log('barrier callbacks',count(barriers,t=>t))
console.log('installed',installed.length,count(installed,p=>p[3]),'omitted',controls.filter(p=>!installed.includes(p)))
for(const kind of names)console.log(kind,count(installed.filter(p=>p[3]===kind),p=>p[4]))
console.log('controls',posts[955],posts[215])
// A synthetic overlap at an exact texel centre, separate from the city.
for(const strengths of [[],[.89],[.89,.89],[.89,.89,.89]]){
  const air=new Air()
  for(const strength of strengths)air.add(90.75,8,.75,19.6,strength,true)
  console.log('synthetic',strengths.length,'red byte',255*air.illumination(90.75,.75),'halos',air.sources.length/3)
}
