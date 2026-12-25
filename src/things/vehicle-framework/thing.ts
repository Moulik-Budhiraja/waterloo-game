import type {DamageModel} from '../damage-model/model.ts'
import type {Thing} from '../feature-modules/index.ts'
import {key,type WorldStreaming,type AreaKey} from '../world-streaming/index.ts'
import {createVehicles,identity,placements} from './index.ts'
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
    const redraw=()=>motors.update(ctx.player.x,ctx.player.z)
    const service=createVehicles(damage,redraw,ctx.saved as Saved|undefined,ctx.checkpoint,
      alias=>state.data.keys.includes(alias)||state.data.taken.includes(alias))
    ctx.onCleanup(damage.bindOwner(ctx.id))
    ctx.onCleanup(service.dispose)
    const bridge=roadTransfers(service,ctx.get<PlayerActivity>('player-activity-state'),key=>{
      const p=placements.find(p=>p.alias===key)
      return p?identity(p.source):key
    })
    const ids=new Map<string,string>(placements.map(p=>[p.alias,identity(p.source)]))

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
    service.define(roadRow(0))
    service.define(roadRow(1))
    // LocalScene already merges overlapping memberships before ready. Borrow
    // the same object, never instantiate another set of draw or wall handles.
    const sync=()=>{
      const pages=new Map<AreaKey,string[]>()
      for(const k of world.current()?.keys??[]){
        if(k!=='0_-1'&&k!=='1_-1')continue
        const ids=world.sample(k,'props','props')
        if(Array.isArray(ids))pages.set(k,ids)
      }
      for(const p of placements){
        const id=identity(p.source)
        if(service.protected(id))continue
        const managed=[...drive.obstacles].find(c=>c!==drive.car&&c.parking?.key===p.alias)
        const stop=service.parkedAt(id,managed)
        const find=(x:number,z:number)=>motors.map.at(x,z)?.find(c=>c.parking?.key===p.alias&&c.body===p.body)
        const source=find(p.x,p.z)
        const held=drive.car?.parking?.key===p.alias?drive.car:undefined
        const leases=[...pages].filter(([,ids])=>ids.includes(p.record)).map(([k])=>String(k))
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
        // Acquire destination before dropping origin, including driver pins.
        if(car)for(const page of leases)service.attach(p,page,car)
        for(const page of service.read(id)?.leases??[]){
          if(!car||!leases.includes(page))service.detach(service.handle(id,page)!)
        }
      }
      redraw()
    }
    sync()
    ctx.onCleanup(world.on('ready',sync))
    if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      ctx.onCleanup(installLab(ctx,service,sync))
    }
    return {service,save(){
      for(const car of drive.obstacles){
        const id=ids.get(car.parking?.key??'')
        if(id&&car!==drive.car)service.parkedAt(id,car)
      }
      return service.save()
    }}
  }
} satisfies Thing
