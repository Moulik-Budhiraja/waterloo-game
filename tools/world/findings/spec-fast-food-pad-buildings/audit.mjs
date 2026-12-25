// From source, pass --live for current public data or an external directory of raw city responses.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {insideWorld,edgeRadius,CENTER,inRing} from '../../../../src/geo.ts'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
const data=JSON.parse(readFileSync('public/assets/campus.json'))
const {blocks,shops,streets,drives,parking}=data
const area=p=>Math.abs(p.reduce((s,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-z*u},0)/2)
const length=p=>p.slice(1).reduce((s,[x,z],i)=>s+Math.hypot(x-p[i][0],z-p[i][1]),0)
const fixed=x=>+x.toFixed(2)
const report=([x,z])=>[x,z,fixed(Math.hypot(x-CENTER[0],z-CENTER[1])),fixed(edgeRadius(x,z)),insideWorld(x,z),blocks.filter(b=>inRing(x,z,b.p)).map(b=>b.id)]
console.log(data.date,blocks.length,shops.length,load().filter(t=>t.deps.includes('fast-food-pad-buildings')).map(t=>t.id))
for(const id of [143670689,553610435,382872689,13336950046]){
 const b=blocks.find(b=>b.id===id)
 console.log(id,b.name,fixed(area(b.p)),b.base,b.h,b.entries?.map(p=>p.map(fixed)),parking.filter(b=>b.lot===id).map(({n,w,hatch,access})=>({n,w,hatch,access})))
}
const approach=streets.find(l=>l.p[0][0]===235.19&&l.p[0][1]===-754.84)
console.log('station service',approach,fixed(length(approach.p)),'motor routes with vertices within 15 m',
 drives.filter(l=>l.p.some(([x,z])=>Math.hypot(x-218,z+765)<15)).map(l=>l.name))
for(const p of [[140.45,-1629.8],[1373.34,-1531.86],[1668.22,3258.65],[4361.13,9875.83],[218.7,-762.35],[497.06,-45.87]])console.log(report(p))
const get=url=>JSON.parse(execFileSync('curl',['-fsSL','--max-time','100',url],{maxBuffer:8e6}))
const arg=process.argv.slice(2).find(a=>a!=="--physics")
if(arg)for(const [city,id] of [['Waterloo',3602062154],['Kitchener',3602062153]]){
 const q='[out:json][timeout:80];area('+id+')->.a;(nwr[amenity~"^(fast_food|cafe|restaurant)$"](area.a);nwr[drive_through](area.a);way[service="drive-through"](area.a););out meta geom;'
 const d=arg==='--live'?get('https://overpass.openstreetmap.fr/api/interpreter?data='+encodeURIComponent(q)):JSON.parse(readFileSync(arg+'/'+city+'.json'))
 if(d.remark||!d.elements.length)throw Error('Incomplete '+city)
 console.log(city,d.osm3s.timestamp_osm_base,d.elements.length)
 const food=d.elements.filter(e=>['cafe','fast_food','restaurant'].includes(e.tags.amenity))
 const yes=food.filter(e=>e.tags.drive_through==='yes')
 const lanes=d.elements.filter(e=>e.type==='way'&&e.tags.service==='drive-through')
 for(const k of ['fast_food','cafe','restaurant'])console.log(k,...[food,yes].map(g=>g.filter(e=>e.tags.amenity===k).length))
 for(const k of ['burger','coffee_shop','chicken','pizza'])console.log(k,...[food,yes].map(g=>g.filter(e=>e.tags.cuisine?.split(';').includes(k)).length))
 console.log('segments, one-way',lanes.length,lanes.filter(e=>e.tags.oneway==='yes').length)
 const vertices=e=>e.geometry?.map(p=>point(p.lon,p.lat))??(e.type==='node'?[point(e.lon,e.lat)]:[])
 for(const e of [...yes,...lanes]){
  const p=vertices(e)
  if(!p.length)throw Error('Inspect relation '+e.id)
  if(p.some(v=>insideWorld(...v))||[599100116,705616394].includes(e.id))
   console.log(e.type,e.id,e.timestamp,e.tags.cuisine??e.tags.service,fixed(length(p)),report(p[0]))
 }
}
if(process.argv.includes('--physics')){
 const {phys,ground}=await import('../../../../tests/world.mjs')
 const {landing}=await import('../../../../src/travel.ts')
 for(const p of [[209,-769],[235,-756],[526,-284],[140.45,-1629.8],[1668.22,3258.65]])console.log('pin',p,landing(phys,...p))
 for(const [key,path,r,h] of [['lane',approach.p,1.056,2.276],['door',[[209,-769],blocks.find(b=>b.id===143670689).entries[0]],.48,1.72],['row',[[526,-284],blocks.find(b=>b.id===553610435).entries[0]],.48,1.72]]){
  let count=0
  const hits=[]
  for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],[c,d]=path[j],n=Math.ceil(Math.hypot(c-a,d-b)/.1)
   for(let i=j===1?0:1;i<=n;i++){
    const x=a+(c-a)*i/n,z=b+(d-b)*i/n
    count++
    if(phys.blocked(x,ground.at(x,z)+.128,z,r,h))hits.push([fixed(x),fixed(z)])
   }
  }
  console.log(key,count,hits.length,hits[0],hits.at(-1))
 }
}
if(arg==='--live'){
 const w='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3'
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
 for(const [name,x,z] of [['coffee',141,-1628],['chicken',1373,-1530],['kburger',1668,3259],['knew',4361,9876],['court',510,-283],['fuel',218,-765]]){
  const K=name.startsWith('k')
  const d=get((K?k:w)+'/query?'+new URLSearchParams({f:'json',geometry:[-80.542+x/80920,43.47-z/111110].join(','),
   geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects',returnGeometry:true,outSR:4326,
   outFields:K?'OBJECTID,BUILDINGID,STATUS,CATEGORY,SUBCATEGORY,STORIES,UNITS,YEAR_BUILT,SOURCE_DATE,UPDATE_DATE':'OBJECTID,GLOBALID,BLDG_NAME,BUILDING_USE,FIRE_STOREYS,UPDATE_DATE'}))
  for(const f of d.features)console.log(name,f.attributes.BUILDINGID??f.attributes.OBJECTID,new Date(f.attributes.UPDATE_DATE),
   fixed(area(f.geometry.rings[0].map(([lon,lat])=>[(lon+80.542)*80920,(43.47-lat)*111110]))))
  const bbox=[-80.542+(x-45)/80920,43.47-(z+45)/111110,-80.542+(x+45)/80920,43.47-(z-45)/111110]
  console.log((K?'https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer/export?bbox=':
    'https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer/export?layers=show:9&bbox=')+
    bbox.join(',')+'&bboxSR=4326&imageSR=3857&size=900,900&format=jpg&f=image')
 }
}
