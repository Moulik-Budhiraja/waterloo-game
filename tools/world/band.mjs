import {extendTraffic,sweepGraham,grahamIsland} from '../streets-graham.mjs'
// Incremental outer-ring survey build. Reuse the normal driveway solver
// and retain independently surveyed paths in the existing city centre.
import {readFileSync,writeFileSync} from 'node:fs'
import {paintBand} from './paint-band.mjs'
import {insideWorld,CENTER,local} from '../../src/geo.ts'
import {Ground} from '../../src/height.ts'
import {edgeFrame,orientedBounds} from '../../src/layout.ts'
import {homes,homeEntries} from '../../src/city-homes.ts'
import {lobbyDoor} from '../../src/city-entries.ts'
import {clearVerges} from './verges.mjs'
import {extendApproaches} from '../city-access.mjs'

const dir='public/assets/',file=dir+'campus.json'
const original=readFileSync(file,'utf8'),data=JSON.parse(original)
const {streets,drives,streetPlan}=data
const cover=readFileSync(dir+'cover.bin'),ground=new Ground(readFileSync(dir+'ground.bin').buffer,cover)
if(streets.some(r=>r.name==='Hagey Boulevard'&&r.w===3.99))throw Error('Outer band already applied')
const first=streets.length
const outer=data.blocks.filter(b=>{
  if(!b.city?.front||b.lifted)return false
  const p=b.survey||b.p,yaw=edgeFrame(p).reduce((a,b)=>a.length>b.length?a:b).yaw
  if(!insideWorld(...orientedBounds(p,yaw).origin))return false
  const [x,z]=b.city.front
  const a=Math.atan2(z-CENTER[1],x-CENTER[0])
  return Math.hypot(x-CENTER[0],z-CENTER[1])>1237+320*Math.max(0,Math.cos(a-.376))**22
})
extendApproaches(data,outer)
for(const b of outer)for(const e of edgeFrame(b.p)){
  const doors=homes.has(b.city.style)?homeEntries(b,e):[lobbyDoor(b,e)].filter(Boolean)
  for(const door of doors){
    const sill=local(e.x,e.z,e.yaw,door.x,.22)
    const clear=ground.at(...sill)+2.43+(b.city.form?.rise??0)-b.base
    if(clear>b.h)b.h=Math.ceil(clear*100)/100
  }
}
console.log(outer.length,'outer buildings,',streets.length-first,'approaches')

extendTraffic(drives)
sweepGraham(data)
console.log(clearVerges(data))
const paint=streets.slice(first)
const start=streetPlan.patches.length
grahamIsland(streetPlan)
const patches=streetPlan.patches.slice(start)
await paintBand(dir,data,cover,paint,patches)
writeFileSync(dir+'cover.bin',cover)
writeFileSync(file,JSON.stringify(data)+original.slice(original.trimEnd().length))
