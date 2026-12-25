import type {Thing} from '../feature-modules/index.ts'
import type {PlayerController,MotionEvent} from '../player-controller/controller.ts'
import {controllerTests} from '../player-controller/thing.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import type {PhysicsService,Handle,Vec} from '../physics-and-ragdoll/service.ts'
import {chases} from '../../camera.ts'
import {follow} from './frame.ts'
import {fixture} from './qa.ts'

export const rideTests=new WeakMap<object,ReturnType<typeof fixture>>()
type Carrier={owner:string,assembly:string,part:string,handle:Handle,revision:number,level:number,frictionless?:boolean,allowed?:(fraction:number)=>void}
type Motion=MotionEvent['after']
function sample(m:Motion,bindings:Map<Handle,Carrier>){
  const a=m.floor?.transform
  if(!a||!m.floor||m.owner!=='walker')return null
  const b=bindings.get(a.body)
  return freeze({session:m.session,generation:m.generation,step:m.step,body:a.body,part:m.floor.part,
    carrier:b?.revision===a.revision?b.assembly:JSON.stringify([a.body.owner,a.body.id,a.body.generation]),
    local:a.local,point:a.velocity,relative:m.relative,velocity:m.velocity,phase:m.phase,
    slip:m.residual,grip:null,change:[0,0,0],band:'quiet',angle:0,requested:0,accepted:0})
}
type Ride=ReturnType<typeof sample>
type Event={kind:'attach'|'detach'|'sample',before:Ride,after:Ride,fraction:number,velocity:Vec}
export default {
  id:'moving-platform-riding',requires:['player-controller','physics-and-ragdoll'],
  setup(ctx){
    const c=ctx.get<PlayerController>('player-controller'),chase=chases.get(ctx.camera)
    if(!chase||c.ridingPhysics!==ctx.get<PhysicsService>('physics-and-ragdoll'))throw Error('Missing riding services')
    const carriers=new Map<Handle,Carrier>(),listeners=new Set<(e:Event)=>void>()
    const clean:(()=>void)[]=[]
    ctx.onCleanup(()=>{for(const off of clean.splice(0).reverse())off();listeners.clear();carriers.clear()})
    const readRide=()=>ctx.signal.aborted?null:sample(c.readMotion(),carriers)
    clean.push(c.bindRiding(delta=>follow(chase,delta),h=>{
      const b=carriers.get(h)
      return b&&c.ridingPhysics.read(h)?.revision===b.revision?JSON.stringify([b.owner,b.assembly]):undefined
    },h=>carriers.get(h)?.frictionless===true))
    clean.push(c.onMotion(e=>{
      if(e.stop)carriers.get(e.stop.body)?.allowed?.(e.stop.fraction)
      if(!listeners.size||!['motion','transfer','repair'].includes(e.kind))return
      const before=sample(e.before,carriers),after=sample(e.after,carriers)
      if(!before&&!after)return
      const send=(kind:Event['kind'])=>{
        const event=freeze({kind,before,after,fraction:e.after.fraction,velocity:e.after.velocity})
        for(const f of listeners)try{f(event)}catch{/* isolate observers */}
      }
      if(before?.body!==after?.body||before?.part!==after?.part){
        if(before)send('detach')
        if(after)send('attach')
      }
      send('sample')
    }))
    const service={
      readRide,
      registerCarrier(b:Carrier){
        const s=c.ridingPhysics.read(b.handle)
        if(ctx.signal.aborted||!b.assembly||b.owner!==b.handle.owner||!s||s.mode==='sensor'||
          !s.parts.includes(b.part)||s.revision!==b.revision||s.level!==b.level||carriers.has(b.handle))
          throw Error('Invalid or duplicate carrier')
        const record={...b}
        carriers.set(b.handle,record)
        return ()=>{if(carriers.get(b.handle)===record)carriers.delete(b.handle)}
      },
      previewRide(from:Vec,to:Vec){
        const m=c.readMotion(),path=c.probeMove(m.shape,from,to)
        return freeze({...path,velocity:m.velocity})
      },
      onRide(f:(e:Event)=>void){
        ctx.signal.throwIfAborted()
        listeners.add(f)
        return ()=>{listeners.delete(f)}
      }
    }
    const lab=labs.get(ctx.physics),test=controllerTests.get(ctx.player)
    if(lab&&test){
      const qa=fixture(ctx,test,lab,readRide)
      clean.push(()=>{if(rideTests.get(ctx.player)===qa)rideTests.delete(ctx.player)})
      rideTests.set(ctx.player,qa)
    }
    return {service}
  }
} satisfies Thing
