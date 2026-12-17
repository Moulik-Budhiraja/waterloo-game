// Rebuild the overview from City of Waterloo Open Data. The game uses the
// same equirectangular frame in tools/elevation.mjs.
import {writeFileSync} from 'node:fs'
const base='https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/'
async function read(layer){
 const rows=[]
 for(;;){
  const params=new URLSearchParams({f:'geojson',outSR:4326,where:'1=1',outFields:'*',resultOffset:rows.length,resultRecordCount:1000,orderByFields:'OBJECTID ASC',geometryPrecision:5,maxAllowableOffset:.00009})
  const response=await fetch(base+layer+'/FeatureServer/0/query?'+params)
  const {features,properties}=await response.json()
  rows.push(...features)
  if(!properties?.exceededTransferLimit)break
 }
 const point=([lon,lat])=>[Math.round((lon+80.542)*80920),Math.round((43.47-lat)*111110)]
 return rows.flatMap(({geometry:g,properties:a})=>{
  const parts=g.type==='Polygon'?[g.coordinates[0]]:g.type==='MultiPolygon'?g.coordinates.map(p=>p[0]):g.type==='LineString'?[g.coordinates]:g.coordinates
  return parts.map(p=>({p:p.map(point),a}))
 })
}
const [city,parks,roads,districts]=await Promise.all(['CityBoundary','Parks','Roads','DistrictPlans'].map(read))
const data={city:city[0].p,parks:parks.map(r=>r.p),roads:[false,true].map(main=>roads.filter(({a})=>a.STATUS_PHYSICAL==='BUILT'&&(/Arterial|Collector|Highway|Express/i.test(a.CARTO_CLASS)||a.MAIN_ROAD==='Y')===main).map(r=>r.p)),districts:districts.map(({a,p})=>({name:a.DISTNAME,p}))}
writeFileSync(new URL('web/waterloo.json',import.meta.url),JSON.stringify(data))
