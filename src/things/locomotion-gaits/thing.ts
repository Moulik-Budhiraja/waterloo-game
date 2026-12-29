import {Quaternion,Vector3} from 'three'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Walker,Input} from '../../physics.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'
import type {PlayerController,MotionEvent} from '../player-controller/controller.ts'
import {library} from './clips.ts'
import {demand,pad} from './drive.ts'
import {bearing,smooth,span,turn,weights} from './steering.ts'
import {wrap} from '../../geo.ts'
import type {TouchLayout} from '../touch-hud-layout/thing.ts'
import {ref} from '../localized-text-system/index.ts'
import {route,schedule,surface,type Route} from './stairs.ts'
import {Steps} from './steps.ts'
import {readers as environment} from '../environment-state/thing.ts'
import {finishPose} from '../character-animation/thing.ts'
import {sides,subscribeBody} from '../character-animation/rig.ts'

export const gaitTests=new WeakMap<Walker,unknown>()
type Reader=(request:ReturnType<typeof demand>)=>number|null
function binding(ctx:Context,controller:PlayerController,clips:ReturnType<typeof library>){
  const {player:p,controls,avatar,sound}=ctx,body=avatar.body!
  const readers=new Map<string,Reader>(),warnings=new Set<string>()
  const warn=(key:string,error:unknown)=>{
    if(!warnings.has(key)){warnings.add(key);console.warn('locomotion-gaits',key,error)}
  }
  let held=false,release=0,releaseFrom=0
  let aimOwner:{token:unknown,yaw:number,generation:number}|undefined
  const available=()=>!controls.blocked&&!controls.suspended&&!controls.activity?.read().focus&&controls.permits('move')&&controls.permits('look')
  function setAim(owner:string,token:unknown,yaw:number|null){
    if(owner!=='aim-mode'||token==null||aimOwner&&aimOwner.token!==token||yaw!==null&&!Number.isFinite(yaw))return false
    aimOwner={token,yaw:yaw??aimOwner?.yaw??p.heading,generation:controller.generation}
    held=false
    return true
  }
  function clearAim(owner:string,token:unknown){
    if(owner!=='aim-mode'||!aimOwner||aimOwner.token!==token)return false
    aimOwner=undefined
    return true
  }
  controls.aimHold=on=>{held=on&&available()&&!aimOwner}
  const button=ctx.get<TouchLayout>('touch-hud-layout').register('locomotion-gaits',{
    id:'aim',role:'auxiliary',mode:'extension',name:ref('touch-hud-layout.aim.name'),mark:'aim',binding:'Mouse2',
    input:e=>controls.aimHold?.(e.pressed)
  })
  button.publish(1,{active:true,enabled:true})
  ctx.onCleanup(()=>{button.remove();controls.aimHold=undefined})
  let preview:Route|undefined,double=false,pending=false,committed:Route|undefined
  let dx=0,dz=0
  function target(input:Readonly<Input>,yaw:number,current:number){
    const aim=(held||aimOwner)&&available()&&generation===controller.generation?
      (aimOwner?.generation===generation?aimOwner.yaw:held?yaw:null):null
    // A punch queued during a satchel transfer starts in the recovery
    // turn. Let the strike rotate the player at its normal angular speed.
    const swing=ctx.people.encounters.swing
    const action=swing&&swing.start<p.easeTurnUntil?current:swing?.yaw
    const sameInput=last&&last.request.forward===input.forward&&last.request.right===input.right
    const moving=Math.hypot(input.forward,input.right)>.075
    const arc=aim!==null&&!moving&&!p.speed&&p.grounded&&action===undefined?turn(steps.arc,current,aim,steps.next):undefined
    // Preview both landings before releasing an anchor. A rejected arc
    // stays quiet until the desired bearing or the supporting part changes.
    const probe=avatar.feet.support?.probe
    let turnBlocked=false
    if(arc?.tick===1&&probe){
      const floor=controller.readMotion().floor
      turnBlocked=last?.state==='turn-blocked'&&last.aim===aim&&
        last.floor?.part===floor?.part&&last.floor?.revision===floor?.revision
      if(!turnBlocked)turnBlocked=sides.some(side=>{
        const lateral=side==='R'?.106:-.106
        return [.074,-.204].some(z=>{
          const c=Math.cos(arc.to),s=Math.sin(arc.to)
          const hit=probe(p.x+lateral*c+z*s,p.z-lateral*s+z*c,side)
          return !hit||hit.blocked||Math.abs(hit.height-p.y)>.25
        })
      })
    }
    let heading=action
    if(heading===undefined&&aim!==null){
      heading=arc&&!turnBlocked?bearing(arc):moving?current+wrap(aim-current)*(1-Math.exp(-16/120)):current
    }else if(heading===undefined&&moving&&(release&&sameInput||last?.aim!=null)){
      const travel=yaw+Math.atan2(-input.right,input.forward)
      const from=last?.aim!=null?current:releaseFrom
      heading=from+wrap(travel-from)*smooth((release+1)/22)
    }else if(heading===undefined&&moving&&input.facing!==undefined&&Math.abs(wrap(input.facing-current))>Math.PI-1e-8){
      heading=current+(steps.next==='R'?-1:1)*Math.PI*(1-Math.exp(-16/120))
    }
    const request=Object.freeze(demand(input))
    let limit=Infinity,owner:string|null=null
    for(const [id,reader] of [...readers].sort(([a],[b])=>a<b?-1:1)){
      try{
        const v=reader(request)
        if(v===null)continue
        if(!Number.isFinite(v)||v<0)throw Error('Invalid speed limit')
        if(v<limit){limit=v;owner=id}
      }catch(error){warn(id,error)}
    }
    if(aim!==null&&limit>1.4){limit=1.4;owner='aim-mode'}
    const m=Math.hypot(input.right,input.forward)
    if(m){
      dx=(input.right*Math.cos(yaw)-input.forward*Math.sin(yaw))/m
      dz=(-input.forward*Math.cos(yaw)-input.right*Math.sin(yaw))/m
    }
    preview=p.grounded&&(m||p.speed)?route(ctx.physics,p.x,p.y,p.z,dx,dz):undefined
    double=false
    if(preview){
      const paired=pending&&committed?.part===preview.part&&committed.sign===preview.sign
      const plan=schedule(preview,paired,Math.min(limit,p.pace,request.speed)>6.4)
      double=plan.double
      // Preview the next lip in the travel direction only. A wall in
      // the shoe sweep cancels a bound before it cancels a single.
      const left=preview.sign>0?preview.count-preview.index:preview.index
      const edge=preview.remaining-(left-1)*preview.going
      if(left>0&&edge<.3){
        const x=p.x,z=p.z,y=p.y+.32
        const clear=(d:number)=>controller.probeMove({kind:'sphere',radius:.055},[x,y,z],
          [x+dx*d,y+preview!.sign*.08,z+dz*d],{actors:false,sensors:false,group:'solid'}).clear
        if(double&&!clear(edge+preview.going+.2)){
          double=false;plan.limit/=2
        }
        if(edge<.04&&!clear(edge+.2))plan.limit=0
      }
      if(limit>plan.limit){limit=plan.limit;owner='stairs'}
    }
    return {...request,limit,owner,aim,heading,turnBlocked}
  }
  function registerSpeedLimit(id:string,reader:Reader){
    if(!id||readers.has(id))throw Error('Duplicate speed limit')
    readers.set(id,reader)
    return ()=>{if(readers.get(id)===reader)readers.delete(id)}
  }
  let neutral=false,hardware:[number,number]|undefined
  controls.padReset=()=>{held=false;aimOwner=undefined;release=0;neutral=true;hardware=undefined}
  controls.pad=()=>{
    const device=hardware?undefined:Array.from(navigator.getGamepads?.()??[]).find(g=>g?.connected&&g.mapping==='standard')
    const axes=hardware??device?.axes
    const v=axes?pad(axes[0],axes[1]):[0,0] as [number,number]
    if(axes&&!v[0]&&!v[1])neutral=false
    return neutral?[0,0]:v
  }
  let steps=new Steps(clips),generation=controller.generation,enabled=true,active=true
  const install=()=>controller.bindGaits('locomotion-gaits',{walk:1.4,run:5.8,walkSpan:1.54,runSpan:4.06,
    target,stride:(v,m,h)=>preview?2*preview.going*(double?2:1):span(v,weights(m.x,m.z,h)[0],clips.profile(v).span)})
  let unbind=install()
  sound.gaitActor=p
  const live=()=>enabled&&active&&!body.released&&avatar.body===body&&generation===controller.generation
  avatar.feet.gait=()=>live()?steps.pose():undefined
  avatar.gaitFloor=()=>live()?surface(ctx.physics,p.x,p.y,p.z):undefined
  const trace:unknown[]=[],markers:unknown[]=[]
  const qa=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  if(qa)ctx.onCleanup(subscribeBody(body,e=>{
    if(markers.length<2048&&['plant','lost','lift'].includes(e.type))markers.push(e)
  }))
  function resolve(e:MotionEvent){
    const a=e.after,r=e.request!
    if(generation!==a.generation||!active){generation=a.generation;steps=new Steps(clips);pending=false;committed=undefined}
    active=a.state==='supported'&&a.owner==='walker'&&!a.slide&&!e.landing&&!body.controlled&&!body.released&&!e.interrupted
    if(active&&a.speed>0){
      const direction=avatar.feet.gaitDirection??=new Vector3()
      direction.set(a.relative[0],0,a.relative[2])
    }
    const aim=r.aim??null
    const moving=Math.hypot(r.input.right,r.input.forward)>.075
    if(!active||(held||aimOwner)&&!available()||aimOwner&&aimOwner.generation!==generation){held=false;aimOwner=undefined}
    if(!moving||!active||aim!==null||release&&last&&
      (last.request.forward!==r.input.forward||last.request.right!==r.input.right)){release=0}
    else if(last?.aim!=null||release){
      if(!release)releaseFrom=e.before.heading
      release=Math.min(22,release+1)
    }
    steps.arc=active&&!r.turnBlocked&&aim!==null&&!moving&&!a.speed&&!ctx.people.encounters.swing?
      turn(steps.arc,e.before.heading,aim,steps.next):undefined
    steps.look=aim===null?0:Math.max(-Math.PI/6,Math.min(Math.PI/6,wrap(aim-a.heading)))
    if(a.speed)steps.direction=weights(a.relative[0],a.relative[2],a.heading)
    if(!active||!moving||aim!==null)steps.pivot=undefined
    else if(steps.pivot){
      const pivot=steps.pivot
      if(++pivot.tick>60||Math.abs(wrap((r.input.facing??a.heading)-pivot.from-pivot.angle))>.1)
        steps.pivot=undefined
    }else if(e.before.speed&&r.input.facing!==undefined&&Math.abs(wrap(a.heading-e.before.heading))>.30){
      const from=e.before.heading,delta=wrap(r.input.facing-from)
      const angle=Math.abs(delta)>Math.PI-1e-8?Math.sign(a.heading-from)*Math.PI:delta
      steps.pivot={side:steps.next,tick:1,from,angle,lag:0}
    }
    const after=active&&preview?route(ctx.physics,p.x,p.y,p.z,dx,dz):undefined
    const crossed=!!after&&after.part===preview?.part&&(after.index-preview.index)*after.sign>0
    if(!double||after?.part!==committed?.part||!a.speed)pending=false
    const skip=crossed&&double&&!pending
    if(crossed)pending=skip
    committed=after
    const stair=active&&preview&&a.speed&&a.stride
    const side=!active?undefined:stair?steps.tread(a.stride,preview!.sign,double,crossed&&!skip,preview!.going,preview!.remaining-(preview!.count-1)*preview!.going):
      steps.advance(a.speed,a.phase,a.stride,r.goal)
    if(steps.arc)steps.stationary(steps.arc)
    if(steps.pivot)steps.redirect(a.heading,a.speed)
    // Resolve the loaded pivot on the committed root even between presentation frames.
    const transition=active&&sides.some(s=>!!avatar.feet.locks[s]!==steps.feet[s].planted)
    if(side||transition){
      const pose=controller.presentation()
      pose.x=p.x;pose.y=p.y;pose.z=p.z
      avatar.pose(pose,(x,z)=>ctx.physics.height(x,z))
      finishPose(avatar,e.time??p.elapsed)
    }
    const lock=side&&avatar.feet.locks[side]
    if(side&&lock){
      const at=lock.point.clone(),frame=a.floor?.transform
      if(frame)at.applyQuaternion(new Quaternion(...frame.orientation)).add(new Vector3(...frame.position))
      const {x,y,z}=at
      sound.strike(p,0,false,ctx.ground,ctx.rooms.active,environment.get(ctx.city),{x,y,z,right:Number(side==='R')})
    }
    const row=clips.profile(a.speed)
    const contacts=Object.freeze(sides.flatMap(s=>{
      const l=avatar.feet.locks[s]
      return active&&l&&steps.feet[s].planted?[Object.freeze({side:s,pivot:l.pivot,position:Object.freeze(l.point.toArray())})]:[]
    }))
    const seconds=active&&a.stride>0?e.driven??0:0
    const metres=seconds?e.metres??0:0
    const sprint=r.sprint&&r.cap>5.8
    return Object.freeze({...a,tick:a.step,time:e.time,request:r.input,magnitude:Math.min(1,Math.hypot(r.input.right,r.input.forward)),
      sprint:r.sprint,driveSeconds:seconds,driveMetres:metres,runningMetres:r.goal>=5.8?metres:0,
      sprintSeconds:sprint?seconds:0,sprintMetres:sprint?metres:0,
      limit:r.cap,limitOwner:r.owner,target:r.goal,uncapped:r.speed,attempt:e.attempt,aim,direction:Object.freeze(steps.direction),turn:steps.arc??null,
      track:a.speed?row.name:'idle',weights:Object.freeze([0,1,2,3].map(i=>i===row.i?1-row.t:i===row.j?row.t:0)),
      state:!active?'suspended':r.turnBlocked?'turn-blocked':steps.state,support:a.floor,side:side??null,pivot:lock?.pivot??null,
      stair:after?Object.freeze({...after,double,crossed,load:crossed&&!skip&&!!lock}):null,
      loaded:contacts,next:steps.next,strike:!!lock,cancellation:active?null:a.owner})
  }
  type Record=ReturnType<typeof resolve>
  let last:Record|undefined
  const listeners=new Set<(r:Record)=>void>()
  const off=controller.onMotion(e=>{
    if(body.released||body!==avatar.body){
      if(enabled){unbind();enabled=false;sound.gaitActor=undefined;avatar.gaitFloor=avatar.feet.gait=undefined;controls.pad=controls.padReset=undefined}
      return
    }
    if(!enabled||e.kind!=='motion'||!e.request)return
    last=resolve(e)
    if(qa&&trace.length<2400)trace.push(last)
    for(const fn of [...listeners])try{fn(last)}catch(error){warn('observer',error)}
  })
  const reset=()=>{
    preview=committed=undefined;pending=double=false
    controls.clear();neutral=false;markers.length=trace.length=0;last=undefined
    steps=new Steps(clips);generation=controller.generation;active=true
    avatar.feet.reset();avatar.pose(p,()=>p.y)
  }
  const service={setAim,clearAim,readGait:()=>generation===controller.generation?last:undefined,registerSpeedLimit,subscribeResolved(fn:(r:Record)=>void){
    listeners.add(fn);return ()=>{listeners.delete(fn)}
  }}
  if(qa)gaitTests.set(p,{ready:true,reset,trace:()=>trace,markers:()=>markers,read:service.readGait,
    setAim,clearAim,owner:registerSpeedLimit,legacy(on:boolean){
      if(on!==enabled)return
      if(on)unbind();else unbind=install()
      enabled=!on;sound.gaitActor=enabled?p:undefined;reset()
    },
    source(kind:string,x=0,y=0,sprint=false){
      hardware=kind==='pad'?[x,y]:undefined
      controls.stickX=controls.stickY=0;controls.sprint=sprint
      if(kind==='touch'){
        const size=document.getElementById('stick')!.getBoundingClientRect().width||100
        const v=controls.tilt(x,y,size)
        controls.stickX=v.x;controls.stickY=v.y
      }
      if(kind==='cancel')controls.clear()
    }})
  ctx.onCleanup(()=>{
    unbind();off();listeners.clear();readers.clear();gaitTests.delete(p)
    controls.pad=controls.padReset=undefined;sound.gaitActor=undefined
    avatar.gaitFloor=undefined
    avatar.feet.gaitDirection=avatar.feet.gait=avatar.feet.plan=undefined;avatar.feet.reset()
  })
  return {...service,replace(next:typeof clips){
    clips=next;steps=new Steps(clips);avatar.feet.reset()
    committed=preview=undefined;pending=double=false
  }}
}
export default {
  id:'locomotion-gaits',requires:['player-controller','character-animation','touch-hud-layout'],
  setup(ctx){
    const controller=ctx.get<PlayerController>('player-controller'),body=ctx.avatar.body!
    let service:ReturnType<typeof binding>|undefined
    // Dependencies can subscribe during host startup, before the clip bytes arrive.
    type Service=ReturnType<typeof binding>
    const waiting=new Set<(s:Service)=>()=>void>()
    function connect(fn:(s:Service)=>()=>void){
      if(service)return fn(service)
      let remove:(()=>void)|undefined
      const pending=(s:Service)=>remove=fn(s)
      waiting.add(pending)
      return ()=>{waiting.delete(pending);remove?.()}
    }
    const api:Omit<Service,'replace'>={
      setAim:(o,t,y)=>service?.setAim(o,t,y)??false,clearAim:(o,t)=>service?.clearAim(o,t)??false,
      readGait:()=>service?.readGait(),
      registerSpeedLimit:(id,fn)=>connect(s=>s.registerSpeedLimit(id,fn)),
      subscribeResolved:fn=>connect(s=>s.subscribeResolved(fn))
    }
    let ticket=0,faults=0,handles=0
    const delayed=new Map<number,(partial:boolean)=>void>()
    function interrupt(){ticket++}
    ctx.onCleanup(()=>{
      interrupt()
      for(const finish of delayed.values())finish(false)
      delayed.clear();waiting.clear();service=undefined
    })
    async function load(hold=false){
      const id=++ticket,generation=controller.generation
      const current=()=>id===ticket&&!ctx.signal.aborted&&!body.released&&body===ctx.avatar.body&&
        (!service||generation===controller.generation)
      const fault=(e:unknown)=>{if(current()){faults++;console.warn('locomotion-gaits load',e)}}
      try{
        const url='/assets/things/locomotion-gaits/forward/manifest.json'
        const asset=readAsset(await (await fetch(url,{signal:ctx.signal})).json())
        const level=await loadLevel(asset,'student',0,ctx.signal)
        handles++
        function finish(partial:boolean){
          delayed.delete(id)
          try{
            if(!current())return
            const actions=level.animations.slice()
            if(partial){
              actions[0]=actions[0].clone()
              actions[0].tracks.length=1
            }
            const clips=library(body,actions,level.parts.get('rig')!.userData.tracks)
            if(service)service.replace(clips)
            else{
              service=binding(ctx,controller,clips)
              for(const connect of waiting)try{connect(service)}catch(error){console.warn('gait subscriber',error)}
              waiting.clear()
              const qa=gaitTests.get(ctx.player)
              if(qa)Object.assign(qa,{request:()=>load(true),interrupt,
                deliver:(id:number,partial=false)=>delayed.get(id)?.(partial),
                status:()=>({faults,handles}),observe:service.subscribeResolved,
                providers:()=>ctx.physics.stairs.map(s=>({treads:s.treads,level:s.level,rise:s.rise}))})
            }
          }catch(e){fault(e)}finally{handles--;level.release()}
        }
        if(hold&&current())delayed.set(id,finish)
        else finish(false)
      }catch(e){fault(e)}
      return id
    }
    void load()
    return {service:api}
  }
} satisfies Thing
