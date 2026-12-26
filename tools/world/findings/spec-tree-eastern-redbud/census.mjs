// Adapted from the tree-tree-lilac survey. Run in Node 24 from source with a fresh sibling cache, then repeat with --offline.
import {project} from '../../../things/placement-data/geometry.mjs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readdirSync,readFileSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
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
  const where="UPPER("+latin+") LIKE '%CERCIS%' OR UPPER("+common+") LIKE '%REDBUD%' OR UPPER("+common+") LIKE '%RED BUD%'"
  const fields=w?'ASSET_ID,DBH_CM,TREE_TYPE':'TREEID,GLOBALID_1,MAP_DBH_CM,LOCATION,MAP_CATEGORY'
  const rows=[]
  const n=query('count',where,{returnCountOnly:true}).count
  for(;;){
    const page=query(rows.length,where,{outFields:[latin,common,'OBJECTID','STATUS',fields].join(','),returnGeometry:true,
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
  assert.deepEqual(rows.map(r=>r.OBJECTID),query('ids',where,{returnIdsOnly:true}).objectIds.sort((a,b)=>a-b))
  assert.equal(stamp('after'),edit)
  return rows
}

const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
const coord=(x,z)=>[Math.round(x*100),Math.round(z*100)].join(',')
const old=Object.groupBy([...woods.grid.cells.values()].flat(),r=>coord(r.x,r.z))
const counts=(rows,f)=>Object.entries(Object.groupBy(rows,f)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1])
const pair=r=>[r.latin,r.common].join(' | ')
const variant=r=>hash(r.ASSET_ID!=null?'w-'+r.ASSET_ID:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,''),'variant')<2**31?'A':'B'
for(const city of ['w','k']){
  const rows=read(city)
  const active=rows.filter(r=>r.STATUS===(city==='w'?'Existing':'ACTIVE'))
  console.log('name audit',counts(rows,r=>r.STATUS+' | '+pair(r)))
  const group=active.filter(r=>r.latin?.toLowerCase()==='cercis canadensis'&&r.common==='Eastern Redbud')
  const local=group.filter(r=>insideWorld(...r.p.map(n=>n/100)))
  const match=local.filter(r=>old[r.p.join(',')])
  console.log('unmatched local',local.filter(r=>!old[r.p.join(',')]).map(r=>[r.id,r.p]))
  console.log('variants if matches approved',counts(group,r=>{
    const matches=old[r.p.join(',')]
    return match.includes(r)&&matches.length===1?(matches[0].variant?'B':'A'):variant(r)
  }))
  const sizes=group.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
  const anchors=Object.groupBy(group,r=>r.p.join(','))
  console.log({city,all:rows.length,total:group.length,locations:counts(group,r=>r.TREE_TYPE??r.LOCATION),positive:sizes.length,
    min:sizes[0],median:sizes[Math.ceil(sizes.length/2)-1],max:sizes.at(-1),missing:group.length-sizes.length,
    variantsBeforeMatching:counts(group,variant),local:local.length,legacy:match.length,
    sharedAmongRedbuds:group.filter(r=>anchors[r.p.join(',')].length>1).map(r=>r.id)})
  for(const r of match)for(const t of old[r.p.join(',')])
    console.log('legacy',r.id,r.d,r.TREE_TYPE,t.row,t.variant,t.y,JSON.stringify(data.trees[t.row]))
  console.log('diameters',counts(group,r=>r.d))
  if(city==='k')for(const status of ['ACTIVE','PLANNED PLANTING','REMOVED']){
    const r=rows.find(r=>r.STATUS===status&&(status!=='ACTIVE'||r.d>0))
    if(r)console.log(status,r.id,r.GLOBALID_1,r.p,r.d,r.LOCATION,r.MAP_CATEGORY,variant(r))
  }
}
console.log('dependents',readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
  .filter(r=>r.deps.includes('tree-eastern-redbud')).map(r=>r.id))
