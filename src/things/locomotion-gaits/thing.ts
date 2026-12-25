import {Quaternion,Vector3} from 'three'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Walker,Input} from '../../physics.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'
import type {PlayerController,MotionEvent} from '../player-controller/controller.ts'
import {library} from './clips.ts'
import {demand,pad} from './drive.ts'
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
  function target(input:Readonly<Input>){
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
    return {...request,limit,owner}
  }
  function registerSpeedLimit(id:string,reader:Reader){
    if(!id||readers.has(id))throw Error('Duplicate speed limit')
    readers.set(id,reader)
    return ()=>{if(readers.get(id)===reader)readers.delete(id)}
  }
  let neutral=false,hardware:[number,number]|undefined
  controls.padReset=()=>{neutral=true;hardware=undefined}
  controls.pad=()=>{
    const device=hardware?undefined:Array.from(navigator.getGamepads?.()??[]).find(g=>g?.connected&&g.mapping==='standard')
    const axes=hardware??device?.axes
    const v=axes?pad(axes[0],axes[1]):[0,0] as [number,number]
    if(axes&&!v[0]&&!v[1])neutral=false
    return neutral?[0,0]:v
  }
  let steps=new Steps(clips),generation=controller.generation,enabled=true,active=true
  const install=()=>controller.bindGaits('locomotion-gaits',{walk:1.4,run:5.8,walkSpan:1.54,runSpan:4.06,
    target,stride:v=>clips.profile(v).span})
  let unbind=install()
  sound.gaitActor=p
  avatar.feet.gait=()=>enabled&&active&&!body.released&&avatar.body===body&&generation===controller.generation?steps.pose():undefined
  const trace:unknown[]=[],markers:unknown[]=[]
  const qa=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  if(qa)ctx.onCleanup(subscribeBody(body,e=>{
    if(markers.length<2048&&['plant','lost','lift'].includes(e.type))markers.push(e)
  }))
  function resolve(e:MotionEvent){
    const a=e.after,r=e.request!
    if(generation!==a.generation||!active){generation=a.generation;steps=new Steps(clips)}
    active=a.state==='supported'&&a.owner==='walker'&&!a.slide&&!e.landing&&!body.controlled&&!body.released&&!e.interrupted
    if(active&&a.speed>0){
      const direction=avatar.feet.gaitDirection??=new Vector3()
      direction.set(a.relative[0],0,a.relative[2])
    }
    const side=active?steps.advance(a.speed,a.phase,a.stride,r.goal):undefined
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
      limit:r.cap,limitOwner:r.owner,target:r.goal,uncapped:r.speed,attempt:e.attempt,aim:null,
      track:a.speed?row.name:'idle',weights:Object.freeze([0,1,2,3].map(i=>i===row.i?1-row.t:i===row.j?row.t:0)),
      state:active?steps.state:'suspended',support:a.floor,side:side??null,pivot:lock?.pivot??null,
      loaded:contacts,next:steps.next,strike:!!lock,cancellation:active?null:a.owner})
  }
  type Record=ReturnType<typeof resolve>
  let last:Record|undefined
  const listeners=new Set<(r:Record)=>void>()
  const off=controller.onMotion(e=>{
    if(body.released||body!==avatar.body){
      if(enabled){unbind();enabled=false;sound.gaitActor=undefined;avatar.feet.gait=undefined;controls.pad=controls.padReset=undefined}
      return
    }
    if(!enabled||e.kind!=='motion'||!e.request)return
    last=resolve(e)
    if(qa&&trace.length<2400)trace.push(last)
    for(const fn of [...listeners])try{fn(last)}catch(error){warn('observer',error)}
  })
  const reset=()=>{
    controls.clear();neutral=false;markers.length=trace.length=0;last=undefined
    steps=new Steps(clips);generation=controller.generation;active=true
    avatar.feet.reset();avatar.pose(p,()=>p.y)
  }
  const service={readGait:()=>generation===controller.generation?last:undefined,registerSpeedLimit,subscribeResolved(fn:(r:Record)=>void){
    listeners.add(fn);return ()=>{listeners.delete(fn)}
  }}
  if(qa)gaitTests.set(p,{ready:true,reset,trace:()=>trace,markers:()=>markers,read:service.readGait,
    owner:registerSpeedLimit,legacy(on:boolean){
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
    avatar.feet.gaitDirection=avatar.feet.gait=avatar.feet.plan=undefined;avatar.feet.reset()
  })
  return service
}
export default {
  id:'locomotion-gaits',requires:['player-controller','character-animation'],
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
    const api:Service={
      readGait:()=>service?.readGait(),
      registerSpeedLimit:(id,fn)=>connect(s=>s.registerSpeedLimit(id,fn)),
      subscribeResolved:fn=>connect(s=>s.subscribeResolved(fn))
    }
    ctx.onCleanup(()=>{waiting.clear();service=undefined})
    async function load(){
      const url='/assets/things/locomotion-gaits/forward/manifest.json'
      const asset=readAsset(await (await fetch(url,{signal:ctx.signal})).json())
      const level=await loadLevel(asset,'student',0,ctx.signal)
      try{
        if(ctx.signal.aborted||body.released||body!==ctx.avatar.body)return
        const clips=library(body,level.animations,level.parts.get('rig')!.userData.tracks)
        service=binding(ctx,controller,clips)
        for(const connect of waiting)try{connect(service)}catch(error){console.warn('gait subscriber',error)}
        waiting.clear()
      }finally{level.release()}
    }
    void load().catch(e=>{if(!ctx.signal.aborted)console.error('locomotion-gaits load',e)})
    return {service:api}
  }
} satisfies Thing
