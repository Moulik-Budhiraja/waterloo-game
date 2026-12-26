// Node 24, from source. Supply a new sibling cache. Repeat with --offline.
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {ring} from '../../../../src/things/placement-data/spatial.ts'
import {insideWorld,random,distSq} from '../../../../src/geo.ts'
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
 const where=names.flatMap(f=>['LARIX','TAMARACK','LARCH'].map(s=>"UPPER("+f+") LIKE '%"+s+"%'")).join(' OR ')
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
// The stormwater polygons are facility footprints, not instantaneous waterlines.
function ponds(city){
 const w=city==='w'
 const layer=w?'https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Stormwater_Ponds/FeatureServer/0':
  'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Storm_Facilities/FeatureServer/0'
 const get=(key,options)=>{
  const file=join(root,city+'-pond-'+key+'.json')
  const url=layer+(options?'/query?'+new URLSearchParams({f:'json',where:'1=1',...options}):'?f=json')
  const bytes=offline?readFileSync(file):execFileSync('curl',['-fsSL','--retry','2','--max-time','20',url],{maxBuffer:8e6})
  const json=JSON.parse(bytes)
  assert(!json.error,JSON.stringify(json.error))
  if(!offline)writeFileSync(file,bytes,{flag:'wx'})
  return json
 }
 const stamp=get('start').editingInfo.dataLastEditDate
 const outFields=w?'OBJECTID,ASSET_TYPE,PONDNAME,LIFECYCLESTATUS':'OBJECTID,FACILITY_TYPE,FACILITY_NAME,STATUS,CATEGORY'
 const page=get('all',{outFields,orderByFields:'OBJECTID',returnGeometry:true})
 assert(!page.exceededTransferLimit)
 assert.equal(page.features.length,get('count',{returnCountOnly:true}).count)
 assert.equal(stamp,get('end').editingInfo.dataLastEditDate)
 const wkid=page.spatialReference.latestWkid??page.spatialReference.wkid
 assert.equal(wkid,w?4326:3857)
 const footprints=page.features.map(({attributes:a,geometry:g})=>({
  name:w?a.PONDNAME:a.FACILITY_NAME,type:w?a.ASSET_TYPE:a.FACILITY_TYPE,status:w?a.LIFECYCLESTATUS:a.STATUS,
  oid:a.OBJECTID,rings:g.rings.map(path=>path.map(p=>project(p.slice(0,2),'EPSG:'+wkid)))
 }))
 console.log('facilities',new Date(stamp).toISOString(),footprints.length,groups(footprints,q=>[q.status,q.type].join('|')))
 return footprints
}
function contains(q,p){
 const hits=q.rings.map(path=>ring(path,p))
 return hits.includes(0)||hits.filter(h=>h===1).length%2===1
}
const entries=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('direct readers',entries.filter(i=>i.deps.includes('tree-tamarack')).map(i=>i.id))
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
 const live=standing.filter(r=>/^Larix (laricina|decidua)$/i.test(r.latin))
 const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 const matched=local.filter(r=>anchors.has(r.p.join(',')))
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
 const facilities=ponds(city)
 const inside=live.map(r=>({r,sites:facilities.filter(q=>contains(q,r.p))})).filter(a=>a.sites.length)
 console.log('within facilities',inside.length,groups(inside,a=>[a.r.common,a.r.TREE_TYPE??a.r.LOCATION,...a.sites.map(q=>[q.oid,q.type,q.name])].join('|')))
 for(const {r,sites} of inside.slice(0,2))console.log('control',id(r),r.id,r.p,r.d,r.PARK,sites.map(q=>q.oid))
 // Use the nearest edge outside the facility as a separate context check.
 const outside=live.filter(r=>!inside.some(a=>a.r===r)).map(r=>{
  let best=Infinity,site
  for(const q of facilities)for(const path of q.rings)for(let i=1;i<path.length;i++){
   const d=distSq(...r.p,path[i-1],path[i])
   if(d<best){best=d;site=q}
  }
  return {r,site,metres:Math.sqrt(best)/100}
 }).sort((a,b)=>a.metres-b.metres)
 const nearby=outside.filter(a=>a.metres<=20)
 console.log('outside within 20 m',nearby.length,groups(nearby,a=>[a.r.common,a.r.TREE_TYPE??a.r.LOCATION,a.site.oid,a.site.type,a.site.name].join('|')))
 for(const {r,site,metres} of outside.slice(0,3))console.log('edge',id(r),r.id,r.p,r.d,r.PARK,site.oid,metres)
 const controls=new Set(Object.values(Object.groupBy(live,r=>r.common)).map(list=>list[0]))
 for(const r of standing.filter(r=>!live.includes(r)||local.includes(r)||controls.has(r))){
  const i=anchors.get(r.p.join(','))
  console.log(id(r),r.id,r.p,r.d,r.common,r.PARK,variant(r),i,trees[i])
 }
}
