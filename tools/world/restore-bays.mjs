// Incremental correction for the first 1300 m band. Retain pedestrian
// connections already drawn there and add the original vehicle openings.
import {readFileSync,writeFileSync} from 'node:fs'
import {edgeFrame} from '../../src/layout.ts'
import {local} from '../../src/geo.ts'
import {Ground} from '../../src/height.ts'
import {homeEntries} from '../../src/city-homes.ts'
import {extendApproaches,gradeThresholds} from '../city-access.mjs'
import {paintBand} from './paint-band.mjs'

const dir='public/assets/',file=dir+'campus.json'
const original=readFileSync(file,'utf8'),data=JSON.parse(original)
const cover=readFileSync(dir+'cover.bin'),ground=new Ground(readFileSync(dir+'ground.bin').buffer,cover)
// Only buildings changed from 'yes' to 'shed' by the original band pass.
const ids=new Set([760395759,760395761,775831540,775831541,779234403,779234407,
  779234408,779234409,779234412,1055860428,1055860430,1055860436,1055860437,
  1174907691,1174907692,1174907701,1174907703,1176821716,1176821721,1176821746,
  1183834458,1183834474])
const bays=data.blocks.filter(b=>ids.has(b.id)&&b.kind==='shed'&&b.city?.style==='garage')
for(const b of bays){
  b.kind='yes'
  if(b.id===779234408)b.city.front=[708.98,1087.52]
}
const first=data.streets.length
extendApproaches(data,bays)
// Apply the same triangle projection as the full map build only to
// restored garage thresholds. Do not rerun the citywide grade passes.
const {width,half}=ground,ix=(i,j)=>(j+half)*width+i+half
const field=Float64Array.from(ground.data,h=>h*.01)
gradeThresholds(field,ix,bays.map(b=>({b,edges:edgeFrame(b.p)})))
ground.data.set(field.map(y=>Math.round(y*100)))
for(const b of bays)for(const e of edgeFrame(b.p))for(const door of homeEntries(b,e)){
  const high=Math.max(...[-.5,0,.5].map(k=>ground.at(...local(e.x,e.z,e.yaw,door.x+k*door.w,.22))))
  b.h=Math.max(b.h,Math.ceil((high+2.45+(b.city.form?.rise??0)-b.base)*100)/100)
}
// Two clear bay faces are around the corner from the existing footpaths.
// Carry the walks around the wall rather than cutting through the parcel.
for(const [id,p] of [
  [775831541,[[858.4,954.64],[860.94,953.15],[862.45,955.07]]],
  [779234408,[[708.18,1084.36],[710.28,1084.36],[714.38,1081.83],[716.5,1083.38]]]
])if(bays.some(b=>b.id===id))data.streets.push({type:'approach',surface:'concrete',w:1.02,p})
const paint=data.streets.slice(first)
console.log(bays.length,paint.length)
// Spring 2026 orthophoto, Waterloo layer 9, UTM 538183 4813558.
// The auditorium south walk is a continuous forecourt to the service
// lane, with a narrow planting strip at its western end.
const patches=[]
if(!data.streetPlan.patches.some(s=>s.p[0][0]===1137.86&&s.p[0][1]===-438.22)){
  const court={surface:'concrete',p:[[1137.86,-438.22],[1164.8,-451.92],
    [1171.68,-449.08],[1169.97,-445.2],[1134.35,-428.69],[1133.51,-430.58],
    [1142.04,-434.83],[1140.7,-437.36]]}
  data.streetPlan.patches.push(court)
  patches.push(court)
}
await paintBand(dir,data,cover,paint,patches)
writeFileSync(dir+'ground.bin',Buffer.from(ground.data.buffer))
writeFileSync(dir+'cover.bin',cover)
writeFileSync(file,JSON.stringify(data)+original.slice(original.trimEnd().length))
