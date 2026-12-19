// Refresh the offline survey using the same transform and extent as streets-source.
import {region} from '../../city-region.mjs'
import {point} from '../../elevation.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {distSq} from '../../../src/geo.ts'
import {pathToFileURL} from 'node:url'
const file=new URL('./roads.json',import.meta.url)
const names={STREET:'ST',ROAD:'RD',AVENUE:'AVE',NORTH:'N',SOUTH:'S',WEST:'W',EAST:'E',BOULEVARD:'BLVD',DRIVE:'DR',COURT:'CRT',CRESCENT:'CRES',PLACE:'PL',LANE:'LANE',TERRACE:'TERR'}
const norm=s=>s?.toUpperCase().split(' ').map(w=>names[w]??w).join(' ')
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const url='https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0/query'
 const rows=[]
 for(let i=0;;i++){
  const query=new URLSearchParams({geometryType:'esriGeometryEnvelope',geometry:region,inSR:'4326',outSR:'4326',spatialRel:'esriSpatialRelIntersects',
   outFields:'OBJECTID,STREET_NAME,NUMBER_LANES,FLOW_DIRECTION,MEDIAN,SPEED_ZONE',resultOffset:i*1000,resultRecordCount:1000,orderByFields:'OBJECTID ASC',returnGeometry:'true',f:'geojson'})
  const page=await (await fetch(url+'?'+query)).json()
  for(const {properties:r,geometry:g} of page.features){
   for(const coords of g.type==='MultiLineString'?g.coordinates:[g.coordinates]){
    rows.push({id:r.OBJECTID,name:r.STREET_NAME,lanes:r.NUMBER_LANES,flow:r.FLOW_DIRECTION,median:r.MEDIAN,speed:r.SPEED_ZONE,p:coords.map(p=>point(...p))})
   }
  }
  if(page.features.length<1000&&!page.properties?.exceededTransferLimit)break
 }
 writeFileSync(file,JSON.stringify({url,region,rows})+'\n')
}
export function reconcile(data){
 const roads=JSON.parse(readFileSync(file)).rows,byName=Object.groupBy(roads,r=>norm(r.name))
 const driven=new Set(data.drives.map(d=>norm(d.name)))
 return data.streets.flatMap((s,row)=>{
  if(!['road','aisle','service','driveway'].includes(s.type))return []
  const name=norm(s.name),matches=byName[name]??[]
  const near=p=>matches.map(r=>({r,d:Math.min(...r.p.slice(1).map((b,i)=>distSq(...p,r.p[i],b)))})).filter(m=>m.d<36).sort((a,b)=>a.d-b.d)[0]?.r
  const matched=s.p.map(near),ids=[...new Set(matched.filter(Boolean).map(r=>r.id))]
  const reason=driven.has(name)?'existing traffic alignment':s.type!=='road'?'no public through permission':
   matched.some(r=>!r)?'no continuous municipal match':matched.some(r=>r.lanes!==2||r.flow!=='TwoWay'||r.median||!r.speed)?'unresolved lane or median':
   s.w<6.2?'insufficient clear width':'two-way segment'
  return [{row,ids,reason,limit:reason==='two-way segment'?Math.min(...matched.map(r=>r.speed))/3.6:undefined}]
 })
}
// Do not infer a movement across a junction from the centreline. Keep each
// surveyed carriageway independent until its receiving turn is authorised.
export function carriageways(data){
 return reconcile(data).flatMap(({row,ids,limit})=>{
  if(!limit)return []
  const {name,p,w}=data.streets[row]
  return [1,-1].flatMap(direction=>{
   const path=direction===1?p:p.slice().reverse()
   const points=path.map(([x,z],i)=>{
    const [a,b]=path[Math.max(i-1,0)],[u,v]=path[Math.min(i+1,path.length-1)]
    const d=Math.hypot(u-a,v-b)
    return [x-(v-b)*1.55/d,z+(u-a)*1.55/d]
   })
   if(points.some(p=>!p.every(Number.isFinite)))throw Error('Invalid offset '+row)
   return [{name,p:points,speed:limit,stops:[],municipal:ids,sourceRow:row,direction,width:Math.min(3.2,w/2)}]
  })
 })
}
