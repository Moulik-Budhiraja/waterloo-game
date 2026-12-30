// From source, pass an optional saved response from the directory URL below.
// Keep only identifiers from the directory. A candidate does not establish a lease.
import {readFileSync} from 'node:fs'
import {data,where,interior} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {load} from '../../wishlist.mjs'
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const city=read('tools/things/landmark-register/city.json')
const count=xs=>new Set(xs).size
const query='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Business_Directory/FeatureServer/0/query?where=1%3D1&returnGeometry=false&outFields=ID,COMPANY_NAME,UNIT,STREET_NUMBER,STREET_NAME,PRIMARY_NAICS,SECONDARY_NAICS&f=json'
const response=process.argv[2]?read(process.argv[2]):await (await fetch(query,{signal:AbortSignal.timeout(20000)})).json()
const directory=response.features.map(f=>f.attributes)
if(response.exceededTransferLimit||count(directory.map(r=>r.ID))!==directory.length)throw Error('Recheck pages and IDs')
const candidates=directory.filter(r=>/barber|hair|salon/i.test(r.COMPANY_NAME)).map(r=>r.ID).sort((a,b)=>a-b)
const cities=['Waterloo','Kitchener'].map(name=>{
  const rows=city.rows.filter(r=>r.city===name&&r.tags?.shop==='hairdresser')
  return {name,rows:rows.length,hosts:count(rows.map(r=>r.host)),names:rows.map(r=>r.name)}
})
const rooms=[[2100330008,1],[2100203001,2]].map(([id,level])=>{
  const r=interior(where(id),level)
  const stations=([x,z])=>level===1?Math.abs(Math.abs(x)-2.629)<.001&&z<2.1:x>-.5&&Math.abs(z+15.197)<.001
  const seats=actions(r).filter(a=>a.seat!==undefined).map(a=>r.toRoom([a.x,a.z])).filter(stations)
  const occupied=r.patrons.filter(p=>stations(r.toRoom(p.p))).length
  return {id,level,elevation:r.y,free:seats.length,occupied,pairs:seats.length+occupied}
})
const consumers=load().filter(i=>i.deps.includes('hair-salon-and-barber-interiors')).map(i=>i.id)
console.log(JSON.stringify({shops:data.shops.length,rooms,consumers,landmarkDigest:city.digest,cities,query,directoryRows:directory.length,candidates,count:candidates.length},null,2))
