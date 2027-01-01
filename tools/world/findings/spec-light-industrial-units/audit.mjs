// From synchronized source. Optional argument is a directory of frozen responses.
import {readFileSync} from 'node:fs'
import {inRing} from '../../../../src/geo.ts'
import assert from 'node:assert/strict'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=f=>parse(readFileSync(f))
async function get(name,url){
 if(process.argv[2])return read(process.argv[2]+'/'+name+'.json')
 const response=await fetch(url,{signal:AbortSignal.timeout(60000)})
 if(!response.ok)throw Error(String(response.status))
 const data=await response.json()
 if(data.error||data.remark||data.exceededTransferLimit)throw Error('Incomplete response for '+name)
 return data
}
const root='public/assets/things/building-classification/placements/footprints/'
const manifest=read(root+'manifest.json')
const rows=new Map()
for(const c of manifest.cells)for(const r of read(root+c.file).rows){
 if(rows.has(r.id))assert.deepEqual(rows.get(r.id),r)
 rows.set(r.id,r)
}
const campus=read('public/assets/campus.json')
console.log('Classification',manifest.revision,'unique',rows.size,'blocks',campus.blocks.length)
const parks=await get('parks','https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Business_Park/FeatureServer/0/query?where=1%3D1&outFields=BUSINESSPARKID,BUSINESS_PARK&returnGeometry=true&outSR=4326&f=geojson')
for(const [city,id] of [['Waterloo',2062154],['Kitchener',2062153]]){
 const local=[...rows.values()].filter(r=>r.city===city),industry=local.filter(r=>r.attributes.type==='industrial')
 console.log(city,local.length,'industrial',industry.length)
 for(const r of industry){
  const a=r.attributes,b=campus.blocks.find(b=>b.id===a.legacy)
  console.log(a.legacy,a.condition,a.businessUnits,a.storeys,a.basis.storeys.confidence,b?.levels,b?.name)
 }
 const q='[out:json][timeout:45];area(360'+id+')->.c;wr(area.c)["building"="industrial"];out tags center;'
 const osm=await get(city,'https://overpass.openstreetmap.fr/api/interpreter?'+new URLSearchParams({data:q}))
 const all=osm.elements
 console.log('© OpenStreetMap contributors, ODbL',osm.osm3s.timestamp_osm_base,city,all.length,
   'one level',all.filter(r=>r.tags['building:levels']==='1').length,
   'unknown levels',all.filter(r=>!r.tags['building:levels']).length)
 if(city==='Kitchener')for(const {properties,geometry} of parks.features){
  assert.equal(geometry.type,'Polygon')
  const [outer,...holes]=geometry.coordinates
  console.log(properties.BUSINESS_PARK,all.filter(({center:{lon,lat}})=>
   inRing(lon,lat,outer)&&!holes.some(h=>inRing(lon,lat,h))).length)
 }
}
const args=new URLSearchParams({where:"SUBCATEGORY='INDUSTRIAL'",outFields:'BUILDINGID,CATEGORY,STATUS,STORIES,UNITS',outSR:'4326',returnGeometry:'true',f:'geojson'})
const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0/query?'+args
const outlines=await get('outlines',url)
const sites=outlines.features.map(({properties:p,geometry:g})=>{
 const ring=g.type==='Polygon'?g.coordinates[0]:g.coordinates.flat(1).flat(1)
 const axes=[0,1].map(i=>ring.map(pt=>pt[i]))
 return {...p,point:axes.map(v=>(Math.min(...v)+Math.max(...v))/2)}
})
const stats=rs=>[rs.length,rs.filter(r=>r.STORIES===1).length,rs.filter(r=>r.STORIES===1&&r.UNITS>=2).length]
console.log('Kitchener by subcategory, total, one storey, one with multiple units',stats(sites))
console.log('Distinct IDs',new Set(sites.map(s=>s.BUILDINGID)).size,'statuses',Array.from(new Set(sites.map(s=>s.STATUS))))
for(const {properties,geometry} of parks.features){
 const [outer,...holes]=geometry.coordinates
 console.log(properties.BUSINESS_PARK,stats(sites.filter(({point:[x,z]})=>inRing(x,z,outer)&&!holes.some(h=>inRing(x,z,h)))))
}
const active=sites.filter(r=>r.STATUS==='ACTIVE')
console.log('Active',stats(active),'multi-unit',active.filter(r=>r.STORIES===1&&r.UNITS>=2).map(r=>[r.BUILDINGID,r.UNITS]))
const waterloo=new URLSearchParams({where:"BUILDING_TYPE='Commercial or Employment Zoning'",outFields:'OBJECTID,STATUS,CIVIC_ADDR,FIRE_STOREYS,FULL_STOREYS_MPAC,UPDATE_DATE',returnGeometry:'false',f:'json'})
const employment=(await get('employment','https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3/query?'+waterloo)).features.map(r=>r.attributes)
console.log('Waterloo employment category, fire count present, MPAC full count present',employment.length,employment.filter(r=>r.FIRE_STOREYS!=null).length,employment.filter(r=>r.FULL_STOREYS_MPAC!=null).length)
const addresses=new URLSearchParams({where:"BUILDINGID=2148872 OR UPPER(LOCATION) LIKE '%TRILLIUM%'",outFields:'BUILDINGID,LOCATION,STORIES,STATUS,UNITS,SUBCATEGORY',returnGeometry:'false',f:'json'})
const records=await get('trillium','https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0/query?'+addresses)
for(const {attributes:a} of records.features.filter(f=>/^(35 |250 )/.test(f.attributes.LOCATION))){
 const row=outlines.features.find(f=>f.properties.BUILDINGID===a.BUILDINGID)
 console.log(a.LOCATION,a.BUILDINGID,a.STATUS,a.SUBCATEGORY,a.STORIES,a.UNITS,row?.geometry.coordinates[0].length??'outside industrial query')
}
