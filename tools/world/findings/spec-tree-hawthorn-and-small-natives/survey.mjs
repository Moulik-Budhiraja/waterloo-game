// Run with Node 24 from the source root. These are review counts, not placements.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {project} from '../../../things/placement-data/geometry.mjs'

const wishlist=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('dependents',wishlist.filter(r=>r.deps.includes('tree-hawthorn-and-small-natives')).map(r=>r.id))
const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const legacy=Map.groupBy(trees.map(([x,z],i)=>({i,x,z})),r=>[r.x,r.z].map(v=>Math.round(v*100)).join())
const counts=(rows,fn)=>Object.fromEntries([...Map.groupBy(rows,fn)].map(([k,g])=>[k,g.length]).sort())
function read(url){
 const data=JSON.parse(execFileSync('curl',['-fsSL','--max-time','25','--retry','2',url],{maxBuffer:5e6}))
 assert(!data.error,JSON.stringify(data.error))
 assert(!data.exceededTransferLimit)
 return data
}
for(const [city,url] of [
 ['w','https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0'],
 ['k','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0']
]){
 const w=city==='w',latin=w?'LATIN_NAME':'SPECIES_LATIN',common=w?'COM_NAME':'SPECIES_NAME'
 const where=[...['Alnus','Asimina','Corylus','Crataegus','Hamamelis','Ptelea','Viburnum'].map(s=>latin+" LIKE '"+s+"%'"),
  ...['hawthorn','hazel','pawpaw','nannyberry','alder','hoptree','hop tree'].map(s=>"LOWER("+common+") LIKE '%"+s+"%'")].join(' OR ')
 const edit=()=>read(url+'?f=json').editingInfo.dataLastEditDate
 const query=fields=>read(url+'/query?'+new URLSearchParams({where,...fields,f:'json'}))
 const stamp=edit()
 const {features,spatialReference}=query({outFields:'*',returnGeometry:'true',orderByFields:'OBJECTID'})
 assert.equal(features.length,query({returnCountOnly:'true'}).count)
 assert.equal(new Set(features.map(r=>r.attributes.OBJECTID)).size,features.length)
 assert.equal(stamp,edit())
 console.log(city,new Date(stamp).toISOString(),features.length)
 const rows=features.map(({attributes:a,geometry:g})=>{
  const id=w?'w-'+a.ASSET_ID:'k-'+a.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
  const p=project([g.x,g.y],'EPSG:'+spatialReference.wkid)
  const match=legacy.get(p.join())?.map(t=>t.i)??[]
  return {id,p,match,name:a[latin],label:a[common],genus:a.SPECIES_GENUS,status:a.STATUS,
   d:w?a.DBH_CM:a.MAP_DBH_CM,place:w?a.TREE_TYPE:a.LOCATION,park:a.PARK,variant:hash(id,'variant')<2**31?'A':'B'}
 })
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 const live=rows.filter(r=>r.status===(w?'Existing':'ACTIVE'))
 console.log('statuses',counts(rows,r=>r.status))
 for(const [key,all] of Map.groupBy(rows,r=>[r.name,r.label,r.genus].join('|'))){
  const active=all.filter(r=>live.includes(r))
  console.log(key,counts(all,r=>r.status),counts(active,r=>r.variant))
 }
 // A contradictory genus stays with the inventory. The sole placeholder
 // has an unambiguous common alias. Preserve both names for the disputed hybrid.
 const names=new Set(['Alnus rugosa','Alnus glutinosa','Asimina triloba','Corylus colurna',
  'Crataegus var','Crataegus species','Crataegus x mordenensis','Crataegus crus-galli var. inermis',
  "Crataegus viridis 'Winter King'","Crataegus laevigata 'Crimson Cloud'",'Hamamelis virginiana',
  'Ptelea trifoliata','Viburnum lentago'])
 const selected=live.filter(r=>names.has(r.name)||(r.name==='unknown'&&r.label==='Alder, speckled'))
 const local=selected.filter(r=>insideWorld(...r.p.map(v=>v/100)))
 const positive=selected.filter(r=>r.d>0)
 console.log('candidates',selected.length,'holds',live.length-selected.length,'A/B',counts(selected,r=>r.variant))
 console.log('location',counts(selected,r=>r.place),'local',counts(local,r=>r.name),'local pairs',counts(local,r=>r.match.length))
 console.log('sizes',counts(selected,r=>r.d>0?'positive':String(r.d)),Math.min(...positive.map(r=>r.d)),Math.max(...positive.map(r=>r.d)))
 console.log('anchors',new Set(selected.map(r=>r.p.join())).size)
 for(const r of selected.filter(r=>['w-10305055','w-10303559'].includes(r.id)||r.name==='unknown'||r.name==='Asimina triloba'&&!w))
  console.log('control',JSON.stringify(r),r.match.map(i=>trees[i]))
}
