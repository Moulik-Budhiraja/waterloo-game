// Read-only controls for the lot spec. Run from source with Node 24. Add --live
// for public counts and small selections, --terrain for five DTM samples. No property boundary geometry is requested.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {hash} from '../../../things/placement-data/records.mjs'
import {inRing} from '../../../../src/geo.ts'
import {Ground} from '../../../../src/height.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const root='public/assets/'
const read=p=>readFileSync(root+p)
const data=JSON.parse(read('campus.json'))
const files='things/building-classification/placements/footprints/'
const manifest=JSON.parse(read(files+'manifest.json'))
const ids=new Set(),types=new Map()
for(const cell of manifest.cells){
 const bytes=read(files+cell.file)
 assert.equal(hash(bytes),cell.digest)
 for(const {id,attributes:a,city} of parse(bytes).rows){
  if(ids.has(id))continue
  ids.add(id)
  const key=city+' '+a.type
  types.set(key,(types.get(key)??0)+1)
  if(a.legacy===222365345||a.legacy===243698136)console.log(id,a.type,a.basis.type.confidence)
 }
}
console.log('classification',manifest.revision,manifest.cells.length,ids.size,Object.fromEntries([...types].sort()))
const consumers=load().filter(i=>i.deps.includes('residential-lot-layout'))
console.log('consumers',consumers.length,consumers.map(i=>i.id))
const count=type=>data.streets.filter(s=>s.type===type).length
console.log('snapshot, blocks, home style, drives, approaches, fences, hedges, retaining walls',
 data.date,data.blocks.length,data.blocks.filter(b=>b.city?.style==='home').length,
 ...['driveway','approach','fence','hedge','retaining_wall'].map(count))
