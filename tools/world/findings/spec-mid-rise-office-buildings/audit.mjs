// From the source root. Optional --live checks the public building layers.
import {readFileSync,globSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {plan,data,ground} from '../../../../tests/world.mjs'
import {local,insideWorld,edgeRadius,CENTER} from '../../../../src/geo.ts'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=name=>parse(readFileSync('public/assets/things/building-classification/placements/footprints/'+name,'utf8'))
const {cells,revision}=read('manifest.json'),rows=cells.flatMap(c=>read(c.file).rows),records=new Map()
for(const row of rows){
  if(records.has(row.id))assert.deepEqual(records.get(row.id),row)
  records.set(row.id,row)
}
const byId=new Map([...records.values()].map(r=>[r.attributes.legacy,r.attributes]))
const offices=[...records.values()].filter(r=>r.attributes.type==='office')
const towers=plan.layouts.filter(l=>l.b.kind==='office'&&l.b.levels>=5&&l.b.levels<=15)
console.log({revision,date:data.date,cells:cells.length,rows:rows.length,records:records.size,layouts:plan.layouts.length,
  offices:offices.length,classified:offices.filter(r=>r.attributes.storeys>=5&&r.attributes.storeys<=15).length,
  towers:towers.length,consumers:load().filter(i=>i.deps.includes('mid-rise-office-buildings')).map(i=>i.id)})
for(const {b,edges,doors} of towers){
  const edge=edges.find(e=>lobbyDoor(b,e))
  const y=ground.at(...local(edge.x,edge.z,edge.yaw,lobbyDoor(b,edge).x,.162))
  const a=byId.get(b.id),cap=b.base+b.h,step=(cap-.45-y-4.5)/(b.levels-1)
  const [x,z]=b.city.front
  console.log({allowed:insideWorld(x,z),radius:edgeRadius(x,z),distance:Math.hypot(x-CENTER[0],z-CENTER[1])})
  console.log({id:b.id,type:a.type,n:a.storeys,levels:b.levels,front:b.city.front,y,cap,step,doors:doors.length,
    lobby:edges.flatMap((e,i)=>lobbyDoor(b,e)?[[i,e.length,lobbyDoor(b,e).x,lobbyDoor(b,e).w,ground.at(...local(e.x,e.z,e.yaw,lobbyDoor(b,e).x,.162))]]:[]),
    area:Math.abs(b.p.reduce((s,[x,z],i)=>{const [u,v]=b.p[(i+1)%b.p.length];return s+x*v-z*u},0))/2})
}
const re=/\b(?:89585912|67691611|306589249|citySkin|cityOutline|CitySkyline|lobbyDoor|lobbyOpening|OFFICE_BAY|shellLimits|viewCast|clearGroup|detailAt|Architecture)\b|\b(?:arch|architecture)\??\.(?:live|make|update|skyline)\b|\bphys\.(walls|headers|outdoor)\b/
for(const f of globSync('{src,tests,tools}/**/*.{ts,mjs,js,py}').sort()){
  if(!f.includes('spec-mid-rise-office-buildings/')&&re.test(readFileSync(f,'utf8')))console.log(f)
}
if(process.argv.includes('--live')){
  function query(url,args){
    const d=JSON.parse(execFileSync('curl',['-fsSL','--max-time','40',url+'/query?'+new URLSearchParams({f:'json',returnGeometry:false,...args})]))
    assert(!d.error&&!d.exceededTransferLimit)
    return d.features.map(f=>f.attributes)
  }
  const w='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3'
  const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
  for(const [x,z] of [[1466,524],[1355,681],[-816,-738]]){
    const geometry=[(x/80920-80.542).toFixed(7),(43.47-z/111110).toFixed(7)].join(',')
    console.log(query(w,{geometry,geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'OBJECTID,CIVIC_ADDR,FIRE_STOREYS,UPDATE_DATE'}))
  }
  const rows=query(k,{where:"STATUS='ACTIVE' AND SUBCATEGORY IN ('COMMERCIAL','COMMERCIAL RESIDENTIAL') AND STORIES BETWEEN 5 AND 15",outFields:'BUILDINGID,LOCATION,STORIES'})
  console.log('Kitchener',rows.length,new Set(rows.map(r=>r.BUILDINGID)).size,rows.filter(r=>/ (KING|DUKE|FREDERICK) ST/.test(r.LOCATION)).length)
  console.log(query(k,{where:"STATUS='ACTIVE' AND (LOCATION IN ('30 DUKE ST W','55 KING ST W','22 FREDERICK ST'))",outFields:'BUILDINGID,LOCATION,STORIES,SUBCATEGORY'}))
}
if(process.argv.includes('--live')){
  for(const [url,where,outFields] of [
    ['https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3','OBJECTID IN (30179,31013,27836)','OBJECTID,FIRE_STOREYS'],
    ['https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0','BUILDINGID IN (2013916,2016669,2008090)','BUILDINGID']]){
    const args=new URLSearchParams({f:'json',where,outFields,outSR:4326,returnGeometry:true})
    const d=JSON.parse(execFileSync('curl',['-fsSL','--max-time','40',url+'/query?'+args]))
    assert.equal(d.features.length,3)
    for(const f of d.features)console.log(f.attributes,f.geometry.rings[0].map(([x,y])=>[+((x+80.542)*80920).toFixed(2),+((43.47-y)*111110).toFixed(2)]))
  }
}
