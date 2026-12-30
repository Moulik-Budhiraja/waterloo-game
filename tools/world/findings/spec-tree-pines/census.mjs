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
 const where=names.flatMap(f=>['PINUS','PINE'].map(s=>"UPPER("+f+") LIKE '%"+s+"%'")).join(' OR ')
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
   rows.push({...a,g,p:project([g.x,g.y],'EPSG:'+wkid),id:w?a.ASSET_ID:a.TREEID,d:w?a.DBH_CM:a.MAP_DBH_CM,latin:a[names[0]],common:a[names[1]]})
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
console.log('direct readers',entries.filter(i=>i.deps.includes('tree-pines')).map(i=>i.id))
const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(','),i]))
function groups(rows,key){
 return Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])))
}
for(const city of ['w','k']){
 const rows=read(city),w=city==='w',id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 const standing=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 const genus=standing.filter(r=>/^Pinus\b/i.test(r.latin))
 const target=genus.filter(r=>/^Pinus (nigra|resinosa|sylvestris|strobus)\b/i.test(r.latin))
 console.log('other matches',groups(standing.filter(r=>!genus.includes(r)),r=>[r.latin,r.common].join('|')))
 console.log('pine statuses',groups(rows.filter(r=>/^Pinus\b/i.test(r.latin)),r=>r.STATUS))
 console.log('standing genus',genus.length,groups(genus,r=>[r.latin,r.common].join('|')))
 console.log('standing four',target.length,'unique anchors',new Set(target.map(r=>r.p.join())).size)
 for(const [species,list] of Object.entries(Object.groupBy(target,r=>r.latin))){
  const pos=list.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
  const sum=pos.reduce((a,b)=>a+b,0)
  console.log(species,list.length,'positive, sum, mean, min, lower median, max',pos.length,sum,sum/pos.length,pos[0],pos[Math.floor((pos.length-1)/2)],pos.at(-1),
   'missing',groups(list.filter(r=>!(r.d>0)),r=>r.d),'sites',groups(list,r=>w?r.TREE_TYPE:r.LOCATION),
   'new A/B',groups(list,r=>hash(id(r),'variant')<2**31?'A':'B'))
  if(!w&&species==='Pinus nigra')console.log('two middle values',pos[Math.floor((pos.length-1)/2)],pos[Math.floor(pos.length/2)])
  const ex=list.find(r=>r.d===35)??list[0]
  console.log('example',id(ex),ex.id,ex.p,ex.d,ex.LOCATION??ex.TREE_TYPE)
 }
 if(!w){
  const controls=[170850,133406,188165,148827,133407,175447,10059483].map(n=>target.filter(r=>r.id===n&&r.latin==='Pinus nigra'))
  if(controls.every(group=>group.length===1)){
   const points=controls.map(([r])=>r.g)
   console.log('UTM buffer spacings',points.slice(1,6).map(({x,y},i)=>Math.hypot(x-points[i].x,y-points[i].y).toFixed(2)))
   console.log('parking edge',points[6])
  }else console.log('Review changed Kitchener control IDs',controls.map(group=>group.length))
 }
 const local=target.filter(r=>insideWorld(...r.p.map(v=>v/100)))
 console.log('local',local.length,groups(local,r=>r.latin),'matched',groups(local.filter(r=>anchors.has(r.p.join())),r=>r.latin))
 for(const r of local){
  const i=anchors.get(r.p.join())
  console.log(id(r),r.latin,r.p,r.d,i,trees[i])
 }
}
