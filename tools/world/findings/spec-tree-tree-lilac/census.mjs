// Run in Node 24 from source with a fresh sibling cache, then repeat with --offline.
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
  const where="UPPER("+latin+") LIKE 'SYRINGA%' OR UPPER("+common+") LIKE '%LILAC%' OR UPPER("+common+") LIKE '%IVORY SILK%'"
  const fields=w?'ASSET_ID,DBH_CM,TREE_TYPE':'TREEID,GLOBALID_1,MAP_DBH_CM,STREET,PRUNING_BLOCK,LOCATION,OVERHEAD_HYDRO,MAP_CATEGORY'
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
  if(!w){
    const street="STATUS='ACTIVE' AND LOCATION='BOULEVARD'"
    for(const [index,filter] of [street,street+" AND MAP_CATEGORY='Small Tree'",
      street+" AND OVERHEAD_HYDRO IN ('Single phase','Three phase','House service')"].entries()){
      const result=query('rank'+index,filter,{returnGeometry:false,groupByFieldsForStatistics:latin+','+common,
        outStatistics:JSON.stringify([{statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'n'}])})
      assert(!result.exceededTransferLimit)
      const list=result.features.map(({attributes:a})=>[a[latin],a[common],a.n]).sort((a,b)=>b[2]-a[2])
      const total=query('total'+index,filter,{returnCountOnly:true}).count
      assert.equal(list.reduce((sum,r)=>sum+r[2],0),total)
      console.log(filter,total,list.slice(0,3))
    }
  }
  assert.equal(stamp('after'),edit)
  return rows
}

const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
const coord=(x,z)=>[Math.round(x*100),Math.round(z*100)].join(',')
const old=Object.groupBy([...woods.grid.cells.values()].flat(),r=>coord(r.x,r.z))
const counts=(rows,f)=>Object.entries(Object.groupBy(rows,f)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1])
const pair=r=>[r.latin,r.common].join(' | ')
const wire=r=>['Single phase','Three phase','House service'].includes(r.OVERHEAD_HYDRO)
const variant=r=>hash(r.ASSET_ID!=null?'w-'+r.ASSET_ID:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,''),'variant')<2**31?'A':'B'
for(const city of ['w','k']){
  const rows=read(city)
  const active=rows.filter(r=>r.STATUS===(city==='w'?'Existing':'ACTIVE'))
  console.log('name audit',counts(rows,r=>r.STATUS+' | '+pair(r)))
  const name=city==='w'?'Syringa reticulata | Lilac, Ivory Silk':"Syringa reticulata 'Ivory Silk' | Ivory Silk"
  const group=active.filter(r=>pair(r)===name)
  const local=group.filter(r=>insideWorld(...r.p.map(n=>n/100)))
  const match=local.filter(r=>old[r.p.join(',')])
  const sizes=group.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
  const anchors=Object.groupBy(group,r=>r.p.join(','))
  console.log({city,total:group.length,locations:counts(group,r=>r.TREE_TYPE??r.LOCATION),positive:sizes.length,
    min:sizes[0],median:sizes[Math.ceil(sizes.length/2)-1],max:sizes.at(-1),missing:group.length-sizes.length,
    variantsBeforeMatching:counts(group,variant),local:local.length,legacy:match.length,
    sharedAmongLilacs:group.filter(r=>anchors[r.p.join(',')].length>1).map(r=>r.id)})
  for(const r of match)for(const t of old[r.p.join(',')])
    console.log('legacy',r.id,r.d,r.TREE_TYPE,t.row,t.variant,t.y,JSON.stringify(data.trees[t.row]))
  if(city==='w')continue
  const street=group.filter(r=>r.LOCATION==='BOULEVARD')
  console.log('categories',counts(street,r=>r.MAP_CATEGORY),'with wires',street.filter(wire).length)
  for(const selection of [group,street])console.log('hydro',selection.length,counts(selection,r=>r.OVERHEAD_HYDRO))
  for(const [type] of counts(group,r=>r.OVERHEAD_HYDRO)){
    const r=group.find(r=>r.LOCATION==='BOULEVARD'&&String(r.OVERHEAD_HYDRO)===type&&r.d>0)
    if(r)console.log('control',type,r.id,r.GLOBALID_1,r.p,r.d,r.STREET,r.PRUNING_BLOCK,variant(r))
  }
}
console.log('dependents',readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
  .filter(r=>r.deps.includes('tree-tree-lilac')).map(r=>r.id))
