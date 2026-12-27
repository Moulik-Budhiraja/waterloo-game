// Public map observations by municipal boundary. Run once for a new snapshot.
import {writeFileSync} from 'node:fs'
const source='https://overpass-api.de/api/interpreter'
const areas={Waterloo:3602062154,Kitchener:3602062153}
const query=Object.values(areas).reduce((q,id)=>q+'area('+id+')->.a;.a out ids;(nwr[amenity~"^(dentist|doctors|clinic|veterinary)$"](area.a);nwr[healthcare~"^(dentist|doctor|clinic|physiotherapist|veterinary|medical_imaging|rehabilitation)$"](area.a););out count;out center;','[out:json][timeout:90];')
const response=await fetch(source+'?data='+encodeURIComponent(query),{headers:{'User-Agent':'WaterlooWalk-clinic-survey/1.0 (https://github.com/Moulik-Budhiraja/waterloo-game)',Accept:'application/json'},signal:AbortSignal.timeout(110000)})
if(!response.ok) throw Error(String(response.status))
const data=await response.json()
if(data.remark)throw Error(data.remark)
const rows={}
for(const [city,id] of Object.entries(areas)){
 const area=data.elements.shift(), count=data.elements.shift()
 if(area.id!==id||count.type!=='count')throw Error(city)
 const n=Number(count.tags.total)
 const entries=data.elements.splice(0,n)
 if(entries.length!==n||entries.some(e=>!e.tags))throw Error('Missing '+city)
 rows[city]=entries.map(({type,id,lat,lon,center,tags:t})=>[type+'/'+id,lat??center?.lat,lon??center?.lon,t.amenity,t.healthcare,t.name])
 console.log(city,n)
}
if(data.elements.length)throw Error('Unexpected rows')
writeFileSync(process.argv[2],JSON.stringify({source,query,...data.osm3s,rows},null,1)+'\n')
