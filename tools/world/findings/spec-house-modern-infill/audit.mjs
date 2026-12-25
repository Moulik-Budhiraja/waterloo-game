// Run from source under Node 24. Supply an external directory for municipal queries and cached replay.
import {existsSync,readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'
import proj4 from 'proj4'
import {data,plan,phys} from '../../../../tests/world.mjs'
import {edgeFrame} from '../../../../src/layout.ts'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local,inRing,insideWorld,winding} from '../../../../src/geo.ts'
import {point} from '../../../elevation.mjs'
import {readBuildings,polygon} from '../../../things/building-classification/survey.mjs'
import {overlap} from '../../../things/building-classification/reconcile.mjs'
import {load} from '../../wishlist.mjs'

const rows=[...readBuildings('.',true).rows()]
const counts=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const detached=rows.filter(r=>r.attributes.type==='detached')
const flat=detached.filter(r=>['flat','shed'].includes(r.attributes.roof))
const byId=new Map(rows.map(r=>[r.attributes.legacy,r.attributes]))
console.log('map',data.date,data.blocks.length,rows.length,counts(rows,r=>r.city),'dependants',load().filter(i=>i.deps.includes('house-modern-infill')).map(i=>i.id))
console.log('detached',detached.length,counts(detached,r=>r.attributes.roof),counts(detached,r=>r.attributes.year),counts(detached,r=>r.attributes.era))
console.log('flat or shed',flat.length,counts(flat,r=>r.attributes.cladding),flat.filter(r=>insideWorld(...r.anchor)).length)
const round=n=>+n.toFixed(4)
function probe([x,z]){
 const y=phys.height(x,z)
 return [round(x),round(z),round(y),phys.blocked(x,y+.2,z),phys.wet(x,z)]
}
for(const id of [222365335,232878155,742718386,222365324,799387292]){
 const l=plan.layouts.find(l=>l.b.id===id),b=l.b,a=byId.get(id)
 console.log(id,a.type,a.style,a.era,a.roof,a.cladding,b.city.front,b.city.garage,l.doors.length,round(Math.abs(winding(b.p))))
 for(const p of b.city.wing?[b.city.wing.main,b.city.wing.p]:[b.p])for(const e of edgeFrame(p))for(const d of homeEntries(b,e)){
  console.log('cut',round(e.length),e.yaw,d,probe(local(e.x,e.z,e.yaw,d.x,0)))
 }
}
const s=data.streets[6136]
console.log('route',s.type,s.surface,s.w,s.p.map(probe),round(Math.hypot(s.p[0][0]-s.p[1][0],s.p[0][1]-s.p[1][1])),probe([-361,680.54]))
if(!process.argv[2])process.exit(0)
const dir=realpathSync(process.argv[2])
assert(!(dir+sep).startsWith(realpathSync('.')+sep))
const water='https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/City_of_Waterloo_Building_Permits/FeatureServer/0'
const k=name=>'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'+name+'/FeatureServer/0'
const roofs='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3'
const utm=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
const game=p=>point(...utm.forward(p))
const hit=([x,z])=>plan.layouts.filter(({b})=>inRing(x,z,b.p)&&!b.holes?.some(h=>inRing(x,z,h))).map(l=>l.b.id)
async function query(name,url,where,outFields,options={}){
 const file=join(dir,name+'.json')
 const params=new URLSearchParams({f:'json',where,outFields,orderByFields:'OBJECTID',outSR:26917,...options})
 const uri=url+'/query?'+params
 if(!existsSync(file)){
  const features=[]
  for(;;){
   const r=await fetch(uri+'&resultOffset='+features.length+'&resultRecordCount=1000')
   assert.ok(r.ok,r.status+' '+name)
   const data=await r.json()
   assert.ok(data.features,JSON.stringify(data.error))
   features.push(...data.features)
   if(!data.exceededTransferLimit)break
   assert.ok(data.features.length)
  }
  assert.equal(new Set(features.map(f=>f.attributes.OBJECTID)).size,features.length)
  writeFileSync(file,JSON.stringify({uri,features}),{flag:'wx'})
 }
 const result=JSON.parse(readFileSync(file))
 assert.equal(result.uri,uri)
 return result.features
}
const fields='OBJECTID,ADDRESS_ID,ADDRESS,PERMIT_NUM,ISSUE_YEAR,STATUS,WORKDESC,SUBDESC,LONGITUDE,LATITUDE'
const permits=await query('waterloo',water,"ISSUE_YEAR >= '2015' AND SUBDESC IN ('Single Detached Dwelling','Detached House (1 or 2 Units)') AND (WORKDESC='New' OR WORKDESC LIKE '%Demol%')",fields,{returnGeometry:false})
const W=permits.map(({attributes:a})=>{
 const p=point(a.LONGITUDE,a.LATITUDE)
 return {...a,p,inside:insideWorld(...p),hits:hit(p)}
})
const inside=W.filter(a=>a.inside)
const paired=(rows,key,isNew,closed)=>{
 const groups=Object.values(Object.groupBy(rows.filter(a=>a[key]),a=>a[key]))
 return groups.filter(g=>g.some(a=>isNew(a)&&closed(a))&&g.some(a=>!isNew(a)&&closed(a)))
}
const wPairs=paired(W,'ADDRESS_ID',a=>a.WORKDESC==='New',a=>['Occupancy Final','Complete'].includes(a.STATUS))
console.log('W',W.length,counts(W,a=>a.WORKDESC),inside.length,counts(inside,a=>a.WORKDESC),'pairs',wPairs.length,wPairs.filter(g=>g.some(a=>a.inside)).length)
for(const a of W.filter(a=>a.inside&&a.WORKDESC==='New'||/^(230 STANLEY DR|108 DAWSON ST|198 MOHAWK AVE|159 TENNYSON PL|647 BEECHWOOD DR)\s*$/.test(a.ADDRESS))){
 console.log(a.ADDRESS,a.PERMIT_NUM,a.STATUS,a.p,a.inside,a.hits)
 if(a.WORKDESC!=='New')continue
 const [x,y]=utm.inverse([a.LONGITUDE,a.LATITUDE])
 const found=await query('roof'+a.OBJECTID,roofs,'1=1','OBJECTID,UPDATE_DATE,STATUS,FIRE_STOREYS',{geometryType:'esriGeometryPoint',geometry:x+','+y,inSR:26917})
 for(const f of found){
  const rings=f.geometry.rings.map(r=>r.slice(0,-1).map(game))
  const roof=polygon(...rings)
  console.log('roof',f.attributes.OBJECTID,new Date(f.attributes.UPDATE_DATE).toISOString().slice(0,10),round(Math.abs(winding(rings[0]))),a.hits.map(id=>{
   const b=plan.layouts.find(l=>l.b.id===id).b
   return overlap(polygon(b.p,...b.holes??[]),roof).map(round)
  }))
 }
}
const extra=await query('extra',water,"ADDRESS IN ('198 MOHAWK AVE','55 MCDOUGALL RD','159 TENNYSON PL','303 ALGONQUIN DR','18 MCDOUGALL RD','102 DAWSON ST') AND ISSUE_YEAR>='2015' AND (WORKDESC='New' OR WORKDESC LIKE '%Demol%')",fields+',DESCRIPTN',{returnGeometry:false})
for(const {attributes:a} of extra)console.log(a.ADDRESS,a.PERMIT_NUM,a.SUBDESC,a.STATUS,a.DESCRIPTN)
const K=(await query('kitchener',k('Building_Permits'),"ISSUE_YEAR>=2015 AND SUB_WORK_TYPE='Single Detached Dwelling' AND WORK_TYPE IN ('New Construction','Demolition of Residential Unit(s)')",'OBJECTID,PARCELID,PERMITNO,FOLDERNAME,WORK_TYPE,PERMIT_STATUS,ISSUE_YEAR,FINAL_DATE,OCCUPANCY_PERMITTED_DT,STOREYS_PROPOSED')).map(({attributes:a,geometry:g})=>({...a,p:g&&game([g.x,g.y])}))
const kPairs=paired(K,'PARCELID',a=>a.WORK_TYPE==='New Construction',a=>a.PERMIT_STATUS==='Closed')
console.log('K',K.length,counts(K,a=>a.WORK_TYPE),kPairs.length,'missing point',K.filter(a=>!a.p).length,'inside',K.filter(a=>a.p&&insideWorld(...a.p)).length)
for(const a of K.filter(a=>/GOLFVIEW PL$|^32 AHRENS ST W$|^19 ESSON ST$|^79 RUSHOLME RD$/.test(a.FOLDERNAME)))console.log(a.FOLDERNAME,a.PERMITNO,a.PARCELID,a.p,hit(a.p),a.STOREYS_PROPOSED,a.FINAL_DATE&&new Date(a.FINAL_DATE).toISOString().slice(0,10))
const detail=await query('detail',k('Building_Permits'),"PERMITNO IN ('16104989','23125463','23125120','16103878')",'OBJECTID,PERMITNO,PERMIT_DESCRIPTION',{returnGeometry:false})
for(const f of detail)console.log(f.attributes.PERMITNO,f.attributes.PERMIT_DESCRIPTION)
const outlines=await query('outlines',k('Building_Outlines'),"LOCATION IN ('26 GOLFVIEW PL','42 GOLFVIEW PL','32 AHRENS ST W','19 ESSON ST','79 RUSHOLME RD')",'OBJECTID,LOCATION,BUILDINGID,STATUS,STORIES,YEAR_BUILT,SUBCATEGORY')
for(const f of outlines){
 const districts=await query('district'+f.attributes.OBJECTID,k('Heritage_District'),'1=1','OBJECTID,HERITAGE_DISTRICT,STATUS',{geometryType:'esriGeometryPolygon',geometry:JSON.stringify(f.geometry),inSR:26917,returnGeometry:false})
 console.log(f.attributes,round(Math.abs(winding(f.geometry.rings[0]))),districts.map(f=>f.attributes))
}
// This point screen cannot clear a parcel. Test the whole outline above for selected cases.
const districts=await query('districts',k('Heritage_District'),"STATUS='ACTIVE'",'OBJECTID,HERITAGE_DISTRICT')
const boundaries=districts.map(d=>d.geometry.rings.map(r=>r.map(game)))
const districtPairs=kPairs.filter(group=>group.some(a=>a.p&&boundaries.some(rings=>
 rings.filter(ring=>inRing(...a.p,ring)).length%2===1)))
console.log('Active districts, paired parcels with a point inside',districts.length,districtPairs.length,districtPairs.map(g=>g[0].FOLDERNAME))
const older=await query('earlier',water,"(ADDRESS LIKE '91 ALBERT ST%' OR ADDRESS LIKE '26 MCDOUGALL RD%') AND ISSUE_YEAR<'2015'",fields,{returnGeometry:false})
console.log('Earlier permits under current addresses, Albert and McDougall',older.length)
