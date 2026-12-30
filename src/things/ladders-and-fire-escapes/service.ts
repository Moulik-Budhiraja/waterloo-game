import {Matrix4,Vector3} from 'three'
import {reach,wrist} from '../../gestures.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Physics,Input} from '../../physics.ts'
import type {TraversalService} from '../traversal-markup/service.ts'
import {graphPatch} from '../traversal-markup/authored.ts'
import {action,adapter} from '../interaction-arbitration/live.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {assembly,kit,local,owner} from './kit.ts'
import {Run} from './run.ts'

type Frame=Matrix4
type Supports={lower:number,upper:number,level:number}
type Sockets={hatch:boolean,locked?:boolean,above?:boolean,diagnostic?:boolean,blocked?:boolean}
type Driver=(run:Run,dt:number,input:Input)=>void
type Event={id:string,name:string,time:number,revision:number}
type RecordV1={revision:string,missing:number[],locked:boolean,fraction:number,target:number,damage:number}
export function service(ctx:Context){
 const {physics,player:p,avatar}=ctx
 const traversal=ctx.get<TraversalService>('traversal-markup')
 const arbiter=ctx.get<InteractionArbitration>('interaction-arbitration')
 const listeners=new Set<(e:Event)=>void>()
 const saved=new Map(Object.entries((ctx.saved??{}) as Record<string,RecordV1>))
 const hosts=new Map<string,ReturnType<typeof stage>>()
 let serial=0,driver:Driver|undefined,current:ReturnType<typeof stage>|undefined
 let resources:ReturnType<typeof kit>|undefined,materials:Materials|undefined
 function load(){
  if(!resources){
   materials=ctx.get<{open():Materials}>('material-library').open()
   resources=kit(ctx.signal,materials).catch(error=>{resources=undefined;materials?.release();throw error})
  }
  return resources
 }
 function stage(id:string,revision:string,frame:Frame,supports:Supports,sockets:Sockets,authorize:(actor:string)=>boolean){
  const generation=++serial,run=new Run(),at=(x:number,y:number,z:number)=>local(frame,x,y,z)
  const world=(u:number,h:number,v:number)=>new Vector3(u,h,v).applyMatrix4(frame)
  const origin=world(0,0,0),yaw=Math.atan2(frame.elements[8],frame.elements[10])
  if(Math.abs(supports.lower-origin.y)>.005||Math.abs(supports.upper-origin.y-3)>.005)throw Error('Unsupported flight')
  run.hatch=sockets.hatch;run.locked=!!sockets.locked;run.blocked=!!sockets.blocked
  if(sockets.above)run.above()
  const prior=saved.get(id)
  if(!sockets.diagnostic&&prior?.revision===revision){
   run.missing=new Set(prior.missing);run.locked=prior.locked;run.fraction=prior.fraction
   run.target=prior.target;run.revision=prior.damage
  }
  let live=false,closed=false,tap=false
  let model:ReturnType<typeof assembly>|undefined,unbind:(()=>void)|undefined
  let stop:(()=>void)|undefined,lastSound=0
  let lease:{id:string,actor:string,generation:number,revision:number}|undefined
  const emit=(name:string)=>listeners.forEach(fn=>fn({name,id,time:run.time,revision:run.revision}))
  function checkpoint(){
   if(!sockets.diagnostic)saved.set(id,{revision,missing:[...run.missing],locked:run.locked,
    fraction:run.fraction,target:run.target,damage:run.revision})
  }
  function bind(){
   unbind?.()
   const patch=graphPatch({version:1,owner,model:'fixed',variant:'used',part:'rails',surface:'rung',
    material:'metals',date:'2026-12-26',reason:'Fitted service run',source:revision,triangles:[],floor:null},run.input)
   patch.local=new Matrix4().makeTranslation(-.25,0,0)
   unbind=traversal.bind({instance:id,owner,variant:'used',parts:['rails'],revision,patches:[patch],pose:frame,
    level:supports.level,occupied:()=>!!lease}).release
  }
  function noise(gain:number){
   const engine=ctx.sound.engine
   if(!engine)return
   return engine.shot('ladder',p,'effects',0,(input,t)=>{
    const c=input.context,b=c.createBuffer(1,Math.ceil(.08*c.sampleRate),c.sampleRate),data=b.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.sin(i*i*7.13)*gain*(1-i/data.length)
    const n=c.createBufferSource(),filter=c.createBiquadFilter()
    filter.type='bandpass';filter.frequency.value=1950;n.buffer=b;n.connect(filter).connect(input);n.start(t)
    return [n]
   },12)
  }
  run.notify=e=>{
   if(e.name==='changed'&&live){bind();model?.sync()}
   if(e.name==='boot')noise(.35)
   if(e.name==='latch'||e.name==='rattle')noise(.20)
   if(e.name==='stop')stop?.()
   if(['exit','detached','miss','cancel'].includes(e.name)&&!run.occupied)lease=undefined
   emit(e.name)
  }
  function approach(){
   const q=at(p.x,p.y,p.z),top=Math.abs(q.y-3)<=.05
   return live&&!run.blocked&&(!top?Math.abs(q.y)<=.05:!run.hatch||run.fraction===1)&&
    Math.abs(q.x)<=.20&&Math.abs(q.z)>=.25&&Math.abs(q.z)<=.65&&(top?q.z<0:q.z>0)&&
    Math.cos(p.heading-yaw-(top?Math.PI:0))>=Math.cos(35*Math.PI/180)&&authorize('player')
  }
  function reserve(actor:string,expected:number){
   if(!live||lease||expected!==run.revision||!authorize(actor))return
   return lease=Object.freeze({id,actor,generation,revision:expected})
  }
  function step(dt:number,input:Input){
   const was=run.occupied
   const pressed=tap;tap=false
   if(run.phase==='fall'){
    if(!p.grounded)return false
    run.phase='free';run.h=p.y-origin.y;run.emit('land')
   }
   if(!was){
    if(input.forward<.2)run.armed=true
    if(!pressed&&(!run.armed||input.forward<.5)||!approach()||!p.grounded||p.mantle||p.swimming){
     if(run.operation!=='idle'){run.step(dt,{forward:0,run:false,jump:false});model?.sync()}
     return false
    }
    const q=at(p.x,p.y,p.z)
    if(q.y>2&&!pressed)return false
    if(!reserve('player',run.revision))return false
    if(q.y>2)run.above()
    else {run.h=0;run.v=q.z}
   }
   if(driver)driver(run,dt,input)
   else run.step(dt,{...input,interact:pressed},!run.blocked&&authorize('player'))
   model?.sync()
   if(!run.occupied&&!was){lease=undefined;return false}
   const point=world(0,run.h,run.v)
   p.x=point.x;p.y=point.y;p.z=point.z;p.elapsed+=dt;p.heading=yaw
   p.vx=p.vz=p.moving=p.running=p.speed=0;p.vy=run.speed;p.grounded=!run.occupied&&run.phase==='free'
   physics.walkY=p.y
   if(run.phase as string==='fall'){input.jump=false;p.launchY=p.y;p.clearEdges()}
   if(run.sliding&&run.time>=lastSound){stop=noise(.25);lastSound=run.time+.07}
   return true
  }
  function pose(){
   if(!run.occupied)return
   const b=avatar.bones,beat=run.h/.3
   const weight=run.phase==='mount'?run.age/.3:run.phase==='exit'?1-run.age/.3:1
   for(const side of [-1,1]){
    const name=side>0?'R':'L',swing=run.sliding?0:Math.max(0,-side*Math.sin(beat*Math.PI))
    b['Thigh'+name].rotation.x=(.54+.8*swing)*weight
    b['Shin'+name].rotation.x=(-.66-1.04*swing)*weight
    const grip=Math.min(4.02,run.sliding?run.h+1.28:(Math.floor(beat+4.5)+Number(side<0))*.3)
    reach(avatar,side>0,side*(run.sliding?.25:.125),grip-run.h+.04,.06-run.v,weight,.3,.43)
    wrist(avatar,side>0,Math.PI/2,0,weight)
   }
  }
  function inside(x:number,y:number,z:number){
   const q=at(x,y,z)
   return live&&Math.abs(q.x)<(sockets.diagnostic?6:1.2)&&Math.abs(q.z)<(sockets.diagnostic?5:1.75)&&q.y>=-.1&&q.y<7
  }
  const aperture=(x:number,z:number)=>Math.abs(x)<.457&&Math.abs(z-.35)<.381
  const access:NonNullable<Physics['access']>={
   step,pose,exterior:p=>inside(p.x,p.y,p.z),
   height(x,y,z){
    if(!inside(x,y,z))return
    const q=at(x,y,z)
    if(q.y>=2.85&&Math.abs(q.x)<1.2&&q.z>=-1.73){
     if(!run.hatch&&q.z<=-.23)return origin.y+3
     if(run.hatch&&q.z<=1.469){
      if(!aperture(q.x,q.z))return origin.y+3
      if(run.bearing)return origin.y+3.25
     }
    }
    return origin.y
   },
   ceiling(x,y,z){
    if(!inside(x,y,z))return
    const q=at(x,y,z)
    return run.hatch&&q.y<2.8&&Math.abs(q.x)<1.2&&q.z>=-1.73&&q.z<=1.469&&
     (!aperture(q.x,q.z)||run.bearing)?origin.y+3:Infinity
   },
   blocked(x,y,z,r,h){
    if(!inside(x,y,z))return
    const q=at(x,y,z)
    if(run.blocked&&Math.abs(q.z-.17)<r&&Math.abs(q.x)<.6+r)return true
    if(run.hatch&&Math.abs(q.x)<.487+r){
     const a=run.fraction*Math.PI/2
     const t=Math.max(0,Math.min(.822,(.761-q.z)*Math.cos(a)+(q.y-3.2)*Math.sin(a)))
     const lidY=3.2+t*Math.sin(a)
     if(Math.abs(q.z-.761+t*Math.cos(a))<r+.025&&q.y<lidY+.05&&q.y+h>lidY)return true
    }
    if(!run.hatch&&q.y<3&&q.z<-.23+r&&q.z>-.39-r&&Math.abs(q.x)<1.15+r)return true
    if(Math.abs(q.x)<.27+r&&Math.abs(q.z)<r+.025&&q.y<2.7)return true
    return sockets.diagnostic?false:undefined
   }
  }
  const ready=load().then(k=>{
   if(closed)return false
   model=assembly(k,frame,run,!!sockets.diagnostic)
   bind();ctx.scene.add(model.root);live=true;emit('ready')
   return true
  })
  function release(){
   if(closed)return
   closed=true;checkpoint();stop?.();unbind?.();model?.close();lease=undefined
   if(live)emit('removed')
   live=false
   if(hosts.get(id)?.generation===generation)hosts.delete(id)
  }
  return {id,generation,run,ready,access,inside,reserve,release,checkpoint,world,approach,
   get live(){return live},get lease(){return lease},tap(){tap=true},
   stress:(l:number)=>model?.stress(l),unlock(){lease=undefined},
   update(blocked:boolean){run.blocked=blocked},
   route:()=>({id,owner,revision:run.revision,generation,frame:frame.toArray(),supports:{...supports},
    type:run.hatch?'plain':'caged',graph:run.graph,lock:run.locked,occupied:lease?.actor??null,obstruction:run.blocked})}
 }
 function registerHost(...args:Parameters<typeof stage>){
  const h=stage(...args)
  hosts.get(h.id)?.release();hosts.set(h.id,h)
  return h
 }
 function select(){
  current=[...hosts.values()].find(h=>h.inside(p.x,p.y,p.z))
  physics.access=current?.access
 }
 const unregister=arbiter.register(adapter(owner,()=>{
  if(!current)return []
  const h=current
  if(h.approach()&&!h.lease)return [action(h.id,'climb','Climb',170,()=>h.tap())]
  if(h.run.hatch&&h.run.h>=1.2)return [action(h.id,'operate','Hatch',170,()=>h.run.operate(h.run.fraction<1))]
  return []
 },()=>{}))
 ctx.onCleanup(()=>{
  unregister();for(const h of hosts.values())h.release()
  physics.access=undefined;resources?.then(k=>k.close(),()=>{});materials?.release()
 })
 type Token=NonNullable<ReturnType<ReturnType<typeof stage>['reserve']>>
 return {registerHost,select,save(){for(const h of hosts.values())h.checkpoint();return Object.fromEntries(saved)},
  route:(id:string)=>hosts.get(id)?.route(),
  routes:(bounds:number[],level:number)=>[...hosts.values()].filter(h=>{
   const {x,z}=h.world(0,0,0)
   return h.live&&h.route().supports.level===level&&x>=bounds[0]&&z>=bounds[1]&&x<bounds[2]&&z<bounds[3]
  }).map(h=>h.route()),
  reserve:(id:string,actor:string,revision:number)=>hosts.get(id)?.reserve(actor,revision),
  release(t:Token){const h=hosts.get(t.id);if(h?.lease===t)h.unlock()},
  operate(t:Token,open:boolean){const h=hosts.get(t.id);return h?.lease===t&&h.run.revision===t.revision&&h.run.operate(open)},
  subscribe(fn:(e:Event)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
  installClimber(fn:Driver){if(current?.run.occupied)current.run.detach();driver=fn;return ()=>{if(driver===fn)driver=undefined}}
 }
}
