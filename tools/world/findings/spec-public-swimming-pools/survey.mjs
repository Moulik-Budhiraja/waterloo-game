// Run from source. Compare the City's pool points with its newer pool directory.
import {readFileSync} from 'node:fs'
import {point} from '../../../elevation.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const base='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'
async function query(layer,where){
 const q=new URLSearchParams({where,outFields:'*',outSR:'4326',f:'geojson'})
 const data=await (await fetch(base+layer+'/FeatureServer/0/query?'+q)).json()
 if(!data.features||data.exceededTransferLimit||data.properties?.exceededTransferLimit)throw Error(layer)
 return data.features
}
const pools=await query('Pools_and_Splash_Pads','1=1')
const poolRows=pools.filter(r=>r.properties.LANDMARK.includes('SWIMMING POOL'))
const indoor=poolRows.filter(r=>[207,289,213,204].includes(r.properties.LANDMARKID))
console.log('points',pools.length,'swimming',poolRows.length,'directory matches',indoor.length)
const addresses=await query('Addresses',"(CIVIC_NO=1664 AND STREET LIKE 'HURON%') OR (CIVIC_NO=333 AND STREET LIKE 'CARWOOD%')")
const stork=read('tools/things/landmark-register/city.json').rows.find(r=>r.host==='way/159119114'&&r.name==='Stork Family YMCA')
const ring=stork.geometry.coordinates[0].slice(0,-1)
const centre=[0,1].map(i=>ring.reduce((sum,p)=>sum+p[i],0)/ring.length)
const sites=[...indoor,...addresses].map(r=>[r.properties.LANDMARK||r.properties.STREET,...point(...r.geometry.coordinates)])
sites.push([stork.name,...point(...centre)])
for(const [name,x,z] of sites)console.log(name,x,z,insideWorld(x,z))
const campus=read('public/assets/campus.json')
console.log('mapped',campus.blocks.filter(b=>['PAC','WMRC'].includes(b.ref)).map(b=>b.ref))
console.log('direct',load().filter(i=>i.deps.includes('public-swimming-pools')).map(i=>i.id))
// Coverage assertions on the specified layouts, separate from the GIS observations.
// Columns are basins, lanes, boards and towers, in spec order.
const layouts=[[2,6,2,0],[5,8,4,1],[1,4,0,0],[2,5,1,0],[1,6,1,0],
 [2,8,0,0],[2,6,1,0],[2,3,0,0],[1,4,0,0]]
const [basins,lanes,boards,towers]=layouts.reduce((a,row)=>row.map((v,i)=>a[i]+v),[0,0,0,0])
console.log('authored totals',{halls:layouts.length,basins,lanes,runs:lanes+layouts.length,boards,towers})
const {interior,where,phys}=await import('../../../../tests/world.mjs')
for(const [ref,x,z,w,d] of [['PAC',39.116,-1.531,22.86,12.54],['WMRC',68.827,52.24,20.202,21.324]]){
 const room=interior(where(ref),1)
 const edges=[[x-w/2,z],[x+w/2,z],[x,z-d/2],[x,z+d/2]]
 const blocked=edges.filter(([u,v])=>{
  const [east,south]=room.world(u,v)
  return room.barriers.blocked(east,room.y+.14,south,.29,1.32)
 })
 console.log(ref,'blocked edges',blocked.length,'swimmable',phys.swimmable(...room.world(x,z)))
}
