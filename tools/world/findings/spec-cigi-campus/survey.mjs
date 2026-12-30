// Run from source with Node 24. Add --city to repeat the live municipal cross-check.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {data,plan,ground} from '../../../../tests/world.mjs'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {local,distSq} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

const read=f=>JSON.parse(readFileSync('public/assets/things/landmark-register/'+f,'utf8'))
const {revision}=read('placements/sites/manifest.json')
const {records}=read(revision+'.json')
const item='cigi-campus'
const sites=records.filter(p=>p.mentions.some(m=>m.item===item))
console.log(JSON.stringify({revision,sites,other:records.filter(p=>p.parts.some(s=>s.way===67691611)).map(p=>p.id),
  consumers:load().filter(i=>i.deps.includes(item)).map(i=>i.id)}))
const area=ring=>Math.abs(ring.reduce((s,[x,z],i)=>{
  const [u,v]=ring[(i+1)%ring.length]
  return s+x*v-z*u
},0))/2
const round=n=>Number(n.toFixed(4))
const selected=plan.layouts.filter(l=>[-4009933,67691611].includes(l.b.id))
console.log(data.date,plan.layouts.length,selected.length)
for(const {b,edges,doors} of selected){
  const holes=(b.holes??[]).map(area)
  const lobby=edges.flatMap((e,i)=>{
    const d=lobbyDoor(b,e)
    return d?[{edge:i,length:e.length,offset:d.x,width:d.w,y:ground.at(...local(e.x,e.z,e.yaw,d.x,.162))}]:[]
  })
  console.log(JSON.stringify({id:b.id,outer:b.p.length,inner:b.holes?.map(p=>p.length)??[],area:round(area(b.p)),holes:holes.map(round),
    net:round(area(b.p)-holes.reduce((a,b)=>a+b,0)),base:b.base,h:b.h,levels:b.levels,front:b.city.front,lobby,doors:doors.length,visit:!!b.visit}))
}
// Check the existing passage centre, including the bend. These are plan distances.
const path=data.streets.find(r=>r.type==='foot'&&r.p[0][0]===1372.74&&r.p[0][1]===743.81)
for(const {b} of selected){
  let gap=Infinity,samples=0
  for(let i=1;i<path.p.length;i++){
    const [x,z]=path.p[i-1],[u,v]=path.p[i]
    const n=Math.ceil(Math.hypot(u-x,v-z)/.05)
    for(let j=i===1?0:1;j<=n;j++){
      samples++
      const px=x+(u-x)*j/n,pz=z+(v-z)*j/n
      for(const [k,a] of b.p.entries())gap=Math.min(gap,distSq(px,pz,a,b.p[(k+1)%b.p.length]))
    }
  }
  console.log(JSON.stringify({id:b.id,path:path.p,width:path.w,samples,centreGap:round(Math.sqrt(gap))}))
}
const [ox,oz]=[1305.17,681.89]
const len=Math.hypot(20.33,-12.23),c=20.33/len,s=12.23/len
const uv=([x,z])=>[round((x-ox)*c-(z-oz)*s),round((x-ox)*s+(z-oz)*c)]
const campus=selected.find(l=>l.b.id===-4009933).b
console.log(JSON.stringify({c,s,outer:campus.p.map(uv),inner:campus.holes[0].map(uv)}))
if(process.argv.includes('--city')){
  const url='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3/query?'
  const q=new URLSearchParams({geometry:'-80.52655,43.46315,-80.52497,43.4641',geometryType:'esriGeometryEnvelope',
    spatialRel:'esriSpatialRelIntersects',inSR:4326,f:'json',returnGeometry:true,outSR:4326,outFields:'OBJECTID,CIVIC_ADDR,FIRE_STOREYS,UPDATE_DATE,BLDG_NAME'})
  const layer=JSON.parse(execFileSync('curl',['-fsSL','--max-time','20',url+q]))
  if(layer.error||layer.exceededTransferLimit||!layer.features.length)throw Error('Incomplete building query')
  for(const {attributes:a,geometry:g} of layer.features){
    const rings=g.rings.map(r=>r.map(([lon,lat])=>[(lon+80.542)*80920,(43.47-lat)*111110]))
    console.log(JSON.stringify({id:a.OBJECTID,date:new Date(a.UPDATE_DATE),fire:a.FIRE_STOREYS,areas:rings.map(r=>round(area(r))),
      points:rings.map(r=>r.map(p=>p.map(round)))}))
  }
}
