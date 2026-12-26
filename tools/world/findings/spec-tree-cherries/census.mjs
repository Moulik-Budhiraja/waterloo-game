// Run from source with a fresh sibling cache, then repeat with --offline.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {dirname,resolve,join} from 'node:path'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {insideWorld} from '../../../../src/geo.ts'

const dir=resolve(process.argv[2])
assert.equal(dirname(dir),dirname(process.cwd()))
assert.notEqual(dir,process.cwd())
const offline=process.argv.includes('--offline')
if(!offline)mkdirSync(dir)
const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const indices=new Map(trees.map(([x,z],i)=>[[x,z].map(a=>Math.round(a*100)).join(),i]))
const groups=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).sort().map(([k,v])=>[k,v.length]))
const urls={
 w:'https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0',
 k:'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0'
}
for(const [city,url] of Object.entries(urls)){
 const w=city==='w',latin=w?'LATIN_NAME':'SPECIES_LATIN',common=w?'COM_NAME':'SPECIES_NAME'
 const where=`${latin} LIKE 'Prunus%' OR UPPER(${common}) LIKE '%CHERRY%' OR UPPER(${common}) LIKE '%PLUM%'`+(w?'':" OR UPPER(SPECIES_GENUS) = 'PRUNUS'")
 const fields=w?'ASSET_ID,DBH_CM,TREE_TYPE':'GLOBALID_1,TREEID,MAP_DBH_CM,SPECIES_GENUS,LOCATION'
 function get(file,params){
  const path=join(dir,city+'-'+file+'.json')
  if(offline)return JSON.parse(readFileSync(path))
  const query=params?'/query?'+new URLSearchParams({where,...params,f:'json'}):'?f=json'
  const raw=execFileSync('curl',['-fsSL','--retry','2','--max-time','30',url+query])
  const result=JSON.parse(raw)
  assert(!result.error,JSON.stringify(result.error))
  writeFileSync(path,raw,{flag:'wx'})
  return result
 }
 const stamp=get('layer').editingInfo.dataLastEditDate
 const data=get('trees',{outFields:`OBJECTID,STATUS,${latin},${common},${fields}`,returnGeometry:true,orderByFields:'OBJECTID'})
 assert(!data.exceededTransferLimit)
 assert.equal(data.spatialReference.wkid,w?4326:26917)
 const ids=get('ids',{returnIdsOnly:true}).objectIds.sort((a,b)=>a-b)
 assert.deepEqual(data.features.map(f=>f.attributes.OBJECTID),ids)
 assert.equal(new Set(ids).size,ids.length)
 assert.equal(get('after').editingInfo.dataLastEditDate,stamp)
 const rows=data.features.map(({attributes:a,geometry:g})=>{
  const p=project([g.x,g.y],'EPSG:'+data.spatialReference.wkid)
  const [x,z]=p.map(n=>n/100),i=indices.get(p.join())
  return {id:w?a.ASSET_ID:a.GLOBALID_1,tree:a.TREEID,status:a.STATUS,name:[a[latin],a[common]].join('|'),
    d:w?a.DBH_CM:a.MAP_DBH_CM,place:w?a.TREE_TYPE:a.LOCATION,x,z,i,tuple:trees[i]}
 })
 const live=rows.filter(r=>r.status===(w?'Existing':'ACTIVE'))
 const local=live.filter(r=>insideWorld(r.x,r.z))
 const sizes=live.map(r=>r.d).filter(d=>d>0)
 console.log(city,new Date(stamp).toISOString(),rows.length,groups(rows,r=>r.status))
 console.log('live',live.length,groups(live,r=>r.name),groups(live,r=>r.place))
 console.log('diameter',sizes.length,Math.min(...sizes),Math.max(...sizes),groups(live.filter(r=>!(r.d>0)),r=>r.d))
 console.log('inside',local.length,'paired',local.filter(r=>r.i!==undefined).length)
 for(const r of local)console.log('local',JSON.stringify(r))
 const examples=Object.values(Object.groupBy(live,r=>r.name)).map(group=>group.find(r=>r.d>0)??group[0])
 for(const r of examples)console.log('example',JSON.stringify(r))
}
const readers=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f))).filter(i=>i.deps.includes('tree-cherries'))
console.log('direct dependents',readers.length,readers.map(i=>i.id))
