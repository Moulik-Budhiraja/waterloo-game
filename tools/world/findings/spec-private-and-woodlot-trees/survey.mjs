// Run in the shared source with a fresh sibling directory. Add --offline for a local replay.
// Measure inputs only. No imagery, unsurveyed locations or estimates enter the map.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fromUrl} from 'geotiff'
import {project} from '../../../things/placement-data/geometry.mjs'
import {distSq,segments} from '../../../../src/geo.ts'
import {ring} from '../../../../src/things/placement-data/spatial.ts'

const out=resolve(process.argv[2]),offline=process.argv.includes('--offline')
assert.equal(dirname(out),dirname(process.cwd()))
assert.notEqual(out,process.cwd())
if(!offline)mkdirSync(out)
const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'
const canopy=k+'Tree_Canopy_2019/FeatureServer/1',inventory=k+'Tree_Inventory/FeatureServer/0'
const street='https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0'
const wood='https://gis.waterloo.ca/maps/rest/services/Public/Public_Forestry_Mobile/MapServer/0'
function read(key,url,args={}){
 const file=join(out,key+'.json')
 const bytes=offline?readFileSync(file):execFileSync('curl',
  ['-fsSL','--retry','2','--max-time','60',url+'?'+new URLSearchParams({...args,f:'json'})],{maxBuffer:8e6})
 const q=JSON.parse(bytes)
 assert(!q.error,key+' '+JSON.stringify(q.error))
 if(!offline)writeFileSync(file,bytes,{flag:'wx'})
 return q
}
const query=(key,url,args)=>read(key,url+'/query',{where:'1=1',...args})
function pages(id,url,fields,extra,processRow){
 const count={returnCountOnly:true}
 const n=query(id+'-count',url,count).count
 const ids=query(id+'-ids',url,{returnIdsOnly:true}).objectIds.sort((a,b)=>a-b)
 assert.equal(n,new Set(ids).size)
 assert.equal(n,ids.length)
 let i=0,batches=0
 for(;;){
  const q=query(id+'-'+i,url,{outFields:fields,orderByFields:'OBJECTID',resultOffset:i,resultRecordCount:2000,...extra})
  batches++
  for(const r of q.features){
   assert.equal(r.attributes.OBJECTID,ids[i++])
   processRow(r)
  }
  if(!q.exceededTransferLimit)break
  assert(q.features.length&&i<n)
 }
 assert.equal(i,n)
 assert.equal(query(id+'-end',url,count).count,n)
 console.log(id,{n,batches,first:ids[0],last:ids.at(-1)})
}

const stamp=read('layer',canopy).editingInfo.dataLastEditDate
const box=[538743,4811451,538803,4811511]
const hits=[],ranges=[0,0,0,0]
let total=0,max=-Infinity,min=Infinity,largest
pages('outlines',canopy,'OBJECTID,Shape__Area',{returnGeometry:false,returnEnvelope:true},r=>{
 const {OBJECTID:id,Shape__Area:a}=r.attributes
 assert(Number.isFinite(a))
 total+=a
 if(a>max){largest=id;max=a}
 min=Math.min(a,min)
 ranges[a<10?0:a<100?1:a<1000?2:3]++
 const {xmin,ymin,xmax,ymax}=r.envelope
 assert([xmin,ymin,xmax,ymax].every(Number.isFinite))
 if(xmax>=box[0]&&xmin<box[2]&&ymax>=box[1]&&ymin<box[3])hits.push([id,a])
})
assert.equal(read('after',canopy).editingInfo.dataLastEditDate,stamp)
console.log(new Date(stamp).toISOString(),{total,min,max,largest,ranges,hits})
const sum=query('sum',canopy,{returnGeometry:false,outStatistics:JSON.stringify([
 {statisticType:'sum',onStatisticField:'Shape__Area',outStatisticFieldName:'sqmetres'}
])}).features[0].attributes.sqmetres
assert.equal(sum,total)
const equity=k+'TreeEquity_WFL1/FeatureServer/2'
console.log('equity 2019',read('equity',equity).extent.spatialReference,
 query('equity-count',equity,{returnCountOnly:true}).count)
const tasks=new Map(),dates=[]
pages('wood',wood,'OBJECTID,TASK,DATE_RECORDED,DATE_COMPLETED',{returnGeometry:false},({attributes:r})=>{
 tasks.set(r.TASK,(tasks.get(r.TASK)||0)+1)
 if(r.DATE_RECORDED!=null)dates.push(r.DATE_RECORDED)
 if(r.OBJECTID===321)console.log('history control',r)
})
console.log('recorded',new Date(Math.min(...dates)).toISOString(),new Date(Math.max(...dates)).toISOString(),tasks)

