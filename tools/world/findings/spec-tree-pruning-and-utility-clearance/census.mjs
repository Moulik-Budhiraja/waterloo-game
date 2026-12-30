// Research only. Run from source with Node 24. Nothing is written to disk.
// Use "map" to skip live requests or "city" to skip loading the game survey.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {distribution,conductors} from '../../../../src/streets-power.ts'
import {distSq,segments} from '../../../../src/geo.ts'
import {cleared} from '../../../../src/edge-stones.ts'
import {trunkRadius} from '../../../../src/canopy.ts'

function read(url){
 const data=JSON.parse(execFileSync('curl',['-fsSL','--max-time','25','--retry','2',url]))
 assert(!data.error&&!data.exceededTransferLimit,JSON.stringify(data.error??'Incomplete selection'))
 return data
}
function city(){
 const base='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'
 const k=base+'Tree_Inventory/FeatureServer/0'
 const w='https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0'
 const p=base+'Planning_Communities/FeatureServer/0'
 const query=(url,where,params)=>read(url+'/query?'+new URLSearchParams({where,returnGeometry:'false',f:'json',...params}))
 const stamps=()=>[k,w,p].map(url=>new Date(read(url+'?f=json').editingInfo.dataLastEditDate).toISOString())
 const dates=stamps()
 const active="STATUS='ACTIVE'"
 const grouped=(where,fields)=>{
  const rows=query(k,where,{groupByFieldsForStatistics:fields,outStatistics:JSON.stringify([
   {statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'n'}
  ])}).features.map(f=>f.attributes)
  assert.equal(rows.reduce((n,r)=>n+r.n,0),query(k,where,{returnCountOnly:true}).count)
  return rows
 }
 const map=read('https://www.arcgis.com/sharing/rest/content/items/c9cbf256aecd4938ab5fca27743857cc/data?f=json')
 console.log('Dates K W planning',dates,'Waterloo Existing',query(w,"STATUS='Existing'",{returnCountOnly:true}).count)
 const layer=map.operationalLayers.find(l=>l.url===p)
 console.log('Plan',layer.layerDefinition.drawingInfo.renderer.valueExpression,
  query(p,'1=1',{returnCountOnly:true}).count,'communities')
 const all=grouped('1=1','OVERHEAD_HYDRO')
 const rows=grouped(active,'OVERHEAD_HYDRO,PRUNING_BLOCK,YEAR_PRUNED')
 const positive=r=>['Single phase','Three phase','House service'].includes(r.OVERHEAD_HYDRO)
 const count=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).sort().map(([k,v])=>[k,v.reduce((n,r)=>n+r.n,0)]))
 const age=r=>!r.YEAR_PRUNED?'unknown':r.YEAR_PRUNED>2026?'future':r.YEAR_PRUNED>=2024?'recent':
  r.YEAR_PRUNED>2016?'older':r.YEAR_PRUNED===2016?'due':'overdue'
 console.log('All',count(all,r=>r.OVERHEAD_HYDRO),'active',count(rows,r=>r.OVERHEAD_HYDRO))
 console.log('Groups',rows.length,'years',count(rows,r=>r.YEAR_PRUNED),'blocks',count(rows,r=>r.PRUNING_BLOCK))
 console.log('2026',count(rows,age),'positive',count(rows.filter(positive),age))
 for(let i=1;i<=10;i++)console.log('Block',i,count(rows.filter(r=>r.PRUNING_BLOCK===i),age))
 const controls=query(k,active+' AND TREEID IN (179922,121347,10040313,130199)',{
  outFields:'TREEID,GLOBALID_1,OVERHEAD_HYDRO,PRUNING_BLOCK,YEAR_PRUNED,INSPECTED_YEAR,PLANNING_COMMUNITY',orderByFields:'OBJECTID'
 })
 for(const row of controls.features)console.log(row.attributes)
 assert.deepEqual(stamps(),dates)
}
async function map(){
 const {data,ground,plan}=await import('../../../../tests/world.mjs')
 const trees=data.trees.filter(([x,z])=>!cleared(x,z)&&!plan.nearEntrance(x,z,.55))
 const {spans}=distribution(data.streetPlan)
 const lines=spans.flatMap(conductors)
 console.log('Survey, standing, spans, strands',data.trees.length,trees.length,spans.length,lines.length)
 // A plan-view search only. It deliberately ignores height, fits and branch gaps.
 const bins={centre:0,side:0,outside:0}
 for(const [x,z,h,k] of trees){
  const radius=h*[.38,.28,.21][k]
  let d=Infinity
  for(const {a,b} of lines)d=Math.min(d,distSq(x,z,a,b))
  bins[d<=(.25*radius)**2?'centre':d<=radius**2?'side':'outside']++
 }
 console.log('Nearest still strand against nominal radius',bins)
 const s=spans[292],wire=conductors(s)[6],{a,b,sag}=wire
 console.log('Span',s.a,s.b,s.d,ground.at(...s.a),ground.at(...s.b),wire)
 for(const i of [7055,6868]){
  const row=data.trees[i],[x,z]=row
  const t=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2)
  assert(t>0&&t<1)
  const y=(ground.at(...s.a)+wire.h)*(1-t)+(ground.at(...s.b)+wire.k)*t-4*t*(1-t)*sag
  const edge=[1357,4933].map(index=>{
   const street=data.streets[index]
   return Math.min(...Array.from(segments(street.p),([u,v])=>Math.sqrt(distSq(x,z,u,v))))-street.w/2
  })
  console.log({i,row,ground:ground.at(x,z),collider:trunkRadius(row),edge,t,y,d:Math.sqrt(distSq(x,z,a,b))})
 }
 const deps=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
 console.log('Dependents',deps.filter(r=>r.deps.includes('tree-pruning-and-utility-clearance')).map(r=>r.id))
}
if(process.argv[2]!=='map')city()
if(process.argv[2]!=='city')await map()
