// Node 24 in source. --live checks the two municipal layers independently.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {load} from '../../wishlist.mjs'
import {data,ground,phys,plan} from '../../../../tests/world.mjs'
import {local,insideWorld,inRing,winding} from '../../../../src/geo.ts'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {passageFrame,passageGap} from '../../../../src/city-passages.ts'
import {Districts} from '../../../../src/districts.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const root='public/assets/things/building-classification/placements/footprints/'
const read=file=>parse(readFileSync(root+file))
const manifest=read('manifest.json'),all=new Map()
for(const cell of manifest.cells)for(const r of read(cell.file).rows){
 if(all.has(r.id))assert.deepEqual(all.get(r.id),r)
 all.set(r.id,r)
}
const byId=new Map([...all.values()].map(r=>[r.attributes.legacy,r]))
const sites=[466403500,1061535234,718222610,760268547,421343149,553423731]
const count=(list,key)=>Object.fromEntries(Object.entries(Object.groupBy(list,key)).map(([k,v])=>[k,v.length]))
const pool=data.blocks.filter(b=>b.kind==='apartments'&&b.levels>=6)
console.log('Blocks',data.date,data.blocks.length,'manifest',manifest.revision,all.size,count([...all.values()],r=>r.city))
console.log('Screen',pool.length,count(pool,b=>b.levels<=12?'6-12':'13+'),count(pool,b=>sites.includes(b.id)?'linked':'review'))
console.log('Review IDs',pool.filter(b=>!sites.includes(b.id)).map(b=>b.id).join(' '))
console.log('Direct consumers',load().filter(i=>i.deps.includes('purpose-built-student-towers')).map(i=>i.id))
const district=new Districts(plan,[])
const fmt=n=>Number(n.toFixed(3))
let lobbies=0,shops=0
const byBlock=id=>plan.layouts.find(l=>l.b.id===id)
for(const id of sites){
 const {b,edges,doors}=byBlock(id),a=byId.get(id).attributes
 console.log(id,b.name??b.city.number,b.levels,b.h,b.base,b.p.length,fmt(Math.abs(winding(b.p))),a.storeys,a.unitCount,a.era,a.cladding,doors.length)
 const lobby=(e,u)=>{
  lobbies++
  const [x,z]=local(e.x,e.z,e.yaw,u,0)
  const sill=ground.at(...local(e.x,e.z,e.yaw,u,id===553423731?.166:.162))
  const [i,j]=local(e.x,e.z,e.yaw,u,4.5)
  console.log('Lobby',...[x,z,e.yaw,sill,sill-b.base].map(fmt),insideWorld(i,j),phys.blocked(i,ground.at(i,j)+.2,j),district.title(i,j))
 }
 for(const e of edges){
  if(id!==553423731){
   const d=lobbyDoor(b,e)
   if(d)lobby(e,d.x)
  }else{
   // The custom iconFront branch runs before the generic lobby.
   const q=b.city.ground,{yaw,uv}=passageFrame(q.p),[a,v]=uv([e.x,e.z])
   const tower=v<0?-53.63:52.83
   if(Math.sin(e.yaw-yaw)>-.995||a>1.01||passageGap(e,q)||Math.abs(tower-v)>=e.length/2)continue
   lobby(e,v<0?tower-v:local(0,0,-e.yaw,b.city.front[0]-e.x,b.city.front[1]-e.z)[0])
  }
 }
 if(b.city.stores)console.log('Row',fmt(b.city.stores.rows[0].w),b.city.stores.h)
 for(const key of b.city.retail??[]){
  const l=byBlock(key)
  shops+=l.doors.length
  console.log(key,l.b.name,l.doors.map(d=>[d.x,d.z,d.yaw].map(fmt)))
 }
}
console.log('Residential locations and shop doors',lobbies,shops)
const offline=JSON.parse(readFileSync(new URL('./doon.json',import.meta.url)))
const outline=offline.ringEastSouthCentimetres.map(q=>q.map(n=>n/100))
assert.deepEqual(outline[0],outline.at(-1))
console.log('Doon cached',offline.buildingId,offline.storeys,offline.units,outline.length-1,fmt(Math.abs(winding(outline))),outline.some(q=>insideWorld(...q)))
if(process.argv.includes('--live')){
 const query=(url,params)=>{
  const result=JSON.parse(execFileSync('curl',['-fsSL','--max-time','40',url+'/query?'+new URLSearchParams({f:'json',outSR:'26917',...params})]))
  assert.ok(result.features&&!result.exceededTransferLimit)
  return result.features
 }
 const rings=g=>g.rings.map(r=>r.map(p=>project(p,'EPSG:26917').map(n=>n/100)))
 const day=t=>new Date(t).toISOString().slice(0,10)
 const waterloo=query('https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3',{
  where:'1=1',outFields:'OBJECTID,BLDG_NAME,FIRE_STOREYS,BUILDING_USE,UPDATE_DATE',
  geometry:'537200,4813200,538400,4814200',geometryType:'esriGeometryEnvelope',inSR:26917,spatialRel:'esriSpatialRelIntersects'})
 console.log('Waterloo rows',waterloo.length)
 for(const {attributes:a,geometry:g} of waterloo){
  if(a.FIRE_STOREYS<12)continue
  const p=rings(g)[0].slice(0,-1)
  const [x,z]=[0,1].map(k=>p.reduce((s,q)=>s+q[k],0)/p.length)
  const matches=sites.filter(id=>inRing(x,z,byBlock(id).b.p))
  if(matches.length)console.log(a.OBJECTID,day(a.UPDATE_DATE),a.FIRE_STOREYS,fmt(x),fmt(z),matches)
 }
 const doon=query('https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0',{
  where:"UPPER(LOCATION) LIKE '%OLD CARRIAGE%' AND (STORIES>3 OR UNITS>8)",
  outFields:'OBJECTID,BUILDINGID,LOCATION,STORIES,UNITS,YEAR_BUILT,UPDATE_DATE,SOURCE_DATE,CATEGORY,SUBCATEGORY,STATUS'})
 console.log('Old Carriage rows',doon.length)
 for(const {attributes:a,geometry:g} of doon)if(a.BUILDINGID===2130940){
  const [p]=rings(g)
  console.log('Doon geometry matches cache',JSON.stringify(p)===JSON.stringify(outline))
  console.log(a.LOCATION,a.STATUS,a.STORIES,a.UNITS,a.YEAR_BUILT,day(a.SOURCE_DATE),day(a.UPDATE_DATE),p[0],fmt(Math.abs(winding(p))),p.some(q=>insideWorld(...q)))
 }
}
// Derived schedules are design choices. They are not occupancy observations.
for(const [name,mix] of Object.entries({
 Blair:[17,70,19],Elora:[18,70,18],Fergus:[0,119,0],Hespeler:[0,119,0],Lester:[0,0,91]
}))console.log(name,'suites',mix.reduce((a,b)=>a+b),'places',mix.reduce((a,b,i)=>a+b*(i+3),0))
console.log('Independent flats and places',106*2+119*2+91,426+424+476*2+455)
console.log('ICON',42+41*4+19*2*11,'Bellmont',2*(9*9+8*7),'A singles',69*3+68*4)
console.log('Exclusion controls', [45845764,143668849,43352674,204016364].map(id=>{
 const b=byBlock(id).b
 return [id,b.name,b.levels,b.city?.number]
}))
for(const [day,limit] of [[6,16],[7,4]]){
 const present=Array.from({length:20},(_,i)=>(i+day-1)%20).filter(i=>i<limit)
 console.log(day,count(present,i=>i===0||limit===16&&i===1?'study':limit===16&&i===2?'gym':limit===16&&i===3?'games':i%5===0?'kitchen':'desk'))
}
