// Run from source with Node 24 and a new sibling folder. Add --offline to replay.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {project} from '../../../things/placement-data/geometry.mjs'
import {insideWorld,distSq} from '../../../../src/geo.ts'
import {trunkRadius} from '../../../../src/canopy.ts'

const output=resolve(process.argv[2]),offline=process.argv.includes('--offline')
assert.equal(dirname(output),dirname(process.cwd()))
assert.notEqual(output,process.cwd())
if(!offline)mkdirSync(output)
function read(file,url,params){
 const path=join(output,file+'.json')
 if(!offline){
  const bytes=execFileSync('curl',['-fsSL','--retry','2','--max-time','40','-G',url,
   ...Object.entries({...params,f:'json'}).flatMap(([key,value])=>['--data-urlencode',key+'='+value])],{maxBuffer:4000000})
  writeFileSync(path,bytes,{flag:'wx'})
 }
 const json=JSON.parse(readFileSync(path))
 assert(!json.error,JSON.stringify(json.error))
 return json
}
const {trees,streets}=JSON.parse(readFileSync('public/assets/campus.json'))
const freq=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const urls={
 w:'https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0',
 k:'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0'
}
let total=0,count=0
for(const [city,url] of Object.entries(urls)){
 const w=city==='w',field=w?'LATIN_NAME':'SPECIES_LATIN',where=field+"='Juglans nigra'"
 const stamp=name=>read(city+name,url,{}).editingInfo.dataLastEditDate
 const date=stamp('-meta')
 const page=read(city,url+'/query',{where,outFields:'*',returnGeometry:true})
 const ids=read(city+'-ids',url+'/query',{where,returnIdsOnly:true}).objectIds
 assert.equal(date,stamp('-after'))
 assert(!page.exceededTransferLimit)
 assert.equal(page.spatialReference.wkid,w?4326:26917)
 const sorted=list=>list.sort((a,b)=>a-b)
 assert.deepEqual(sorted(page.features.map(f=>f.attributes.OBJECTID)),sorted(ids))
 const rows=page.features.map(({attributes:a,geometry:g})=>{
  assert.equal(a[field],'Juglans nigra')
  const p=project([g.x,g.y],'EPSG:'+page.spatialReference.wkid).map(n=>n/100)
  return {id:w?a.ASSET_ID:a.GLOBALID_1,name:w?a.COM_NAME:a.SPECIES_NAME,status:a.STATUS,
   location:w?a.TREE_TYPE:a.LOCATION,d:w?a.DBH_CM:a.MAP_DBH_CM,p}
 })
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 const live=rows.filter(r=>r.status===(w?'Existing':'ACTIVE'))
 const sizes=live.map(r=>r.d).filter(d=>d>0),sum=sizes.reduce((a,b)=>a+b,0)
 const local=live.filter(r=>insideWorld(...r.p))
 const matches=local.map(({id,p:[x,z]})=>[id,trees.findIndex(t=>t[0]===x&&t[1]===z)])
 console.log(city,new Date(date).toISOString(),rows.length,freq(rows,r=>r.status),live.length,
  freq(live,r=>r.name),freq(live,r=>r.location),freq(live,r=>r.d===null?'null':r.d===0?'zero':r.d<3?'under3':r.d>90?'over90':'inCurve'))
 console.log('positive, sum, mean, min, max',sizes.length,sum,sum/sizes.length,Math.min(...sizes),Math.max(...sizes))
 console.log('inside, coincident, unmatched',local.length,matches.filter(([,i])=>i>=0).length,matches.filter(([,i])=>i<0))
 console.log('largest',live.find(r=>r.d===Math.max(...sizes)))
 if(w)console.log('control',live.find(r=>r.id===10129901))
 total+=sum
 count+=sizes.length
}
console.log('pooled',total,count,total/count)
const tree=trees[624],walk=streets[2874]
console.log(tree,trunkRadius(tree),walk,Math.sqrt(distSq(tree[0],tree[1],...walk.p))-walk.w/2)
console.log('dependents',readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
 .filter(r=>r.deps?.includes('tree-black-walnut')).map(r=>r.id))
