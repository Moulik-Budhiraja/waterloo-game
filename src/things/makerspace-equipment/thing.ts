import type {Context,Thing} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import {local} from '../../geo.ts'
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
  const manifest=readAsset(asset),definition=def.definition
  const qa=runtimes.get(ctx.city)
  let permission:((actor:string)=>boolean)|undefined
  let serial=0,fixture=false,gap=0,team=false,active:Room|undefined,pending:AbortController|undefined
  let current:ReturnType<typeof install>|undefined,ready:Promise<void>|undefined
  const listeners=new Set<(event:unknown)=>void>()
  function emit(event:unknown){for(const fn of listeners)try{fn(event)}catch(e){console.warn(e)}}
  function install(room:Room,model:Awaited<ReturnType<typeof loadLevel>>,north:boolean){
    const id=north?'sedra-fixture':key,provider=north?'sedra-fixture':owner
    const z0=north?51.3:61.8,[x,z]=room.world(-20.759,z0),y=room.y,yaw=room.yaw+(north?0:Math.PI)
    const [bx,bz]=local(x,z,yaw,0,.4),base={x:bx,y,z:bz},point={...base,y:y+1.05}
    const placement={city:municipality(x,z),room:'E5',level:1,anchor:id}
    const site:Site={instance:id,support:{id:'floor',ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:p=>p[1]-y},
      obstacles:[],required:['control','input','output'],connected:true,route:()=>true}
    const q:[number,number,number,number]=[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]
    if(!room.fits(-20.759,z0,1.8,.8,0,0)||!f.fit(definition,{center:[x,y,z],rotation:q},site).ok)throw Error('bench fit')
    for(let i=-18;i<=18;i++)for(let j=-8;j<=35;j++){
      if(j>8&&(j<13||Math.abs(i)>9))continue
      const [a,b]=local(x,z,yaw,i*.05,j*.05)
      if(room.barriers.blocked(a,y,b,.036,2.1))throw Error('bench obstructed')
    }
    const scene=model.scene,part=(name:string)=>model.parts.get(name)!
    scene.position.set(x,y,z);scene.rotation.y=yaw
    const hidden=new Set<string>()
    const binding=f.bind(definition,{provider,key:id,owner:'sedra',revision:1,permitted:['player'],
      place:{...placement,support:'floor',xyz:[x,y,z],q}},
      {room:()=>site,dismount(){},perform:(_,actor)=>evidence(actor).clear,clear:()=>true,
        project:(name,blocking)=>{if(blocking)hidden.delete(name);else hidden.add(name);part(name).visible=blocking}})
    const unit=binding.id
    function evidence(actor:string):Evidence{
      const p=ctx.player,[side,front]=local(0,0,-yaw,p.x-bx,p.z-bz)
      const stance=actor==='player'&&Math.abs(side)<=.45&&front>=.25&&front<=1.35
      const level=ctx.rooms.active===room,reach=Math.hypot(side,front)<=1.2+1e-9&&Math.abs(p.y-y)<=.45+1e-9
      const ok=level&&reach&&stance&&clear(ctx.physics,{x:p.x,y:p.y+1.374,z:p.z},point)&&
        clear(ctx.physics,{x:p.x,y:p.y+.35,z:p.z},{...base,y:y+.35})
      return {profile:'adult',minute:ctx.clock.current().minute,level,stance,reach,clear:ok}
    }
    const tools=[{id:'carving',capability:'carving',level:1,powered:false}]
    let job:string|undefined,failed=false,progress=0
    let remove:()=>void
    try{remove=c.registerStation({id,place:placement,base,point,slots:1,family:'wood-bench',tools,equipment:unit,
      input:{unit,slot:'input'},output:{unit,slot:'output'},
      sample(actor){
        const ev=evidence(actor),state=f.read(unit,actor)
        const intact=(keys:string[])=>'condition' in state&&state.condition.every(p=>!keys.includes(p.id)||p.cp>0)
        const ok=ev.clear&&!localState.locked&&intact(data.points[0].required)
        const permitted=permission?.(actor)??team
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
      }})}catch(error){binding.release();throw error}
    const walls=room.barriers.box(x,z,1.8,.72,yaw,y,.9,true)
    room.group.attach(scene)
    let voice:ReturnType<AudioService['register']>|undefined
    try{voice=audio.register(owner,id+'/rasp',{asset:{instrument:rasp},point,gain:.2,r:2,R:32,send:1,priority:0})}catch{}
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
        const goal=lead?part('head').localToWorld(new Vector3(.096,1.13,.314)):scene.localToWorld(new Vector3(-.13,1.085,.314))
        fitContact(body,{side,socket:lead?'grip':'palm',object:id,level:'1',part:lead?'head':'jaw',revision:1,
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
      undoPose?.();undoPose=undefined
      const status=job?c.job(job):undefined,t=status?.elapsed??0,track=pose(t)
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
      if(e.type==='started'){job=e.job;failed=false;progress=0}
      if(e.type==='stroke')progress++
      if(e.type==='result'){failed=e.result?.outcome==='failed';output=e.result?.item}
      if(e.type==='cancel'||e.type==='finish'){job=undefined;if(e.type==='cancel')voice?.stop()}
      draw()
      if(e.type==='stroke')voice?.start({})
      emit(e)
    })
    draw()
    emit({type:'ready',id})
    return {id,unit,point,draw,evidence,voice,read:(actor:string)=>({id,unit,point,tools,job,physical:f.read(unit,actor),cost:costFor(manifest,'sedra',0,{instance:id},1)}),
      dispose(){
        if(job)c.cancel(job)
        undoPose?.()
        off();stopInventory();remove();voice?.dispose();binding.release();model.release()
        for(const cell of room.barriers.grid.cells.values())for(const w of walls){const i=cell.indexOf(w);if(i>=0)cell.splice(i,1)}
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
      const model=await loadLevel(manifest,'sedra',0,abort.signal)
      try{abort.signal.throwIfAborted();current=install(room,model,fixture)}
      catch(e){model.release();throw e}
    })().catch(e=>{if(!abort.signal.aborted)console.error('Sedra bench',e)})
  }
  ctx.rooms.rendered.add(load)
  ctx.onCleanup(()=>{ctx.rooms.rendered.delete(load);reset()})
  function update(){
    if(ctx.rooms.active&&!active)load(ctx.rooms.active)
    if(current&&active===ctx.rooms.active)current.draw()
  }
  const service={
    catalogue:(site:string)=>Object.freeze(site==='sedra'?[Object.freeze({id:key,family:'wood-bench',bay:4,level:1})]:[]),
    setServiceLocked(locked:boolean){if(localState.locked!==locked){localState.locked=locked;ctx.checkpoint()}},
    read:(id:string,actor:string)=>current?.id===id?current.read(actor):undefined,
    subscribe(fn:(event:unknown)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    mount(room:Room,sockets:readonly string[],access:(actor:string)=>boolean){
      if(room!==ctx.rooms.active||room.l.b.ref!=='E5'||room.level!==1||!sockets.includes(key)||permission)throw Error('Invalid Sedra binding')
      permission=access
      load(room)
      return ()=>{if(permission===access)permission=undefined}
    }}
  if(qa&&typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)){
    const state={qa,c,inv,f,audio,service:{...service,access(allowed:boolean){team=allowed}},ctx,get bench(){return current},set gap(v:number){gap=v},
      async settle(){await ready;return current?.id},
      async mount(north:boolean){reset();fixture=north;update();await ready;return current?.id}}
    Object.assign(window,{sedraQA:state})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'sedraQA'))
  }
  return {service,update,save:()=>({[key]:{...localState}})}
}
export default {id:'makerspace-equipment',version:1,scope:'world',accepts,requires:['interaction-arbitration','crafting-system','inventory-and-ownership','audio-system','furniture-asset-contract'],setup} satisfies Thing
