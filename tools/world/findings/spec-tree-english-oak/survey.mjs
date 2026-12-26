// Node 24, from source. Read only the relevant selections, checking counts and edit dates.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {project} from '../../../things/placement-data/geometry.mjs'

const rows=JSON.parse(readFileSync('public/assets/campus.json')).trees
const old=new Map(rows.map(([x,z],i)=>[[x,z].map(n=>Math.round(n*100)).join(),i]))
const counts=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,g])=>[k,g.length]).sort())
const consumers=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('consumers',consumers.filter(x=>x.deps.includes('tree-english-oak')).map(x=>x.id))
const sources=[
 ['w','https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0',
  "LATIN_NAME LIKE 'Quercus rob%' OR COM_NAME LIKE '%english%'"],
 ['k','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0',
  "SPECIES_LATIN LIKE 'Quercus rob%' OR SPECIES_NAME LIKE '%English Oak%'"]
]
function get(url){
 const result=JSON.parse(execFileSync('curl',['-fsSL','--max-time','25','--retry','2',url],{maxBuffer:4e6}))
 assert(!result.error&&!result.exceededTransferLimit,'Service error or incomplete selection')
 return result
}
for(const [city,url,where] of sources){
 const waterloo=city==='w'
 const stamp=()=>get(url+'?f=json').editingInfo.dataLastEditDate
 const query=fields=>get(url+'/query?'+new URLSearchParams({where,...fields,f:'json'}))
 const date=stamp()
 const {features,spatialReference}=query({outFields:'*',returnGeometry:'true'})
 assert.equal(features.length,query({returnCountOnly:'true'}).count)
 assert.equal(new Set(features.map(r=>r.attributes.OBJECTID)).size,features.length)
 assert.equal(stamp(),date)
 console.log(city,new Date(date).toISOString(),features.length)
 const matches=[]
 for(const {attributes:a,geometry:g} of features){
  const name=waterloo?a.LATIN_NAME:a.SPECIES_LATIN
  const common=waterloo?a.COM_NAME:a.SPECIES_NAME
  const column=name==="Quercus "+(waterloo?'robar':'robur')+" 'Fastigiata'"
  const plain=name===(waterloo?'Quercus robar':'Quercus robur')
  const expected=waterloo?(column?'Oak, english columnar':'Oak, english'):(column?'Columnar English Oak':'English Oak')
  if(!(column||plain)||common!==expected||(!waterloo&&a.SPECIES_GENUS!=='Quercus')){
   if(!/^Hawthorn/.test(common))console.log('review',a.ASSET_ID??a.TREEID,name,common,a.STATUS)
   continue
  }
  const id=waterloo?'w-'+a.ASSET_ID:'k-'+a.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
  const p=project([g.x,g.y],'EPSG:'+spatialReference.wkid)
  const index=old.get(p.join())
  matches.push({id,column,p,index,source:a.ASSET_ID??a.TREEID,status:a.STATUS,d:waterloo?a.DBH_CM:a.MAP_DBH_CM,
   place:waterloo?a.TREE_TYPE:a.LOCATION,variant:hash(id,'variant')<2**31?'A':'B',hydro:a.OVERHEAD_HYDRO})
 }
 console.log('status',counts(matches,r=>[r.column?'column':'broad',r.status].join(' ')))
 const active=matches.filter(r=>r.status===(waterloo?'Existing':'ACTIVE'))
 assert.equal(new Set(active.map(r=>r.id)).size,active.length)
 for(const column of [false,true]){
  const a=active.filter(r=>r.column===column)
  const positive=a.filter(r=>r.d>0).sort((r,s)=>s.d-r.d||r.source-s.source)
  const sum=positive.reduce((n,r)=>n+r.d,0)
  const local=a.filter(r=>insideWorld(...r.p.map(n=>n/100)))
  console.log(column?'column':'broad',{n:a.length,positive:positive.length,sum,mean:sum/positive.length,
   min:positive.at(-1)?.d,max:positive[0]?.d,missing:counts(a.filter(r=>!(r.d>0)),r=>r.d),
   over90:positive.filter(r=>r.d>90).length,locations:counts(a,r=>r.place),variants:counts(a,r=>r.variant),
   local:local.length,paired:local.filter(r=>r.index!==undefined).length})
  console.log('largest',positive[0])
  for(const r of local)console.log('local',r.id,r.p,r.d,r.index,rows[r.index])
  if(!waterloo&&column)console.log('boulevard',positive.find(r=>r.place==='BOULEVARD'&&r.hydro==='Single phase'))
 }
}
