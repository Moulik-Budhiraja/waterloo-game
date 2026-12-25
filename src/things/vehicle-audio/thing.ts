import type {Thing} from '../feature-modules/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import type {Captions} from '../subtitles-and-captions/index.ts'
import type {GroundMaterials,TyreEvent} from '../ground-material-behaviour/thing.ts'
import type {VehicleService} from '../vehicle-framework/index.ts'
import {byAlias,idOf} from '../vehicle-framework/parking.ts'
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
    const service=createAudio(audio,ctx.get<Captions>('subtitles-and-captions'),false,()=>sound.engine?.ctx.currentTime??0,()=>sound.engine)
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
        const occupied=driver===undefined,alias=c.parking?.key??'',row=byAlias.get(alias)
        const id=row?idOf(row):driver!==undefined?'traffic/'+driver:'car/'+identities.get(c)
        if(next.has(id))return
        next.add(id)
        const state=row?fleet.read(id):null,tune=handling(c),model=row&&!c.build?catalogue.forLegacy('parked',alias):null
        const electric=tune.electric||model?.fuel==='electric',ready=state?.condition?state.condition.engine==='running':true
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
        service.feed({id,point,yaw,generation:state?.generation??identities.get(c)!,serial:++serial,time:p.elapsed,
          speed,occupied,ready,load,closing,supply:ready,horn:c.body===2?'compact':'passenger',
          flasher:occupied&&drive.moving?.blinker?(p.elapsed+drive.moving.priority)%.846<.42:undefined,halfLength:c.build?.len??lengths[c.body],gear:speed<0?'reverse':'drive',
          profile:electric?undefined:c.body===1?'v6':c.body===3&&tune.rare?'v8':'four',turbo:c.body===3&&!tune.rare,
          electric,warning:electric,rpm:inferred(speed,load),wheels,contact:hit?{x:hit[0],y:hit[1],z:hit[2]}:slide?.point},
          contact(wheels,speed,measured))
      }
      if(drive.car)push(drive.car,drive.speed)
      else{
        const bike=sound.bicycle?.()
        if(bike){
          next.add('bicycle')
          service.feed({id:'bicycle',generation:1,serial:++serial,time:p.elapsed,point:bike.car,yaw:0,halfLength:1,
            ready:false,occupied:true,speed:bike.speed,gear:'neutral',load:0,rpm:0,wheels:[]},bike.sample)
        }
      }
      for(const d of traffic?.visible??[]){
        if(d===drive.car||Math.hypot(d.x-p.x,d.z-p.z)>41)continue
        drivers.push({driver:d.id});push(d,d.velocity,d.id)
      }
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
    if(qa)install(ctx,service)
    return {service,update(){hooks.connect();service.sweep();if(pending)audio.batchLevels(()=>flush(false))}}
  }
} satisfies Thing
