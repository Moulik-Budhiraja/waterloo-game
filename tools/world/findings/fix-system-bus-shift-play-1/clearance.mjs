import {itinerary} from '../../../../src/shift.ts'
import {parked} from '../../../../src/terminal-plan.ts'
import {busway} from '../../../../src/rail-line.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const c=JSON.parse(fs.readFileSync('public/assets/campus.json'))
const lines=itinerary(c.drives)
let gap=Infinity,maxAngle=0,worst,rail=[]
for(const [i,l] of lines.entries()){
 const N=Math.ceil(l.getLength()/.2)
 let prev
 for(let j=0;j<=N;j++){
  const p=l.getPointAt(j/N),d=l.getPointAt(Math.min(1,(j+15)/N)).sub(l.getPointAt(Math.max(0,(j-15)/N))).normalize()
  if(prev){
   const turn=prev.angleTo(d)
   if(turn>maxAngle){maxAngle=turn;worst=[p.x,p.z]}
  }
  prev=d
  const [u,v]=busway.uv(p.x,p.z)
  if(Math.abs(u+42.156)<.12&&Math.abs(v-11)<6)rail.push([i,u,v])
  const a=d.x*Math.cos(busway.a)-d.z*Math.sin(busway.a),b=d.z*Math.cos(busway.a)+d.x*Math.sin(busway.a)
  for(const t of parked){
   if(t.stop===1078)continue
   const x=u-t.u,y=v-t.v
   const sep=Math.max(Math.abs(x)-t.w-6.1*Math.abs(a)-1.39*Math.abs(b),Math.abs(y)-1.39-6.1*Math.abs(b)-1.39*Math.abs(a),Math.abs(x*a+y*b)-6.1-t.w*Math.abs(a)-1.39*Math.abs(b),Math.abs(y*a-x*b)-1.39-t.w*Math.abs(b)-1.39*Math.abs(a))
   gap=Math.min(gap,sep)
  }
 }
}
console.log({gap,rail,worst,maxAngle,approxMinRadius:.2/maxAngle})
assert(gap>0)
