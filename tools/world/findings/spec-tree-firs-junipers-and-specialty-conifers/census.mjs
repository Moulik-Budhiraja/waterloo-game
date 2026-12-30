// Page and projection controls adapted from ../spec-tree-tamarack/census.mjs.
// Node 24, from source. Supply a new sibling cache. Repeat with --offline.
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {insideWorld,random} from '../../../../src/geo.ts'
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
 const latin=['ABIES','PSEUDOTSUGA','CHAMAECYPARIS','JUNIPER','TAXUS','METASEQUOIA']
 const common=['NOOTKA','JUNIPER','REDWOOD','RED CEDAR','EASTERN RED','YEW','FIR','FALSE CYPRESS','FALSECYPRESS']
 const where=names.flatMap((f,i)=>(i===1?common:latin).map(s=>"UPPER("+f+") LIKE '%"+s+"%'")).join(' OR ')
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
console.log('direct readers',entries.filter(i=>i.deps.includes('tree-firs-junipers-and-specialty-conifers')).map(i=>i.id))
const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(','),i]))
function groups(rows,key){
 return Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])))
}
for(const city of ['w','k']){
 const rows=read(city),w=city==='w',id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 assert.equal(new Set(rows.map(id)).size,rows.length)
 console.log(groups(rows,r=>[r.STATUS,r.latin,r.common,r.SPECIES_GENUS].join('|')))
 const standing=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 const live=standing.filter(r=>/^(Abies|Pseudotsuga|Chamaecyparis|Juniperus|Taxus|Metasequoia) /i.test(r.latin)
  &&(r.latin!=='Abies var'||r.common==='Fir, var'))
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>anchors.has(r.p.join(',')))
 console.log('cemetery examples',live.filter(r=>(r.TREE_TYPE??r.LOCATION)?.toLowerCase()==='cemetery').slice(0,2).map(r=>[id(r),r.id,r.p,r.common,r.d]))
 const plans=rows.filter(r=>r.STATUS===(w?'Proposed':'PLANNED PLANTING'))
 console.log('plans',plans.length,Object.entries(groups(plans,r=>r.latin)).slice(0,10))
 console.log('live',live.length,groups(live,r=>w?r.TREE_TYPE:r.LOCATION),'DBH',groups(live,r=>r.d==null?'null':r.d===0?'zero':r.d<3?'1-2':r.d<=10?'3-10':r.d<=90?'11-90':'over90'))
 console.log('positive span cm',Math.min(...live.filter(r=>r.d>0).map(r=>r.d)),Math.max(...live.map(r=>r.d)))
 console.log('new row forecast',groups(live,r=>r.common+(hash(id(r),'variant')<2**31?' A':' B')))
 console.log('local',local.length,'matching anchors',matched.length,groups(matched,r=>r.common))
 const legacy=new Map()
 const rnd=random(51071)
 trees.forEach(([x,z,,type],i)=>{
  if(x===81.1&&z===39.37)return // sole entrance exclusion in framework census
  if(type!==2)rnd()
  rnd();rnd();rnd()
  legacy.set(i,rnd()<0.5?' A':' B')
 })
 const variant=r=>legacy.get(anchors.get(r.p.join(',')))??(hash(id(r),'variant')<2**31?' A':' B')
 console.log('with legacy aliases',groups(live,r=>r.common+variant(r)),'unique anchors',new Set(live.map(r=>r.p.join())).size)

 const show=r=>{
  const i=anchors.get(r.p.join(','))
  console.log(id(r),r.id,r.p,r.d,r.common,r.TREE_TYPE??r.LOCATION,r.PARK,variant(r),i,trees[i])
 }
 console.log('by site',groups(live,r=>[r.common,r.TREE_TYPE??r.LOCATION].join('|')))
 console.log('local joins',groups(matched,r=>[r.common,trees[anchors.get(r.p.join(','))][3]].join('|')))
 for(const r of [...local,...Object.values(Object.groupBy(live,r=>r.common)).map(list=>list[0])])show(r)
}
