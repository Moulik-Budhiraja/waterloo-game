// Read-only inventory and independent surface queries, from the source root with Node 24.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {data,ground,phys} from '../../../../tests/world.mjs'
import {swingSet,eastSwingSets} from '../../../../src/park-plan.ts'
import {terminalStops} from '../../../../src/terminal-plan.ts'
import {busway} from '../../../../src/rail-line.ts'
import {insideWorld} from '../../../../src/geo.ts'
import {Atlas} from '../../../../src/things/ground-surfaces/atlas.ts'
import {load} from '../../wishlist.mjs'
import proj4 from 'proj4'

const assets='public/assets/things/'
const read=name=>readFileSync(assets+name)
const dir='grt-network-and-timetables/'
const [feed]=JSON.parse(read(dir+'index.json'))
const pack=JSON.parse(gunzipSync(read(dir+feed.digest+'.bin')))
const stops=Object.values(pack.stops).filter(s=>s.location_type==='0')
const posts=data.streetPlan.posts.filter(r=>r[3]==='bus')
const bus=[...posts,...terminalStops.map(s=>[...busway.world(s.u,s.v),0,'bus',String(s.code)])]
const seats=[swingSet,...eastSwingSets].flatMap(b=>[-.927,.927].map(u=>b.at(u,0)))
const count=rows=>Object.fromEntries(Object.entries(Object.groupBy(rows,x=>x)).map(([k,v])=>[k,v.length]))
const tags=data.streets.filter(r=>['foot','approach'].includes(r.type))
const loose=tags.filter(r=>['dirt','ground','mud','unpaved','earth'].includes(r.surface))
console.log('Map',data.date,new Set(data.tiles).size,'grass',data.areas.filter(a=>a.type==='grass').length)
console.log('Consumers',load().filter(i=>i.deps.includes('worn-grass-and-desire-lines')).map(i=>i.id))
console.log('Foot and approach',tags.length,'loose',count(loose.map(r=>r.surface)))
console.log('Stops',posts.length,terminalStops.length,new Set(bus.map(r=>r[4])).size,'GTFS',feed.first,stops.length,stops.filter(s=>insideWorld(...s.point.slice(2))).length)
const projection=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const utm=(x,z)=>projection.forward([-80.542+x/80920,43.47-z/111110]).map(Math.round)
const local=stops.filter(s=>insideWorld(...s.point.slice(2)))
const codes=new Set(bus.map(s=>String(s[4])))
console.log('Unmatched',local.filter(s=>!codes.has(s.stop_code)).map(s=>s.stop_code),
 [...codes].filter(code=>!local.some(s=>s.stop_code===code)))
console.log('Stand',local.find(s=>s.stop_code==='2520'))
console.log('Line',data.streets[4181])
let key,page
function hit(x,z){
 const tile=Math.floor(x/256)+'_'+Math.floor(z/256)
 if(key!==tile){
  const b=read('ground-surfaces/'+tile+'.bin')
  page=new Atlas(tile,b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
  key=tile
 }
 return page.resolve(x,z)
}
const anchors=bus.map(([x,z])=>hit(x,z).code)
console.log('Marker anchors',count(anchors),'seats',count(seats.map(([x,z])=>hit(x,z).code)))
const sample=(x,z)=>{
 const {id,code}=hit(x,z)
 const y=phys.height(x,z)
 console.log(x,z,id,code,ground.baseSurface(x,z),y,phys.blocked(x,y+.04,z,.29,1.72))
}
for(const [x,z] of [[-32,145],[-32,143],[-31.5,142],[-31.25,141],[-31.25,140],[-31.25,139],[-31,138],[-31,137],[-30,140],[-29,140],
 [-254,-133.2],[-252.77,-133.2],[-250.1,-133.45],[-247.43,-133.64],[-244,-133.88],[-250.94,-126.86],[-246.19,-128.16],[-243.65,-130.35],
 [-176,-595],[-176.27,-598.34],[-174.32,-598.79],[-173.52,-598.72],[-183.82,-593.57],[-185.02,-594.25],[643,506],...seats])sample(x,z)
for(const [x,z] of [[-250,-133],[-176,-598]]){
 console.log('Half metre grid centred at',x,z,'from NW')
 for(let j=-8;j<=8;j++)console.log(z+j*.5,Array.from({length:23},(_,i)=>hit(x+(i-11)*.5,z+j*.5).code).join(''))
}
for(const r of loose)console.log('Path',data.streets.indexOf(r),r.surface,r.w,r.p[0],r.p.at(-1),utm(...r.p[0]))
