import type {Context,Thing} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import {local} from '../../geo.ts'
import {machine,motor,manual,type motion,type Machine,type Variant} from './machines.ts'
import {catalogue,layout,footprints,sites,placement as placementFor,access,type Credentials,type Kind,type Venue,type Placement} from './sites.ts'
import {finish,allocation} from './finish.ts'
import {handTrack,strike} from './manual.ts'
import {display,finishPanel,indicators} from './display.ts'
import {asset,data} from './bench.ts'
import {readAsset,loadLevel,costFor} from '../asset-pipeline/index.ts'
import type {Furniture,Room as Site,Evidence} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {AudioService,Instrument} from '../audio-system/index.ts'
import {runtimes,type Crafting} from '../crafting-system/thing.ts'
import {caption} from '../localized-text-system/controls.ts'
import {ref} from '../localized-text-system/index.ts'
import {verbName} from '../crafting-interface/names.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import {clear,intersects} from '../interaction-arbitration/geometry.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'
import {fitContact} from '../character-animation/hands.ts'
import {Matrix4,Vector3,Group,Scene,HemisphereLight,Color,type Object3D,type Mesh} from 'three'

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
export type Socket={operators?:readonly string[],id:string,kind:Kind,variant?:Variant,collect?:(actor:string)=>boolean,sweep?:()=>boolean,x:number,z:number,yaw:number,owner:string,access:(actor:string)=>boolean,
  actor?:(id:string)=>{x:number,y:number,z:number,room:Room}|undefined,power?:()=>boolean,run?:(actor:string)=>boolean}
