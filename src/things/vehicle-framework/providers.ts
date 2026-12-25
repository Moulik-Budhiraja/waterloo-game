import type {CampusProps} from '../../site.ts'
import type {Traffic} from '../../traffic.ts'
import type {Cycles} from '../../cycles.ts'
import type {Transit} from '../../transit.ts'
import type {installFleet} from '../../fleet-world.ts'
import type {shift} from '../../shift.ts'
import type {Driving} from '../../driving.ts'
import type {Car} from '../../stalls.ts'
import {catering} from '../../plaza-van.ts'
import {east} from '../../plaza.ts'
import {parked} from '../../terminal-plan.ts'
import {stops} from '../../fleet.ts'
import {immutable} from './models.ts'
import {names,byId} from './parking.ts'
import {vehicleId,layouts,layout} from './carrier.ts'

type Host={yardLife:import('../../yard-life.ts').YardLife,site:CampusProps,traffic:Traffic,cycles:Cycles,transit:Transit,
  fleet:Awaited<ReturnType<typeof installFleet>>,run?:Awaited<ReturnType<typeof shift>>}
export const hosts=new WeakMap<object,Host>()
type Source={id:string,provider:string,model:string,controller:string,x:number,z:number,y?:number,
  yaw?:number,driver?:string,owner?:string,amount?:number,capacity?:number,unit?:string,locked?:boolean,
  sections?:number[][],velocity?:number,wheel?:number,door?:number}
const epochs=new WeakMap<Traffic,number>()
// Traffic's spawn serial is monotonic within a city instance. Reserve a
// separate namespace for each cold start, retained across host restarts.
export function providers(host:Host|undefined,drive:Driving,saved:unknown){
  const prior=Number.isSafeInteger(saved)&&Number(saved)>=0?Number(saved):0
  const epoch=host?epochs.get(host.traffic)??prior+1:prior
  if(host)epochs.set(host.traffic,epoch)
  const types=new Map(layouts.map(r=>[r.model,r]))
  for(const [key,base] of [['exchange','sedan'],['catering','utility'],['assisted','bicycle']]){
    types.set(key,layout({...types.get(base)!,model:key,power:key==='assisted'?'assisted':'petrol'}))
  }
  const trafficId=(serial:number)=>vehicleId('traffic',epoch+'/'+(serial+1))
  const vin=host?.fleet.read().vin
  const identify=(alias:string)=>{
    if(alias==='fleet'&&vin)return vehicleId('fleet',vin)
    if(alias==='duty-30')return vehicleId('terminal',parked.find(t=>t.stop===1078)!.code)
    if(alias.startsWith('bus-'))return vehicleId('terminal',parked.find(t=>t.stop===1262)!.code)
    if(alias.startsWith('cycle-'))return vehicleId('cycles',alias.slice(6))
    if(alias.startsWith('train-'))return vehicleId('ion',alias.slice(6))
    return /^driver\/\d+$/.test(alias)?trafficId(+alias.slice(7)):alias
  }
  function* sources():Generator<Source>{
    if(!host)return
    const {traffic,site,cycles,transit,fleet,run}=host
    const car=(d:Car)=>({model:names[d.body],x:d.x,y:d.y,z:d.z,yaw:d.a})
    for(const d of traffic.vehicles()){
      yield {id:trafficId(d.id),provider:'traffic',...car(d),controller:traffic.isDistant(d)?'remote':'traffic',
        driver:'driver/'+d.id,velocity:d.velocity,wheel:d.wheel}
    }
    const displaced=new Set(drive.obstacles)
    if(drive.car)displaced.add(drive.car)
    for(const d of displaced){
      const key=d.parking?.key
      if(key?.startsWith('driver/'))yield {id:identify(key),provider:'traffic',...car(d),
        controller:drive.car===d?'player':'parked',driver:drive.car===d?'player':undefined}
    }
    for(const b of site.parking.bikes.values()){
      yield {provider:'rack',id:vehicleId('rack',b.id),model:'bicycle',controller:b.present?'rack':'carried',
        x:b.x,y:b.y,z:b.z,locked:b.locked}
    }
    for(const [i,b] of cycles.vehicles.entries()){
      const riding=cycles.mounted&&cycles.active===i
      yield {provider:'cycles',id:vehicleId('cycles',String(i)),model:i?'motorcycle':'assisted',
        controller:riding?'player':'bay',driver:riding?'player':undefined,x:b.at.x,z:b.at.y,yaw:b.yaw,
        amount:i?Math.round(cycles.fuel*1000):cycles.charge,capacity:i?11200:100,unit:i?'mL':'index'}
    }
    for(const t of parked){
      const duty=t.stop===1078?run?.coach:undefined
      const offset=t.stop===1262?site.coachGroup.position:undefined
      yield {provider:'terminal',id:vehicleId('terminal',t.code),model:t.go?'coach':'grt',
        controller:duty?'duty':'terminal',x:duty?.position.x??t.x+(offset?.x??0),y:duty?.position.y??t.y+(offset?.y??0),
        z:duty?.position.z??t.z+(offset?.z??0),yaw:duty?.rotation.y??t.angle}
    }
    for(const [i,t] of transit.trains.entries()){
      const q=t.poses[2]
      yield {provider:'ion',id:vehicleId('ion',String(i)),model:'ion',controller:'rail',x:q.x,y:q.y,z:q.z,
        yaw:q.a,velocity:t.state.speed,sections:t.poses.map(p=>[p.x,p.y,p.z,p.a])}
    }
    const f=fleet.read(),[x,y,z,yaw]=fleet.position
    yield {provider:'fleet',id:vehicleId('fleet',f.vin),model:'exchange',controller:fleet.moving?'fleet':'parked',
      x,y,z,yaw,owner:f.owner,amount:f.ml,capacity:46900,unit:'mL'}
    if(f.visitor){
      const [x,y,z,yaw]=stops.return
      yield {provider:'visitor',id:vehicleId('visitor',f.visitor.model),controller:'parked',x,y,z,yaw,
        model:names.includes(f.visitor.shapeEstimate)?f.visitor.shapeEstimate:'sedan'}
    }
    const [u,v]=east(catering.u,catering.v)
    yield {provider:'plaza',id:vehicleId('plaza','catering'),model:'catering',controller:'parked',x:u,z:v,yaw:catering.yaw}
  }
  // Explicit queries only. The road, rail and cycle owners remain the sole
  // writers of their existing simulations. No second vehicle tick.
  function inventory(){
    const rows=new Map<string,Source>()
    for(const r of sources()){
      if(rows.has(r.id)||!types.has(r.model)||![r.x,r.z].every(Number.isFinite))throw Error('Invalid binding '+r.id)
      rows.set(r.id,immutable(r))
    }
    return rows
  }
  return {epoch,identify,inventory,layout:(name:string)=>types.get(name)??null,
    source(id:string){
      const p=byId.get(id)
      if(p)return immutable({...p,id,provider:'parked'})
      return inventory().get(id)??null
    }}
}
