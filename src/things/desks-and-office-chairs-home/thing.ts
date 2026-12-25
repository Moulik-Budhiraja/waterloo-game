import {deskSeats,clearDeskPose} from './pose.ts'
import {batch} from './batch.ts'
import {Group,Mesh,Box3,type Scene} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Room} from '../../room.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {candidate,catalogue,type Desk,type Chair,type RoomFit} from './fit.ts'
import {bind,openMaterials} from '../material-library/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {stock} from './parts.ts'
import {laboratory} from './qa.ts'

export const labs=new WeakMap<object,ReturnType<typeof laboratory>>()
export type Interactions=ReturnType<typeof setup>
export type Slot={id:string,room:Room,x:number,z:number,yaw:number,desk:Desk,chair:Chair,space:RoomFit,scene?:Scene}
export function disposeModel(group:Group){
  group.removeFromParent()
  group.traverse(o=>{
    if(o instanceof Mesh){
      o.geometry.dispose()
      for(const material of [o.material].flat())material.dispose()
    }
  })
}
function desks(ctx:Context,world:Interactions){
  const active=new Map<string,{id:string,q:import('../../actions.ts').ActionPoint,fit:ReturnType<typeof candidate>,group:Group,read:()=>ReturnType<Interactions['read']>,release:()=>void}>()
  type Recovery={actor:string,id:string,remaining:number}
  const recovering=new Map<string,Recovery>()
  const listeners=new Set<(event:{actor:string,id:string,event:string})=>void>()
  function emitRecovery({actor,id}:Recovery,event:string){
    for(const listener of listeners)try{listener({actor,id,event})}catch{/* isolate observers */}
  }
  function tick(dt:number){
    for(const r of recovering.values()){
      r.remaining-=1000*dt
      if(r.remaining<=1e-6){recovering.delete(r.id);emitRecovery(r,'recovered')}
    }
  }
  function subscribe(fn:Parameters<typeof listeners.add>[0]){
    listeners.add(fn)
    return ()=>listeners.delete(fn)
  }
  const pending=new Set<Group>()
  const guards=new WeakMap<import('../../actions.ts').ActionPoint,()=>boolean>()
  const life=ctx.city.life,previous=life.usable
  const usable:NonNullable<typeof previous>=q=>(previous?.(q)??true)&&(guards.get(q)?.()??true)
  life.usable=usable
  ctx.onCleanup(()=>{if(life.usable===usable)life.usable=previous})
  const surfaces=new Map<Group,ReturnType<typeof openMaterials>>()
  function release(group:Group){
    surfaces.get(group)?.release()
    surfaces.delete(group)
    disposeModel(group)
  }
  async function prepare(slot:Slot,signal=ctx.signal){
    const {desk,chair}=slot
    const fit=candidate(desk,chair,slot.space)
    if(!fit.ok)throw Error(fit.reasons.join(','))
    const group=new Group(),loader=new GLTFLoader()
    try{
      for(const name of [desk,chair]){
        signal.throwIfAborted();ctx.signal.throwIfAborted()
        const model=await loader.loadAsync('/assets/things/desks-and-office-chairs-home/'+name+'.glb')
        batch(model.scene)
        group.add(model.scene)
        if(name===chair)model.scene.position.set(fit.axis/1000,0,-fit.out/1000)
      }
      signal.throwIfAborted();ctx.signal.throwIfAborted()
      group.position.set(slot.x,slot.room.y,slot.z)
      group.rotation.y=slot.yaw
      group.updateMatrixWorld(true)
      const materials=openMaterials(graphics.get(ctx.gfx)!.renderer)
      surfaces.set(group,materials)
      group.traverse(m=>{
        if(!(m instanceof Mesh))return
        const family=({oak:'wood',edge:'wood',cloth:'fabric'} as Record<string,string>)[m.material.name]
        if(!family)return
        const original=m.material
        m.material=original.clone();original.dispose()
        bind(m,{owner:'desks-and-office-chairs-home',part:m.name,family,wear:'clean',seed:421},materials)
      })
      pending.add(group)
      return {slot,group,signal}
    }catch(e){release(group);throw e}
  }
  function publish(ticket:Awaited<ReturnType<typeof prepare>>){
    const {slot,group,signal}=ticket
    const {room,x,z,yaw,desk,chair,id}=slot
    const fit=candidate(desk,chair,slot.space)
    if(!pending.delete(group))throw Error('Spent desk ticket')
    if(!fit.ok||signal.aborted||ctx.signal.aborted||active.has(id)){
      release(group);throw Error('Unavailable desk')
    }
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const X=(u:number,v:number)=>x+(u*c+v*s)/1000
    const Z=(u:number,v:number)=>z+(v*c-u*s)/1000
    const q=room.activity.seat(X(fit.axis,-fit.out),room.y,Z(fit.axis,-fit.out),yaw)
    const place={kind:'chair' as const,centre:q,target:'left'}
    const off=world.register(q,place)
    const pan=group.children[1].getObjectByName('pan') as Mesh
    // The seat authority checks this again on the contact tick, before
    // converting its token. The pan must still underlie both thigh patches.
    const fitted=()=>{
      if(!pan?.visible)return false
      const bounds=new Box3().setFromObject(pan,true)
      if(Math.abs(bounds.max.y-room.y-.461)>.005)return false
      return [-100,100].every(dx=>{
        const local=pan.worldToLocal(group.localToWorld(group.position.clone().set((fit.axis+dx)/1000,.461,(110-fit.out)/1000)))
        pan.geometry.computeBoundingBox()
        const b=pan.geometry.boundingBox!
        return local.x>=b.min.x&&local.x<=b.max.x&&local.z>=b.min.z&&local.z<=b.max.z
      })
    }
    // The interaction owner returns the actor on a cancelled approach.
    // Keep the failed bay unavailable for the rest of the recovery beat.
    const cancel=world.subscribe(e=>{
      if(e.event!=='cancel'||fitted()||recovering.has(id))return
      const read=world.read(q)
      if(!read||!('available' in read)||read.available.includes(place.target))return
      const recovery={actor:e.actor,id,remaining:100}
      recovering.set(id,recovery)
      emitRecovery(recovery,'miss')
    })
    guards.set(q,()=>!recovering.has(id)&&fitted()&&candidate(desk,chair,slot.space).ok)
    deskSeats.set(q,chair)
    const barriers=new Set(stock[desk].parts.flatMap(({bounds:[u,y,v,U,Y,V]})=>{
      if(Y-y<20||Y<25)return []
      const a=(u+U)/2,b=(v+V)/2
      return room.barriers.box(X(a,b),Z(a,b),(U-u)/1000,(V-v)/1000,yaw,room.y+y/1000,(Y-y)/1000,false)
    }))
    barriers.add(room.barriers.circle(q.x,q.z,fit.half/1000-.025,q.y,q.y+.461,false))
    ;(slot.scene??ctx.scene).add(group)
    const station={id,q,fit,group,read:()=>world.read(q),release(){
      if(active.get(id)!==station)return
      if(ctx.city.life.seat?.point===q||world.player.read()&&world.player.read()?.id===world.binding(place).id)world.end('unloaded')
      cancel();recovering.delete(id)
      deskSeats.delete(q)
      off();guards.delete(q);active.delete(id)
      for(const list of room.activity.points.cells.values()){
        const i=list.indexOf(q)
        if(i>=0)list.splice(i,1)
      }
      for(const list of room.barriers.grid.cells.values())
        for(let i=list.length-1;i>=0;i--)if(barriers.has(list[i]))list.splice(i,1)
      const i=room.cleanup.indexOf(station.release)
      if(i>=0)room.cleanup.splice(i,1)
      release(group)
    }}
    active.set(id,station)
    room.cleanup.push(station.release)
    return station
  }
  ctx.onCleanup(()=>{
    clearDeskPose(ctx.avatar)
    for(const st of active.values())st.release()
    for(const g of pending)release(g)
    pending.clear()
  })
  return {candidate,catalogue,prepare,publish,tick,subscribe,station:(id:string)=>active.get(id),
    release:(id:string)=>active.get(id)?.release(),stats:()=>({pending:pending.size,active:active.size})}
}
export type HomeDesks=ReturnType<typeof desks>
export default {
  id:'desks-and-office-chairs-home',scope:'world',requires:['furniture-asset-contract','furniture-interactions','material-library'],
  setup(ctx){
    const world=ctx.get<Interactions>('furniture-interactions')
    if(world.api!==ctx.get<Furniture>('furniture-asset-contract'))throw Error('Mismatched furniture service')
    const service=desks(ctx,world)
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=laboratory(ctx,service,world)
      labs.set(ctx.city.life,qa)
      ctx.onCleanup(registerCapture('desks-and-office-chairs-home',{observe:qa.inspect,dispose:qa.reset}))
      ctx.onCleanup(()=>{labs.delete(ctx.city.life);qa.dispose()})
    }
    return {service,update:({dt})=>service.tick(dt)}
  }
} satisfies Thing
