// Adapted from the ginkgo survey.
// Node 24, from source. Supply a new sibling cache. Repeat with --offline.
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {insideWorld} from '../../../../src/geo.ts'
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
 const latin=['CLADRASTIS','CERCIDIPH','MAACK','EUCOMMIA','ZELKOVA','NYSSA','LIQUIDAMB','MAGNOLIA','CHIONANTHUS','HEPTACODIUM']
 const common=['YELLOWWOOD','KATSURA','MAACK','RUBBER','ZELKOVA','GUM','TUPELO','MAGNOLIA','CUCUMBER','FRINGE','SEVEN']
 const where=[latin,common].flatMap((terms,i)=>terms.map(s=>"UPPER("+names[i]+") LIKE '%"+s+"%'")).join(' OR ')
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
  const fields=['OBJECTID','STATUS',...names,...(w?['ASSET_ID','DBH_CM','TREE_TYPE']:['GLOBALID_1','TREEID','MAP_DBH_CM','LOCATION'])]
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
const items=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('readers',items.filter(i=>i.deps.includes('tree-yellowwood-katsura-and-specialty')).map(i=>i.id))
const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(','),i]))
// Fail closed on a changed spelling. These reviewed pairs belong only to
// this dated census. The production crosswalk lives in city-tree-inventory.
const accepted=new Map([
 ['Cercidiphyllum japonicum',['Katsura',"Katsura 'Hanna's heart'"]],
 ['Chionanthus virginicus',['Fringetree']],
 ['Cladrastis kentukea',['Yellowwood']],
 ['Eucommia ulmoides',['Hardy rubber tree']],
 ['Heptacodium miconoides',['Seven-son Flower']],
 ['Liquidamber Styraciflua',['Sweetgum']],
 ['Liquidambar styraciflua',['Sweetgum']],
 ['Maackia amurensis',['Amur Maackia','Maackia, amur']],
 ['Magnolia var',['Magnolia var']],
 ['Magnolia species',['Magnolia']],
 ['Magnolia acuminata',['Cucumbertree']],
 ['Nyssa sylvatica',['Black Gum','Blackgum (Black Tupelo)']],
 ['Zelkova serrata',['Zelkova','Japanese Zelkova']],
 ["Zelkova serrata 'Schmidtlow'",["Zelkova 'Wireless'"]]
])
const disputed=new Set(['Acer saccharum|Katsura','Acer saccharum|Maackia, amur',
 'Cercidiphyllum japonicum|Maackia, amur','Cladrastis kentukea|Hawthorn,','Chionanthus virginicus|Skyline Locust'])
const counts=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]).sort())
for(const city of ['w','k']){
 const rows=read(city),w=city==='w'
 const id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 const standing=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 const live=standing.filter(r=>{
  if(disputed.has(r.latin+'|'+r.common))return false
  assert(accepted.get(r.latin)?.includes(r.common),'Review '+id(r))
  return true
 })
 assert.equal(new Set(standing.map(id)).size,standing.length)
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>anchors.has(r.p.join(',')))
 console.log('status',counts(rows,r=>r.STATUS),'standing',standing.length,counts(standing,r=>[r.latin,r.common,r.SPECIES_GENUS].join('|')))
 console.log('live',live.length,counts(live,r=>w?r.TREE_TYPE:r.LOCATION),'DBH',counts(live,r=>r.d==null?'null':r.d===0?'zero':r.d<3?'1-2':r.d<=10?'3-10':r.d<=90?'11-90':'over90'))
 console.log('positive span cm',Math.min(...live.filter(r=>r.d>0).map(r=>r.d)),Math.max(...live.map(r=>r.d)))
 console.log('new row forecast',counts(live,r=>hash(id(r),'variant')<2**31?'A':'B'))
 console.log('variant by name',counts(live,r=>r.common+' '+(hash(id(r),'variant')<2**31?'A':'B')))
 console.log('local',local.length,'matching anchors',matched.length,counts(matched,r=>r.common))
 const samples=new Set(Object.values(Object.groupBy(standing,r=>r.common)).map(list=>list[0]))
 for(const r of standing.filter(r=>local.includes(r)||samples.has(r))){
  const i=anchors.get(r.p.join(','))
  console.log(id(r),r.id,r.p,r.d,r.common,i,trees[i])
 }
}
