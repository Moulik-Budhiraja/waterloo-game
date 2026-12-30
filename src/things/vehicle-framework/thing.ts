import {bindings} from './bindings.ts'
import {hosts,providers} from './providers.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {Thing} from '../feature-modules/index.ts'
import {key,type WorldStreaming,type AreaKey} from '../world-streaming/index.ts'
import {byAlias,byId,byRecord,idOf,names,type Placement} from './parking.ts'
import {createVehicles} from './index.ts'
import {roadRow} from './models.ts'
import {installLab} from './lab.ts'

import {roadTransfers} from './occupancy.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {accepts,evict,parked,type Saved} from './persistence.ts'
import {local} from '../../geo.ts'
export default {
  version:1,scope:'world',accepts,
  id:'vehicle-framework',
  requires:['player-activity-state','save-state','physics-and-ragdoll','world-streaming','damage-model'],
  setup(ctx){
    const world=ctx.get<WorldStreaming>('world-streaming')
    const damage=ctx.get<DamageModel>('damage-model')
    const {drive,motors,state}=ctx.city
    const qa=typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    const legacy=qa&&new URLSearchParams(location.search).has('legacyFleet')
    const host=hosts.get(ctx.city)
    const fleet=providers(host,drive,(ctx.saved as Saved|undefined)?.extensions.trafficEpoch)
    const redraw=()=>motors.update(ctx.player.x,ctx.player.z)
    const grant=(alias:string)=>state.data.keys.includes(alias)||state.data.taken.includes(alias)
    const service=createVehicles(damage,redraw,ctx.saved as Saved|undefined,ctx.checkpoint,grant)
    const view=bindings(service,fleet,grant)
    ctx.onCleanup(view.closeBindings)
    ctx.onCleanup(damage.bindOwner(ctx.id))
    ctx.onCleanup(service.dispose)
    const ids=new Map([...byAlias].map(([key,p])=>[key,idOf(p)]))
    const bridge=roadTransfers(service,ctx.get<PlayerActivity>('player-activity-state'),key=>ids.get(key)??fleet.identify(key))
    const original=bridge.transfer
    bridge.transfer=(car,exit,...args)=>{
      const id=ids.get(car.parking!.key)
      const finish=id&&service.prepare(id,car,exit)
      if(id&&!finish)return false
      let ok=false
      try{ok=original(car,exit,...args)}finally{if(finish)finish(ok)}
      if(!ok)return false
      if(id){
        const state=service.read(id)?.condition
        const serial=service.next(id,'transport')
        if(state)service.apply(id,{producer:'transport',serial,revision:state.revision,time:ctx.player.elapsed,
          ...exit?{op:'stop' as const}:{op:'start' as const,permission:true,ready:true}})
      }
      if(id)sync()
      return true
    }
    ctx.city.drive.powered=car=>{
      const id=ids.get(car.parking?.key??'')
      return !id||service.powered(id)
    }
    ctx.onCleanup(()=>{ctx.city.drive.powered=undefined})
    ctx.city.transfers=bridge
    ctx.onCleanup(()=>{if(ctx.city.transfers===bridge)ctx.city.transfers=undefined})
    names.forEach((_,i)=>service.define(roadRow(i)))
    const wash=byRecord.get('parked:6258')!
    let washCar:import('../../stalls.ts').Car|undefined
    if(host){
      const target=()=>washCar&&washCar!==drive.car&&Math.hypot(washCar.x-wash.x,washCar.z-wash.z)<65?washCar:undefined
      host.yardLife.washTarget=target
      ctx.onCleanup(()=>{if(host.yardLife.washTarget===target)host.yardLife.washTarget=undefined})
    }
    let prior=new Set<Placement>()
    // LocalScene already merges overlapping memberships before ready. Borrow
    // the same object, never instantiate another set of draw or wall handles.
    const sync=()=>{
      const pages=new Map<Placement,AreaKey[]>()
      for(const k of world.current()?.keys??[]){
        const ids=world.sample(k,'props','props')
        if(Array.isArray(ids))for(const record of ids){
          const p=byRecord.get(record)
          if(!p||legacy&&!p.source.startsWith('plaza-'))continue
          const list=pages.get(p)??[]
          list.push(k)
          pages.set(p,list)
        }
      }
      const work=new Set([...prior,...pages.keys()])
      prior=new Set(pages.keys())
      for(const id of service.changed()){
        const p=byId.get(id)
        if(p)work.add(p)
      }
      const obstacles=new Map([...drive.obstacles].filter(c=>c!==drive.car).map(c=>[c.parking?.key,c]))
      for(const p of work){
        const id=idOf(p)
        if(service.protected(id))continue
        const managed=obstacles.get(p.alias)
        const stop=service.parkedAt(id,managed)
        // Legacy aliases are rounded to centimetres. A stall can sit on
        // the other side of a cell boundary (e.g. z=51.997888 becomes 52).
        const find=(x:number,z:number)=>{
          for(const c of motors.map.around(x,z,.01)){
            if(c.body===p.body&&(p.alias?c.parking?.key===p.alias:
              !c.parking&&Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z)<.01))return c
          }
        }
        const source=find(p.x,p.z)
        const held=drive.car?.parking?.key===p.alias?drive.car:undefined
        const leases=[...(pages.get(p)??[])] as string[]
        let car=held??source
        if(held)leases.push('driver')
        else if(stop){
          // Once driven, LocalScene marks this source moved. Own the last
          // safe stop even when its original pages no longer exist.
          const area=key(stop.x,stop.z)
          if(!world.current()?.keys.includes(area))leases.length=0
          else if(!leases.length)leases.push(area)
          car=managed??find(stop.x,stop.z)
          if(source&&(source!==car||Math.hypot(source.x-stop.x,source.z-stop.z,source.a-stop.a)>.001)){
            evict(drive,source)
            if(car===source)car=undefined
          }
          if(!leases.length&&car){ctx.checkpoint();evict(drive,car);car=undefined}
          if(leases.length&&!car){
            const clear=[-1,0,1].every(i=>{
              const [x,z]=local(stop.x,stop.z,stop.a,0,i*(stop.len-stop.half))
              return !ctx.physics.blocked(x,stop.y+.22,z,stop.half,stop.top-.22)
            })
            if(clear){car=parked(stop,p.body,p.alias);drive.store(car)}
          }
        }
        if(p===wash)washCar=leases.length?car:undefined
        // Acquire destination before dropping origin, including driver pins.
        if(car)for(const page of leases)service.attach(p,page,car)
        for(const page of service.leases(id)){
          if(!car||!leases.includes(page))service.detach(service.handle(id,page)!)
        }
      }
      redraw()
    }
    sync()
    ctx.onCleanup(world.on('ready',sync))
    if(qa){
      ctx.onCleanup(installLab(ctx,service,sync,fleet))
    }
    let reserveEpoch=!!host&&fleet.epoch!==(ctx.saved as Saved|undefined)?.extensions.trafficEpoch
    return {service:{...service,...fleet,...view},update(){
      if(reserveEpoch){reserveEpoch=false;ctx.checkpoint()}
    },save(){
      for(const car of drive.obstacles){
        const id=ids.get(car.parking?.key??'')
        if(id&&car!==drive.car)service.parkedAt(id,car)
      }
      const data=service.save()
      if(host)data.extensions.trafficEpoch=fleet.epoch
      return data
    }}
  }
} satisfies Thing
