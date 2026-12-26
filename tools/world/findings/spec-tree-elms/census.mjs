// Adapted from the ginkgo census. Node 24, from source. Supply a new sibling
// cache. Replay with --offline. This checks only the reviewed survey vocabulary.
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
 const where=names.flatMap(f=>['ULMUS','ELM'].map(s=>"UPPER("+f+") LIKE '%"+s+"%'")).join(' OR ')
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
console.log('direct readers',entries.filter(i=>i.deps.includes('tree-elms')).map(i=>i.id))
const vocabulary=readFileSync('tools/world/findings/spec-seasonal-phenology/groups.ndjson','utf8')
 .trim().split('\n').map(line=>JSON.parse(line)).filter(([,latin,common])=>/ulmus|elm/i.test([latin,common].join(' ')))
const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const anchors=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(','),i]))
function groups(rows,key){
 return Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])))
}
for(const city of ['w','k']){
 const rows=read(city),w=city==='w',id=r=>w?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 const standing=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 console.log('status',groups(rows,r=>r.STATUS),'tuples',groups(standing,r=>JSON.stringify([r.latin,r.common,r.SPECIES_GENUS])))
 const reviewed=vocabulary.filter(([city])=>city===(w?'Waterloo':'Kitchener'))
 for(const r of standing){
  assert(reviewed.some(([,latin,common])=>latin===r.latin&&common===r.common),'Review new tuple at '+id(r))
  if(!w)assert.equal(r.SPECIES_GENUS,r.latin.split(' ')[0])
 }
 assert.equal(new Set(standing.map(id)).size,standing.length)
 const live=standing.filter(r=>!/^Acer /.test(r.latin)&&r.common!=='Linden, little leaf')
 console.log('prospective variants',groups(live,r=>hash(id(r),'variant')<2**31?'A':'B'))
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>anchors.has(r.p.join(',')))
 const location=r=>w?r.TREE_TYPE:r.LOCATION
 const stem=r=>r.d===null?'missing':r.d===0?'zero':r.d<3?'under3':r.d<=20?'3-20':r.d<60?'over20-under60':r.d<=90?'60-90':'over90'
 const sample=r=>[id(r),r.id,r.p,r.d,r.latin,r.common,location(r),anchors.get(r.p.join(','))]
 console.log('live',live.length,'sites',new Set(live.map(r=>r.p.join(','))).size,groups(live,location),
  'local',local.length,'matched',matched.length)
 for(const [k,g] of Object.entries(Object.groupBy(live,r=>r.latin))){
  const diam=g.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
  console.log(k,g.length,groups(g,stem),'min,lower median,max',diam[0],diam[Math.floor((diam.length-1)/2)],diam.at(-1),
   'new A',g.filter(r=>hash(id(r),'variant')<2**31).length)
  if(k==='Ulmus pumila')console.log('Siberian',groups(g,location),'largest',sample(g.find(r=>r.d===diam.at(-1))))
  if(k==='Ulmus americana'||k==='Ulmus americana var')console.log('veterans',g.filter(r=>r.d>=60).map(sample))
 }
 console.log('conflicts',standing.filter(r=>!live.includes(r)).map(sample))
 for(const r of local)console.log('local',JSON.stringify([...sample(r),trees[anchors.get(r.p.join(','))]]))
 for(const r of live.filter(r=>r.id===10107569))console.log('alias',sample(r))
}
