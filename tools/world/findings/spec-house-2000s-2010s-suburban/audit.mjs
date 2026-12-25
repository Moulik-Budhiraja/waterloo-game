// Run from source with Node 24. --live repeats the external checks without caching data.
import {execFileSync} from 'node:child_process'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {point} from '../../../elevation.mjs'
import {insideWorld,inRing,winding} from '../../../../src/geo.ts'
import {homeEntries} from '../../../../src/city-homes.ts'

const rows=[...readBuildings('.',true).rows()]
const count=(items,key)=>Object.fromEntries(Object.entries(Object.groupBy(items,key)).map(([k,a])=>[k,a.length]))
const owners=new Map(plan.layouts.map(l=>[l.b.id,l]))
const two=rows.map(r=>r.attributes).filter(a=>a.type==='detached'&&a.storeys===2)
console.log(data.date,data.blocks.length,rows.length,count(rows,r=>r.city),two.length)
for(const k of ['year','era','roof','cladding'])console.log(k,count(two,a=>a[k]))
console.log('consumers',load().filter(x=>x.deps.includes('house-2000s-2010s-suburban')).map(x=>x.id))
const approaches=(type,pt)=>data.streets.filter(s=>s.type===type&&s.p.some(([x,z])=>Math.hypot(pt[0]-x,pt[1]-z)<=.25))
let pool=two.filter(a=>{
 const b=owners.get(a.legacy)?.b,c=b?.city
 return c?.style==='home'&&c.front&&insideWorld(...c.front)&&c.garage?.[2]>=4.70
})
for(const stage of ['width','driveway','approach']){
 if(stage!=='width')pool=pool.filter(a=>approaches(stage,owners.get(a.legacy).b.city[stage==='driveway'?'garage':'front']).length)
 console.log(stage,pool.length)
 if(stage==='approach')console.log('Review IDs',pool.map(a=>a.legacy).sort((a,b)=>a-b))
}
const l=owners.get(221151711),b=l.b
console.log('control',b,l.doors.length,Math.abs(winding(b.p)),b.p.map(p=>phys.height(...p)))
for(const e of l.edges)console.log(e.length,e.yaw,homeEntries(b,e))
for(const i of [5373,6117]){
 const s=data.streets[i]
 console.log(i,s,s.p.map(p=>phys.height(...p)),s.p.slice(1).reduce((d,[x,z],j)=>d+Math.hypot(x-s.p[j][0],z-s.p[j][1]),0))
}
// Sample only outside the old solid wall. This tests approach clearance, not vehicle motion.
for(const [i,offset,r,h] of [[5373,-1.35,.95,1.8],[5373,1.35,.95,1.8],[6117,0,.45,1.74]]){
 const p=data.streets[i].p
 let samples=0,blocked=0,wet=0
 for(let j=1;j<p.length;j++){
  const [a,b]=p[j-1],dx=p[j][0]-a,dz=p[j][1]-b,d=Math.hypot(dx,dz)
  const n=Math.ceil(d/.10)
  for(let k=j===1?0:1;k<=n;k++){
   const x=a+dx*k/n-offset*dz/d,z=b+dz*k/n+offset*dx/d
   if((i===5373?d*(1-k/n):j===1?d*k/n:Infinity)<r+.25)continue
   samples++
   if(phys.blocked(x,phys.height(x,z)+.14,z,r,h))blocked++
   if(phys.wet(x,z))wet++
  }
 }
 console.log('clearance',i,offset,{samples,blocked,wet})
}
if(process.argv.includes('--live')){
 const get=url=>execFileSync('curl',['-fsSL','--max-time','45',url],{encoding:'utf8'})
 function query(layer,where,params={}){
  const r=JSON.parse(get(layer+'/query?'+new URLSearchParams({where,f:'json',outSR:4326,...params})))
  if(r.error||r.exceededTransferLimit)throw Error('Incomplete '+layer)
  return r.features??r.count
 }
 function join(a,p){
  console.log(a,p,insideWorld(...p),plan.layouts.filter(({b})=>inRing(...p,b.p)&&!b.holes?.some(h=>inRing(...p,h))).map(l=>l.b.id))
 }
 const w='https://gis.waterloo.ca/maps/rest/services/Public/Public_'
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
 const kw="STATUS='ACTIVE' AND YEAR_BUILT BETWEEN 2001 AND 2021 AND SUBCATEGORY='SINGLE/SEMI/DUPLEX'"
 const ww="STATUS='BUILT' AND YEAR_BUILT_MPAC BETWEEN 2001 AND 2021"
 for(const [layer,where] of [[w+'Base/MapServer/3',ww],[w+'Base/MapServer/3',ww+' AND FULL_STOREYS_MPAC=2'],[k,kw],[k,kw+' AND STORIES=2'],[k,kw+" AND STORIES=2 AND YEAR_BUILT_DESC='CONFIRMED' AND UNITS=1"]])
  console.log(where,query(layer,where,{returnCountOnly:true}))
 for(const {attributes:a,geometry:g} of query(w+'Operations/MapServer/5','OBJECTID IN (210,21158,81737,30303,76107)',{outFields:'OBJECTID,CIVIC_ADDR'}))join(a,point(g.x,g.y))
 for(const {attributes:a,geometry:g} of query(k,'BUILDINGID IN (2073375,2141357,2077463)',{outFields:'BUILDINGID,LOCATION,STORIES,UNITS,YEAR_BUILT,YEAR_BUILT_DESC,UPDATE_DATE'})){
  const ring=g.rings[0].map(p=>point(...p))
  const centre=[0,1].map(i=>ring.map(p=>p[i])).map(s=>(Math.max(...s)+Math.min(...s))/2)
  join([a,new Date(a.UPDATE_DATE).toISOString(),Math.abs(winding(ring)),ring.slice(1).map(([x,z],i)=>Math.hypot(x-ring[i][0],z-ring[i][1]))],centre)
 }
 for(const id of [13,16]){
  const csv=get('https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A000535300'+id+'.1..1?format=csv')
  const values=csv.trim().split(/\r?\n/).map(r=>r.split(',')).filter(r=>+r[5]>=1431&&+r[5]<=1434).sort((a,b)=>a[5]-b[5]).map(r=>+r[7])
  if(values.length!==4)throw Error('Incomplete census')
  console.log(id,values,values.reduce((a,b)=>a+b,0))
 }
}
