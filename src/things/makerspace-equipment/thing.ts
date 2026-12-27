import type {Context,Thing} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import {local} from '../../geo.ts'
import {machine,motor,type Machine} from './machines.ts'
import {display} from './display.ts'
import {asset,data} from './bench.ts'
import {readAsset,loadLevel,costFor} from '../asset-pipeline/index.ts'
import type {Furniture,Room as Site,Evidence} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {AudioService,Instrument} from '../audio-system/index.ts'
import {runtimes,type Crafting} from '../crafting-system/thing.ts'
import {caption,original} from '../localized-text-system/controls.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'
import {fitContact} from '../character-animation/hands.ts'
import {Matrix4,Vector3} from 'three'

const owner='makerspace-equipment',key='waterloo/sedra/1/4/1'
const rasp:Instrument=(ctx,dest,time)=>{
  const b=ctx.createBuffer(1,Math.round(ctx.sampleRate*.2),ctx.sampleRate),samples=b.getChannelData(0)
  let peak=0
  for(let i=0;i<samples.length;i++){
    const t=i/b.sampleRate,w=t*2*Math.PI
    samples[i]=Math.min(1,t/.005,(.2-t)/.015)*(.6*Math.sin(950*w+2*Math.sin(57*w))+.4*Math.sin(130*w)*Math.exp(-15*t))
    peak=Math.max(peak,Math.abs(samples[i]))
  }
  for(let i=0;i<samples.length;i++)samples[i]/=peak
  const source=ctx.createBufferSource()
  source.buffer=b;source.connect(dest)
  const ended=new Promise<void>(resolve=>source.onended=()=>{source.disconnect();resolve()})
  source.start(time)
  return {ended,stop:()=>source.stop()}
}
const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function pose(seconds:number){
  const t=seconds%0.6
  return {rise:.12*(ease(t/.35)-ease((t-.35)/.15)),slide:-.09*(ease((t-.5)/.06)-ease((t-.56)/.04))}
}
export type Socket={id:string,kind:Machine,x:number,z:number,yaw:number,owner:string,access:(actor:string)=>boolean,
  power?:()=>boolean,run?:(actor:string)=>boolean}
