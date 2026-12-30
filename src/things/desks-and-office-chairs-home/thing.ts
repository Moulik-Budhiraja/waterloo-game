import {audit,allocate,type Request} from './allocation.ts'
import {stream} from './stream.ts'
import {condition} from './condition.ts'
import {DamageModel,type Saved} from '../damage-model/model.ts'
import {station as createStation,valid,type State,type Station} from './station.ts'
import {furniturePose} from './motion.ts'
import {controller} from './controls.ts'
type Saves=Record<string,State>
function accepts(data:unknown):data is Saves{return !!data&&typeof data==='object'&&!Array.isArray(data)}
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
export type Slot={id:string,room:Room,x:number,z:number,yaw:number,desk:Desk,chair:Chair,space:RoomFit,finish?:string,wear?:'clean'|'used'|'worn',scene?:Scene,initial?:State,damage?:Saved}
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
  const saved:Saves=accepts(ctx.saved)?structuredClone(ctx.saved):{}
  const controls=controller(ctx,world.arbitration)
  const active=new Map<string,{generation:number,persistent:boolean,id:string,condition:ReturnType<typeof condition>,work:Station,refresh:()=>void,q:import('../../actions.ts').ActionPoint,fit:ReturnType<typeof candidate>,group:Group,read:()=>ReturnType<Interactions['read']>,release:()=>void}>()
  type Recovery={actor:string,id:string,remaining:number}
  const recovering=new Map<string,Recovery>()
  const listeners=new Set<(event:{actor:string,id:string,event:string})=>void>()
  function emitRecovery({actor,id}:Recovery,event:string){
    for(const listener of listeners)try{listener({actor,id,event})}catch{/* isolate observers */}
  }
  const observers=new Set<(event:string,id:string,generation:number)=>void>()
  let notifying=false
  function emitStation(event:string,id:string,generation:number){
    notifying=true
    try{for(const fn of observers)try{fn(event,id,generation)}catch{/* isolate observers */}}
    finally{notifying=false}
  }
  const loads=stream()
  function tick(dt:number){
    loads.tick(dt*1000)
    controls.step(dt*1000)
    for(const a of active.values()){a.work.tick(dt*1000);a.refresh()}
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
  async function prepare(slot:Slot,parent=ctx.signal,decode?:(name:string)=>Promise<void>){
    if(notifying)throw Error('Nested desk change')
    const {desk,chair}=slot
    const fit=candidate(desk,chair,slot.space)
    if(!fit.ok)throw Error(fit.reasons.join(','))
    const load=loads.begin(slot.id,AbortSignal.any([ctx.signal,parent])),signal=load.signal
    const group=new Group(),loader=new GLTFLoader()
    try{
      for(const name of [desk,chair]){
        signal.throwIfAborted();ctx.signal.throwIfAborted()
        if(decode){await decode(name);signal.throwIfAborted()}
        const model=await loader.loadAsync('/assets/things/desks-and-office-chairs-home/'+name+'.glb')
        group.add(model.scene)
        signal.throwIfAborted()
        if(slot.finish&&name===desk)model.scene.traverse(m=>{
          if(m instanceof Mesh&&/^(worktop|leaf|wing)/.test(m.name))m.material.color.set(slot.finish)
        })
        if(name!=='lift'&&name!=='secretary')batch(model.scene)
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
        bind(m,{owner:'desks-and-office-chairs-home',part:m.name,family,wear:slot.wear??'clean',seed:421},materials)
      })
      pending.add(group)
      const discard=()=>{
        signal.removeEventListener('abort',discard)
        load.finish()
        if(pending.delete(group))release(group)
      }
      signal.addEventListener('abort',discard,{once:true})
      return {slot,group,signal,generation:load.generation,discard,consume(){
        signal.removeEventListener('abort',discard)
        load.finish()
        return pending.delete(group)
      }}
    }catch(e){load.finish();release(group);throw e}
  }
  function publish(ticket:Awaited<ReturnType<typeof prepare>>,admit=()=>true){
    if(notifying)throw Error('Nested desk change')
    const {slot,group,signal}=ticket
    const {room,x,z,yaw,desk,chair,id}=slot
    const fit=candidate(desk,chair,slot.space)
    if(!ticket.consume())throw Error('Spent desk ticket')
    const previous=active.get(id)
    if(!fit.ok||signal.aborted||ctx.signal.aborted||previous?.work.riding().occupied||!admit()){
      release(group);emitStation('failed',id,ticket.generation);throw Error('Unavailable desk')
    }
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const X=(u:number,v:number)=>x+(u*c+v*s)/1000
    const Z=(u:number,v:number)=>z+(v*c-u*s)/1000
    const q=room.activity.seat(X(fit.axis,-fit.out),room.y,Z(fit.axis,-fit.out),yaw)
    const place={kind:'chair' as const,centre:q,target:'left'}
    const removePoint=()=>{
      for(const list of room.activity.points.cells.values()){
        const i=list.indexOf(q)
        if(i>=0)list.splice(i,1)
      }
    }
    let off:()=>void
    try{off=world.register(q,place)}catch(error){removePoint();release(group);throw error}
    const prior=previous?.work.s
    previous?.release()
    let motor:OscillatorNode|undefined
    const sound=(event:string)=>{
      if(event==='silence'){motor?.stop();motor=undefined;return}
      const e=ctx.sound.engine
      if(!e?.active)return
      const pos={x,y:room.y+.74,z}
      if(event==='motor')e.shot('desk-lift',pos,'effects',0,(input,t)=>{
        const c=input.context,osc=c.createOscillator(),gain=c.createGain()
        gain.gain.value=.018;osc.type='triangle';osc.frequency.value=91
        osc.connect(gain).connect(input);osc.start(t);motor=osc;return [osc]
      })
      else e.tone(event==='key'?1020:224,.026,.043,0,.35,pos)
    }
    const work=createStation(id,desk,chair,slot.initial??prior??(!slot.scene?saved[id]:undefined),state=>{
      if(!slot.scene){saved[id]=structuredClone(state);ctx.checkpoint()}
      if(active.has(id))emitStation('changed',id,ticket.generation)
    },sound,()=>ctx.city.life.seat?.point===q,()=>{if(ctx.city.life.seat?.point===q)world.end('support')})
    const parts=condition(work,id,slot.scene?new DamageModel(slot.damage):ctx.get<DamageModel>('damage-model'))
    const uncontrol=controls.add({id,work,group,room})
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
    guards.set(q,()=>work.canSit()&&!recovering.has(id)&&fitted()&&candidate(desk,chair,slot.space).ok)
    deskSeats.set(q,chair)
    const barriers=new Set<import('../../physics.ts').Barrier>()
    function clearShapes(){
      for(const list of room.barriers.grid.cells.values())
        for(let i=list.length-1;i>=0;i--)if(barriers.has(list[i]))list.splice(i,1)
      barriers.clear()
    }
    function rebuild(){
      clearShapes()
      const {height,leaf,drawer,placement}=work.s
      for(const part of stock[desk].parts){
        let [u,y,v,U,Y,V]=part.bounds
        if(Y-y<20||Y<25)continue
        if(desk==='lift'&&!/^(foot|column|collar)/.test(part.id)){
          if(!part.id.startsWith('piston'))y+=height-740
          Y+=height-740
        }
        if(desk==='secretary'){
          if(/^(leaf|stay|strut)/.test(part.id)){
            const mesh=group.children[0].getObjectByName(part.id.replaceAll('.',''))
            if(mesh instanceof Mesh){
              mesh.geometry.computeBoundingBox()
              const b=mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrix)
              ;[u,y,v,U,Y,V]=[...b.min.toArray(),...b.max.toArray()].map(n=>n*1000)
            }else if(leaf===0)continue
          }
          if(/^(drawer|pull)/.test(part.id)){v-=drawer;V-=drawer}
        }
        const a=(u+U)/2,b=(v+V)/2
        for(const shape of room.barriers.box(X(a,b),Z(a,b),(U-u)/1000,(V-v)/1000,yaw,room.y+y/1000,(Y-y)/1000,false))barriers.add(shape)
      }
      if(placement!=='held'){
        const here=placement==='desk'
        barriers.add(room.barriers.circle(here?q.x:X(2150,0),here?q.z:Z(2150,0),fit.half/1000-.025,q.y,.461,false))
      }
    }
    ;(slot.scene??ctx.scene).add(group)
    let previousPose=''
    function refresh(){
      const {height,drawer,leaf,placement}=work.s
      const key=[height,drawer,leaf,placement].join('/')
      if(previousPose===key)return
      previousPose=key
      furniturePose(group,work.s);rebuild()
    }
    refresh()
    const station={generation:ticket.generation,persistent:!slot.scene,id,q,fit,group,condition:parts,work,refresh,read:()=>world.read(q),release(){
      if(notifying)throw Error('Nested desk change')
      if(active.get(id)!==station)return
      if(ctx.city.life.seat?.point===q||world.player.read()&&world.player.read()?.id===world.binding(place).id)world.end('unloaded')
      work.suspend();parts.dispose();uncontrol();cancel();recovering.delete(id)
      deskSeats.delete(q)
      off();guards.delete(q);active.delete(id)
      removePoint()
      clearShapes()
      const i=room.cleanup.indexOf(station.release)
      if(i>=0)room.cleanup.splice(i,1)
      release(group)
      emitStation('removed',id,ticket.generation)
    }}
    active.set(id,station)
    room.cleanup.push(station.release)
    emitStation('ready',id,ticket.generation)
    return station
  }
  ctx.onCleanup(()=>{
    observers.clear()
    loads.clear()
    clearDeskPose(ctx.avatar)
    for(const st of active.values())st.release()
    for(const g of pending)release(g)
    pending.clear()
  })
  return {save:()=>{
    const copy=structuredClone(saved)
    for(const a of active.values())if(a.persistent)copy[a.id]=structuredClone(a.work.s)
    return copy
  },controls,audit,allocate,
    // The room issuer retains ownership of placement, beneficiary and title.
    // Shared dining and unmet requirements never produce an extra chair.
    async enroll(request:Request,frame:Pick<Slot,'room'|'x'|'z'|'yaw'|'scene'>,signal=ctx.signal){
      const choice=allocate(request)
      if(choice.status!=='dedicated')return {choice}
      const {id,desk,chair,finish,wear}=choice
      const ticket=await prepare({...frame,id,desk,chair,finish,wear,space:request.space},signal)
      return {choice,ticket}
    },
    on(fn:Parameters<typeof observers.add>[0]){observers.add(fn);return ()=>observers.delete(fn)},
    preview:(id:string,space:RoomFit)=>{
      const a=active.get(id)
      if(a)return candidate(a.fit.desk,a.fit.chair,space)
    },
    stop:loads.stop,riding:(id:string)=>active.get(id)?.work.riding(),candidate,catalogue,prepare,publish,tick,subscribe,station:(id:string)=>active.get(id),
    release:(id:string)=>{loads.stop(id);active.get(id)?.release()},stats:()=>({pending:pending.size,active:active.size,loading:loads.count(),materials:surfaces.size})}
}
export type HomeDesks=ReturnType<typeof desks>
export default {
  id:'desks-and-office-chairs-home',scope:'world',version:1,accepts,requires:['damage-model','player-activity-state','furniture-asset-contract','furniture-interactions','material-library'],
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
    return {service,save:service.save,update:({dt})=>service.tick(dt)}
  }
} satisfies Thing
