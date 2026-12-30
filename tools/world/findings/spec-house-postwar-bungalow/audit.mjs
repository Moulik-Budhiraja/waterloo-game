// Run with Node 24 at source root. --live rechecks the municipal controls.
import {execFileSync} from 'node:child_process'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {point} from '../../../elevation.mjs'
import {local,insideWorld,inRing,winding} from '../../../../src/geo.ts'
import {homeEntries} from '../../../../src/city-homes.ts'

const rows=[...readBuildings('.',true).rows()]
const count=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
const legacy=new Map(plan.layouts.map(l=>[l.b.id,l]))
const detached=rows.filter(({attributes:a})=>a.type==='detached'&&a.storeys===1)
const pool=[]
for(const {attributes:a} of detached){
 const l=legacy.get(a.legacy),c=l?.b.city,f=c?.form
 if(!f||c.style!=='home'||c.garage||c.wing||!c.front||!insideWorld(...c.front))continue
 const entries=l.edges.flatMap(e=>homeEntries(l.b,e).map(d=>({e,d})))
 if(entries.length!==1||entries[0].d.garage)continue
 const e=entries[0].e,slope=2*f.rise/f.d
 if(slope<1/6||slope>1/3||e.length<8||Math.abs(Math.sin(e.yaw-f.yaw))>Math.sin(Math.PI/12))continue
 pool.push({id:l.b.id,roof:f.hip?'hip':'gable',clad:a.cladding,year:a.year,era:a.era,doors:l.doors.length,
  inferred:a.basis.cladding.confidence,number:c.number,style:a.style})
}
console.log('Feed',data.date,data.blocks.length,rows.length,count(rows,r=>r.city),detached.length,
 rows.filter(r=>/bungalow/i.test(r.attributes.style)).length,load().filter(a=>a.deps.includes('house-postwar-bungalow')).map(a=>a.id))
console.log('Screen',pool.length,Object.fromEntries(['roof','clad','year','era','inferred','doors'].map(k=>[k,count(pool,p=>p[k])])))
console.log('Candidates',pool.map(p=>p.id).sort((a,b)=>a-b))
console.log('Garage control',legacy.get(222365343)?.b.city?.garage)
console.log('Probe',pool.find(p=>p.id===554696332))
const l=legacy.get(554696332),b=l.b,e=l.edges[0],d=homeEntries(b,e)[0]
const at=(u,v)=>local(e.x,e.z,e.yaw,u,v)
console.log('House',b,e,d,Math.abs(winding(b.p)),2*b.city.form.rise/b.city.form.d)
for(const i of [94,6369])console.log(i,data.streets[i])
const path=data.streets[6369].p
console.log('Walk length',Math.hypot(path[0][0]-path[1][0],path[0][1]-path[1][1]))
for(const [x,z] of [at(d.x,0),at(0,7),...path,...b.p,at(9,-4.5),at(-9,-4.5)]){
 const y=phys.height(x,z)
 console.log('Probe',x,z,y,phys.blocked(x,y+.2,z),phys.wet(x,z))
}
if(process.argv.includes('--live')){
 const get=url=>execFileSync('curl',['-fsSL','--max-time','60',url],{encoding:'utf8'})
 const w='https://gis.waterloo.ca/maps/rest/services/Public/'
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
 function query(layer,options){
  const r=JSON.parse(get(layer+'/query?'+new URLSearchParams({...options,f:'json'})))
  if(r.error||r.exceededTransferLimit)throw Error('Incomplete '+layer)
  return r.features??r.count
 }
 function join(label,p){
  console.log(label,p,insideWorld(...p),plan.layouts.filter(({b})=>inRing(...p,b.p)&&!b.holes?.some(h=>inRing(...p,h))).map(l=>l.b.id))
 }
 const base=w+'Public_Base/MapServer/3'
 for(const [layer,where] of [[base,'YEAR_BUILT_MPAC BETWEEN 1950 AND 1969 AND FULL_STOREYS_MPAC=1'],
  [k,"YEAR_BUILT BETWEEN 1950 AND 1969 AND STATUS='ACTIVE' AND SUBCATEGORY='SINGLE/SEMI/DUPLEX' AND STORIES=1"]])
  console.log(where,query(layer,{where,returnCountOnly:true}))
 for(const {attributes:a,geometry:g} of query(w+'Public_Operations/MapServer/5',{
  where:"CIVIC_ADDR IN ('125 KEATS WAY PL','262 CARLAW PL','186 MARSHALL ST','200 WILLOWDALE AVE','268 NORMANDY AVE')",
  outFields:'CIVIC_ADDR,OBJECTID',outSR:4326}))join(a,point(g.x,g.y))
 for(const [layer,where,outFields] of [[base,'OBJECTID=23767','OBJECTID,UPDATE_DATE,YEAR_BUILT_MPAC,FIRE_STOREYS'],
  [k,"LOCATION IN ('262 ROSS AVE','19 WEICHEL ST','24 RUTHERFORD DR','30 RUTHERFORD DR')","BUILDINGID,LOCATION,STATUS,SUBCATEGORY,YEAR_BUILT,YEAR_BUILT_DESC,STORIES,UNITS,UPDATE_DATE"]]){
  for(const {attributes:a,geometry:g} of query(layer,{where,outFields,outSR:4326})){
   const ring=g.rings[0].map(p=>point(...p))
   const box=[0,1].map(i=>ring.map(p=>p[i])).map(s=>(Math.max(...s)+Math.min(...s))/2)
   join([a,new Date(a.UPDATE_DATE).toISOString(),Math.abs(winding(ring)),ring.slice(1).map(([x,z],i)=>Math.hypot(x-ring[i][0],z-ring[i][1]))],box)
  }
 }
 const csv=get('https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..1?format=csv')
 console.log('Census',csv.trim().split(/\r?\n/).map(r=>r.split(',')).filter(r=>[1427,1428].includes(+r[5])).map(r=>[r[5],r[7],r[12]]))
}
