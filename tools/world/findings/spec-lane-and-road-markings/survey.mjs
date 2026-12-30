// From source with Node 24. Stream one bounded page of public road paint at a time.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import proj4 from 'proj4'
import {point} from '../../../elevation.mjs'
import {CENTER,distSq,insideWorld} from '../../../../src/geo.ts'

const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Markings/FeatureServer/0'
function get(path='',params={}){
 const b=execFileSync('curl',['-fsS','--retry','2','--max-time','30',url+path+'?'+new URLSearchParams({f:'json',...params})],{maxBuffer:4*1024*1024})
 const j=JSON.parse(b)
 assert.ok(!j.error,JSON.stringify(j.error))
 return j
}
const dir='tools/things/street-furniture-survey/'
const files=readdirSync(dir).filter(f=>/^k-roads-.*\.json\.gz$/.test(f))
assert.equal(files.length,1)
const roads=new Set(JSON.parse(gunzipSync(readFileSync(dir+files[0]))).data.flatMap(p=>p.features.map(f=>f.attributes.ROADSEGMENTID)))
const meta=get(),where='1=1',count=()=>get('/query',{where,returnCountOnly:true}).count
const fields='OBJECTID,TRAFFICMARKINGID,CATEGORY,SUBCATEGORY,STATUS,SOURCE,SOURCE_DATE,LAST_YEAR_PAINTED,OWNERSHIP,MAINTAINED_BY,ROADSEGMENTID,TIME_OF_WORK,Shape__Length'
const query={where,outFields:fields,outSR:26917,returnGeometry:true,orderByFields:'OBJECTID ASC',resultRecordCount:500}
const grid=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
const ids=new Map(),geometries=new Map(),hash=createHash('sha256')
const out={url,edit:new Date(meta.editingInfo.dataLastEditDate),query,count:count(),categories:{},states:{},years:{},owners:{},maintainers:{},work:{},subtypes:{},
 roads:files[0],missingRoad:0,absentRoad:0,multipart:0,empty:0,verticesInside:0,matchedShapes:0,controls:{}}
const add=(m,k)=>m[k]=(m[k]??0)+1
let last=-1,n=0,length=0,stored=0,nearest=Infinity
while(n<out.count){
 const page=get('/query',{...query,resultOffset:n})
 assert.equal(page.spatialReference.wkid,26917)
 assert.ok(page.features.length)
 for(const f of page.features){
  const r=f.attributes,id=r.TRAFFICMARKINGID,cat=r.CATEGORY
  assert.ok(r.OBJECTID>last)
  last=r.OBJECTID
  hash.update(JSON.stringify(f)+'\n')
  n++
  const names=ids.get(id)??[]
  names.push([r.OBJECTID,cat,r.STATUS])
  ids.set(id,names)
  add(out.categories,cat)
  add(out.states,r.STATUS)
  add(out.years,r.LAST_YEAR_PAINTED)
  add(out.owners,r.OWNERSHIP)
  add(out.maintainers,r.MAINTAINED_BY)
  add(out.work,r.TIME_OF_WORK)
  add(out.subtypes[cat]??={},r.SUBCATEGORY)
  if(r.ROADSEGMENTID==null)out.missingRoad++
  else if(!roads.has(r.ROADSEGMENTID))out.absentRoad++
  const paths=f.geometry?.paths??[]
  if(paths.length>1)out.multipart++
  if(!paths.length){out.empty++;continue}
  const key=createHash('sha256').update(JSON.stringify(paths)).digest('hex')
  if(geometries.has(key)){
   out.matchedShapes++
   out.examplePair??=[geometries.get(key),[id,cat]]
  }
  geometries.set(key,[id,cat])
  let m=0
  for(const path of paths){
   let previous
   for(const [i,p] of path.entries()){
    const v=point(...grid.forward(p))
    if(insideWorld(...v))out.verticesInside++
    if(i){
     nearest=Math.min(nearest,Math.sqrt(distSq(...CENTER,previous,v)))
     m+=Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1])
    }
    previous=v
   }
  }
  length+=m
  stored+=r.Shape__Length
  if([3723,70317].includes(id)||!out.controls[cat]){
   const a=paths[0][0],b=paths.at(-1).at(-1)
   out.controls[cat+(out.controls[cat]?'-'+id:'')]={id,oid:r.OBJECTID,status:r.STATUS,type:r.SUBCATEGORY,year:r.LAST_YEAR_PAINTED,road:r.ROADSEGMENTID,source:r.SOURCE,
    first:a,last:b,from:point(...grid.forward(a)),to:point(...grid.forward(b)),metres:+m.toFixed(4),stored:+r.Shape__Length.toFixed(4)}
  }
 }
 if(!page.exceededTransferLimit)break
}
assert.equal(n,out.count)
assert.equal(count(),n)
assert.equal(get().editingInfo.dataLastEditDate,meta.editingInfo.dataLastEditDate)
Object.assign(out,{unique:ids.size,nullID:ids.has(null),nearestToCentre:+nearest.toFixed(3),metres:+length.toFixed(3),stored:+stored.toFixed(3),digest:hash.digest('hex')})
const repeated=[...ids].filter(([,rows])=>rows.length>1)
out.repeatedIDs=repeated.length
out.repeatedExample=repeated[0]
out.mixedCategories=repeated.filter(([,rows])=>new Set(rows.map(r=>r[1])).size>1).length
const cycle='https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/CyclingInfrastructure/FeatureServer/0'
function read(endpoint,params={}){
 const j=JSON.parse(execFileSync('curl',['-fsS','--retry','2','--max-time','30',cycle+endpoint+'?'+new URLSearchParams({f:'json',...params})]))
 assert.ok(!j.error)
 return j
}
const edit=read('').editingInfo.dataLastEditDate
const total=read('/query',{where,returnCountOnly:true}).count
const groups={},phillip=[]
let seen=0,oid=-1
while(seen<total){
 const batch=read('/query',{where,outFields:'OBJECTID,ASSET_ID,ASSET_TYPE,LIFECYCLESTATUS,STREET',returnGeometry:false,orderByFields:'OBJECTID ASC',resultRecordCount:500,resultOffset:seen})
 for(const {attributes:a} of batch.features){
  assert.ok(a.OBJECTID>oid)
  oid=a.OBJECTID
  add(groups,a.LIFECYCLESTATUS+' / '+a.ASSET_TYPE)
  if(a.STREET==='PHILLIP ST')phillip.push([a.ASSET_ID,a.ASSET_TYPE,a.LIFECYCLESTATUS])
  seen++
 }
 if(!batch.exceededTransferLimit)break
 assert.ok(batch.features.length)
}
assert.equal(seen,total)
assert.equal(read('').editingInfo.dataLastEditDate,edit)
out.waterloo={cycle,edit:new Date(edit),total,groups,phillip}
console.log(JSON.stringify(out,null,2))
