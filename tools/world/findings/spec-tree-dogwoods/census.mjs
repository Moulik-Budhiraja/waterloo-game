// Node 24, from source. Only the public city selections and the shipped survey are read.
// Pass a fresh sibling directory for live queries. Add --offline to replay those responses.
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {insideWorld} from '../../../../src/geo.ts'
import {canopy,trunkRadius} from '../../../../src/canopy.ts'

const out=resolve(process.argv[2]),offline=process.argv.includes('--offline')
assert.equal(dirname(out),dirname(process.cwd()))
assert.notEqual(out,process.cwd())
if(!offline)mkdirSync(out)
const {trees}=JSON.parse(readFileSync('public/assets/campus.json'))
const old=Map.groupBy(trees.keys(),i=>trees[i].slice(0,2).map(v=>Math.round(v*100)).join())
const counts=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]).sort())
const cells=[]
for(const [city,url,latin,common,status,wkid] of [
  ['w','https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0','LATIN_NAME','COM_NAME','Existing',4326],
  ['k','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0','SPECIES_LATIN','SPECIES_NAME','ACTIVE',26917]
]){
  const where=latin+" LIKE 'Cornus%' OR "+common+" LIKE '%Dogwood%'"
  function get(file,...args){
    const path=join(out,city+'-'+file+'.json')
    if(!offline)writeFileSync(path,execFileSync('curl',['-fsSL','--max-time','25',...args],{maxBuffer:4e6}),{flag:'wx'})
    const data=JSON.parse(readFileSync(path))
    assert(!data.error,JSON.stringify(data.error))
    return data
  }
  const stamp=label=>get(label,url+'?f=json').editingInfo.dataLastEditDate
  const before=stamp('meta')
  const query=['-G',url+'/query','--data-urlencode','where='+where,'-d']
  const page=get('union',...query,'outFields=*&returnGeometry=true&orderByFields=OBJECTID&f=json')
  assert(!page.exceededTransferLimit)
  assert.equal(page.spatialReference.wkid,wkid)
  assert.equal(page.features.length,get('count',...query,'returnCountOnly=true&f=json').count)
  assert.equal(before,stamp('after'))
  let last=-Infinity
  const rows=page.features.map(({attributes:a,geometry:g})=>{
    assert(a.OBJECTID>last)
    last=a.OBJECTID
    const p=project([g.x,g.y],'EPSG:'+wkid)
    return {id:city==='w'?a.ASSET_ID:a.TREEID,guid:a.GLOBALID_1,name:a[latin],common:a[common],status:a.STATUS,
      d:city==='w'?a.DBH_CM:a.MAP_DBH_CM,site:a.TREE_TYPE??a.LOCATION,p,cell:p.map(n=>Math.floor(n/25600)).join()}
  })
  const live=rows.filter(r=>r.status===status)
  const named=live.filter(r=>/^Cornus (alternifolia|kousa|florida)$/.test(r.name))
  const local=named.filter(r=>insideWorld(...r.p.map(n=>n/100)))
  const paired=r=>old.has(r.p.join())
  cells.push(...named.map(r=>r.cell))
  console.log(city,new Date(before).toISOString(),rows.length,live.length,counts(rows,r=>[r.name,r.status]))
  console.log('standing',counts(live,r=>[r.name,r.common]),'target',named.length,counts(named,r=>r.site),
    'cells',new Set(named.map(r=>r.cell)).size,'inside',local.length,'paired',named.filter(paired).length,'both',local.filter(paired).length)
  for(const [name,group] of Object.entries(Object.groupBy(named,r=>r.name))){
    const key=r=>city==='w'?'w-'+r.id:'k-'+r.guid.toLowerCase().replace(/[{}]/g,'')
    console.log('new-row variant control',name,counts(group,r=>hash(key(r),'variant')<2**31?'A':'B'))
    console.log(name,'diameters',counts(group,r=>r.d),'inside',group.filter(r=>local.includes(r)).length)
  }
  for(const r of local.filter(paired))for(const i of old.get(r.p.join())){
    console.log('match',r.id,i,trees[i],r.d,canopy(trees[i]),trunkRadius(trees[i]))
  }
  for(const key of new Set(rows.map(r=>r.status))){
    console.log('example',JSON.stringify(rows.find(r=>r.status===key&&r.name==='Cornus kousa')??rows.find(r=>r.status===key)))
  }
  if(city==='k')for(const r of named)console.log('remote',JSON.stringify(r))
}
const items=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('trees',trees.length,'targets',cells.length,'cells',new Set(cells).size,'peak',Math.max(...Object.values(counts(cells,c=>c))),
  'readers',items.filter(i=>i.deps.includes('tree-dogwoods')).map(i=>i.id))
