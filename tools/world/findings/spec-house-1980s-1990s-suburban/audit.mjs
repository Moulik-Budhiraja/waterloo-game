// Run at source root with Node 24. --live rechecks the public GIS joins.
import {execFileSync} from 'node:child_process'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {point,east,south} from '../../../elevation.mjs'
import {local,insideWorld,inRing,winding} from '../../../../src/geo.ts'
import {homeEntries} from '../../../../src/city-homes.ts'
import {edgeFrame} from '../../../../src/layout.ts'
const rows=[...readBuildings('.',true).rows()]
const index=new Map(rows.map(r=>[r.attributes.legacy,r.attributes]))
const count=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
if(process.argv.includes('--reverse'))rows.reverse()
const hits=[]
for(const l of process.argv.includes('--reverse')?plan.layouts.toReversed():plan.layouts){
 const b=l.b,c=b.city,g=c?.garage
 if(b.kind!=='house'||b.levels!==2||!g||g[2]<4.5)continue
 const edges=c.wing?[...edgeFrame(c.wing.main),...edgeFrame(c.wing.p)]:l.edges
 const cuts=edges.flatMap(e=>homeEntries(b,e).map(d=>({e,d,p:local(e.x,e.z,e.yaw,d.x,0)})))
 const bays=cuts.filter(t=>t.d.garage),entry=cuts.find(t=>!t.d.garage)
 if(!entry||!bays.length)throw Error('Inspect changed frontage '+b.id)
 const e=bays[0].e
 const drive=data.streets.find(s=>s.type==='driveway'&&s.p.some(([x,z])=>Math.hypot(x-g[0],z-g[1])<.1))
 const walk=data.streets.find(s=>s.type==='approach'&&s.p.some(([x,z])=>Math.hypot(x-entry.p[0],z-entry.p[1])<.1))
 const angle=Math.cos(e.yaw-entry.e.yaw)
 const lead=local(0,0,-e.yaw,g[0]-entry.p[0],g[1]-entry.p[1])[1]
 const a=index.get(b.id)
 const centre=[0,1].map(i=>b.p.reduce((v,p)=>v+p[i],0)/b.p.length)
 hits.push({id:b.id,type:a?.type,era:a?.era,year:a?.year,style:a?.style,clad:a?.cladding,storeys:a?.storeys,
   width:g[2],bays:bays.length,inside:insideWorld(...c.front),wing:!!c.wing,drive:drive?.w,walk:walk?.w,
   angle,lead,centre})
 if(process.argv.includes(String(b.id))){
  console.log('Inspect',JSON.stringify({b,area:Math.abs(winding(b.p)),cuts,drive,walk,doors:l.doors.length,a}))
  for(const p of [entry.p,...(drive?.p??[]),...(walk?.p??[]),local(...entry.p,e.yaw,0,7)]){
   const [x,z]=p,y=phys.height(x,z)
   console.log(p,y,phys.blocked(x,y+.2,z),phys.wet(x,z))
  }
 }
}
hits.sort((a,b)=>a.id-b.id)
console.log(data.date,data.blocks.length,rows.length,count(rows,r=>r.city),load().filter(x=>x.deps.includes('house-1980s-1990s-suburban')).map(x=>x.id))
console.log('Detached',rows.filter(r=>r.attributes.type==='detached'&&r.attributes.storeys===2).length)
console.log('Screen',hits.length, Object.fromEntries(['type','storeys','era','year','style','clad','bays','inside','wing','walk'].map(k=>[k,count(hits,p=>p[k])])))
console.table(hits.map(({id,angle,lead,width,drive,walk,wing,inside})=>({id,angle:+angle.toFixed(4),lead:+lead.toFixed(3),width,drive,walk,wing,inside})))
const full=rows.filter(r=>r.attributes.type==='detached'&&r.attributes.storeys===2&&['1981-1990','1991-2000'].includes(r.attributes.era))
console.log('Drive widths',Math.min(...hits.map(h=>h.drive)),Math.max(...hits.map(h=>h.drive)))
console.log('Target era',full.length,'Forward screen',hits.filter(h=>h.angle>=.985&&h.lead>=.6).map(h=>h.id))
if(process.argv.includes('--live')){
 const w='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3'
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
 const query=(url,opts)=>{
  const raw=execFileSync('curl',['-fsSL','--retry','2','--max-time','40',url+'/query?'+new URLSearchParams({f:'json',...opts})])
  const r=JSON.parse(raw)
  if(r.error||r.exceededTransferLimit)throw Error('Missing or partial GIS result '+url)
  return r.features??r.count
 }
 for(const [layer,where] of [[w,'YEAR_BUILT_MPAC BETWEEN 1981 AND 2000 AND FULL_STOREYS_MPAC=2'],
   [k,"YEAR_BUILT BETWEEN 1981 AND 2000 AND STORIES=2 AND STATUS='ACTIVE' AND SUBCATEGORY='SINGLE/SEMI/DUPLEX'"]])
  console.log(where,query(layer,{where,returnCountOnly:true}))
 const points=hits.map(({centre:[x,z]})=>[+(-80.542+x/east).toFixed(7),+(43.47-z/south).toFixed(7)])
 const roofs=query(w,{geometryType:'esriGeometryMultipoint',geometry:JSON.stringify({points}),inSR:4326,outSR:4326,
  spatialRel:'esriSpatialRelIntersects',outFields:'OBJECTID,CIVIC_ADDR,UPDATE_DATE,FIRE_STOREYS,FULL_STOREYS_MPAC,YEAR_BUILT_MPAC,BUILDING_TYPE'})
 console.log('Waterloo roofs',roofs.length,count(roofs,r=>r.attributes.YEAR_BUILT_MPAC))
 for(const h of hits){
  const linked=roofs.filter(r=>r.geometry.rings.filter(p=>inRing(...h.centre,p.map(q=>point(...q)))).length%2)
  console.log(h.id,linked.map(r=>r.attributes.OBJECTID),linked.map(r=>r.attributes.BUILDING_TYPE))
 }
 const join=(p)=>[p,insideWorld(...p),data.blocks.filter(b=>inRing(...p,b.p)&&!b.holes?.some(h=>inRing(...p,h))).map(b=>b.id)]
 for(const {attributes:a,geometry:g} of query(w.replace('Public_Base/MapServer/3','Public_Operations/MapServer/5'),
   {where:"CIVIC_ADDR IN ('200 PASTERN TRAIL','648 BAYHAMPTON CRES','290 ALGONQUIN DR')",outFields:'CIVIC_ADDR,OBJECTID',outSR:4326}))
  console.log(a,join(point(g.x,g.y)))
 const where="LOCATION IN ('51 HOLLYRIDGE CRES','55 HOLLYRIDGE CRES','59 HOLLYRIDGE CRES','61 ORCHID CRES','63 ORCHID CRES','65 ORCHID CRES','67 ORCHID CRES','69 ORCHID CRES') AND STORIES=2 AND STATUS='ACTIVE'"
 const outFields='BUILDINGID,LOCATION,UPDATE_DATE,STORIES,YEAR_BUILT,YEAR_BUILT_DESC,SUBCATEGORY,UNITS'
 const geo=query(k,{where,outFields,outSR:4326})
 // Front edge and return identified on the 2026 north-up aerial. Check
 // the endpoints again before reusing these indices on revised shapes.
 const stations=new Map([[2044756,3],[2044782,1],[2044808,1],[2044830,3],[2044850,1]])
 const sample=new Map()
 for(const {attributes:a,geometry:g} of query(k,{where,outFields,outSR:26917})){
  const ring=geo.find(r=>r.attributes.BUILDINGID===a.BUILDINGID).geometry.rings[0].map(q=>point(...q))
  const box=[0,1].map(i=>ring.map(p=>p[i])).map(v=>(Math.max(...v)+Math.min(...v))/2)
  const p=g.rings[0]
  const lengths=p.slice(1).map(([x,y],i)=>Math.hypot(x-p[i][0],y-p[i][1]))
  console.log(a,new Date(a.UPDATE_DATE).toISOString(),join(box),p[0],lengths.map(x=>+x.toFixed(3)))
  const i=stations.get(a.BUILDINGID)
  if(i!==undefined)sample.set(a.BUILDINGID,lengths.slice(i,i+2))
 }
 if(sample.size!==stations.size)throw Error('Orchid survey changed')
 const line=[...stations.keys()].map(k=>sample.get(k))
 console.log('Orchid width and flank',line)
 console.log('Comparable adjacent ends',line.slice(1).filter(([w,d],i)=>{
  const [u,v]=line[i]
  return (w<5.30)===(u<5.30)&&Math.abs(w-u)<=.35&&Math.abs(d-v)<=.50
 }).length)
 for(const city of ['3530013','3530016']){
  const url='https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A0005'+city+'.1..1?format=csv'
  const csv=execFileSync('curl',['-fsSL','--retry','2','--max-time','60',url],{encoding:'utf8'})
  const fields=csv.split(/\r?\n/).map(s=>s.split(',')).filter(r=>[1429,1430].includes(+r[5])&&r[6]==='1')
  console.log(city,fields.map(r=>[r[5],r[7],r[12]]),fields.reduce((n,r)=>n+Number(r[7]),0))
 }
}
