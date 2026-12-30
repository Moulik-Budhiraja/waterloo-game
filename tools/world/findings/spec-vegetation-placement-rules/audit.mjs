// Field and existing-game controls only. Run at the shared source root with Node 24.
// --live rechecks the public counts and this one ArcGIS selection without writing files.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {aerial,observations} from '../../../things/placement-data/adapters.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {bounds,intersects,touched} from '../../../../src/things/placement-data/spatial.ts'
import {pride,beds,courtTrees,hedge} from '../../../../src/arts-quad.ts'
import {porterPoint} from '../../../../src/porter-plan.ts'
import {local} from '../../../../src/geo.ts'
import {lotAt,lotGround} from '../../../../src/tatham-lot.ts'
import {courtGround} from '../../../../src/tatham-court.ts'
import {driveGround} from '../../../../src/tatham-drive.ts'
import {Ground} from '../../../../src/height.ts'

const file=name=>readFileSync(new URL(name,import.meta.url))
const asset=name=>file('../../../../public/assets/'+name)
const c=JSON.parse(asset('campus.json'))
const ground=new Ground(asset('ground.bin').buffer,asset('cover.bin').buffer)
const dependents=load().filter(i=>i.deps.includes('vegetation-placement-rules'))
console.log('consumers',dependents.length,dependents.map(i=>i.id))
console.log(c.date,'blocks tiles trees',c.blocks.length,c.tiles.length,c.trees.length)
console.log('garden hedge shrub parking driveway',
 c.areas.filter(r=>r.type==='garden').length,c.streets.filter(r=>r.type==='hedge').length,
 c.props.filter(r=>r[2]==='shrub').length,c.areas.filter(r=>r.type==='parking').length,
 c.streets.filter(r=>r.type==='driveway').length)
const metres=p=>p.map(v=>v/100)
const cm=p=>project(p,'game')
const quad=(u,v)=>porterPoint(...local(...pride.p,pride.a,u,v))
const roots=courtTrees.map(p=>cm(quad(...p)))
for(const [x,z] of roots)assert.equal(c.trees.filter(([a,b])=>a===x/100&&b===z/100).length,1)
console.log('quad beds roots',beds.length,roots.length,'hedge',metres(cm(quad(hedge.u,hedge.from))),
 metres(cm(quad(hedge.u,hedge.to))),(hedge.to-hedge.from).toFixed(2))
for(const uv of [[10,27.3],[10,30],[4.16,9],[3,27.3]]){
 const p=metres(cm(lotAt(...uv)))
 console.log('lot',uv,p,lotGround(...p,ground))
}
for(const p of [[112.8,163.3],[109.35,156.23]]){
 console.log('loop',p,driveGround(...p)??lotGround(...p,ground)??ground.surface(...p),
  'tree matches',c.trees.filter(([x,z])=>p[0]===x&&p[1]===z).length)
}
// Reproduce the lot-only assertion separately from the drive override and the cover code.
for(const p of [[112.4,152.5],[113.4,150.3]]){
 console.log('lot edge',p,{base:ground.surface(...p),lot:lotGround(...p,ground),
  drive:driveGround(...p),court:courtGround(...p),forcedLawn:lotGround(...p,{surface:()=>1})})
}
for(const pixel of [[0,0],[384,124],[600,600]]){
 const native=aerial({layer:44,size:[600,600],extent:[537110,4812940,537170,4813000],
  pixel,registration:'Unadjusted comparison to the Tatham lot. No root fit.'})
 const p=metres(project(native,'EPSG:26917'))
 console.log('image',pixel,native,p,ground.surface(...p),lotGround(...p,ground))
}
const survey=JSON.parse(file('gardens.json')),rows=survey.active
console.log('sites unique rings known plots missing source dates',rows.length,new Set(rows.map(a=>a[1])).size,
 rows.reduce((s,a)=>s+a[3],0),rows.filter(a=>a[2]!==null).length,
 rows.reduce((s,a)=>s+(a[2]??0),0),rows.filter(a=>a[4]===null).length)
