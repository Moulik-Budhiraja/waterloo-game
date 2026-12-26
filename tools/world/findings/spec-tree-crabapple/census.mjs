// Adapted from the ornamental pear audit. Run in Node 24 from source with a fresh sibling cache, then repeat with --offline.
import {project} from '../../../things/placement-data/geometry.mjs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {readdirSync,readFileSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {data,plan} from '../../../../tests/world.mjs'
import {Woods} from '../../../../src/trees.ts'
import {MeshLambertMaterial} from 'three'

const cache=resolve(process.argv[2])
assert.equal(dirname(cache),dirname(process.cwd()))
const offline=process.argv.includes('--offline')
if(!offline)mkdirSync(cache)
function get(file,url){
  const path=join(cache,file+'.json')
  const bytes=offline?readFileSync(path):execFileSync('curl',['-fsSL','--max-time','18','--retry','1',url],{maxBuffer:4e6})
  const data=JSON.parse(bytes)
  assert(!data.error,JSON.stringify(data.error))
  if(!offline)writeFileSync(path,bytes,{flag:'wx'})
  return data
}
function read(city){
  const w=city==='w'
  const url=w?'https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0'
    :'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0'
  const stamp=suffix=>get(city+suffix,url+'?f=json').editingInfo.dataLastEditDate
  const edit=stamp('before')
  console.log(city,new Date(edit).toISOString())
  const query=(key,where,options)=>get(city+key,url+'/query?'+new URLSearchParams({where,f:'json',...options}))
  const latin=w?'LATIN_NAME':'SPECIES_LATIN',common=w?'COM_NAME':'SPECIES_NAME'
  const where="UPPER("+latin+") LIKE 'MALUS%' OR UPPER("+common+") LIKE '%CRAB%'"
  const filter=where+(w?'':" OR UPPER(SPECIES_GENUS) LIKE 'MALUS%'")
  const fields=w?'ASSET_ID,DBH_CM,TREE_TYPE':'TREEID,GLOBALID_1,MAP_DBH_CM,SPECIES_GENUS,LOCATION,OVERHEAD_HYDRO'
  const rows=[]
  const n=query('count',filter,{returnCountOnly:true}).count
  for(;;){
    const page=query(rows.length,filter,{outFields:[latin,common,'OBJECTID','STATUS',fields].join(','),returnGeometry:true,
      orderByFields:'OBJECTID',resultOffset:rows.length,resultRecordCount:1000})
    assert.equal(page.spatialReference.wkid,w?4326:26917)
    for(const {attributes:a,geometry:g} of page.features){
      assert(!rows.length||a.OBJECTID>rows.at(-1).OBJECTID)
      rows.push({...a,p:project([g.x,g.y],w?'EPSG:4326':'EPSG:26917'),id:w?a.ASSET_ID:a.TREEID,
        d:w?a.DBH_CM:a.MAP_DBH_CM,latin:a[latin],common:a[common]})
    }
    if(!page.exceededTransferLimit)break
    assert(page.features.length&&rows.length<=n)
  }
  assert.equal(rows.length,n)
  assert.deepEqual(rows.map(r=>r.OBJECTID),query('ids',filter,{returnIdsOnly:true}).objectIds.sort((a,b)=>a-b))
  assert.equal(stamp('after'),edit)
  return rows
}

const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
const coord=(x,z)=>[Math.round(x*100),Math.round(z*100)].join(',')
const old=Object.groupBy([...woods.grid.cells.values()].flat(),r=>coord(r.x,r.z))
const counts=(rows,f)=>Object.entries(Object.groupBy(rows,f)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1])
const pair=r=>[r.latin,r.common].join(' | ')
const stable=r=>r.ASSET_ID!=null?'w-'+r.ASSET_ID:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
const colour=r=>r.latin.includes('Harvest Gold')?'white':r.latin.includes('Prairifire')?'pink':hash(stable(r),'bloom')<2**31?'white':'pink'
const variant=r=>hash(stable(r),'variant')<2**31?'A':'B'
for(const city of ['w','k']){
  const rows=read(city)
  const active=rows.filter(r=>r.STATUS===(city==='w'?'Existing':'ACTIVE'))
  console.log('name audit',counts(rows,r=>r.STATUS+' | '+pair(r)))
  const crabs=active.filter(r=>/^Malus\b/i.test(r.latin)&&/crab/i.test(r.common))
  const local=crabs.filter(r=>insideWorld(...r.p.map(n=>n/100)))
  const match=local.filter(r=>old[r.p.join(',')])
  const sizes=crabs.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
  console.log({city,rows:rows.length,active:active.length,crabs:crabs.length,
    locations:counts(crabs,r=>r.TREE_TYPE??r.LOCATION),positive:sizes.length,
    sum:sizes.reduce((a,b)=>a+b,0),mean:sizes.reduce((a,b)=>a+b,0)/sizes.length,
    min:sizes[0],median:sizes[Math.ceil(sizes.length/2)-1],max:sizes.at(-1),
    zero:crabs.filter(r=>r.d===0).length,missing:crabs.filter(r=>r.d==null).length,
    colours:counts(crabs,colour),variantsBeforeMatching:counts(crabs,variant),local:local.length,legacy:match.length,
    anchors:new Set(crabs.map(r=>r.p.join(','))).size})
  for(const [name,list] of Object.entries(Object.groupBy(crabs,pair))){
    const r=list.find(r=>r.d>0)??list[0]
    console.log('control',name,list.length,counts(list,variant),counts(list,colour),r.id,r.GLOBALID_1,r.p,r.d,variant(r))
  }
  for(const r of active.filter(r=>!crabs.includes(r)))console.log('review',r.id,pair(r),r.p)
  for(const r of match)for(const t of old[r.p.join(',')])
    console.log('legacy',r.id,pair(r),r.d,r.TREE_TYPE,colour(r),t.row,t.variant,t.y,JSON.stringify(data.trees[t.row]))
}
console.log('dependents',readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
  .filter(r=>r.deps.includes('tree-crabapple')).map(r=>r.id))
