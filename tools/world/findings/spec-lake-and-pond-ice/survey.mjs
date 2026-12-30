// Run with Node 24 from source. --live reads only municipal data.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {inRing,insideWorld} from '../../../../src/geo.ts'
import {coveAt,coveClearance,fountain,sandY} from '../../../../src/park-lake-plan.ts'
import {curve} from '../../../../src/things/temperature-and-comfort/curve.ts'
import {load} from '../../wishlist.mjs'

const json=path=>JSON.parse(readFileSync(path,'utf8'))
const map=json('public/assets/campus.json')
const waters=map.areas.filter(a=>a.type==='water')
const lines=map.streets.filter(a=>a.type==='stream')
const keys=new Set()
for(const spans of Object.values(json('tools/world/findings/spec-city-terrain-elevation/readings.json').rowSpans)){
  for(const [j,a,b] of spans)for(let i=a;i<=b;i++)keys.add(i+'_'+j)
}
console.log(map.date,new Set(map.tiles).size,waters.length,lines.length,keys.size)
console.log(load().filter(x=>x.deps.includes('lake-and-pond-ice')).map(x=>x.id).sort())
for(const a of waters.filter(a=>a.name?.includes('Lake'))){
  const x=a.p.map(p=>p[0]),z=a.p.map(p=>p[1])
  console.log(a.name,Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z))
}
const lake=waters.find(a=>a.name==='Silver Lake')
const face=coveAt(-20).face
for(const [u,dv] of [[-20,-1],[-20,.5],[-20,4],[-22,-1],[-18,-1]]){
  const v=face+dv
  const [x,z]=fountain(u,v)
  console.log({u,dv,x,z,inside:insideWorld(x,z),wet:inRing(x,z,lake.p),sand:sandY(u,v),d:coveClearance(x,z)})
}
for(const date of ['2025-12-15','2026-01-15','2026-03-15','2026-07-15']){
  let cold=0,warm=0,thaw=0
  const end=Date.parse(date+'T13:00:00-05:00')
  for(let h=24*30;h>0;h--){
    const t=curve(end-h*3600000,.5).celsius
    cold+=Math.max(0,-t)
    warm+=Math.max(0,t)
    if(h<=24)thaw+=Math.max(0,t)
  }
  console.log(date,'30 days at 13:00 LST, cold, warm and last 24 h warm degree hours',cold,warm,thaw)
}

if(process.argv.includes('--live')){
  const root='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'
  function read(layer,where,outFields,geometry){
    const url=root+layer+'/FeatureServer/0/query?'+new URLSearchParams({
      f:'json',where,outFields,outSR:4326,returnGeometry:geometry
    })
    const result=JSON.parse(execFileSync('curl',['-fsSL','--max-time','15',url]))
    if(result.exceededTransferLimit||!result.features?.length)throw Error('Incomplete '+layer)
    return result.features
  }
  const [victoria]=read('River_Creeks_Ponds_and_Lakes',"WATERCOURSE='VICTORIA PARK LAKE'",'OBJECTID,WATERCOURSE,Shape__Area,Shape__Length',true)
  const reaches=read('Storm_Stream_Reach',"OBJECTID IN (3734,3247)",'OBJECTID,WATERCOURSE_NAME',true)
  const [facility]=read('Storm_Facilities',"STMFACILITYID=3011388",'OBJECTID,FACILITY_NAME,DISCHARGES_INTO',false)
  const rings=victoria.geometry.rings
  console.log(victoria.attributes,rings.map(r=>r.length),facility.attributes)
  for(const reach of reaches){
    const [x,z]=reach.geometry.paths[0].at(-1)
    const distances=[]
    const ring=rings[0]
    for(let i=1;i<ring.length;i++){
      const [a,b]=ring[i-1],[c,d]=ring[i]
      const u=(a-x)*81000,v=(b-z)*111000,dx=(c-a)*81000,dz=(d-b)*111000
      if(!dx&&!dz)continue
      const t=Math.max(0,Math.min(1,-(u*dx+v*dz)/(dx*dx+dz*dz)))
      distances.push([Math.hypot(u+t*dx,v+t*dz),a+t*(c-a),b+t*(d-b)])
    }
    console.log(reach.attributes,x,z,distances.sort(([a],[b])=>a-b)[0])
  }
}