const {OBJECTID,rings,wkid}=survey.example
const input={adapter:'arcgis',source:'garden',idField:'OBJECTID',count:1,map:{},
 defaults:{id:'sample',confidence:'observed',anchor:rings[0][0]}}
const page={spatialReference:{wkid},features:[{attributes:{OBJECTID},geometry:{rings}}]}
const [row]=observations([page],input,{})
const {geometry:g}=row.fields
assert.equal(g.type,'MultiPolygon')
console.log('garden',OBJECTID,JSON.stringify(g),touched(g))
for(const rect of [[6014,3370,6018,3376],[6016,3371,6017,3372],[6014,3374,6016,3376],[6015,3372.7,6016,3373.1]]){
 console.log(rect,intersects(g,bounds(rect)))
}
const {tree,cities}=JSON.parse(file('../spec-placement-data/controls.json'))
console.log('tree',tree.attributes.TREEID,metres(project([tree.geometry.x,tree.geometry.y],'EPSG:26917')))
const controls=cities.flatMap(q=>q.westNorthEastSouth)
const axis=i=>controls.map(q=>Math.floor(q.eastSouth[i]/256))
const span=i=>Math.max(...axis(i))-Math.min(...axis(i))+1
console.log('test rectangle',span(0),span(1),span(0)*span(1))

if(process.argv.includes('--live')){
 const base='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
 async function get(url,args={}){
  const response=await fetch(url+'?'+new URLSearchParams({...args,f:'json'}),{signal:AbortSignal.timeout(20000)})
  assert(response.ok,String(response.status))
  const result=await response.json()
  assert(!result.error,JSON.stringify(result.error))
  return result
 }
 const query=(url,args)=>get(url+'/query',{where:'1=1',...args})
 const stamp=async()=>new Date((await get(survey.layer)).editingInfo.dataLastEditDate).toISOString()
 const edit=await stamp()
 const {count}=await query(survey.layer,{returnCountOnly:true})
 const data=await query(survey.layer,{outFields:'OBJECTID,COMMUNITYGARDENID,NUMBER_OF_PLOTS,STATUS,SOURCE_DATE',
  outSR:wkid,orderByFields:'OBJECTID',returnGeometry:true})
 assert.equal(data.spatialReference.wkid,wkid)
 assert(!data.exceededTransferLimit)
 assert.equal(data.features.length,count)
 assert.equal(await stamp(),edit)
 console.log('garden snapshot',edit,count)
 if(edit===survey.lastDataEdit){
  assert.deepEqual(data.features.filter(f=>f.attributes.STATUS==='Active').map(({attributes:a,geometry:g})=>
   [a.OBJECTID,a.COMMUNITYGARDENID,a.NUMBER_OF_PLOTS,g.rings.length,
    a.SOURCE_DATE==null?null:new Date(a.SOURCE_DATE).toISOString().slice(0,10)]),rows)
  assert.deepEqual(data.features.find(f=>f.attributes.OBJECTID===OBJECTID).geometry.rings,rings)
 }else console.log('New snapshot. Reconcile garden IDs separately.')
 const canopy=await query(base+'Tree_Canopy_2019/FeatureServer/1',{returnGeometry:false,outStatistics:JSON.stringify([
  {statisticType:'sum',onStatisticField:'Shape__Area',outStatisticFieldName:'area'},
  {statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'cnt'}])})
 console.log('canopy',canopy.features[0].attributes,'equity',await query(base+'TreeEquity_WFL1/FeatureServer/2',{returnCountOnly:true}))
 const active=await query(base+'Tree_Inventory/FeatureServer/0',{where:'TREEID=197199',
  outFields:'GLOBALID_1,STATUS,SPECIES_LATIN,MAP_DBH_CM',outSR:wkid})
 console.log('inventory selection',JSON.stringify(active.features))
}
