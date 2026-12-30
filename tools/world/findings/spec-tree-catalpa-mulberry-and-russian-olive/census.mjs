// Adapted from the specialty tree census. Use Node 24 from source.
// Supply a new sibling cache. Repeat with --offline.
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
 const latin=['CATALPA','MORUS','ELAEAGNUS','MACLURA']
 const common=['CATALPA','MULBERRY','OLIVE','OSAGE']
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
console.log('readers',items.filter(i=>i.deps.includes('tree-catalpa-mulberry-and-russian-olive')).map(i=>i.id))
const campus=JSON.parse(readFileSync('public/assets/campus.json'))
console.log('walk',campus.streets[1521])
const trees=campus.trees
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(','),i]))
const counts=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]).sort())
for(const city of ['w','k']){
 const rows=read(city),w=city==='w'
 const id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 const standing=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 const pair=r=>[r.latin,r.common,r.SPECIES_GENUS].join('|')
 console.log('pairs',counts(rows,pair),'standing',counts(standing,pair))
 // The census only accepts the reviewed tuples from the dated survey.
 const expected=new Map([
  ['Catalpa speciosa',w?'catalpa':'northern catalpa'],
  ['Morus alba',w?'mulberry, white':'white mulberry'],
  ['Elaeagnus angustifolia',w?'olive, russian':'russian olive'],
  ['Maclura pomifera','osage orange'],
  ["Maclura pomifera 'White Shield'",'white shield osage orange']
 ])
 const relevant=rows.filter(r=>{
  const latin=r.latin?.trim()
  if(latin==='Morus rubra'&&r.common==='Mulberry, red')return false
  if(latin==='Acer campestre'&&r.common==='Osage Orange'){
   console.log('conflict',id(r))
   return false
  }
  assert(expected.has(latin)&&expected.get(latin)===r.common?.trim().toLowerCase(),'Review '+id(r))
  if(!w)assert.equal(latin.split(' ')[0],r.SPECIES_GENUS)
  return true
 })
 const live=standing.filter(r=>relevant.includes(r))
 assert.equal(new Set(live.map(id)).size,live.length)
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>anchors.has(r.p.join(',')))
 const diam=list=>{
  const positive=list.map(r=>r.d).filter(d=>d>0)
  const sum=positive.reduce((a,b)=>a+b,0)
  return positive.length?[positive.length,sum,sum/positive.length,Math.min(...positive),Math.max(...positive)]:[0,0,null,null,null]
 }
 console.log('candidate sites',live.length,new Set(live.map(r=>r.p.join(','))).size,'local',local.length,'matched',matched.length)
 for(const [name,list] of Object.entries(Object.groupBy(relevant,r=>r.latin.trim()))){
  const active=list.filter(r=>live.includes(r))
  console.log(name,JSON.stringify({status:counts(list,r=>r.STATUS),location:counts(active,r=>w?r.TREE_TYPE:r.LOCATION),
   allPositive:diam(list),livePositive:diam(active),allNonNull:list.filter(r=>r.d!=null).length,
   liveNonNull:active.filter(r=>r.d!=null).length,ab:counts(active,r=>hash(id(r),'variant')<2**31?'A':'B')}))
  if(active.length)console.log('example',id(active[0]),active[0].p)
 }
 if(w){
  const pair=live.filter(r=>[10224572,10224571].includes(r.id))
  console.log('Osage controls in cm',pair.map(r=>[id(r),r.p]))
 }
 for(const r of local){
  const i=anchors.get(r.p.join(','))
  console.log(id(r),r.common,r.p,r.d,i,trees[i])
 }
}