type Settings={power:boolean,locked:boolean,angle:number,finish:number}
function accepts(v:unknown):v is Record<string,Settings>{
  if(!v||typeof v!=='object'||Array.isArray(v))return false
  return Object.entries(v).every(([k,s])=>k===key&&s&&typeof s.power==='boolean'&&typeof s.locked==='boolean'&&s.angle===0&&s.finish===1)
}
function setup(ctx:Context){
  const localState=accepts(ctx.saved)&&ctx.saved[key]?{...ctx.saved[key]}:{power:true,locked:false,angle:0,finish:1}
  const f=ctx.get<Furniture>('furniture-asset-contract'),c=ctx.get<Crafting>('crafting-system')
  const inv=ctx.get<Inventory>('inventory-and-ownership'),audio=ctx.get<AudioService>('audio-system')
  // A selected spoon remains usable after its bench has streamed out.
  const resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  ctx.onCleanup(resolver.register({id:owner,
    query(v){
      const id=inv.selection(v.actor)
      if(id==='fists'||v.item!=='fists'&&v.item!==id)return []
      const item=inv.get(id)
      if(item?.def.kind!=='wooden-spoon'||item.holder!==v.actor||!item.grip)return []
      return [{id,generation:1,verb:'stir',revision:item.revision,slot:'primary',intent:'use',kind:'use',
        item:v.item,self:id,priority:160,context:{owner:'crafting',target:id},...caption(original('Stir'))}]
    },
    begin(h,o){
      if(inv.selection(h.view.actor)!==o.id)return false
      inv.dispatch(h.view.actor,()=>{})
      return true
    }
  }))
  const def=f.define(asset,data)
  if(!def.ok)throw Error(JSON.stringify(def.errors))
  const bench={manifest:readAsset(asset),definition:def.definition,data,variant:'sedra'}
  function equipment(kind?:Machine){
    if(!kind)return {...bench,spec:undefined}
    const spec=machine(kind),d=f.define(spec.asset,spec.data)
    if(!d.ok)throw Error(JSON.stringify(d.errors))
    return {manifest:readAsset(spec.asset),definition:d.definition,data:spec.data,spec,variant:kind}
  }
  let fixtureKind:Machine|undefined
  const qa=runtimes.get(ctx.city)
  let permission:((actor:string)=>boolean)|undefined
  let serial=0,fixture=false,gap=0,team=false,active:Room|undefined,pending:AbortController|undefined
  let current:ReturnType<typeof install>|undefined,ready:Promise<void>|undefined
  const listeners=new Set<(event:unknown)=>void>()
  function emit(event:unknown){for(const fn of listeners)try{fn(event)}catch(e){console.warn(e)}}
  function install(room:Room,model:Awaited<ReturnType<typeof loadLevel>>,north:boolean,config:ReturnType<typeof equipment>,socket?:Socket){
    const {definition,manifest,data,spec,variant}=config
    const w=spec?.w??1.8,d=spec?.d??.8,front=d/2
    const id=socket?.id??(north?'sedra-fixture'+(spec?'-'+variant:''):key),provider=spec?owner+'/'+id:north?'sedra-fixture':owner
    const x0=socket?.x??-20.759,z0=socket?.z??(north?51.7-front:61.8),[x,z]=room.world(x0,z0),y=room.y,yaw=room.yaw+(socket?.yaw??(north?0:Math.PI))
    const [bx,bz]=local(x,z,yaw,0,front),base={x:bx,y,z:bz},point={...base,y:y+1.05}
    const placement={city:municipality(x,z),room:room.l.b.ref!,level:room.level,anchor:id}
    const site:Site={instance:id,support:{id:'floor',ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:p=>p[1]-y},
      obstacles:[],required:['control','input','output'],connected:true,route:()=>true}
    const q:[number,number,number,number]=[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]
    if(!room.fits(x0,z0,w,d,socket?.yaw??0,0)||!f.fit(definition,{center:[x,y,z],rotation:q},site).ok)throw Error('bench fit')
    for(let i=-Math.ceil(w*10);i<=Math.ceil(w*10);i++)for(let j=0;j<=Math.ceil((d+1.35)*20);j++){
      if(j*.05>d&&(j*.05<d+.25||Math.abs(i)>9))continue
      const [a,b]=local(x,z,yaw,i*.05,j*.05-front)
      if(room.barriers.blocked(a,y,b,.036,2.1))throw Error('bench obstructed')
    }
    const scene=model.scene,part=(name:string)=>model.parts.get(name)!
    scene.position.set(x,y,z);scene.rotation.y=yaw
    let detached=false
    const hidden=new Set<string>()
    const binding=f.bind(definition,{provider,key:id,owner:socket?.owner??'sedra',revision:1,permitted:['player'],
      place:{...placement,support:'floor',xyz:[x,y,z],q}},
      {room:()=>site,dismount(){},perform:(_,actor)=>evidence(actor).clear,clear:()=>true,
        project:(name,blocking)=>{if(blocking)hidden.delete(name);else hidden.add(name);if(!detached)part(name).visible=blocking}})
    const unit=binding.id
    function evidence(actor:string):Evidence{
      const p=ctx.player,[side,front]=local(0,0,-yaw,p.x-bx,p.z-bz)
      const stance=actor==='player'&&Math.abs(side)<=.45&&front>=.25&&front<=1.35
      const level=!detached&&ctx.rooms.active===room,reach=Math.hypot(side,front)<=1.2+1e-9&&Math.abs(p.y-y)<=.45+1e-9
      const ok=level&&reach&&stance&&clear(ctx.physics,{x:p.x,y:p.y+1.374,z:p.z},point)&&
        clear(ctx.physics,{x:p.x,y:p.y+.35,z:p.z},{...base,y:y+.35})
      return {profile:'adult',minute:ctx.clock.current().minute,level,stance,reach,clear:ok}
    }
    const tools=spec?[{id:id+'/'+spec.capability,capability:spec.capability,powered:true,level:variant==='printer'?1:2,
      maxLength:variant==='printer'?256:variant==='laser'?900:1500}]:[{id:'carving',capability:'carving',level:1,powered:false}]
    let job:string|undefined,failed=false,progress=0
    let power=true,loop=false,phase=0,finished=false,duration=30.6
    const powered=()=>power&&(socket?.power?.()??true)
    const panel=spec?display(spec.kind,part,d):undefined
    // Damage is revisioned by Furniture. A loaded job should not refit the room every tick.
    let health:ReturnType<Furniture['read']>|undefined
    const invalidate=f.subscribe({id:unit},()=>{health=undefined})
    let remove:()=>void
    try{remove=c.registerStation({id,place:placement,base,point,slots:1,family:spec?.family??'wood-bench',tools,equipment:unit,
      input:{unit,slot:'input'},output:{unit,slot:'output'},
      sample(actor){
        const ev=evidence(actor),state=health??=f.read(unit,actor)
        const intact=(keys:string[])=>'condition' in state&&state.condition.every(p=>!keys.includes(p.id)||p.cp>0)
        const ready=(!spec?!localState.locked:true)&&intact(data.points[0].required)
        const ok=ev.clear&&ready
        const permitted=socket?socket.access(actor):permission?.(actor)??team
        if(spec)return {open:ok,collect:ev.clear&&permitted&&intact(['frame','shelves']),permitted,power:powered(),
          run:ready&&(socket?.run?.(actor)??permitted),tip:gap+pose(job?c.job(job)?.elapsed??0:0).rise}
        const edge=part('head')
        const clearance=job?pose(c.job(job)?.elapsed??0).rise:0
        edge.position.y=clearance+gap
        const measured=edge.localToWorld(new Vector3(.06,1.085,.314)).y-y-1.085
        return {open:ok,collect:ev.clear&&permitted&&intact(['frame','shelves']),permitted,power:true,tip:Math.abs(measured)}
      },
      guard(actor){
        const state=f.read(unit,actor)
        if(!('revision' in state))return state.reason
        const r=f.reserve({id:unit,producer:owner,operation:id+'-'+(++serial),target:'control',actor,expected:state.revision},evidence(actor))
        const token=r.token
        if(!token)return r.reason
        return {contact:()=>f.contact(token,{...evidence(actor),actor,target:'control',confirmed:true}).ok,
          release:()=>{f.release(token,'end')}}
      }})}catch(error){invalidate();binding.release();throw error}
    const walls=room.barriers.box(x,z,w,d-.08,yaw,y,spec?.h??.9,true)
    room.group.attach(scene)
    let voice:ReturnType<AudioService['register']>|undefined
    try{voice=audio.register(owner,id+'/'+(spec?.kind??'rasp'),{asset:{instrument:spec?motor(spec.kind):rasp},point,gain:spec?.gain??.2,r:2,R:32,send:1,priority:0})}catch{}
    const tip=new Vector3()
    let undoPose:(()=>void)|undefined
    function hands(t:number,remaining:number){
      const body=ctx.avatar.body
      if(!body||body.controlled)return
      const weight=ease(t/.3)*ease(remaining/.1)
      const joints=['Spine','ArmL','ArmR','ForeL','ForeR','HandL','HandR'].map(name=>body.bones[name])
      const rest=joints.map(j=>j.quaternion.clone())
      const spine=body.bones.Spine
      spine.rotation.x+=(-.54-spine.rotation.x)*weight
      ctx.avatar.group.updateMatrixWorld(true)
      for(const side of ['L','R'] as const){
        const lead=side==='R'
        const goal=spec?scene.localToWorld(new Vector3(lead?0:-.13,1.05+(lead?pose(t).rise+gap:0),front)):lead?part('head').localToWorld(new Vector3(.096,1.13,.314)):scene.localToWorld(new Vector3(-.13,1.085,.314))
        fitContact(body,{side,socket:lead?'grip':'palm',object:id,level:'1',part:spec?'control':lead?'head':'jaw',revision:1,
          frame:new Matrix4().makeRotationY(yaw).setPosition(goal),sweep:(a,b)=>clear(ctx.physics,a,b)?undefined:0},weight)
      }
      ctx.avatar.group.updateMatrixWorld(true)
      const applied=joints.map(j=>j.quaternion.clone())
      undoPose=()=>{
        if(body.controlled||body.released)return
        joints.forEach((j,i)=>{if(j.quaternion.equals(applied[i]))j.quaternion.copy(rest[i])})
        ctx.avatar.group.updateMatrixWorld(true)
      }
    }
    function draw(){
      if(detached)return
      undoPose?.();undoPose=undefined
      const status=job?c.job(job):undefined,t=status?.elapsed??0,track=pose(t)
      if(panel&&spec){
        const active=c.machines(id)[0],items=inv.contents(unit)
        const result=items.find(v=>'parent' in v.place&&v.place.slot==='output')
        const running=active?.status==='running',blocked=active?.status==='paused'||active?.status==='clearance'
        const done=result?.def.kind===spec.product
        if(active)duration=active.total
        const frame=panel(active?.elapsed??(finished||done?duration:0),duration,running,blocked,powered(),!!active,done,failed)
        phase=frame.s
        if(job&&t<=.6)hands(t,.6-t)
        if(running){
          voice?.move(frame.tip);voice?.setGain(spec.gain)
          if(!loop)loop=voice?.start({loop:true,programme:()=>phase})??false
        }else if(loop){voice?.stop();loop=false}
        for(const name of hidden)part(name).visible=false
        return frame
      }
      part('jaw').position.z=status?-.03*ease(t/.35):0
      part('head').position.set(track.slide,track.rise+gap,0)
      part('head').visible=!!status
      const items=inv.contents(unit)
      part('blank').visible=failed||items.some(v=>'parent' in v.place&&v.place.slot==='input')
      part('blank').scale.x=failed?.36:1
      part('blank').scale.z=status?1-Math.min(progress,4)*.075:1
      part('blank').position.z=.314*(1-part('blank').scale.z)
      part('blank').scale.y=failed?.5:1
      part('blank').position.y=failed?.5225:0
      part('spoon').visible=items.some(v=>'parent' in v.place&&v.place.slot==='output'&&v.def.kind==='wooden-spoon')
      for(const name of hidden)part(name).visible=false
      tip.set(.06,1.085,.314);part('head').localToWorld(tip)
      if(status){
        hands(t,status.total-t)
        voice?.move(tip);voice?.setGain(.2)
      }
    }
    let output:string|undefined
    const stopInventory=inv.subscribe({},event=>{
      if(output&&event.ids.includes(output)&&event.terms.changes.some(c=>c.cause==='collect'))
        emit({type:'collection',id,ids:event.ids})
    })
    const off=c.subscribe({station:id},e=>{
      if(e.type==='started'){job=e.job;failed=false;finished=false;progress=0}
      if(e.type==='stroke')progress++
      if(e.type==='result'){finished=true;failed=e.result?.outcome==='failed';output=e.result?.item}
      if(e.type==='cancel'||e.type==='finish'){job=undefined;if(e.type==='cancel')voice?.stop()}
      draw()
      if(!spec&&e.type==='stroke')voice?.start({})
      emit(e)
    })
    draw()
    emit({type:'ready',id})
    function detach(){
      if(detached)return
      detached=true
      if(job&&!c.machines(id).length)c.cancel(job)
      undoPose?.();undoPose=undefined
      voice?.dispose();model.release()
      for(const cell of room.barriers.grid.cells.values())for(const w of walls){const i=cell.indexOf(w);if(i>=0)cell.splice(i,1)}
    }
    return {id,unit,point,detach,draw,evidence,voice,setPower:(on:boolean)=>{power=on},read:(actor:string)=>({id,unit,point,tools,job:job??c.machines(id)[0]?.id,physical:f.read(unit,actor),cost:costFor(manifest,variant,0,{instance:id},1)}),
      dispose(){
        detach()
        off();stopInventory();invalidate();remove();binding.release()
        emit({type:'removal',id})
      }}
  }
  function reset(){
    pending?.abort();pending=undefined
    current?.dispose();current=undefined;active=undefined
  }
  function load(room:Room){
    if(room.l.b.ref!=='E5'||room.level!==1||active===room)return
    reset()
    active=room
    const abort=pending=new AbortController()
    const unload=()=>{if(abort===pending){permission=undefined;reset()}}
    room.cleanup.push(unload)
    abort.signal.addEventListener('abort',()=>{
      const i=room.cleanup.indexOf(unload)
      if(i>=0)room.cleanup.splice(i,1)
    },{once:true})
    ready=(async()=>{
      await room.ready
      const config=equipment(fixtureKind)
      const model=await loadLevel(config.manifest,config.variant,0,abort.signal)
      try{abort.signal.throwIfAborted();current=install(room,model,fixture,config)}
      catch(e){model.release();throw e}
    })().catch(e=>{if(!abort.signal.aborted)console.error('Sedra bench',e)})
  }
  type Binding={cancel:()=>void,unload:()=>void,away?:boolean,station?:ReturnType<typeof install>}
  const mounted=new Map<string,Binding>()
  async function mountMachine(room:Room,socket:Socket){
    const prior=mounted.get(socket.id)
    if(prior?.away)prior.cancel()
    if(!socket.id||!room.l.b.ref||mounted.has(socket.id)||socket.id===key)throw Error('Invalid machine binding')
    const abort=new AbortController(),config=equipment(socket.kind)
    const entry:Binding={unload(){
      if(!entry.station||!c.machines(socket.id).length)return entry.cancel()
      entry.away=true
      entry.station.detach()
    },cancel(){
      if(mounted.get(socket.id)!==entry)return
      mounted.delete(socket.id);abort.abort();entry.station?.dispose()
      const i=room.cleanup.indexOf(entry.unload)
      if(i>=0)room.cleanup.splice(i,1)
    }}
    mounted.set(socket.id,entry);room.cleanup.push(entry.unload)
    try{
      await room.ready
      const model=await loadLevel(config.manifest,config.variant,0,abort.signal)
      try{abort.signal.throwIfAborted();entry.station=install(room,model,false,config,socket)}
      catch(e){model.release();throw e}
      return entry.cancel
    }catch(e){entry.cancel();throw e}
  }
  ctx.onCleanup(()=>{for(const item of mounted.values())item.cancel()})
  ctx.rooms.rendered.add(load)
  ctx.onCleanup(()=>{ctx.rooms.rendered.delete(load);reset()})
  function update(){
    if(ctx.rooms.active&&!active)load(ctx.rooms.active)
    if(current&&active===ctx.rooms.active)current.draw()
    for(const [id,item] of mounted){
      if(!item.away)item.station?.draw()
      else if(!c.machines(id).length)item.cancel()
    }
  }
  const service={
    mountMachine,
    catalogue:(site:string)=>Object.freeze(site==='sedra'?[Object.freeze({id:key,family:'wood-bench',bay:4,level:1})]:[]),
    setServiceLocked(locked:boolean){if(localState.locked!==locked){localState.locked=locked;ctx.checkpoint()}},
    read:(id:string,actor:string)=>current?.id===id?current.read(actor):mounted.get(id)?.station?.read(actor),
    subscribe(fn:(event:unknown)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    mount(room:Room,sockets:readonly string[],access:(actor:string)=>boolean){
      if(room!==ctx.rooms.active||room.l.b.ref!=='E5'||room.level!==1||!sockets.includes(key)||permission)throw Error('Invalid Sedra binding')
      permission=access
      load(room)
      return ()=>{if(permission===access)permission=undefined}
    }}
  if(qa&&typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)){
    const state={qa,c,inv,f,audio,store:ctx.get('save-state'),service:{...service,access(allowed:boolean){team=allowed}},ctx,get bench(){return current},set gap(v:number){gap=v},
      async settle(){await ready;return current?.id},
      async mount(north:boolean,kind?:Machine){reset();fixtureKind=kind;fixture=north;update();await ready;return current?.id}}
    Object.assign(window,{sedraQA:state})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'sedraQA'))
  }
  return {service,update,save:()=>({[key]:{...localState}})}
}
export default {id:'makerspace-equipment',version:1,scope:'world',accepts,requires:['save-state','interaction-arbitration','crafting-system','inventory-and-ownership','audio-system','furniture-asset-contract'],setup} satisfies Thing
