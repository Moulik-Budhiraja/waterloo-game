import type {DamageModel} from '../damage-model/model.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {WorldStreaming,AreaKey} from '../world-streaming/index.ts'
import {createVehicles,identity,placements} from './index.ts'
import {roadRow} from './models.ts'
import {installLab} from './lab.ts'

import {roadTransfers} from './occupancy.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
export default {
  id:'vehicle-framework',
  requires:['player-activity-state','save-state','physics-and-ragdoll','world-streaming','damage-model'],
  setup(ctx){
    const world=ctx.get<WorldStreaming>('world-streaming')
    const damage=ctx.get<DamageModel>('damage-model')
    const service=createVehicles(damage,()=>ctx.city.motors.update(ctx.player.x,ctx.player.z))
    ctx.onCleanup(damage.bindOwner(ctx.id))
    ctx.onCleanup(service.dispose)
    const bridge=roadTransfers(service,ctx.get<PlayerActivity>('player-activity-state'),key=>{
      const p=placements.find(p=>p.alias===key)
      return p?identity(p.source):key
    })
    const ids=new Map<string,string>(placements.map(p=>[p.alias,identity(p.source)]))
    const serials=new Map<string,number>()
    const original=bridge.transfer
    bridge.transfer=(car,exit,...args)=>{
      if(!original(car,exit,...args))return false
      const id=ids.get(car.parking!.key)
      if(id){
        const state=service.read(id)?.condition
        const serial=(serials.get(id)??0)+1
        if(state)serials.set(id,serial)
        if(state)service.apply(id,{producer:'transport',serial,revision:state.revision,time:ctx.player.elapsed,
          ...exit?{op:'stop' as const}:{op:'start' as const,permission:true,ready:true}})
      }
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
        const car=ctx.city.motors.map.at(p.x,p.z)?.find(c=>c.parking?.key===p.alias&&c.body===p.body)
        for(const key of service.read(id)?.leases??[]){
          if(!car||!pages.get(key as AreaKey)?.includes(p.record))service.detach(service.handle(id,key)!)
        }
        if(car)for(const [key,ids] of pages)if(ids.includes(p.record))service.attach(p,key,car)
      }
    }
    sync()
    ctx.onCleanup(world.on('ready',sync))
    if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      ctx.onCleanup(installLab(ctx,service,sync))
    }
    return {service}
  }
} satisfies Thing
