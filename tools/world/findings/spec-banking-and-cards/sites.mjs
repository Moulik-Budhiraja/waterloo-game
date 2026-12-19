// From source, pass the two saved JSON responses (Overpass then city boundaries)
// or omit arguments to refresh. © OpenStreetMap contributors, ODbL.
import {readFileSync} from 'node:fs'
const query='[out:json][timeout:60];nwr["amenity"~"^(bank|atm)$"](43.34,-80.64,43.54,-80.35);out center;'
const boundaries='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Regional_Municipal_Boundary/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson'
const getter=async (file,url)=>file?JSON.parse(readFileSync(file,'utf8')):(await fetch(url,{signal:AbortSignal.timeout(75000)})).json()
const osm=await getter(process.argv[2],'https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query))
const area=await getter(process.argv[3],boundaries)
if(osm.remark||!osm.elements.length||area.error)throw Error('Incomplete query')
function inside([x,y],ring){
 let yes=false
 for(let i=1;i<ring.length;i++){
  const [a,b]=ring[i-1],[c,d]=ring[i]
  if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))yes=!yes
 }
 return yes
}
const rows=[]
for(const city of ['WATERLOO','KITCHENER']){
 const polygon=area.features.find(f=>f.properties.MUNICIPALITY===city).geometry
 if(polygon.type!=='Polygon')throw Error(city)
 for(const e of osm.elements){
  const {lon,lat}=e.center??e,t=e.tags
  if(!polygon.coordinates.reduce((hit,r)=>hit!==inside([lon,lat],r),false))continue
  rows.push({city,kind:t.amenity,key:e.type+'/'+e.id,currencyXBT:t['currency:XBT']==='yes',atm:t.atm||'unknown'})
 }
}
const people=JSON.parse(readFileSync('public/assets/population.json')).people
const cu=people.filter(p=>Number(p.id.slice(1))%5===0)
console.log(JSON.stringify({query,boundaries,date:osm.osm3s.timestamp_osm_base,attribution:osm.osm3s.copyright,
 counts:Object.fromEntries(['WATERLOO','KITCHENER'].map(c=>{
 const group=rows.filter(r=>r.city===c),banks=group.filter(r=>r.kind==='bank')
 return [c,{banks:banks.length,machines:group.length-banks.length,crypto:group.filter(r=>r.currencyXBT).length,atmYes:banks.filter(b=>b.atm==='yes').length}]})),
 wallets:people.length,cu:cu.length,cuAdults:cu.filter(p=>p.age>=18).length,targets:rows.filter(r=>r.currencyXBT||['node/1666625112','way/150152313'].includes(r.key))},null,2))
