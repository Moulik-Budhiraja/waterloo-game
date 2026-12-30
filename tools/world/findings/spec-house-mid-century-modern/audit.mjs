// Node 24 from source. Pass --municipal to repeat the public map queries.
import {execFileSync} from 'node:child_process'
import {globSync,readFileSync} from 'node:fs'
import proj4 from 'proj4'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local,insideWorld,inRing} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
const tally=(items,fn)=>Object.fromEntries(Object.entries(Object.groupBy(items,fn)).map(([k,v])=>[k,v.length]))
const rows=[...readBuildings('.',true).rows()]
const homes=rows.filter(r=>r.attributes.type==='detached')
console.log(data.date,data.blocks.length,rows.length,tally(rows,r=>r.city),tally(homes,r=>r.attributes.era),
 tally(data.blocks.filter(b=>b.city?.style==='home'),b=>b.levels))
const grid='+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs'
function game(pt){
 const [lon,lat]=proj4(grid,'WGS84',pt)
 return [(lon+80.542)*80920,(43.47-lat)*111110]
}
for(const pt of [[537777.0824,4811379.1576],[542601,4810601],[537537,4805372],[536230.55,4812611.49]]){
 const [x,z]=game(pt)
 console.log(pt,x,z,insideWorld(x,z),data.blocks.filter(b=>inRing(x,z,b.p)).map(b=>b.id))
}
console.log('styles',tally(homes,r=>r.attributes.style), 'consumers',load().filter(i=>i.deps.includes('house-mid-century-modern')).map(i=>i.id))
console.log('streets',data.streets.filter(s=>/stanley|simeon/i.test(s.name)).length)
const flat=homes.filter(r=>r.attributes.roof==='flat')
console.log('flat',tally(flat,r=>r.attributes.storeys),tally(flat,r=>r.attributes.basis.roof.confidence))
for(const id of [654640289]){
 const l=plan.layouts.find(l=>l.b.id===id),b=l.b
 console.log(JSON.stringify(b),l.doors.length,homes.find(r=>r.attributes.legacy===id).attributes.area)
 console.log('approach length',Math.hypot(4.27,3.29))
 for(const e of l.edges)for(const d of homeEntries(b,e)){
 console.log(d,e.a,e.b,e.yaw,e.length)
 if(!d.garage)for(const v of [0,.5,1,2,4,6,8,10,12,15]){
  const [x,z]=local(e.x,e.z,e.yaw,d.x,v),y=phys.height(x,z)
  console.log('path',v,[x,y,z].map(n=>+n.toFixed(3)),insideWorld(x,z),phys.blocked(x,y+.2,z),phys.wet(x,z))
 }}
 data.streets.forEach((s,i)=>{if(s.p.some(([x,z])=>Math.hypot(x-b.city.front[0],z-b.city.front[1])<15))console.log(i,s.type,s.w,s.name,s.p.slice(0,3))})
 console.log('grid',proj4('WGS84',grid,[b.city.front[0]/80920-80.542,43.47-b.city.front[1]/111110]))
}
console.log('screen',flat.map(r=>r.attributes.legacy).sort((a,b)=>a-b))
console.log('explicit modern',rows.filter(r=>/mid.century|modernist|graffunder|lingwood|jenkins/i.test(r.attributes.style)).length)
console.log('era evidence',tally(homes,r=>r.attributes.basis.era.confidence))
console.log('paths',JSON.stringify(data.streets.flatMap((s,i)=>s.type==='driveway'&&s.p.some(([x,z])=>Math.hypot(x+809.61,z-494.59)<8)?[[i,s.w,s.p]]:[])))
if(process.argv.includes('--municipal')){
 const w='https://gis.waterloo.ca/maps/rest/services/Public/'
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
 function query(layer,options){
  const url=layer+'/query?'+new URLSearchParams({f:'json',outSR:26917,...options})
  const reply=JSON.parse(execFileSync('curl',['-fsSL','--max-time','40',url],{encoding:'utf8'}))
  if(!reply.features||reply.exceededTransferLimit)throw Error('Missing municipal records '+url)
  return reply.features
 }
 const addr=query(w+'Public_Operations/MapServer/5',{where:"CIVIC_ADDR IN ('222 STANLEY DR','297 SHAKESPEARE DR')",outFields:'OBJECTID,CIVIC_ADDR,TYPE,STATUS,UPDATE_DATE'})
 const points=addr.filter(a=>a.attributes.TYPE==='Primary').map(({geometry:g})=>[g.x,g.y])
 console.log(addr)
 const buildings=query(w+'Public_Base/MapServer/3',{geometry:JSON.stringify({points}),inSR:26917,geometryType:'esriGeometryMultipoint',spatialRel:'esriSpatialRelIntersects',outFields:'OBJECTID,STATUS,YEAR_BUILT_MPAC,SHAPE.AREA,UPDATE_DATE'})
 buildings.push(...query(k,{where:'BUILDINGID IN (2017575,2049441)',outFields:'BUILDINGID,LOCATION,YEAR_BUILT,YEAR_BUILT_DESC,STATUS,STORIES,UPDATE_DATE'}))
 for(const {attributes:a,geometry:g} of buildings){
  const ring=g.rings[0],edge=[],o=ring[0]
  let sum=0
  for(let i=1;i<ring.length;i++){
   const [x,y]=ring[i-1],[u,v]=ring[i]
   edge.push(+Math.hypot(u-x,v-y).toFixed(3))
   sum+=(x-o[0])*(v-o[1])-(u-o[0])*(y-o[1])
  }
  console.log(a,new Date(a.UPDATE_DATE).toISOString(),Math.abs(sum/2).toFixed(2),edge)
  console.log('inside',points.concat([[542601,4810601],[537537,4805372]]).filter(p=>inRing(...p,ring)))
 }
}
if(process.argv.includes('--callers')){
 const paths=globSync('{src,tests,tools}/**/*.{mjs,ts,js,py}').sort()
 const patterns={
  facade:/\b(homeEntries|homeFacade|homeDoor|garageDoor|clearSpans|citySkin|cityOutline|pitchedRoof|CitySkyline)\b|city-(homes|skin|skyline|roofs)/,
  batch:/\b(new (Architecture|Aerial)|Aerial\.stream|arch\.live|arch\.make|arch\.update|arch\.viewCast)\b/,
  readers:/\b(nearEntrance|registerOpening|viewCast)\b|\.walls\b|\.headers\b|audio-system\/panes/,
  control:/654640289|297 Shakespeare/i
 }
 for(const path of paths){
  if(path.includes('/spec-house-mid-century-modern/'))continue
  const body=readFileSync(path,'utf8')
  for(const [key,re] of Object.entries(patterns))if(re.test(body))console.log(key,path)
 }
}
