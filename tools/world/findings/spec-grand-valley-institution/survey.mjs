// Run with Node 24 from source. Read only the active register and public map.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {CENTER,edgeRadius,insideWorld} from '../../../../src/geo.ts'

const read=file=>JSON.parse(readFileSync(file,'utf8'))
const item='grand-valley-institution'
const root='public/assets/things/landmark-register/'
const {revision,cells}=read(root+'placements/sites/manifest.json')
const {records}=read(root+revision+'.json')
const places=records.filter(p=>p.mentions.some(m=>m.item===item))
const parts=new Map(places.flatMap(p=>p.parts.map(part=>[part.id,part])))
const blocks=read('public/assets/campus.json').blocks
const joined=blocks.filter(b=>[...parts.values()].some(p=>b.id===p.way||b.id===p.block)||/grand valley institution/i.test(b.name??''))
const copies=cells.flatMap(({file})=>read(root+'placements/sites/'+file).rows.filter(row=>parts.has(row.id)))
const geometry=new Set(copies.map(row=>JSON.stringify(row.geometry)))
// Packed coordinates use centimetres. Test only aggregate fit. No site plan is exported.
function fitsSquare(shape){
  if(shape?.type!=='Polygon'||shape.coordinates.length!==1)return false
  const path=shape.coordinates[0]
  const edges=path.map(([x,z],i)=>[x,z,...path[(i+1)%path.length]])
  let sx=0,sz=0,total=0
  for(const [x,z,u,v] of edges){
    const cross=x*v-z*u
    sx+=(x+u)*cross
    sz+=(z+v)*cross
    total+=cross
  }
  if(!total)return false
  const a=sx/(3*total),b=sz/(3*total)
  let inside=false,clearance=Infinity
  for(const [x,z,u,v] of edges){
    const dx=u-x,dz=v-z,s=dx*dx+dz*dz
    if(!s)continue
    if((z>b)!==(v>b)&&x+dx*(b-z)/dz>a)inside=!inside
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/s))
    clearance=Math.min(clearance,Math.hypot(a-x-dx*t,b-z-dz*t))
  }
  return inside&&clearance/100>Math.hypot(50,50)
}
const [x,z]=parts.values().next().value.entrances[0].point
const fixed=n=>Number(n.toFixed(2))
console.log({
  revision,consumers:load().filter(i=>i.deps.includes(item)).map(i=>i.id),
  places:places.map(p=>[p.city,p.id]),parts:parts.size,grounds:[...parts.values()].filter(p=>p.kind==='grounds').length,
  copies:copies.length,shapes:geometry.size,joinedBlocks:joined.length,
  fits100mSquareAtAnyRotation:geometry.size===1&&fitsSquare(copies[0].geometry),
  publicWindows:places.flatMap(p=>p.hours.week.flat()).length,
  sample:[x,z],distance:fixed(Math.hypot(x-CENTER[0],z-CENTER[1])),limit:fixed(edgeRadius(x,z)),inside:insideWorld(x,z)
})
