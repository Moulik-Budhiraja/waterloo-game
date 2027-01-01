// Read-only checks against the current source. Run at the game root with Node 24.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {data,ground,phys} from '../../../../tests/world.mjs'
import {lawnAt} from '../../../../src/grass.ts'
import {yards} from '../../../../src/yard-life.ts'
import {inRing} from '../../../../src/geo.ts'
import {project} from '../../../things/placement-data/geometry.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const family='public/assets/things/building-classification/placements/footprints/'
const read=file=>parse(readFileSync(family+file,'utf8'))
const manifest=read('manifest.json')
const sites=new Map()
for(const {file} of manifest.cells)for(const {id,city,attributes} of read(file).rows){
 if(['detached','semi','row','apartment','student-residence'].includes(attributes.type))
  sites.set(id,city+' '+attributes.type)
}
console.log('classification leads',manifest.revision,manifest.cells.length,sites.size,
 Object.entries(Object.groupBy([...sites.values()],v=>v)).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,v.length]))
console.log('consumers',load().filter(i=>i.deps.includes('residential-lawns')).map(i=>i.id).sort())
console.log('map',data.date,new Set(data.tiles).size,data.blocks.length,data.blocks.filter(b=>b.city?.style==='home').length)
for(const key of ['driveway','approach'])console.log(key,data.streets.filter(s=>s.type===key).length)
for(const key of ['garden','grass'])console.log(key,data.areas.filter(a=>a.type===key).length)
for(const [name,point] of Object.entries({Iroquois:[536864.194,4812544.312],Norfolk:[540763.1125,4809422.0431]})){
 const [x,z]=project(point,'EPSG:26917').map(n=>n/100)
 console.log(name,x,z,data.blocks.filter(b=>inRing(x,z,b.p)&&!b.holes?.some(h=>inRing(x,z,h))).map(b=>b.id))
}
const probe=(x,z)=>[x,z,ground.surface(x,z),phys.height(x,z),lawnAt(phys,x,z),
 phys.wet(x,z),phys.blocked(x,phys.height(x,z)+.04,z,.29,1.72)]
console.log('x z cover height lawn wet blocked')
for(const {home,x,z,wash} of yards)console.log(home,wash?'wash':'mow',...probe(x,z))
for(const p of [[-201,577.5],[-198,573],[-179,554]])console.log(...probe(...p))
// Centred 50 mm equipment samples, on either side of the house.
for(const [x,z] of [[-198,573],[-179,554]]){
 let eligible=0,min=Infinity,max=-Infinity
 for(let i=0;i<20;i++)for(let j=0;j<20;j++){
  const a=x-.5+(i+.5)/20,b=z-.5+(j+.5)/20
  const h=phys.height(a,b)
  min=Math.min(min,h)
  max=Math.max(max,h)
  if(lawnAt(phys,a,b)&&!phys.wet(a,b)&&!phys.blocked(a,h+.04,b,.29,1.72))eligible++
 }
 console.log('metre square',x,z,eligible,'of 400',min,max)
}
