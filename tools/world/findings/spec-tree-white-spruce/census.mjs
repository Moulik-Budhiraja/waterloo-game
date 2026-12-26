// Node 24, from source. Supply a new sibling cache. Repeat with --offline.
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {data,plan} from '../../../../tests/world.mjs'
import {Woods} from '../../../../src/trees.ts'
import {MeshLambertMaterial} from 'three'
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
 const where=names.flatMap(f=>['PICEA','SPRUCE','GLAUCA'].map(s=>"UPPER("+f+") LIKE '%"+s+"%'")).join(' OR ')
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
console.log('direct readers',entries.filter(i=>i.deps.includes('tree-white-spruce')).map(i=>i.id))
const trees=data.trees
const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
const active=new Map([...woods.grid.cells.values()].flat().map(t=>[t.row,t]))
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(','),i]))
function groups(rows,key){
 return Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])))
}
for(const city of ['w','k']){
 const rows=read(city),w=city==='w',id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 const found=rows.filter(r=>/^picea glauca\b/i.test(r.latin)||/white spruce|spruce, white/i.test(r.common))
 console.log(groups(found,r=>[r.STATUS,r.latin,r.common,r.SPECIES_GENUS].join('|')))
 const live=found.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>anchors.has(r.p.join(',')))
 const positive=live.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
 const sum=positive.reduce((a,b)=>a+b,0)
 const variant=r=>hash(id(r),'variant')<2**31?'A':'B'
 console.log('live',live.length,groups(live,r=>w?r.TREE_TYPE:r.LOCATION),'DBH',groups(live,r=>r.d==null?'null':r.d===0?'zero':r.d<3?'1-2':r.d<=10?'3-10':r.d<=90?'11-90':'over90'))
 console.log('positive n, sum, mean, min, max cm',positive.length,sum,sum/positive.length,positive[0],positive.at(-1))
 console.log('new row forecast',groups(live,variant),'unique anchors',new Set(live.map(r=>r.p.join(','))).size)
 const bound=r=>active.get(anchors.get(r.p.join(',')))
 const legacy=r=>bound(r).variant?'B':'A'
 console.log('local',local.length,'matching anchors',matched.length,'live legacy',groups(matched.filter(bound),legacy))
 console.log('if exact local matches approved',groups(live,r=>matched.includes(r)&&bound(r)?legacy(r):variant(r)))
 console.log('cells',Object.keys(groups(live,r=>r.p.map(n=>Math.floor(n/25600)))).length)
 if(!w)console.log('parks',Object.entries(groups(live,r=>r.PARK)).slice(0,6))
 const controls=w?local.filter(r=>!bound(r)||[10306280,10305639,10306278,10306308,10309728,10309726,10309724].includes(r.id)):
  [live[0],live.find(r=>r.d===null),live.find(r=>r.d===0),...['REMOVED','POTENTIAL PLANTING'].map(status=>found.find(r=>r.STATUS===status))]
 for(const r of controls.filter(Boolean)){
  const t=bound(r)
  console.log(id(r),r.id,r.STATUS,r.p,r.d,r.TREE_TYPE??r.LOCATION,r.PARK??'',variant(r),t&&[t.row,t.y,legacy(r),...trees[t.row]])
 }
 if(w){
  const centre=live.find(r=>r.id===10306280)
  if(centre)for(const r of controls.filter(r=>[10305639,10306278].includes(r.id))){
   console.log('separation m',r.id,Math.hypot(...r.p.map((n,i)=>n-centre.p[i]))/100)
  }
 }
}
