// Run from source with Node. Separate city records from design assumptions.
import {readFileSync} from 'node:fs'
import {point} from '../../../elevation.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
const list=load()
console.log('consumers',list.filter(row=>row.deps.includes('sport-swimming-lanes')).map(row=>row.id))
console.log('rooms',JSON.parse(readFileSync('public/assets/campus.json')).blocks.filter(b=>['PAC','WMRC'].includes(b.ref)).map(b=>b.ref))
const lanes=[6,8,4,5,6,8,6,3,4,8,5,5,5,0]
console.log('design',lanes.length,lanes.reduce((a,b)=>a+b,0),lanes.filter(Boolean).length)
const q=new URLSearchParams({where:'1=1',outFields:'*',outSR:'4326',f:'geojson'})
const data=await (await fetch('https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Pools_and_Splash_Pads/FeatureServer/0/query?'+q)).json()
if(!data.features||data.exceededTransferLimit||data.properties?.exceededTransferLimit)throw Error('incomplete dataset')
const rows=data.features.filter(r=>r.properties.LANDMARK.includes('SWIMMING POOL'))
console.log('city features',data.features.length,'swimming',rows.length)
for(const row of rows){
 const [x,z]=point(...row.geometry.coordinates)
 console.log(row.properties.LANDMARKID,row.properties.LANDMARK,x,z,insideWorld(x,z))
}
const {length,waterRide}=await import('../../../../src/city-wmrc-slide.ts')
const ride=waterRide({world:(x,z)=>[x,z],y:0,yaw:0})
console.log('Swimplex',length,ride.duration,ride.sample(ride.duration))
const {interior,where,phys}=await import('../../../../tests/world.mjs')
for(const [ref,u,v] of [['PAC',39.116,-1.531],['WMRC',68.827,52.24]]){
 const room=interior(where(ref),1)
 const [x,z]=room.world(u,v)
 console.log(ref,x,z,room.barriers.blocked(x,room.y+.14,z,.29,1.32),phys.swimmable(x,z))
}
