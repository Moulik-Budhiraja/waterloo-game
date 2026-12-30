// Selection and paging follow the adjacent plane and sycamore census.
// Node 24, from source. Supply a new sibling cache. Repeat with --offline.
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {readFileSync,readdirSync} from 'node:fs'
import {along,distSq,inRing,insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
const root=resolve(process.argv[2]),offline=process.argv.includes('--offline')
assert.equal(dirname(root),dirname(process.cwd()))
assert.notEqual(root,process.cwd())
if(!offline)mkdirSync(root)
function read(city){
 const w=city==='w',wkid=w?4326:26917
 const layer=w?'https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0':
  'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0'
 const names=w?['LATIN_NAME','COM_NAME']:['SPECIES_LATIN','SPECIES_NAME','SPECIES_GENUS']
 const where=names.flatMap(f=>['SALIX','WILLOW'].map(s=>"UPPER("+f+") LIKE '%"+s+"%'")).join(' OR ')
 function get(key,options){
  const file=join(root,city+'-'+key+'.json')
  const url=layer+(options?'/query?'+new URLSearchParams({f:'json',where,...options}):'?f=json')
  const bytes=offline?readFileSync(file):execFileSync('curl',['-fsSL','--retry','2','--max-time','20',url],{maxBuffer:4e6})
  const json=JSON.parse(bytes)
  assert(!json.error,JSON.stringify(json.error))
  if(!offline)writeFileSync(file,bytes,{flag:'wx'})
  return json
 }
 const stamp=get('start').editingInfo.dataLastEditDate
 const ids=get('ids',{returnIdsOnly:true}).objectIds.sort((a,b)=>a-b)
 const rows=[]
 for(let i=0;i<ids.length;){
  const fields=['OBJECTID','STATUS',...names,...(w?['ASSET_ID','DBH_CM','TREE_TYPE']:['GLOBALID_1','TREEID','MAP_DBH_CM','LOCATION','PARK'])]
  const page=get(i,{outFields:fields.join(','),returnGeometry:true,orderByFields:'OBJECTID',resultOffset:i,resultRecordCount:1000})
  assert.equal(page.spatialReference.wkid,wkid)
  assert(page.features.length)
  for(const {geometry:g,attributes:a} of page.features){
   assert.equal(a.OBJECTID,ids[i++])
   rows.push({...a,p:project([g.x,g.y],'EPSG:'+wkid),id:w?a.ASSET_ID:a.TREEID,d:w?a.DBH_CM:a.MAP_DBH_CM,latin:a[names[0]],common:a[names[1]]})
  }
  assert.equal(!!page.exceededTransferLimit,i<ids.length)
 }
 assert.equal(rows.length,get('count',{returnCountOnly:true}).count)
 assert.equal(new Set(ids).size,rows.length)
 assert.equal(stamp,get('end').editingInfo.dataLastEditDate)
 console.log(city,new Date(stamp).toISOString(),rows.length)
 return rows
}
const entries=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('direct readers',entries.filter(i=>i.deps.includes('tree-willows')).map(i=>i.id))
const {trees,areas}=JSON.parse(readFileSync('public/assets/campus.json'))
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(','),i]))
function counts(rows,key){
 return Object.fromEntries(Object.entries(Object.groupBy(rows,key)).sort().map(([k,v])=>[k,v.length]))
}
function sizes(rows){
 const values=rows.map(r=>r.d).filter(d=>d>0)
 const sum=values.reduce((a,b)=>a+b,0)
 return {rows:rows.length,positive:values.length,zero:rows.filter(r=>r.d===0).length,
  missing:rows.filter(r=>r.d==null).length,sum,mean:sum/values.length,min:Math.min(...values),max:Math.max(...values)}
}
for(const city of ['w','k']){
 const w=city==='w',rows=read(city)
 const id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 const named=rows.filter(r=>/^Salix\b/i.test(r.latin))
 const live=named.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>anchors.has(r.p.join(',')))
 const park=live.filter(r=>r.PARK==='VICTORIA PARK')
 assert.equal(new Set(live.map(id)).size,live.length)
 console.log('other matches',counts(rows.filter(r=>!named.includes(r)),r=>[r.latin,r.common]))
 console.log('status',counts(named,r=>r.STATUS),'standing',sizes(live),'anchors',new Set(live.map(r=>r.p.join(','))).size)
 console.log('names',counts(live,r=>[r.latin,r.common,r.SPECIES_GENUS]))
 console.log('if new',counts(live,r=>r.latin+(hash(id(r),'variant')<2**31?' A':' B')))
 console.log('inside',local.length,'shared anchors',matched.length)
 if(park.length)console.log('Victoria Park',sizes(park),counts(park,r=>r.latin))
 for(const r of live.filter(r=>local.includes(r)||[122956,157112,168451].includes(r.id))){
  const i=anchors.get(r.p.join(','))
  console.log(id(r),r.id,r.d,r.p,i,trees[i],r.PARK)
 }
}
const lake=areas.find(a=>a.name==='Silver Lake').p
for(const i of [7654,5550,9022]){
 const [x,z]=trees[i]
 const nearest=lake.map((a,j)=>{
  const b=lake[(j+1)%lake.length],t=along(x,z,a,b)
  return {j,d:Math.sqrt(distSq(x,z,a,b)),p:a.map((n,k)=>n+t*(b[k]-n))}
 }).sort((a,b)=>a.d-b.d)[0]
 console.log('shore',i,trees[i],inRing(x,z,lake),nearest)
}
