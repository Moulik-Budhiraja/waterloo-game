// Download the public building outlines and their storey counts.
// node tools/city-source.mjs <cache directory>
import {region,regionKey} from './city-region.mjs'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,readFileSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {point} from './elevation.mjs'
import {winding} from '../src/geo.ts'

const footprints='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3/query'

// In Waterloo the ArcGIS GeoJSON response (outSR=4326) uses a slightly
// different datum transform from the native NAD83 / UTM 17N grids used
// for the imagery, ground and laser returns. Compare the same OBJECTIDs
// with outSR=26917 before fitting wall edges. Across 118 outlines the
// median offsets are 30 cm east and 94–95 cm south, within one grid cell.
function cityPoint([lon,lat]){
  const [x,z]=point(lon,lat)
  return [+(x+.30).toFixed(2),+(z+.945).toFixed(2)]
}

export function buildings(dir,fetch=false){
  if(fetch)mkdirSync(dir,{recursive:true})
  const records=[],seen=new Set()
  for(let i=0;;i++){
    const file=join(dir,'buildings-'+regionKey+'-'+i+'.geojson')
    if(fetch&&!existsSync(file)){
      const query=new URLSearchParams({
        where:'1=1',geometry:region,geometryType:'esriGeometryEnvelope',
        inSR:'4326',outSR:'4326',orderByFields:'OBJECTID ASC',resultOffset:seen.size,
        outFields:'OBJECTID,BLDG_NAME,STATUS,BUILDING_USE,FIRE_STOREYS,CIVIC_ADDR,BUILDING_TYPE,YEAR_BUILT_MPAC,FULL_STOREYS_MPAC,HALF_STOREYS_MPAC',
        resultRecordCount:1000,f:'geojson'
      })
      execFileSync('curl',['-fsSL','--max-time','90','--retry','3',footprints+'?'+query,'-o',file+'.part'])
      renameSync(file+'.part',file)
    }
    const data=JSON.parse(readFileSync(file))
    if(!data.features)throw Error('Invalid footprint response at '+file)
    const before=seen.size
    for(const {properties:t,geometry:g} of data.features){
      if(seen.has(t.OBJECTID))continue
      seen.add(t.OBJECTID)
      if(!g||t.STATUS!=='BUILT')continue
      for(const [outline,...holes] of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
        const path=p=>p.slice(0,-1).map(cityPoint)
        const p=path(outline)
        if(Math.abs(winding(p))>=4)records.push({p,holes:holes.map(path),t})
      }
    }
    if(!data.exceededTransferLimit&&!data.properties?.exceededTransferLimit)break
    if(seen.size===before)throw Error('Footprint pagination stopped at '+file)
  }
  return records
}
if(import.meta.main){
  const rows=buildings(process.argv[2],true)
  console.log(rows.length,'buildings,',rows.filter(r=>r.t.FIRE_STOREYS||r.t.FULL_STOREYS_MPAC).length,'with a storey count')
}
