// From source with Node 24. These are candidate counts before the inventory's site review.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {project} from '../../../things/placement-data/geometry.mjs'

const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const old=new Map(trees.map(([x,z],i)=>[[x,z].map(n=>Math.round(100*n)).join(),i]))
const counts=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,g])=>[k,g.length]).sort())
const items=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('consumers',items.filter(i=>i.deps.includes('tree-tulip-tree')).map(i=>i.id))

function get(url){
  const result=JSON.parse(execFileSync('curl',['-fsSL','--max-time','25','--retry','2',url],{maxBuffer:4e6}))
  assert(!result.error&&!result.exceededTransferLimit,'Error or incomplete selection')
  return result
}
for(const [city,url,where] of [
  ['w','https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0',
    "LATIN_NAME LIKE 'Liriodendron%' OR UPPER(COM_NAME) LIKE '%TULIP%'"],
  ['k','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0',
    "SPECIES_LATIN LIKE 'Liriodendron%' OR UPPER(SPECIES_NAME) LIKE '%TULIP%' OR SPECIES_GENUS='Liriodendron'"]
]){
  const w=city==='w'
  const query=params=>get(url+'/query?'+new URLSearchParams({where,...params,f:'json'}))
  const stamp=()=>get(url+'?f=json').editingInfo.dataLastEditDate
  const date=stamp()
  const {features,spatialReference}=query({outFields:'*',returnGeometry:'true'})
  assert.equal(features.length,query({returnCountOnly:'true'}).count)
  assert.equal(new Set(features.map(f=>f.attributes.OBJECTID)).size,features.length)
  assert.equal(spatialReference.wkid,w?4326:26917)
  const rows=features.map(({attributes:a,geometry:g})=>{
    const latin=w?a.LATIN_NAME:a.SPECIES_LATIN,common=w?a.COM_NAME:a.SPECIES_NAME
    const column=latin===(w?'Liriodendron tulipifera Columnar':"Liriodendron tulipifera 'Fastigiata'")
    assert(column||latin==='Liriodendron tulipifera','Review '+a.OBJECTID+' '+latin)
    assert.equal(common,w?(column?'Tulip tree, Columnar':'Tulip tree'):(column?'Columnar Tulip Tree':'Tulip Tree'))
    if(!w)assert.equal(a.SPECIES_GENUS,'Liriodendron')
    const id=w?'w-'+a.ASSET_ID:'k-'+a.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
    const p=project([g.x,g.y],'EPSG:'+spatialReference.wkid)
    return {id,form:column?'narrow':'ordinary',status:a.STATUS,p,index:old.get(p.join()),
      d:w?a.DBH_CM:a.MAP_DBH_CM,location:w?a.TREE_TYPE:a.LOCATION,variant:hash(id,'variant')<2**31?'A':'B'}
  })
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
  const live=rows.filter(r=>r.status===(w?'Existing':'ACTIVE'))
  const local=live.filter(r=>insideWorld(...r.p.map(n=>n/100)))
  const usable=live.filter(r=>r.d>0&&r.d<=250).map(r=>r.d)
  console.log(city,new Date(date).toISOString(),rows.length,counts(rows,r=>r.form+' '+r.status))
  console.log('standing',live.length,counts(live,r=>r.location),counts(live,r=>r.form+' '+r.variant))
  console.log('sizes',usable.length,Math.min(...usable),Math.max(...usable),counts(live.filter(r=>!(r.d>0&&r.d<=250)),r=>r.d))
  console.log('inside',local.length,'exact',local.filter(r=>r.index!==undefined).length)
  for(const r of live.filter(r=>local.includes(r)||r.d>250||(!w&&r.form==='narrow')))
    console.log(r.id,r.p,r.d,r.index,trees[r.index])
  if(!w){
    const planned="STATUS='PLANNED PLANTING'"
    const stats=query({where:planned,groupByFieldsForStatistics:'SPECIES_LATIN',returnGeometry:'false',
      outStatistics:JSON.stringify([{statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'n'}])})
    const groups=stats.features.map(f=>f.attributes).sort((a,b)=>b.n-a.n)
    const total=groups.reduce((n,r)=>n+r.n,0)
    assert.equal(total,query({where:planned,returnCountOnly:'true'}).count)
    console.log('planned',total,groups.slice(0,6))
  }
  assert.equal(stamp(),date)
}