function sites(id,url,rect,outFields){
 const q=query(id,url,{geometry:rect.join(','),geometryType:'esriGeometryEnvelope',inSR:26917,
  spatialRel:'esriSpatialRelIntersects',outFields,returnGeometry:true,orderByFields:'OBJECTID'})
 assert(!q.exceededTransferLimit)
 // Empty ArcGIS responses can omit the CRS. Never infer one for a returned point.
 if(q.features.length)assert.equal(q.spatialReference.wkid,url===street?4326:26917)
 return q.features.map(({attributes,geometry:{x,y}})=>({
  ...attributes,native:[x,y],metres:project([x,y],'EPSG:'+q.spatialReference.wkid).map(n=>n/100)
 }))
}
const rows=sites('sites',inventory,box,'TREEID,GLOBALID_1,STATUS,SPECIES_LATIN,MAP_DBH_CM')
assert(hits.length>0&&hits.length<=100&&hits.every(([,a])=>a<10000),'revisit sample window')
const shapes=read('local',canopy+'/query',{objectIds:hits.map(([id])=>id).join(','),outFields:'OBJECTID',returnGeometry:true})
assert.equal(shapes.spatialReference.wkid,26917)
assert(!shapes.exceededTransferLimit)
assert.deepEqual(shapes.features.map(r=>r.attributes.OBJECTID).sort((a,b)=>a-b),hits.map(([id])=>id))
// Even-odd containment in native metre coordinates. A boundary contact gets its own review.
function memberships(p){
 return shapes.features.filter(({geometry:{rings}})=>{
  const signs=rings.map(s=>ring(s,p))
  assert(!signs.includes(0),'point on boundary')
  return signs.filter(s=>s===1).length%2===1
 }).map(r=>r.attributes.OBJECTID)
}
const file=join(out,'sample.json')
let grid
if(offline)grid=JSON.parse(readFileSync(file))
else{
 const t=await fromUrl('https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif',
  {allowFullFile:false,blockSize:65536})
 try{
  const im=await t.getImage()
  assert.equal(im.getGeoKeys().ProjectedCSTypeGeoKey,26917)
  assert.deepEqual(im.getResolution(),[1,-1,0])
  assert.deepEqual(im.getOrigin().slice(0,2),[534000.0001,4818000.0001])
  const [data]=await im.readRasters({window:[4743,6489,4803,6549]})
  assert(Number.isNaN(im.getGDALNoData()))
  grid=Array.from(data,h=>Number.isNaN(h)?null:h)
  writeFileSync(file,JSON.stringify(grid),{flag:'wx'})
 }finally{await t.close()}
}
assert.equal(grid.length,3600)
assert(grid.every(h=>h===null||(Number.isFinite(h)&&h>=0)))
const cell=i=>[538743.5001+i%60,4811510.5001-Math.floor(i/60)]
const peak=Math.max(...grid.filter(Number.isFinite)),top=cell(grid.indexOf(peak))
let both=0,outlineOnly=0,heightOnly=0,missing=0,missingUnder=0
for(const [i,h] of grid.entries()){
 const inside=memberships(cell(i)).length>0
 if(h===null){missing++;if(inside)missingUnder++;continue}
 if(inside){if(h>0)both++;else outlineOnly++}
 else if(h>0)heightOnly++
}
console.log('60 m square',{zero:grid.filter(v=>v===0).length,both,outlineOnly,heightOnly,missing,missingUnder,peak,top,atTop:memberships(top),
 game:project(top,'EPSG:26917').map(n=>n/100)})
for(const {TREEID,STATUS,native:[x,y],metres} of rows){
 const col=Math.floor(x-538743.0001),row=Math.floor(4811511.0001-y)
 assert(col>=0&&col<60&&row>=0&&row<60)
 const i=col+60*row
 console.log(TREEID,STATUS,metres,memberships([x,y]),grid[i])
}
const {trees:legacy,streets}=JSON.parse(readFileSync('public/assets/campus.json'))
for(const [name,rect,index] of [['hazel',[538085,4813735,538145,4813795],11742],['north',[536283,4813770,536343,4813830],3784]]){
 const local=sites(name,street,rect,'ASSET_ID,STATUS,LATIN_NAME,DBH_CM')
 const [x,z]=legacy[index]
 console.log(name,index,legacy[index],local.map(({ASSET_ID,STATUS,LATIN_NAME,DBH_CM,metres:[u,v]})=>
  [ASSET_ID,STATUS,LATIN_NAME,DBH_CM,u,v,Math.hypot(u-x,v-z)]))
}
console.log('Hazel pixel',project([538114.94,4813760.77],'EPSG:26917'))
// Approximate crown centres picked in the 600 px Waterloo summer export.
// Verify their separation from existing tuples and the two mapped ribbons in plan.
for(const [u,v] of [[130,374],[224,326],[455,216],[552,169]]){
 const [x,z]=project([536283+u/10,4813830-v/10],'EPSG:26917').map(n=>n/100)
 const nearest=legacy.reduce((best,[a,b],i)=>{
  const d=Math.hypot(a-x,b-z)
  return d<best.distance?{row:i,distance:d}:best
 },{distance:Infinity})
 const edges=['Frank Tompa Drive','Laurel Trail (Trans-Canada Trail)'].map(name=>{
  const lines=streets.filter(l=>!l.sky&&l.name===name)
  assert(lines.length)
  return Math.min(...lines.flatMap(l=>[...segments(l.p)].map(([a,b])=>Math.sqrt(distSq(x,z,a,b))-l.w/2)))
 })
 console.log('image',u,v,'game',x,z,nearest,'road and trail gaps',edges)
}
