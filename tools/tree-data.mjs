// City of Waterloo Street Tree Inventory, ArcGIS item 2447415303e74bb9acdf0f43c2236b72.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {region} from './city-region.mjs'
import {join} from 'node:path'

const dir=process.argv[2]
if(!dir)throw Error('Specify the survey cache')
const host='https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Street_Tree_Inventory/FeatureServer/0/query?'
const geometry=new URLSearchParams({
  geometryType:'esriGeometryEnvelope',geometry:region,
  inSR:'4326',outSR:'4326',spatialRel:'esriSpatialRelIntersects',
  outFields:'OBJECTID,COM_NAME,LATIN_NAME,TREE_TYPE,STATUS,DBH_CM',returnGeometry:'true',
  orderByFields:'OBJECTID',resultRecordCount:'1000',f:'geojson'
})
const get=url=>JSON.parse(execFileSync('curl',['-fsSL','--retry','3','--max-time','120',url],{maxBuffer:12e6}))
const known=new Set,features=[]
for(;;){
  geometry.set('resultOffset',String(features.length))
  const data=get(host+geometry)
  if(data.error||!data.features)throw Error(JSON.stringify(data).slice(0,300))
  for(const t of data.features){
    const id=t.properties.OBJECTID
    if(known.has(id))throw Error('Unstable page order')
    features.push(t);known.add(id)
  }
  console.log(features.length)
  if(!data.properties?.exceededTransferLimit)break
  if(!data.features.length)throw Error('Incomplete page')
}
const check=new URLSearchParams(geometry)
for(const k of ['orderByFields','resultOffset','resultRecordCount','outFields'])check.delete(k)
check.set('f','json');check.set('returnCountOnly','true')
const total=get(host+check).count
if(total!==features.length)throw Error('Expected '+total+' trees')
console.log(Object.fromEntries(Object.entries(Object.groupBy(features,q=>q.properties.STATUS)).map(([k,g])=>[k,g.length])))
writeFileSync(join(dir,'Street_Tree_Inventory.geojson'),JSON.stringify({type:'FeatureCollection',features}))

