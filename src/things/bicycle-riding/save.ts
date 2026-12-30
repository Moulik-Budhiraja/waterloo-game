import type {Cycles} from '../../cycles.ts'
import {vehicleId} from '../vehicle-framework/carrier.ts'
const id=vehicleId('cycles','0')
export function snapshot(c:Cycles){
 const b=c.bike,v=c.vehicles[0]
 return {id,x:v.at.x,z:v.at.y,yaw:v.yaw,gear:b.gear,phase:b.phase,fallen:b.fallen,metres:b.metres,
  chain:b.chain,wheels:b.wheels.map(({roll,flat,brake})=>({roll,flat,brake}))}
}
// The last compression tick can launch the bike and advance its position.
// Remember the preceding grounded pose without writing a checkpoint.
export function groundedSave(c:Cycles){
 let safe=snapshot(c)
 return {
  beforeStep(){if(c.bike.compress===1&&!c.bike.air)safe=snapshot(c)},
  save(){if(!c.bike.air)safe=snapshot(c);return safe}
 }
}
type Record=ReturnType<typeof snapshot>
export function accepts(data:unknown):data is Record{
 const r=data as Record
 return !!r&&r.id===id&&[r.x,r.z,r.yaw,r.phase,r.metres].every(Number.isFinite)&&r.metres>=0&&
  Math.max(Math.abs(r.x),Math.abs(r.z))<100000&&[1,2,3].includes(r.gear)&&[-1,0,1].includes(r.fallen)&&
  typeof r.chain==='boolean'&&Array.isArray(r.wheels)&&r.wheels.length===2&&
  r.wheels.every(w=>!!w&&Number.isFinite(w.roll)&&typeof w.flat==='boolean'&&typeof w.brake==='boolean')
}
export function restore(c:Cycles,data:unknown){
 if(!accepts(data)||c.active===0)return false
 const {x,z,yaw,phase,gear,fallen,metres,chain,wheels}=data,v=c.vehicles[0],b=c.bike
 v.at.set(x,z);v.yaw=yaw;v.roll=wheels[0].roll
 Object.assign(b,{phase,gear,fallen,metres,chain,fallTicks:fallen?49:0})
 wheels.forEach(({roll,flat,brake},i)=>Object.assign(b.wheels[i],{roll,flat,brake}))
 return true
}
