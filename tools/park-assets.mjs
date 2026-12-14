// Compare the game to the City of Waterloo's public inventory. It has
// positions and model descriptions for many objects absent from OSM.
// Run with --live to read the latest positions from the municipality.
import {parkLamps} from '../src/park-light-plan.ts'
import {median,medianLights} from '../src/park-plan.ts'

export const source='https://maps.waterloo.ca/arcgis/rest/services/VertiGISApps/Parks_Inspections/MapServer'
const centreLights=[14,13,12,11,10,8,7,6,5,4,3,2,1,111,110,118,117,116,115,114,113,112,89,87,86]
const round=x=>Math.round(x*1000)/1000
const world=([lon,lat])=>[(lon+80.542)*80920,(43.47-lat)*111110]

export async function cityAssets(layer){
  const params=new URLSearchParams({
    f:'geojson',outSR:'4326',inSR:'4326',where:'1=1',geometryType:'esriGeometryEnvelope',
    spatialRel:'esriSpatialRelIntersects',geometry:'-80.559,43.457,-80.523,43.4815',
    outFields:'OBJECTID,PARK_NAME,ASSET_LVL2,ASSET_NAME,DESC_MODEL'
  })
  const result=await fetch(source+'/'+layer+'/query?'+params,{signal:AbortSignal.timeout(30000)})
  if(!result.ok)throw Error('City fixtures '+result.status)
  const data=await result.json()
  if(!data.features||data.exceededTransferLimit)throw Error('Missing or incomplete city fixtures')
  return new Map(data.features.filter(f=>f.geometry&&/waterloo park/i.test(f.properties.PARK_NAME))
    .map(({geometry,properties:q})=>[q.OBJECTID,{p:world(geometry.coordinates),kind:q.ASSET_LVL2,description:q.DESC_MODEL}]))
}
export const mappedLights=[
  ...parkLamps,...medianLights.map((u,i)=>[centreLights[i],...median(u)])
]

export function compare(rows,source){
  const offsets=[],missing=[]
  for(const [id,x,z] of rows){
    const q=source.get(id)
    if(!q)missing.push(id)
    else offsets.push([id,round(Math.hypot(q.p[0]-x,q.p[1]-z))])
  }
  offsets.sort((a,b)=>a[1]-b[1])
  const quantile=q=>offsets[Math.floor((offsets.length-1)*q)]?.[1]
  return {samples:offsets.length,missing,median:quantile(.5),p95:quantile(.95),
    worst:offsets.slice(-5).reverse().map(([id,metres])=>({id,metres}))}
}

if(import.meta.main){
  const count=mappedLights.length
  if(new Set(mappedLights.map(([id])=>id)).size!==count)throw Error('Duplicate park light')
  const lights=process.argv.includes('--live')?compare(mappedLights,await cityAssets(4)):undefined
  console.log(JSON.stringify({source,count,lights},null,2))
  if(lights&&(lights.missing.length||lights.median>.65||lights.p95>1.68||lights.worst[0].metres>3.41))
    process.exitCode=1
}
