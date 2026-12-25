// Node 24 from the source root. Add --live for municipal and census queries.
import {execFileSync} from 'node:child_process'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
import {data,plan,phys} from '../../../../tests/world.mjs'
import {point} from '../../../elevation.mjs'
import {local,inRing,insideWorld} from '../../../../src/geo.ts'
import {homeEntries} from '../../../../src/city-homes.ts'
const rows=[...readBuildings('.',true).rows()], byId=new Map(plan.layouts.map(l=>[l.b.id,l]))
const groups=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
const pool=rows.filter(r=>r.attributes.type==='row'), inside=pool.filter(r=>insideWorld(...(byId.get(r.attributes.legacy)?.b.city?.front??r.anchor)))
console.log(data.date,data.blocks.length,groups(rows,r=>r.city),pool.length,inside.length,groups(inside,r=>r.attributes.unitCount),
 groups(pool,r=>r.attributes.basis.type.confidence),groups(data.blocks.filter(b=>b.city?.style==='terrace'),b=>b.kind))
console.log('dependents',load().filter(i=>i.deps.includes('freehold-row-townhouses')).map(i=>i.id))
const mc=[256095320,256256675,654640290,877438366], uni=Array.from({length:8},(_,i)=>751196897+i)
const join=[...mc,...uni,156064984,837001122,837001123]
const edge=[3,3,1,0,0,4,4,4,4,4,0,4]
const covered=(l,[x,z])=>inRing(x,z,l.b.p)&&!l.b.holes?.some(h=>inRing(x,z,h))
function seams(p,q){
 const key=a=>a.join(',')
 const edges=new Set(q.map((v,i)=>[key(v),key(q[(i+1)%q.length])].sort().join('|')))
 return p.flatMap((a,i)=>{
  const b=p[(i+1)%p.length]
  return edges.has([key(a),key(b)].sort().join('|'))?[Math.hypot(a[0]-b[0],a[1]-b[1])]:[]
 })
}
for(const [i,id] of join.entries()){
 const l=byId.get(id),b=l.b,e=l.edges[edge[i]],a=pool.find(r=>r.attributes.legacy===id)?.attributes
 console.log(id,b.name,b.base,b.h,b.levels,a?.unitCount,insideWorld(...b.city.front),
  l.edges.flatMap(e=>homeEntries(b,e)).length,l.doors.length,e?.length,e?.yaw,
  uni.slice(0,-1).includes(id)?seams(b.p,byId.get(id+1).b.p):[])
}
for(const [j,id] of mc.entries()){
 const l=byId.get(id),e=l.edges[edge[j]],n=[6,5,5,6][j]
 console.log('field check',id,e.length/n,l.b.city.form,Array.from({length:n},(_,i)=>{
  const [x,z]=local(e.x,e.z,e.yaw,(i+.5-n/2)*e.length/n,1)
  return [phys.height(x,z),phys.blocked(x,phys.height(x,z)+.2,z)]
 }))
}
const e=byId.get(mc[0]).edges[3]
console.log('target',byId.get(mc[0]).b,e,data.streets.slice(6315,6320).map(s=>s.p))
for(const [u,v] of [[0,7],...Array.from({length:6},(_,i)=>[(i-2.5)*e.length/6,1])]){
 const [x,z]=local(e.x,e.z,e.yaw,u,v),y=phys.height(x,z)
 console.log('grade',u,v,x,y,z,phys.blocked(x,y+.2,z),phys.wet(x,z))
}
let blocked=0
for(let i=-160;i<=160;i++)for(let j=30;j<=42;j++){
 const [x,z]=local(e.x,e.z,e.yaw,i/10,j/10)
 if(phys.blocked(x,phys.height(x,z)+.2,z))blocked++
}
console.log('crosswalk blocked',blocked,'of',321*13)
if(process.argv.includes('--live')){
 const get=url=>execFileSync('curl',['-fsSL','--retry','2','--max-time','60',url],{encoding:'utf8'})
 const w='https://gis.waterloo.ca/maps/rest/services/Public/'
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
 const addresses=w+'Public_Operations/MapServer/5', buildings=w+'Public_Base/MapServer/3'
 function query(layer,params,paged=false){
  const d=JSON.parse(get(layer+'/query?'+new URLSearchParams({f:'json',...params})))
  if(paged&&d.exceededTransferLimit&&d.features?.length)return d.features.concat(query(layer,
   {...params,resultOffset:(params.resultOffset??0)+d.features.length},true))
  if(d.error||d.exceededTransferLimit)throw Error(JSON.stringify(d.error??'partial result'))
  return d.features??d.count
 }
 const active="STATUS='Active' AND "
 const free=active+"CODE='Freehold townhouse/rowhouse'"
 const pts=query(addresses,{where:free,outFields:'OBJECTID,STREET_NM',outSR:4326,orderByFields:'OBJECTID',resultRecordCount:1000},true)
 console.log('freehold',pts.length,['LAUREL GATE DR','CHABLIS DR','CREEKSIDE DR'].map(s=>[s,pts.filter(p=>p.attributes.STREET_NM===s).length]))
 const match=(list,features)=>list.flatMap(id=>{
  const l=byId.get(id),hits=features.filter(({geometry:g})=>covered(l,point(g.x,g.y)))
  return hits.length?[{id,inside:insideWorld(...l.b.city.front),hits:hits.map(f=>f.attributes)}]:[]
 })
 const matched=match(pool.map(r=>r.attributes.legacy).filter(id=>byId.get(id)?.b.city?.front),pts)
 const all=plan.layouts.flatMap(l=>{
  const count=pts.filter(({geometry:g})=>covered(l,point(g.x,g.y))).length
  return count?[{id:l.b.id,count,inside:l.b.city?.front?insideWorld(...l.b.city.front):null}]:[]
 })
 console.log('freehold across layouts',all.length,all.filter(r=>r.inside!==false),all.reduce((s,r)=>s+r.count,0))
 console.log('freehold in row outlines',matched.length,matched.filter(m=>m.inside).length,matched.reduce((s,m)=>s+m.hits.length,0))
 console.log('Milford',query(addresses,{where:active+"STREET_NM='MILFORD AVE' AND CODE LIKE 'Row housing%'",returnCountOnly:true}))
 const condos=query(addresses,{where:active+"CODE='Residential condominium'",geometry:'-80.561,43.456,-80.523,43.483',inSR:4326,
  geometryType:'esriGeometryEnvelope',spatialRel:'esriSpatialRelIntersects',outFields:'OBJECTID,STREET_NM',outSR:4326,orderByFields:'OBJECTID',resultRecordCount:1000},true)
 const condoRings=match(inside.map(r=>r.attributes.legacy).filter(id=>byId.get(id)?.b.city?.front),condos)
 console.log('condos',condos.length,condoRings.length,groups(condoRings,r=>r.hits.length),
  groups(condoRings.flatMap(r=>r.hits),a=>a.STREET_NM),condoRings.reduce((s,r)=>s+r.hits.length,0))
 const hits=match(join,query(addresses,{where:active+"(STREET_NM IN ('MCDOUGALL RD','UNIVERSITY AVE W','STATE ST') OR CIVIC_ADDR LIKE '250 KEATS WAY%' OR CIVIC_ADDR='90 WESTMOUNT RD N')",
  outFields:'OBJECTID,CIVIC_ADDR,UPDATE_DATE,CODE',outSR:4326}))
 for(const h of hits)console.log(h.id,h.hits.map(a=>[a.OBJECTID,a.CIVIC_ADDR,a.CODE,new Date(a.UPDATE_DATE).toISOString().slice(0,10)]))
 for(const {attributes:a,geometry:g} of query(buildings,{where:'OBJECTID IN (31888,26327,31784,6825,952,20136)',outFields:'OBJECTID,YEAR_BUILT_MPAC,FULL_STOREYS_MPAC,FIRE_STOREYS,UPDATE_DATE',outSR:4326})){
  const ring=g.rings[0].map(v=>point(...v))
  console.log(a.OBJECTID,new Date(a.UPDATE_DATE).toISOString(),a.YEAR_BUILT_MPAC,a.FULL_STOREYS_MPAC,a.FIRE_STOREYS,
   hits.map(h=>[h.id,byId.get(h.id).b.p]).filter(([,p])=>inRing(...[0,1].map(i=>p.reduce((n,v)=>n+v[i],0)/p.length),ring)).map(([id])=>id))
 }
 const town="STATUS='ACTIVE' AND SUBCATEGORY='TOWNHOUSE'"
 for(const suffix of ['', ' AND STORIES IN (2,3) AND UNITS BETWEEN 4 AND 8',' AND STORIES IN (2,3) AND UNITS=1'])
  console.log(town+suffix,query(k,{where:town+suffix,returnCountOnly:true}))
 const post=[2142491,2147152,2147153,2147154,2147155,2147156,2147151]
 const ks=query(k,{where:town+' AND BUILDINGID IN ('+post.join(',')+')',outFields:'BUILDINGID,LOCATION,STORIES,YEAR_BUILT,YEAR_BUILT_DESC,UNITS,UPDATE_DATE',outSR:26917})
 const rings=post.map(id=>ks.find(r=>r.attributes.BUILDINGID===id).geometry.rings[0].slice(0,-1))
 for(const [i,p] of rings.entries())console.log(ks.find(r=>r.attributes.BUILDINGID===post[i]).attributes,i?seams(p,rings[i-1]):[])
 for(const id of [3530013,3530016]){
  const csv=get('https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A0005'+id+'.1..1?format=csv')
  console.log(csv.split(/\r?\n/).find(r=>r.split(',')[5]==='44'))
 }
}