const ground=new Ground(read('ground.bin').buffer,read('cover.bin').buffer)
const projectM=q=>project(q,'EPSG:26917').map(x=>x/100)
for(const [name,native] of Object.entries({
 Iroquois:[536864.194,4812544.312],Dorset:[538495.3055,4812885.0587],
 Hermie:[541680.2612,4811588.6803],Norfolk:[540763.1125,4809422.0431],Peach:[538731.6621,4805996.9435]
})){
 const p=projectM(native)
 console.log(name,p,'campus rings',data.blocks.filter(b=>inRing(...p,b.p)&&!b.holes?.some(h=>inRing(...p,h))).map(b=>b.id))
}
const house=data.blocks.find(b=>b.id===222365345)
console.log('legacy front',house.city.front)
for(const s of data.streets.filter(s=>['driveway','approach'].includes(s.type)&&
 s.p.some(([x,z])=>Math.hypot(x+185.3,z-575.28)<.01||Math.hypot(x+183.18,z-555.51)<.01))){
 const [[x,z],[u,v]]=s.p
 console.log(s.type,s.w,s.p,Math.hypot(x-u,z-v),s.p.map(q=>[ground.raw(...q),ground.surface(...q)]))
}
console.log('listing dimensions in m',42.27*.3048,101.83*.3048)
if(process.argv.includes('--live')){
 const w='https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Addresses/FeatureServer/0'
 const parcel='https://maps.waterloo.ca/arcgis/rest/services/Inframap/dashboard_storm/MapServer/21'
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
 const a=k+'Addresses/FeatureServer/0',b=k+'Building_Outlines/FeatureServer/0'
 async function request(url,args={}){
  const response=await fetch(url+'?'+new URLSearchParams({f:'json',...args}),{signal:AbortSignal.timeout(20000)})
  assert.ok(response.ok,String(response.status))
  const result=await response.json()
  assert.ok(!result.error&&!result.exceededTransferLimit,JSON.stringify(result.error??'incomplete'))
  return result
 }
 const query=(url,where,opts)=>request(url+'/query',{where,returnGeometry:false,...opts})
 const date=v=>v==null?null:new Date(v).toISOString().slice(0,10)
 for(const url of [w,a,b])console.log(url,'data edit UTC',date((await request(url)).editingInfo.dataLastEditDate))
 for(const [url,where,options] of [[w,'1=1'],[parcel,'1=1'],[a,"STATUS='ACTIVE'"],
   [a,"STATUS='ACTIVE' AND PARCELID IS NOT NULL",{returnDistinctValues:true,outFields:'PARCELID'}]]){
  console.log(url,where,options??'',(await query(url,where,{returnCountOnly:true,...options})).count)
 }
 for(const id of [8820,29630]){
  const {features}=await query(parcel,'OBJECTID='+id,{outFields:'OBJECTID,TPUBLISH_DATE,AREA_SQM'})
  for(const {attributes:t} of features)console.log(t.OBJECTID,date(t.TPUBLISH_DATE),t.AREA_SQM)
 }
 for(const [url,where,outFields] of [
  [w,"CIVIC_ADDR IN ('128 IROQUOIS PL','56 DORSET ST')",'CIVIC_ADDR'],
  [a,"(STREET='HERMIE PL' AND CIVIC_NO=11) OR (STREET='NORFOLK CRES' AND CIVIC_NO=11) OR (STREET='PEACH BLOSSOM CRT' AND CIVIC_NO=517)",'STREET,CIVIC_NO,PROPERTY_UNIT_ID']
 ]){
  const matches=await query(url,where,{outFields,returnGeometry:true,outSR:26917})
  for(const {attributes,geometry:{x,y}} of matches.features)console.log('pin',attributes,x,y,projectM([x,y]))
 }
 const group=await query(b,"STATUS='ACTIVE'",{groupByFieldsForStatistics:'SUBCATEGORY',
  outStatistics:JSON.stringify([{statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'cnt'}])})
 console.log('active',group.features.map(f=>f.attributes))
 const {features}=await query(a,"STATUS='ACTIVE' AND STREET='HERMIE PL'",{outFields:'CIVIC_NO,PROPERTY_UNIT_ID,PARCELID'})
 console.log('Hermie addresses and parcel keys',features.length,new Set(features.map(f=>f.attributes.PARCELID)).size)
 const units=features.map(f=>Number(f.attributes.PROPERTY_UNIT_ID)).sort((x,y)=>x-y)
 assert.ok(units.length&&units.every(Number.isSafeInteger))
 for(const where of ['MAIN_PROPERTYUNITID IN ('+units.join(',')+')','BUILDINGID IN (2027216,2055822)']){
  const rows=await query(b,where,{outFields:'BUILDINGID,MAIN_PROPERTYUNITID,STATUS,YEAR_BUILT,SUBCATEGORY,SOURCE_DATE'})
  console.log(where,rows.features.map(({attributes:t})=>[t.BUILDINGID,t.MAIN_PROPERTYUNITID,t.STATUS,t.YEAR_BUILT,t.SUBCATEGORY,date(t.SOURCE_DATE)]))
  if(where.startsWith('MAIN_PROPERTYUNITID')){
   const matched=new Set(rows.features.filter(f=>f.attributes.STATUS==='ACTIVE').map(f=>f.attributes.MAIN_PROPERTYUNITID))
   console.log('unmatched Hermie numbers',features.filter(f=>!matched.has(f.attributes.PROPERTY_UNIT_ID)).map(f=>f.attributes.CIVIC_NO))
  }
 }
}
if(process.argv.includes('--terrain')){
 // Five one-pixel windows from a cloud-optimised raster. Reject a full-file response.
 const {fromUrl}=await import('geotiff')
 const {default:proj4}=await import('proj4')
 const projection=proj4('EPSG:4326','+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +ellps=GRS80 +units=m +no_defs')
 const tile=await fromUrl('https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/ON-Lake_Erie_2018-1m-dtm.tif',
  {allowFullFile:false,blockSize:65536,cacheSize:32})
 try{
  const raster=await tile.getImage()
  const [left,top]=raster.getOrigin()
  for(const [x,z] of [[-205.23,578.14],[-185.3,575.28],[-183.18,555.51],[-174.73,543.29],[4627.65,1550.59]]){
   const [e,n]=projection.forward([-80.542+x/80920,43.47-z/111110])
   const i=Math.floor(e-left),j=Math.floor(top-n)
   const [cell]=await raster.readRasters({window:[i,j,i+1,j+1]})
   console.log('DTM nearest',x,z,i,j,cell[0])
  }
 }finally{await tile.close()}
}
