// Node 24, from source. Supply a new sibling cache. Repeat with --offline.
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {readFileSync,readdirSync} from 'node:fs'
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
 const where=names.flatMap(f=>['PLATANUS','SYCAMORE','PLANE','BLOODGOOD','EXCLAMATION','MORTON CIRCLE'].map(s=>"UPPER("+f+") LIKE '%"+s+"%'")).join(' OR ')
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
const entries=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('direct readers',entries.filter(i=>i.deps.includes('tree-plane-and-sycamore')).map(i=>i.id))
const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(','),i]))
function groups(rows,key){
 return Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])))
}
for(const city of ['w','k']){
 const rows=read(city),w=city==='w',id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 const standing=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 console.log('status and names',groups(rows,r=>[r.STATUS,r.latin,r.common,r.SPECIES_GENUS].join('|')))
 // Audit exact observed pairs only. New or conflicting labels stay visible for review.
 const tuples=new Map(w?[
  ['Platanus occidentalis|Sycamore, american','American'],
  ['Platanus x acerifolia|Plane, london','London']
 ]:[
  ['Platanus occidentalis|American Sycamore','American'],
  ['Platanus hybrida|London Planetree','London'],
  ["Platanus x acerfolia Exclamation 'Morton Circle'|Exclamation Planetree",'Exclamation'],
  ["Platanus x acerifolia 'Bloodgood'|Bloodgood London Planetree",'Bloodgood']
 ])
 const form=r=>(w||r.SPECIES_GENUS==='Platanus')&&tuples.get(r.latin+'|'+r.common)
 const genus=standing.filter(r=>/^Platanus /i.test(r.latin))
 const live=standing.filter(form)
 assert.equal(new Set(live.map(id)).size,live.length)
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>anchors.has(r.p.join(',')))
 console.log('Latin Platanus',genus.length,'concordant',live.length,'locations',groups(live,r=>w?r.TREE_TYPE:r.LOCATION))
 console.log('local',local.length,'anchors',matched.length,'variants if new',groups(live,r=>form(r)+(hash(id(r),'variant')<2**31?' A':' B')))
 for(const [key,list] of Object.entries(Object.groupBy(live,form))){
  const diameters=list.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
  console.log(key,list.length,groups(list,r=>r.d==null?'null':r.d===0?'zero':r.d<3?'under3':r.d<=10?'3-10':r.d<=20?'over10-20':r.d<=90?'over20-90':'over90'),
   'min, lower median, max cm',diameters[0],diameters[Math.floor((diameters.length-1)/2)],diameters.at(-1))
  if(!w)console.log('control',id(list[0]),list[0].id,list[0].p,list[0].d)
 }
 for(const r of standing.filter(r=>!form(r)&&!/^Acer pseudoplatanus/.test(r.latin)||local.includes(r)||r.d>90&&form(r))){
  const i=anchors.get(r.p.join(','))
  console.log(id(r),r.p,r.d,r.latin,r.common,i,trees[i])
 }
}