type Settings={power:boolean,locked:boolean,angle:number,finish:number}
function accepts(v:unknown):v is Record<string,Settings>{
  if(!v||typeof v!=='object'||Array.isArray(v))return false
  return Object.entries(v).every(([k,s])=>(k===key||!!placementFor(k))&&s&&typeof s.power==='boolean'&&typeof s.locked==='boolean'&&(s.angle===0||s.angle===90)&&s.finish===1)
}
export type ProcessContext=Readonly<{
  id:string,scene:Object3D,variant:string,bed:readonly number[],active?:ReturnType<Crafting['machines']>[number],
  output?:string,result?:string,failed:boolean,hidden:ReadonlySet<string>
}>
export type Process={
  settle?:(id:string,actor:string,receipt:{item:string}|{drawing:string},transfer:()=>boolean)=>boolean,
  revision:number,run?:(product:string,route:string,station:string)=>number|undefined,change?:(event:unknown)=>void,
  // Apply a station's physical insert before Furniture verifies the stores and collision.
  insert?:(spec:ReturnType<typeof machine>,id:string)=>readonly number[]
  upgrade?:(provider:string,id:string)=>void
  collect?:(station:string,actor:string)=>boolean,pickup?:(station:string)=>number|undefined,snap?:Instrument,
  prepare?:(signal:AbortSignal)=>Promise<void>,
  motor?:(product:string)=>Instrument|undefined,release?:(parts:ReadonlyMap<string,Object3D>,scene:Object3D)=>void,
  process?:(request:Parameters<NonNullable<import('../crafting-system/catalogue.ts').Station['process']>>[0],
    site:{room:Room,x:number,y:number,z:number,yaw:number,detached:boolean,hidden:ReadonlySet<string>})=>{drawing:string,beneficiary?:string}|{reason:string}|undefined,
  motion?:(frame:unknown,parts:ReadonlyMap<string,Object3D>,context?:ProcessContext)=>void|{gain:number}
}
export type MachineFrame=ReturnType<typeof motion>&{tip:Vector3}
export type Equipment=ReturnType<typeof setup>['service']
function setup(ctx:Context){
  const saved:Record<string,Settings>=accepts(ctx.saved)?structuredClone(ctx.saved):{}
  const localState=accepts(ctx.saved)&&ctx.saved[key]?{...ctx.saved[key]}:{power:true,locked:false,angle:0,finish:1}
  const f=ctx.get<Furniture>('furniture-asset-contract'),c=ctx.get<Crafting>('crafting-system')
  const inv=ctx.get<Inventory>('inventory-and-ownership'),audio=ctx.get<AudioService>('audio-system')
  saved[key]=localState
  const processes=new Map<string,Process>()
  const providerFor=(family:string,id:string)=>processes.get(JSON.stringify([family,id]))??processes.get(family)
  const verbs:Record<string,string>={'wooden-spoon':'Stir','gear-reducer':'Turn','cable-clip':'Fasten','dough-scraper':'Scrape','drill-template':'Align','layout-stencil':'Align','bike-tail-light':'Signal','napkin-ring':'Bundle'}
  // A selected product remains usable after its station streams out.
  const resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  ctx.onCleanup(resolver.register({id:owner,
    query(v){
      const id=inv.selection(v.actor)
      if(id==='fists'||v.item!=='fists'&&v.item!==id)return []
      const item=inv.get(id)
      if(!item||!Object.hasOwn(verbs,item.def.kind)||item.holder!==v.actor||!item.grip)return []
      return [{id,generation:1,verb:verbs[item.def.kind].toLowerCase(),revision:item.revision,slot:'primary',intent:'use',kind:'use',
        item:v.item,self:id,priority:160,context:{owner:'crafting',target:id},...caption(ref('interaction.prompt.use',{use:verbName(verbs[item.def.kind])}))}]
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
  function equipment(kind?:Kind,variant?:Variant,id?:string){
    if(!kind||kind==="bench")return {...bench,spec:undefined}
    const spec=machine(kind,variant)
    const bed=id?providerFor(spec.family,id)?.insert?.(spec,id):undefined
    const d=f.define(spec.asset,spec.data)
    if(!d.ok)throw Error(JSON.stringify(d.errors))
    return {manifest:readAsset(spec.asset),definition:d.definition,data:spec.data,spec,variant:spec.data.variant,bed}
  }
  let silent=false,blockedShelf=false,fixtureKind:Machine|undefined,fixtureVariant:Variant|undefined
  const qa=runtimes.get(ctx.city)
  let permission:((actor:string)=>boolean)|undefined
  let serial=0,fixture=false,gap=0,team=false,active:Room|undefined,pending:AbortController|undefined
  let current:ReturnType<typeof install>|undefined,ready:Promise<void>|undefined
  const listeners=new Set<(event:unknown)=>void>()
  function emit(event:unknown){for(const fn of listeners)try{fn(event)}catch(e){console.warn(e)}}
  function install(room:Room,model:Awaited<ReturnType<typeof loadLevel>>,north:boolean,config:ReturnType<typeof equipment>,socket?:Socket){
    const {definition,manifest,data,spec,variant}=config
    const w=spec?.w??1.8,d=spec?.d??.8,front=d/2
    const id=socket?.id??(north?'sedra-fixture'+(spec?'-'+(fixtureVariant??variant):''):key),provider=id===key?owner:spec||socket?owner+'/'+id:north?'sedra-fixture':owner
    const unobstructed=(cx:number,cz:number,rotation:number)=>{
      if(!room.fits(cx,cz,w,d,rotation,0))return false
      const [x,z]=room.world(cx,cz)
      for(let i=-Math.ceil(w*10);i<=Math.ceil(w*10);i++)for(let j=0;j<=Math.ceil((d+1.35)*20);j++){
        if(j*.05>d&&(j*.05<d+.25||Math.abs(i)>9))continue
        const [a,b]=local(x,z,room.yaw+rotation,i*.05,j*.05-front)
        if(room.barriers.blocked(a,room.y,b,.036,2.1))return false
      }
      return true
    }
    let position=socket??{x:-20.759,z:north?51.7-front:61.8,yaw:north?0:Math.PI}
    if(!unobstructed(position.x,position.z,position.yaw)){
      if(north||socket)throw Error('Station obstructed '+id)
      const alternate=layout('sedra',[-23.9,57.1,-18.2,62.9],(row,p)=>row.id===key&&unobstructed(p.x,p.z,p.yaw),key).get(key)
      if(!alternate)throw Error('No clear Sedra position')
      position=alternate
    }
    const [x,z]=room.world(position.x,position.z),y=room.y,yaw=room.yaw+position.yaw
    const [bx,bz]=local(x,z,yaw,0,front),base={x:bx,y,z:bz},point={...base,y:y+1.05}
    const placement={city:municipality(x,z),room:room.l.b.ref!,level:room.level,anchor:id}
    const site:Site={instance:id,support:{id:'floor',ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:p=>p[1]-y},
      obstacles:[],required:['control','input','output'],connected:true,route:()=>true}
    const q:[number,number,number,number]=[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]
    if(!f.fit(definition,{center:[x,y,z],rotation:q},site).ok)throw Error('Station fit '+id)
    const scene=model.scene,part=(name:string)=>model.parts.get(name)!
    scene.position.set(x,y,z);scene.rotation.y=yaw
    let detached=false
    const hidden=new Set<string>()
    if(spec)providerFor(spec.family,id)?.upgrade?.(provider,id)
    const binding=f.bind(definition,{provider,key:id,owner:socket?.owner??'sedra',revision:1,permitted:['player',...socket?.operators??[]],
      place:{...placement,support:'floor',xyz:[x,y,z],q}},
      {room:()=>site,dismount(){},perform:(_,actor)=>evidence(actor).clear,clear:()=>true,
        project:(name,blocking)=>{if(blocking)hidden.delete(name);else hidden.add(name);if(!detached)part(name).visible=blocking}})
    const unit=binding.id
    function evidence(actor:string):Evidence{
      const p=actor==='player'?ctx.player:socket?.actor?.(actor)
      if(!p)return {profile:'adult',minute:ctx.clock.current().minute,level:false,stance:false,reach:false,clear:false}
      const [side,front]=local(0,0,-yaw,p.x-bx,p.z-bz)
      const stance=Math.abs(side)<=.45&&front>=.25&&front<=1.35
      const level=!detached&&(actor==='player'?ctx.rooms.active===room:'room' in p&&p.room===room),reach=Math.hypot(side,front)<=1.2+1e-9&&Math.abs(p.y-y)<=.45+1e-9
      const ok=level&&reach&&stance&&clear(ctx.physics,{x:p.x,y:p.y+1.374,z:p.z},point)&&
        clear(ctx.physics,{x:p.x,y:p.y+.35,z:p.z},{...base,y:y+.35})
      return {profile:'adult',minute:ctx.clock.current().minute,level,stance,reach,clear:ok}
    }
    const row=placementFor(id),bed='bed' in config&&config.bed||row?.bed,family=spec?.family??'wood-bench'
    const settings=saved[id]??{power:true,locked:false,angle:0,finish:1}
    const specialist=()=>providerFor(family,id)
    let pinned:Process|undefined
    const tools=spec?[{id:id+'/'+spec.capability,capability:spec.capability,powered:spec.kind!=='wall',level:['printer','solder','sewing'].includes(spec.kind)?1:2,
      maxLength:bed?.length?Math.floor(bed[0]):spec.kind==='printer'?256:spec.kind==='laser'?900:1500}]:[{id:'carving',capability:'carving',level:1,powered:false}]
    let worker:string|undefined,job:string|undefined,failed=false,progress=0
    let power=settings.power,loop=false,phase=0,finished=false,duration=30.6
    const powered=()=>power&&(socket?.power?.()??true)
    const hand=spec&&manual(spec.kind)?handTrack(spec.kind,part,d):undefined
    if(spec)finishPanel(part('control') as Mesh,d,row?.ordinal??1,row?.finish==='worn')
    if(hand)part('control').position.x=spec?.kind==='sewing'?.34:-.37
    const signal=hand&&spec?.kind!=='wall'?indicators(part,d):undefined
    const panel=spec&&!hand?display(spec.kind,part,d):undefined
    let angle=settings.angle?0:Math.PI/2
    // Test external solids against the quarter-disc swept by the worktop.
    const sweep=()=>{
      if(spec?.kind!=='wall')return true
      if(blockedShelf||socket?.sweep?.()===false)return false
      const candidates=room.barriers.grid.at(x,z)
      if(!candidates)return true
      for(const wall of candidates){
        if(wall.breached||walls.includes(wall)||wall.top<y+.85||wall.base>y+1.45)continue
        const rise=Math.max(0,wall.base-y-.9)
        const length=Math.sqrt(Math.max(0,.55**2-rise**2))
        const a=local(0,0,-yaw,wall.a[0]-x,wall.a[1]-z),b=local(0,0,-yaw,wall.b[0]-x,wall.b[1]-z)
        const span={...wall,a,b,base:0,top:1}
        const corners=[[-.635,-.2],[.635,-.2],[.635,length-.2],[-.635,length-.2]].map(([x,z])=>({x,y:0,z}))
        if(Math.abs(a[0])<=.635&&a[1]>=-.2&&a[1]<=length-.2||corners.some((p,i)=>intersects(p,corners[(i+1)%4],span)))return false
      }
      return true
    }
    const shelf=(down:boolean)=>{
      const next=down?0:Math.PI/2
      if(angle===next||!sweep())return
      angle=next
      if(row){settings.angle=down?90:0;saved[id]=settings;ctx.checkpoint()}
    }
    // Damage is revisioned by Furniture. A loaded job should not refit the room every tick.
    let health:ReturnType<Furniture['read']>|undefined
    const invalidate=f.subscribe({id:unit},event=>{
      health=undefined
      if(event.invalidated.length)emit({type:'invalidation',id,event})
    })
    const walls=room.barriers.box(x,z,w,d-.08,yaw,y,spec?.h??.9,true)
    function clearWalls(){
      for(const cell of room.barriers.grid.cells.values())for(const wall of walls){
        const i=cell.indexOf(wall);if(i>=0)cell.splice(i,1)
      }
    }
    let remove:()=>void
    try{remove=c.registerStation({id,place:placement,base,point,slots:1,family,run:(product,route)=>(pinned??specialist())?.run?.(product,route,id),
      settle:spec?.kind==='printer'?(actor,receipt,transfer)=>{
        const provider=pinned??specialist()
        return provider?.settle?provider.settle(id,actor,receipt,transfer):transfer()
      }:undefined,
      process:request=>(pinned??specialist())?.process?.(request,{room,x,y,z,yaw,detached,hidden}),tools,equipment:unit,
      input:{unit,slot:'input'},output:{unit,slot:'output'},
      sample(actor){
        const ev=evidence(actor),state=health??=f.read(unit,actor)
        const intact=(keys:string[])=>'condition' in state&&state.condition.every(p=>!keys.includes(p.id)||p.cp>0)
        const ready=!settings.locked&&intact(data.points[0].required)&&sweep()
        const ok=ev.clear&&ready
        const permitted=socket?socket.access(actor):permission?.(actor)??team
        if(spec)return {open:ok,collect:ev.clear&&(socket?.collect?.(actor)??permitted)&&intact(['frame','shelves'])&&
          ((pinned??specialist())?.collect?.(id,actor)??true),permitted,power:powered(),
          run:ready&&(socket?.run?.(actor)??permitted),tip:gap+pose(job?c.job(job)?.elapsed??0:0).rise}
        const edge=part('head')
        const clearance=job?pose(c.job(job)?.elapsed??0).rise:0
        edge.position.y=clearance+gap
        const measured=edge.localToWorld(new Vector3(.06,1.085,.314)).y-y-1.085
        return {open:ok,collect:ev.clear&&(socket?.collect?.(actor)??permitted)&&intact(['frame','shelves']),permitted,power:true,tip:Math.abs(measured)}
      },
      guard(actor){
        const state=f.read(unit,actor)
        if(!('revision' in state))return state.reason
        const r=f.reserve({id:unit,producer:owner,operation:id+'-'+(++serial),target:'control',actor,expected:state.revision},evidence(actor))
        const token=r.token
        if(!token)return r.reason
        return {contact:()=>f.contact(token,{...evidence(actor),actor,target:'control',confirmed:true}).ok,
          release:()=>{f.release(token,'end')}}
      }})}catch(error){clearWalls();invalidate();binding.release();throw error}
    const releaseFinish=finish(scene)
    room.group.attach(scene)
    let voice:ReturnType<AudioService['register']>|undefined
    const fallback=spec&&!manual(spec.kind)?motor(spec.kind):rasp
    const programme:Instrument=(...args)=>{
      const process=pinned??specialist()
      const active=process?.motor&&c.machines(id)[0]
      return (active&&process?.motor?.(active.product)||!active&&process?.snap||fallback)(...args)
    }
    try{if(!silent)voice=audio.register(owner,id+'/'+(spec?.kind??'rasp'),{asset:{instrument:spec?manual(spec.kind)?strike(spec.kind,()=>progress>=Math.round(duration/.6)):programme:rasp},point,gain:spec?.gain??.2,r:2,R:32,send:1,priority:0})}catch{}
    const tip=new Vector3()
    let undoPose:(()=>void)|undefined
    function hands(t:number,remaining:number,pickup=false){
      const body=ctx.avatar.body
      if(!pickup&&worker!=='player'||!body||body.controlled)return
      const weight=ease(t/.3)*ease(remaining/.1)
      const names=['Spine','ArmL','ArmR','ForeL','ForeR','HandL','HandR']
      if(pickup)names.push('ThighL','ShinL','FootL','ThighR','ShinR','FootR')
      const joints=names.map(name=>body.bones[name])
      const hips=body.bones.Hips,standing=hips.position.y
      const rest=joints.map(j=>j.quaternion.clone())
      // Lower the pelvis toward the shelf, solving both knees against
      // the planted ankle targets before fitting the wrists.
      if(pickup){
        hips.position.y-=.836*(1-Math.cos(1.04*weight))
        ctx.avatar.feet.refit(ctx.avatar)
      }
      const lowered=hips.position.y
      const spine=body.bones.Spine
      spine.rotation.x+=((pickup?-1.22:hand?-.84:-.54)-spine.rotation.x)*weight
      ctx.avatar.group.updateMatrixWorld(true)
      for(const side of ['L','R'] as const){
        const lead=side==='R'
        const goal=pickup?scene.localToWorld(new Vector3(lead?0:-.13,.387+(lead?pose(t).rise+gap:0),front-.02)):
          hand&&spec?lead?
          spec.kind==='sewing'?scene.localToWorld(new Vector3(-.15,.994+pose(t).rise,.115)):
            part('head').localToWorld(new Vector3(0,spec.kind==='wall'?.93:1.125,0)):
          scene.localToWorld(new Vector3(spec.kind==='sewing'?-.29:-.12,.96,.26)):spec?scene.localToWorld(new Vector3(lead?0:-.13,1.05+(lead?pose(t).rise+gap:0),front)):lead?part('head').localToWorld(new Vector3(.096,1.13,.314)):scene.localToWorld(new Vector3(-.13,1.085,.314))
        fitContact(body,{side,socket:pickup?'fingertip':lead?'grip':'palm',object:id,level:'1',part:spec?'control':lead?'head':'jaw',revision:1,
          frame:new Matrix4().makeRotationY(yaw).setPosition(goal),sweep:(a,b)=>{
            if(clear(ctx.physics,a,b))return
            // The perimeter blocks walking, but the authored work above the
            // deck is reachable from its clear front edge.
            if(pickup&&scene.worldToLocal(b.clone()).z>=front-.021&&evidence('player').clear)return
            if(hand&&b.y>=y+.9&&evidence('player').clear){
              const target=scene.worldToLocal(b.clone())
              if(Math.abs(target.x)<=w/2&&Math.abs(target.z)<=front)return
            }
            return 0
          }},weight)
      }
      ctx.avatar.group.updateMatrixWorld(true)
      const applied=joints.map(j=>j.quaternion.clone())
      undoPose=()=>{
        if(body.controlled||body.released)return
        if(pickup&&hips.position.y===lowered)hips.position.y=standing
        joints.forEach((j,i)=>{if(j.quaternion.equals(applied[i]))j.quaternion.copy(rest[i])})
        ctx.avatar.group.updateMatrixWorld(true)
      }
    }
    function draw(){
      if(detached)return
      undoPose?.();undoPose=undefined
      const status=job?c.job(job):undefined,t=status?.elapsed??0,track=pose(t)
      if(hand&&spec){
        const items=inv.contents(unit),full=items.some(v=>'parent' in v.place&&v.place.slot==='output')
        const loaded=items.some(v=>'parent' in v.place&&v.place.slot==='input')
        if(status)duration=status.total
        signal?.(full?10:Math.floor(10*progress/Math.round(duration/.6)),!!status,failed,powered())
        if(spec.kind==='wall')shelf(!!status||full)
        const frame=hand(t,duration,progress,track.rise+gap,!!status,loaded,full,failed,angle)
        if(status){hands(t,duration-t);voice?.move(frame.tip);voice?.setGain(spec.gain)}
        try{pinned?.motion?.(frame,model.parts)}catch(error){console.warn(error)}
        for(const name of hidden)part(name).visible=false
        return frame
      }
      if(panel&&spec){
        const active=c.machines(id)[0],items=inv.contents(unit)
        const result=items.find(v=>'parent' in v.place&&v.place.slot==='output')
        const running=active?.status==='running',blocked=active?.status==='paused'||active?.status==='clearance'
        const done=result?.def.kind===spec.product
        if(active)duration=active.total
        const frame=panel(active?.elapsed??(finished||done?duration:0),duration,running,blocked,powered(),!!active,done,failed)
        let gain=spec.gain
        const process=pinned??specialist()
        try{
          const adjusted=process?.motion?.(frame,model.parts,Object.freeze({id,scene,variant,active,output:result?.id,result:result?.def.kind,failed,hidden,
            bed:bed??(spec.kind==='laser'?[900,600]:[])}))
          if(adjusted)gain=adjusted.gain
        }catch(error){console.warn(error)}
        phase=frame.s
        const pickup=process?.pickup?.(id)
        if(pickup!==undefined)hands(pickup,.6-pickup,true)
        else if(job&&t<=.6)hands(t,.6-t)
        if(running){
          voice?.move(frame.tip);voice?.setGain(gain)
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
      return {tip,progress}
    }
    let output=inv.contents(unit).find(v=>'parent' in v.place&&v.place.slot==='output')?.id
    const stopInventory=inv.subscribe({},event=>{
      if(output&&event.ids.includes(output)&&event.terms.changes.some(c=>c.cause==='collect')){
        emit({type:'collection',id,output,ids:event.ids,serial:event.terms.serial})
        output=undefined
      }
    })
    const off=c.subscribe({station:id},e=>{
      if(e.type==='started'){worker=e.actor;pinned=specialist();job=e.job;failed=false;finished=false;progress=0}
      if(e.type==='stroke')progress++
      if(e.type==='result'){finished=true;failed=e.result?.outcome==='failed';output=e.result?.item}
      if(e.type==='cancel'||e.type==='finish'){job=undefined;if(e.type==='cancel')voice?.stop()}
      draw()
      if((!spec||hand)&&e.type==='stroke')voice?.start({})
      try{pinned?.change?.(e)}catch(error){console.warn(error)}
      if(e.type==='cancel'||e.type==='result'||e.type==='miss')pinned=undefined
      const phase:Record<string,string>={started:'start',stroke:'contact',paused:'pause',resumed:'resume',result:'result',cancel:'invalidation'}
      if(phase[e.type])emit({...e,id,type:phase[e.type]})
    })
    draw()
    emit({type:'ready',id})
    function detach(){
      if(detached)return
      detached=true
      if(job&&!c.machines(id).length)c.cancel(job)
      undoPose?.();undoPose=undefined
      try{(pinned??specialist())?.release?.(model.parts,scene)}catch(error){console.warn(error)}
      voice?.dispose();releaseFinish();model.release()
      clearWalls()
    }
    return {id,unit,point,scene,manifest,variant,keys:binding.keys,detach,draw,evidence,voice,
      setPower(on:boolean){
        if(power===on)return
        power=on
        if(row){settings.power=on;saved[id]=settings;ctx.checkpoint()}
      },
      read(actor:string){
        const active=c.machines(id)[0],permitted=socket?.access(actor)??permission?.(actor)??team
        const physical=f.read(unit,actor)
        const result=inv.contents(unit).find(v=>'parent' in v.place&&v.place.slot==='output')
        const status=settings.locked||row?.service===false&&!permitted?'service':!powered()?'off':
          active?.status??(job?'working':result?'full':permitted?'ready':'closed')
        const inspection=permitted||socket?.collect?.(actor)
        return {id,unit,point:{...point},yaw,family,reach:1.2,permitted,status,revision:settings.finish,process:pinned?.revision,
          output:inspection?result?.id:undefined,tools:tools.map(t=>({...t})),job:job??active?.id,physical,
          bed,progress:active?.progress??(result?1:progress/Math.max(1,Math.round(duration/.6))),
          free:!active&&!job&&!result,cost:costFor(manifest,variant,0,{instance:id},1)}
      },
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
    if(room.l.b.ref!=='E5'||room.level!==1||active===room||mounted.has(key))return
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
      const id='sedra-fixture-'+(fixtureVariant??fixtureKind)
      const config=equipment(fixtureKind,fixtureVariant,fixture?id:undefined)
      if(config.spec&&fixture)await providerFor(config.spec.family,id)?.prepare?.(abort.signal)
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
    if(!socket.id||!room.l.b.ref||mounted.has(socket.id)||current?.id===socket.id)throw Error('Invalid machine binding')
    const abort=new AbortController(),config=equipment(socket.kind,socket.variant,socket.id)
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
      if(config.spec)await providerFor(config.spec.family,socket.id)?.prepare?.(abort.signal)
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
    snap(id:string){
      const station=current?.id===id?current:mounted.get(id)?.station
      if(!station||!providerFor(c.station(id)?.family??'',id)?.snap||c.machines(id).length)return
      station.voice?.setGain(.14)
      station.voice?.start({})
    },
    setPower(id:string,on:boolean){
      const station=current?.id===id?current:mounted.get(id)?.station
      station?.setPower(on)
      return !!station
    },
    catalogue,layout,
    bindProcess(family:string,provider:Process,station?:string){
      if(station)family=JSON.stringify([family,station])
      if(processes.has(family)||!Number.isSafeInteger(provider.revision)||provider.revision<1)throw Error('Invalid process')
      const handle=Object.freeze({...provider})
      processes.set(family,handle)
      return ()=>{if(processes.get(family)===handle)processes.delete(family)}
    },
    destroy(id:string){
      const target=mounted.get(id)
      if(!target?.station&&current?.id!==id)return false
      c.destroyed(id)
      if(target)target.cancel();else reset()
      return true
    },
    async mountGroup(room:Room,site:Venue,sockets:ReadonlyMap<string,{x:number,z:number,yaw:number,sweep?:()=>boolean,actor?:Socket['actor'],operators?:Socket['operators']}>,credentials:(actor:string,row:Placement)=>Credentials){
      if(catalogue(site).some(r=>mounted.has(r.id)&&!mounted.get(r.id)?.away))throw Error('Duplicate group')
      if(site==='sedra'&&current?.id===key){
        if(current.read('player').job)throw Error('Sedra bench in use')
        reset()
      }
      const releases:(()=>void)[]=[]
      const remove=()=>{for(const fn of releases.splice(0))fn()}
      try{
        for(const row of catalogue(site)){
          const socket=sockets.get(row.id)
          if(!socket)throw Error('Missing socket '+row.id)
          const policy=(actor:string)=>access(row,ctx.clock.current(),credentials(actor,row))
          releases.push(await mountMachine(room,{...socket,id:row.id,kind:row.kind,variant:row.variant==='sedra'?undefined:row.variant,
            owner:site,access:a=>policy(a).permitted,collect:a=>policy(a).collect,run:a=>policy(a).run,power:()=>policy('player').power}))
        }
        return remove
      }catch(e){remove();throw e}
    },
    setServiceLocked(locked:boolean){if(localState.locked!==locked){localState.locked=locked;ctx.checkpoint()}},
    read:(id:string,actor:string)=>current?.id===id?current.read(actor):mounted.get(id)?.station?.read(actor),
    subscribe(fn:(event:unknown)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    mount(room:Room,sockets:readonly string[]|{site:Venue,positions:ReadonlyMap<string,{x:number,z:number,yaw:number}>},access:(actor:string)=>boolean|Credentials){
      if('site' in sockets)return service.mountGroup(room,sockets.site,sockets.positions,actor=>{
        const reply=access(actor)
        return typeof reply==='boolean'?{open:reply}:reply
      })
      if(room!==ctx.rooms.active||room.l.b.ref!=='E5'||room.level!==1||!sockets.includes(key)||permission)throw Error('Invalid Sedra binding')
      const grant=(actor:string)=>{
        const reply=access(actor)
        return typeof reply==='boolean'?reply:reply.team===4||!!reply.staff
      }
      permission=grant
      load(room)
      return ()=>{if(permission===grant)permission=undefined}
    }}
  if(qa&&typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)){
    const state={qa,c,inv,f,audio,sites,access,allocation,footprints,loadLevel,costFor,reset,equipment,Scene,HemisphereLight,Color,
      get damage(){return ctx.get('damage-model')},
      isolated(room:Room){
        const floor=Object.create(room) as Room
        floor.group=new Group();floor.cleanup=[]
        floor.barriers=new (room.barriers.constructor as new()=>Room['barriers'])()
        floor.fits=(x,z,w,d)=>x-w/2>=-20.759&&x+w/2<=-.759&&z-d/2>=51&&z+d/2<=68.5
        return floor
      },
      set silent(v:boolean){silent=v},get mounted(){return mounted},set blocked(v:boolean){blockedShelf=v},store:ctx.get('save-state'),service:{...service,access(allowed:boolean){team=allowed}},ctx,get bench(){return current},set gap(v:number){gap=v},
      async settle(){await ready;return current?.id},
      async mount(north:boolean,kind?:Machine,variant?:Variant){reset();fixtureKind=kind;fixtureVariant=variant;fixture=north;update();await ready;return current?.id}}
    Object.assign(window,{sedraQA:state})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'sedraQA'))
  }
  return {service,update,save:()=>structuredClone(saved)}
}
export default {id:'makerspace-equipment',version:1,scope:'world',accepts,requires:['damage-model','save-state','interaction-arbitration','crafting-system','inventory-and-ownership','audio-system','furniture-asset-contract'],setup} satisfies Thing
