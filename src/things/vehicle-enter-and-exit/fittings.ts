import {road,vehicleId} from '../vehicle-framework/carrier.ts'
import type {VehicleService} from '../vehicle-framework/index.ts'
import type {Car} from '../../stalls.ts'

// Inferred QA sockets, local metres. Keep the parking host and its save
// identity separate from the test source and its occupancy ledger.
export type Fitting={model:string,body:number,sill:number,treads:number[],lift:number,rear:boolean,slide:boolean,rail:boolean}
export const examples:Record<string,Fitting>={
  family:{model:'family',body:1,sill:.22,treads:[],lift:0,rear:true,slide:false,rail:false},
  hatch:{model:'low',body:2,sill:.30,treads:[],lift:0,rear:false,slide:false,rail:false},
  pickup:{model:'pickup',body:1,sill:.70,treads:[.35],lift:.35,rear:false,slide:false,rail:true},
  cube:{model:'cube',body:1,sill:1.05,treads:[.35,.70],lift:.70,rear:false,slide:false,rail:true},
  shuttle:{model:'shuttle',body:1,sill:.30,treads:[],lift:0,rear:true,slide:true,rail:false}
}
export function supported(f:Fitting){
  let y=0
  if(f.treads.length&&!f.rail)return false
  for(const h of [...f.treads,f.sill]){
    if(!(h>y&&h-y<=.450000001))return false
    y=h
  }
  return Number.isFinite(f.lift)&&f.lift>=0
}
export function register(service:VehicleService,car:Car,f:Fitting){
  const layout=structuredClone(road(f.body))
  layout.model=f.model
  for(const p of layout.places)p.at=[p.at[0],p.at[1]+f.lift,p.at[2]]
  if(f.rear)for(const d of layout.passages.slice()){
    const key=d.key.replace('front','rear')
    layout.passages.push({...d,key,at:[d.at[0],0,.18]})
    const p=layout.places.find(p=>p.passage===d.key)!
    layout.places.push({...p,key,passage:key,at:[p.at[0],p.at[1],.90]})
    layout.parts.push('seat-'+key)
  }
  const provider='passage-test',key=car.parking!.key+'/'+f.model
  const release=service.registerSource({provider,key,layout,read:()=>({x:car.x,y:car.y,z:car.z,yaw:car.a,controller:'local'})})
  return {car,f,id:vehicleId(provider,key),layout,release}
}

// Installed owners must supply a real framework place and measured contacts.
// A catalogue estimate or a rear panel without a seat cannot expand a car.
export type Installed={fit:Fitting,grips:Record<string,[number,number,number]>,trim:import('three').Object3D}
export function verifyFittings(layout:ReturnType<typeof road>,binding:Installed){
  const {fit,grips,trim}=binding
  if(!supported(fit)||fit.model!==layout.model||fit.slide&&!fit.rear||fit.treads.length>2)return false
  if(fit.treads.some((y,i)=>Math.abs(y-.35*(i+1))>.001))return false
  const parts=[...(fit.rear?['bench','pull']:[]),...(fit.slide?['rail']:[]),
    ...(fit.treads.length?['rises'+fit.treads.length]:[])]
  if(parts.some(part=>!trim.getObjectByName(part)))return false
  for(const side of ['left','right'])for(const row of fit.rear?['front','rear']:['front']){
    const key=row+'-'+side,door=layout.passages.find(d=>d.key===key)
    const seat=layout.places.find(s=>s.passage===key)
    if(!seat||!door||door.leaves!==1||grips[key]?.length!==3||!grips[key].every(Number.isFinite))return false
    if(Math.abs(door.at[2]-(row==='rear'?.18:-.92))>.001||Math.abs(seat.at[2]-(row==='rear'?.90:.04))>.001)return false
  }
  return true
}
