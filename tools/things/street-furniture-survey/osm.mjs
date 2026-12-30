import {controls} from './controls.mjs'
import {cacheFile,request} from './acquire.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'

export const filters={
  'highway=street_lamp':'light-supports','highway=stop':'regulatory-signs','amenity=bench':'benches',
  'highway=bus_stop':'bus-stop-signs','amenity=waste_basket':'waste-bins','power=pole':'utility-poles-and-wires',
  'amenity=bicycle_parking':'bike-racks','emergency=fire_hydrant':'fire-hydrants','man_made=manhole':'manhole-covers',
  'leisure=playground':'playground-equipment','tourism=artwork':'public-art','traffic_sign':'regulatory-signs',
  'highway=traffic_signals':'traffic-signals','traffic_calming':'traffic-calming','public_transport=platform':'bus-stop-signs',
  'amenity=post_box':'mailboxes-and-parcel-lockers','amenity=parcel_locker':'mailboxes-and-parcel-lockers',
  'amenity=public_bookcase':'little-free-libraries','amenity=drinking_water':'drinking-fountains-and-bottle-fillers',
  'leisure=picnic_table':'picnic-tables-and-firepits','leisure=firepit':'picnic-tables-and-firepits',
  'leisure=fitness_station':'outdoor-fitness-equipment','emergency=phone':'emergency-help-phones',
  'barrier=bollard':'bollards','man_made=flagpole':'flagpoles','barrier=guard_rail':'guide-rails-and-median-barriers',
  'barrier=handrail':'railings-and-handrails','barrier=jersey_barrier':'guide-rails-and-median-barriers',
  'power=transformer':'pad-mounted-transformers','man_made=street_cabinet':'utility-cabinets-and-pedestals',
  'man_made=surveillance':'security-cameras','man_made=communications_tower':'telecom-towers',
  'amenity=waste_disposal':'dumpsters-and-donation-bins','leisure=ice_rink':'outdoor-rink-fixtures',
  'leisure=pitch':'park-sports-fixtures','advertising=billboard':'billboards-and-transit-ads',
  'amenity=dog_toilet':'dog-waste-stations','memorial=plaque':'heritage-plaques-and-markers',
  'barrier=planter':'planters-and-hanging-baskets','shelter_type=picnic_shelter':'park-pavilions-and-gazebos',
  'fence_type=chain_link':'chain-link-fences','fence_type=railing':'railings-and-handrails',
  'barrier=noise_barrier':'noise-walls','information=guidepost':'park-and-trail-signs'
}
export const purposes=tags=>Object.keys(filters).filter(k=>{
  const [key,value]=k.split('=')
  return Object.hasOwn(tags,key)&&(!value||tags[key]===value)
})
export const typed=e=>e.type+'/'+e.id
const areas={W:3602062154,K:3602062153}
export function query(area,network){
  const match=network?'way[highway](area.a);':'('+Object.keys(filters).map(f=>'nwr['+f+'](area.a);').join('')+');'
  return '[out:json][timeout:120];area('+areas[area]+')->.a;.a out ids;'+match+'out count;out meta geom;'
}

export function extract(data,area,network){
  const [boundary,stats,...elements]=data.elements
  check(!data.remark&&boundary?.id===areas[area]&&stats?.type==='count','OSM incomplete area')
  const seen=new Set()
  const totals={nodes:0,ways:0,relations:0}
  for(const e of elements){
    check(!seen.has(typed(e))&&Number.isInteger(e.version)&&Number.isFinite(Date.parse(e.timestamp)),'OSM identity '+typed(e))
    seen.add(typed(e))
    totals[e.type+'s']++
    check(network?e.type==='way'&&e.tags.highway:purposes(e.tags).length,'unmatched '+typed(e))
    // Strip contributor metadata, contact fields and the redundant bounding box.
    for(const key of ['user','uid','changeset','bounds'])delete e[key]
    for(const key in e.tags)if(/contact|phone|email|^operator:|^addr:|^website|^description|^note/.test(key)||
      network&&!['highway','name','ref','bridge','tunnel','layer','level','access','oneway'].includes(key))delete e.tags[key]
  }
  check(elements.length===Number(stats.tags.total)&&Object.keys(totals).every(k=>totals[k]===Number(stats.tags[k])),'OSM count')
  return {query:query(area,network),url:controls.osm.url,retrieved:new Date().toISOString().slice(0,10),
    ...data.osm3s,totals,elements}
}
export async function maps(dir,signal,url=controls.osm.url){
  for(const network of [false,true])for(const area of Object.keys(areas)){
    const name=(network?'ways-':'osm-')+area
    try{
      const {totals}=await cacheFile(dir,name,async()=>{
        const data=await request(url,{data:query(area,network)},signal)
        return {...extract(data,area,network),url}
      })
      console.log(name,totals)
    }catch(error){console.error(name,error.message)}
  }
}
