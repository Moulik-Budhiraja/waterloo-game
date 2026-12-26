// Adapted from ../spec-tree-white-spruce/census.mjs for both cities’ Betula records.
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
 const where=names.flatMap(f=>['BETULA','BIRCH'].map(s=>"UPPER("+f+") LIKE '%"+s+"%'")).join(' OR ')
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
console.log('direct readers',entries.filter(i=>i.deps.includes('tree-birches')).map(i=>i.id))
const trees=data.trees
const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
const active=new Map([...woods.grid.cells.values()].flat().map(t=>[t.row,t]))
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(','),i]))
function groups(rows,key){
 return Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])))
}
for(const city of ['w','k']){
 const rows=read(city),w=city==='w',id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 console.log('status',groups(rows,r=>r.STATUS))
 const live=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 console.log('names',groups(live,r=>[r.latin,r.common,r.SPECIES_GENUS].join('|')))
 console.log('sites',groups(live,r=>w?r.TREE_TYPE:r.LOCATION))
 const positive=live.map(r=>r.d).filter(d=>d>0)
 console.log('DBH',positive.length,Math.min(...positive),Math.max(...positive),groups(live,r=>r.d==null?'null':r.d===0?'zero':r.d<3?'below 3':r.d<=90?'3-90':'above 90'))
 const bound=r=>active.get(anchors.get(r.p.join(',')))
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 console.log('local',local.length,groups(local,r=>r.latin),'legacy',groups(local,r=>bound(r)?bound(r).variant?'B':'A':'unmatched'))
 const variant=r=>hash(id(r),'variant')<2**31?'A':'B'
 console.log('new',groups(live,variant),'distinct anchors',new Set(live.map(r=>r.p.join(','))).size)
 const eligible=live.filter(r=>r.d>=35&&/^Betula (papyrifera|pendula)\b/i.test(r.latin))
 const tops=eligible.filter(r=>hash(id(r),'top')<2**29)
 console.log('old candidates',eligible.length,'inferred dead tops',tops.length,tops.map(r=>[id(r),r.d]))
 for(const r of rows.filter(r=>[10305009,10119657,10307924,10304708,10040178].includes(r.id)||
  !w&&r===live.find(q=>q.latin==='Betula pendula gracilis')||r===rows.find(q=>q.STATUS===(w?'Stumped':'REMOVED')))){
  const t=bound(r)
  console.log(id(r),r.id,r.STATUS,r.latin,r.p,r.d,r.TREE_TYPE??r.LOCATION,variant(r),t&&[t.row,t.y,t.variant,...trees[t.row]])
 }
}
