import type {Thing} from '../feature-modules/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import type {Captions} from '../subtitles-and-captions/index.ts'
import type {GroundMaterials,TyreEvent} from '../ground-material-behaviour/thing.ts'
import type {VehicleService} from '../vehicle-framework/index.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {equipment,audit} from './fleet.ts'
import {byAlias,idOf,names} from '../vehicle-framework/parking.ts'
import type {VehicleCatalogue} from '../vehicle-catalogue/index.ts'
import type {Traffic} from '../../traffic.ts'
import type {Car} from '../../stalls.ts'
import {handling,lengths} from '../../road-contact.ts'
import {createAudio} from './index.ts'
import {contact,inferred} from './model.ts'
import {contacts} from './contacts.ts'
import {install} from './lab.ts'

export default {
  id:'vehicle-audio',
  requires:['vehicle-framework','vehicle-catalogue','audio-system','ground-material-behaviour',
    'physics-and-ragdoll','damage-model','localized-text-system','subtitles-and-captions'],
  setup(ctx){
    const {city,sound,player:p,physics}=ctx,{drive}=city
    const qa=typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    // The legacy QA pages own their road fixtures for the lifetime of that host.
    if(qa&&new URLSearchParams(location.search).has('legacyRoad'))return {}
    const audio=ctx.get<AudioService>('audio-system'),ground=ctx.get<GroundMaterials>('ground-material-behaviour')
    const fleet=ctx.get<VehicleService>('vehicle-framework'),catalogue=ctx.get<VehicleCatalogue>('vehicle-catalogue')
    const service=createAudio(audio,ctx.get<Captions>('subtitles-and-captions'),false,()=>sound.engine?.ctx.currentTime??0,()=>sound.engine,catalogue)
    const host=hosts.get(city)
    const recent=new Map<string,{x:number,z:number,time:number,speed:number}>()
    let traffic:Traffic|undefined,prior=new Set<string>(),serial=0,number=0,pending=false
    const identities=new WeakMap<Car,number>(),slides=new WeakMap<object,Map<number,TyreEvent>>()
    const off=ground.onTyre(ctx.id,e=>{
      let map=slides.get(e.vehicle)
      if(!map)slides.set(e.vehicle,map=new Map())
      if(e.phase==='skid-start')map.set(e.wheel,e)
      else map.delete(e.wheel)
    })
    let drivers:{driver:number}[]=[]
    function flush(snap:boolean){
      if(!pending||ctx.signal.aborted)return
      pending=false
      const next=new Set<string>(),cars=physics.bodies?.cars
      drivers=[]
      function push(c:Car,speed:number,driver?:number){
        if(!identities.has(c))identities.set(c,++number)
        const occupied=c===drive.car,alias=c.parking?.key??'',row=byAlias.get(alias)
        const roadKey=driver!==undefined?'driver/'+driver:alias.startsWith('driver/')?alias:null
        const id=row?idOf(row):roadKey?fleet.identify(roadKey):'car/'+identities.get(c)
        if(next.has(id))return
        next.add(id)
        const state=row?fleet.read(id):null,tune=handling(c),model=row&&!c.build?catalogue.forLegacy('parked',alias):null
        const fit=equipment(names[c.body],tune.electric?'electric':model?.fuel??'petrol',tune.rare)
        const ready=state?.condition?state.condition.engine==='running':occupied||driver!==undefined
        const previous=service.motion(id),dt=p.elapsed-(previous?.time??p.elapsed)
        const load=occupied?Math.abs(drive.demand):previous&&dt>0?Math.min(1,Math.max(0,(Math.abs(speed)-Math.abs(previous.speed))/(3*dt))):0
        const {x,y,z,a:yaw}=c,point={x,y,z},dx=x-p.x,dy=y+.6-p.y-1.6,dz=z-p.z
        const closing=occupied||snap?0:((p.vx+Math.sin(yaw)*speed)*dx+(p.vz+Math.cos(yaw)*speed)*dz)/(Math.hypot(dx,dy,dz)||1)
        const handle=cars?.handle(c),support=handle&&cars?.wheels(c)
        const measured=sound.tyres?.read(c,Math.abs(speed))
        const wheels=handle?ground.rolling(handle).map((feel,index)=>({feel,down:!!support?.some(w=>w.index===index&&w.load>0),slip:0,skidding:false})):
          [{feel:ground.at(point),down:true,slip:0,skidding:false}]
        const slide=handle&&[...slides.get(handle)?.values()??[]].sort((a,b)=>b.slip-a.slip||a.wheel-b.wheel)[0]
        const hit=slide&&support?.find(w=>w.index===slide.wheel)?.point
        service.feed({id,point,yaw,generation:state?.generation??(roadKey?1:identities.get(c)!),serial:++serial,time:p.elapsed,
          speed,occupied,ready,load,closing,supply:ready,...fit,
          glass:state?.condition?.shapes.filter(k=>k.includes('glass')||k.includes('windscreen')),
          model:model?{id:model.id,revision:model.revision,release:catalogue.release().pointer?.release}:undefined,
          velocity:{x:-Math.sin(yaw)*speed,y:0,z:-Math.cos(yaw)*speed},
          braking:occupied?drive.braking:'braking' in c?!!c.braking:!!previous&&Math.abs(previous.speed)>Math.abs(speed),
          flasher:occupied&&drive.moving?.blinker?(p.elapsed+drive.moving.priority)%.846<.42:undefined,halfLength:c.build?.len??lengths[c.body],gear:speed<0?'reverse':'drive',
          rpm:inferred(speed,load,fit.profile==='diesel'),wheels,contact:hit?{x:hit[0],y:hit[1],z:hit[2]}:slide?.point},
          contact(wheels,speed,measured))
      }
      if(drive.car)push(drive.car,drive.speed)
      else{
        const bike=sound.bicycle?.()
        if(bike){
          const id=fleet.identify('cycle-0');next.add(id)
          service.feed({id,generation:1,serial:++serial,time:p.elapsed,point:{x:p.x,y:p.y,z:p.z},yaw:0,halfLength:1,
            ready:false,occupied:true,speed:bike.speed,gear:'neutral',load:0,rpm:0,wheels:[]},bike.sample)
        }
      }
      // Include a rolling parked body (for example after an impact).
      // A dormant stall must never acquire a voice or activate condition.
      if(cars)for(const car of drive.map.around(p.x,p.z,64)){
        if(car===drive.car||!cars.handle(car)||Math.hypot(car.x-p.x,car.z-p.z)>64)continue
        const speed=cars.speed(car)
        if(speed>0)push(car,speed)
      }
      for(const d of traffic?.visible??[]){
        if(d===drive.car||Math.hypot(d.x-p.x,d.z-p.z)>64)continue
        drivers.push({driver:d.id});push(d,d.velocity,d.id)
      }
      // These owners expose one live transform each, independent of the
      // parked inventory. Never enumerate the full ledger on an audio tick.
      function carrier(key:string,body:string,x:number,y:number,z:number,yaw:number,ready:boolean,velocity?:number,duty?:number){
        const id=fleet.identify(key),last=recent.get(id),dt=p.elapsed-(last?.time??p.elapsed)
        const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
        if(next.has(id)||d>64&&key==='fleet')return
        const speed=velocity??(last&&!snap&&dt>0?Math.min(60,Math.hypot(x-last.x,z-last.z)/dt):0)
        const load=last&&dt>0?Math.max(0,Math.min(1,(speed-last.speed)/(3*dt))):0
        recent.set(id,{x,z,time:p.elapsed,speed});next.add(id)
        const occupied=key!=='fleet'||d<3,point={x,y,z},velocity3={x:-Math.sin(yaw)*speed,y:0,z:-Math.cos(yaw)*speed}
        const closing=snap||occupied?0:((p.vx-velocity3.x)*dx+(p.vz-velocity3.z)*dz)/(d||1)
        const model=catalogue.forLegacy('host',key)
        const power=model?.fuel??fleet.layout(body)?.power??''
        const fit=equipment(body,power)
        service.feed({id,generation:1,serial:++serial,time:p.elapsed,point,yaw,ready,occupied,speed,duty,
          model:model?{id:model.id,revision:model.revision,release:catalogue.release().pointer?.release}:undefined,
          braking:!!last&&last.speed>speed,velocity:velocity3,closing,load,...fit,supply:ready,
          gear:'drive',halfLength:body==='grt'?6:body==='exchange'?2.37:1,rpm:inferred(speed,load,fit.profile==='diesel'),
          wheels:[{feel:ground.at(point),down:true,slip:0,skidding:false}]})
      }
      if(host){
        const {cycles,run}=host
        if(cycles.active===1&&cycles.mounted)carrier('cycle-1','motorcycle',p.x,p.y,p.z,cycles.vehicles[1].yaw,cycles.fuel>0,cycles.speed)
        if(run){
          const {position:v,rotation}=run.coach
          carrier('duty-30','grt',v.x,v.y,v.z,rotation.y,true,undefined,run.s.seconds)
        }
        if(host.fleet.moving)carrier('fleet','exchange',...host.fleet.position as [number,number,number,number],true)
      }
      for(const id of recent.keys())if(!next.has(id))recent.delete(id)
      for(const id of prior)if(!next.has(id))service.remove(id)
      prior=next
    }
    // Sound.pose runs before the solver on ordinary frames. Snapshots
    // have no solver pass. Consume each queued road sample exactly once.
    let release:()=>void
    try{release=audio.replace('road')}catch{off();service.dispose();return {}}
    let hooks:ReturnType<typeof contacts>
    try{hooks=contacts(ctx,fleet,service)}catch(error){release();off();service.dispose();throw error}
    sound.engine?.clearRoad()
    const installed=sound.roadAdapter={get drivers(){return drivers},latch:hooks.latch,interrupt:service.interrupt,
      sample(t:Traffic){traffic=t;pending=true},flush(snap:boolean){if(snap)flush(true)}}
    ctx.onCleanup(()=>{
      off();service.dispose()
      if(sound.roadAdapter===installed)sound.roadAdapter=undefined
      sound.engine?.clearRoad()
      if(traffic)sound.engine?.road(p,0,traffic,false,true,drive.car&&{car:drive.car,speed:drive.speed})
      release()
    })
    if(qa)install(ctx,service,()=>audit(fleet,catalogue))
    return {service,update(){hooks.connect();service.sweep();if(pending)audio.batchLevels(()=>flush(false))}}
  }
} satisfies Thing
