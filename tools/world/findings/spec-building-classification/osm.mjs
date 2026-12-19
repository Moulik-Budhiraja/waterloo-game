// Query a single Ontario municipality by its boundary identity.
const areas={Waterloo:3602062154,Kitchener:3602062153}
const city=process.argv[2]
if(!Object.hasOwn(areas,city))throw Error('Specify Waterloo or Kitchener')
const query='[out:json][timeout:100];area('+areas[city]+')->.a;.a out tags;wr["building"](area.a);out count;wr["building"="yes"](area.a);out count;'
const r=await fetch('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query),{
 headers:{'User-Agent':'WaterlooWalk-DataCheck/1.0 (https://world.moulik.dev)'},signal:AbortSignal.timeout(110000)})
if(!r.ok)throw Error('Overpass HTTP '+r.status)
const {osm3s,elements,remark}=await r.json()
const [area,all,yes]=elements
if(remark||elements.length!==3||area.id!==areas[city]||area.tags.name!==city||all.type!=='count'||yes.type!=='count')throw Error(remark||'Unexpected area or incomplete result')
console.log(city,area.id,osm3s.timestamp_osm_base,all.tags,yes.tags)
