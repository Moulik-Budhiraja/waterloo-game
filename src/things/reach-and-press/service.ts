import {Quaternion,Matrix4,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Handle} from '../interaction-arbitration/index.ts'
import type {Action} from '../interaction-arbitration/live.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {controllers} from '../player-controller/thing.ts'
import {filter,floorAt} from '../player-controller/support.ts'
import {masks,playLayer,setTargets,smoothWeight,stopLayer,type Layer} from '../character-animation/layers.ts'
import type {Support} from '../character-animation/feet.ts'
import type {Side} from '../character-animation/rig.ts'
import {occupied} from '../door-handling/hand.ts'
import {armClear,crossing,duration,parts,preview,rotation,skin,target,turn,valid,type Part} from './fit.ts'
import type {ActionPoint} from '../../actions.ts'
import type {Input} from '../../physics.ts'

type Plan={part:Part,side:Side,stance:V,origin:V,heading:number,angle:number,align:number,revision:number}
type Attempt=Plan&{support?:Support,elbow?:V,handle:Handle,token:string,start:number,layer?:Layer,committed:boolean,miss?:number,ordinal:number}
type Event={type:string,time:number,token:string,serial:number,side:Side,revision:number}
export function createReach(ctx:Context){
  const {avatar,player:p,controls,rooms,physics}=ctx,a=controls.activity!,controller=controllers.get(p)!
  const registry=new Map<string,Part>(),listeners=new Set<(e:Event)=>void>()
  let active:Attempt|undefined,enabled=true
  let suspended:Part|undefined
  let obstacle='',offset={gap:0,angle:0,position:0}
  let last:ReturnType<typeof skin>,reason=''
  const notes:number[][]=[]
  const clock=()=>p.elapsed
  function emit(r:Attempt,type:string){
    const event=Object.freeze({type,time:type==='plant'?r.start+r.align:clock(),token:r.token,serial:r.handle.serial,side:r.side,revision:r.revision})
    for(const fn of listeners)fn(event)
  }
  function terminate(r:Attempt,cause:string){
    if(active!==r)return
    active=undefined
    const done=r.committed||r.miss!==undefined
    if(r.layer)stopLayer(r.layer,cause,clock())
    avatar.feet.support=r.support
    p.moving=0
    if(!r.handle.signal.aborted)r.handle.report(done?'finish':'cancel',cause)
    if(done)a.finish(r.token)
    else a.cancel(r.token,cause)
    emit(r,done?'finish':'cancel')
  }
  function registerPart(key:string,part:Part){
    if(registry.has(key))throw Error('Duplicate part '+key)
    registry.set(key,part)
    return ()=>{
      if(registry.get(key)!==part)return
      registry.delete(key)
      if(active?.part===part)terminate(active,'removed')
    }
  }
  function sweep(part:Part){
    const normal=new V(Math.sin(part.yaw),0,Math.cos(part.yaw))
    const wall=part.terminal
    const rail=wall&&'furniture/'+[...wall.a,...wall.b,wall.r,wall.base,wall.top].join('/')
    return (from:V,to:V,radius:number)=>{
      const solver=physics.bodies
      if(!solver)return 0
      if(obstacle){
        const local=(p:V)=>p.clone().sub(part.center).applyMatrix4(rotation(-part.yaw))
        const slab=obstacle==='slab'
        const hit=crossing(local(from),local(to),slab?new V(0,.068,.25):new V(0,0,.08),
          slab?new V(.5,.005,.5):new V(.5,.5,.005),radius)
        if(hit!==undefined)return hit
      }
      const end=to.clone().addScaledVector(normal,.00002)
      if(!clear(physics,from,end,part.terminal))return 0
      // Room movement rails enclose the entire worktop. Check the actual
      // room mesh above, and refine the last few cm against the skin.
      const hits=solver.sweep({kind:'sphere',radius},{position:from.toArray()},{position:to.toArray()},
        {sensors:false,test:(h,id)=>!(h.id==='player'&&h.owner.startsWith('rig/'))&&
          !(h.owner==='world'&&h.id===rail)})

      for(const hit of hits){
        const v=from.clone().lerp(to,hit.fraction).sub(part.center).applyMatrix4(rotation(-part.yaw))
        if(Math.abs(v.x)>.065||Math.abs(v.y)>.115||v.z>.07||hit.part!=='room'||
          !hit.body.id.startsWith('room/'+part.room.l.b.id+'/'+part.room.level+'/lens/'))return hit.fraction
      }
    }
  }
  function plan(part:Part):Plan|undefined{
    const body=avatar.body,q=part.point
    reason='unavailable'
    if(ctx.signal?.aborted||part===suspended||!enabled||!physics.bodies||!body||body.released||body.controlled||!p.grounded||rooms.active!==part.room||!part.guard())return
    if(![part.yaw,part.width,part.height,...part.center.toArray()].every(Number.isFinite)||part.width<0||part.height<0)return
    const floor=floorAt(physics,physics.bodies,p)
    const origin=new V(p.x,floor.y,p.z),base=new V(q.x,floor.y,q.z),rot=rotation(part.yaw)
    const local=origin.clone().sub(part.center).applyMatrix4(rotation(-part.yaw))
    if(local.z<0||Math.hypot(p.x-q.x,p.z-q.z)>q.radius||Math.abs(p.y-q.y)>.79)return
    const angle=turn(part.yaw-p.heading),motion=controller.readMotion()
    const hands=(['R','L'] as const).filter(s=>body.description.sockets['fingertip'+s]&&!occupied(ctx,s))
    const choices=[base,origin,...[.42,.37,.47,.52,.57].flatMap(d=>hands.map(s=>
      new V(s==='R'?-.19:.19,0,d).applyMatrix4(rot).add(part.center).setY(floor.y)))]
    for(const stance of choices){
      const d=origin.distanceTo(stance)
      if(d>.45+1e-10)continue
      const dest=stance.toArray()
      const check=controller.canStand(dest)
      if(!check.clear){reason='stand '+check.reason;continue}
      if(d&&!controller.probeMove(motion.shape,origin.toArray(),dest,filter(false)).clear){reason='step';continue}
      let best=Infinity,chosen:Side|undefined
      for(const side of hands){
        const length=preview(body,part,side,stance,sweep(part))
        if(length!==undefined&&length<best){chosen=side;best=length}
      }
      if(chosen){
        reason=''
        return {part,stance,origin,side:chosen,heading:p.heading,angle,align:duration(d,angle),revision:part.revision}
      }
      reason='fit'
    }
  }
  function begin(handle:Handle,key:string){
    if(active||handle.signal.aborted)return
    const part=registry.get(key),fit=part&&plan(part)
    if(!fit)return
    const token=a.begin('use',{owner:'life',target:key,subtype:'reach',movement:'cancel-on-move'})
    if(!token)return
    const r=active={...fit,handle,token,support:avatar.feet.support,start:clock(),ordinal:0,committed:false}
    handle.signal.addEventListener('abort',()=>terminate(r,'abort'),{once:true})
    last=undefined
    emit(r,'begin')
    return token
  }
  function decorate(o:Action,q?:ActionPoint){
    const part=q&&parts.get(q)
    if(!part||!o.space)return
    if(!enabled||part===suspended){o.eligible=()=>false;return}
    if(registry.get(o.id)!==part){
      for(const [key,old] of registry)if(old.room!==rooms.active||!old.guard())registry.delete(key)
      if(!registry.has(o.id))registerPart(o.id,part)
    }
    // A 20 micrometre outward bias keeps the float32 face from occluding
    // its own sightline. The IK goal remains the measured pad centre.
    const aim=part.center.clone().addScaledVector(new V(Math.sin(part.yaw),0,Math.cos(part.yaw)),.00002)
    o.space={...o.space,aim,contact:aim,radius:Math.min(part.width,part.height)/2,terminal:part.terminal}
    o.revision+=':'+part.revision
    o.eligible=()=>!!plan(part)
    o.run=h=>begin(h,o.id)?'pending':false
  }
  function miss(r:Attempt){
    if(r.committed){terminate(r,'blocked');return}
    if(r.miss!==undefined)return
    r.miss=clock()
    if(r.layer)stopLayer(r.layer,'blocked',clock())
    r.handle.report('miss');a.recover(r.token);emit(r,'miss')
  }
  function step(dt:number,input:Input){
    const r=active
    if(!r)return false
    const {part,side,origin,stance,angle,align,heading}=r
    if(ctx.signal?.aborted||!avatar.body||avatar.body.released||avatar.body.controlled||r.layer&&avatar.body!==r.layer.body||
      !p.grounded||!part.guard()||part.revision!==r.revision||rooms.active!==part.room||
      input.jump||Math.hypot(input.forward,input.right)>.075||occupied(ctx,side)||a.read().action?.token!==r.token){
      terminate(r,'interrupted');return false
    }
    const elapsed=clock()+dt-r.start,t=elapsed-align
    if(r.miss===undefined&&!r.layer){
      const u=align?Math.min(1,elapsed/align):1
      const dest=origin.clone().lerp(stance,u),delta=dest.sub(new V(p.x,p.y,p.z))
      const {session,generation,step}=controller.readMotion()
      if(obstacle||!controller.requestMove({session,generation,step,owner:'reach',token:r.token+'/'+ ++r.ordinal,delta:delta.toArray()}).ok){
        terminate(r,'step');return false
      }
      p.heading=heading+angle*u
      p.vx=p.vz=p.speed=p.running=0
      p.phase+=delta.length()*2*Math.PI/1.62
      p.moving=delta.length()&&u<1?.52:0
      const swap=Math.abs(angle)>Math.PI/2
      const phase=swap&&u<1?(u*2)%1:u
      avatar.feet.support={probe:r.support?.probe??(()=>({height:p.y,part:'ground',revision:0,level:'current',frame:new Matrix4()})),
        swing:swap&&u>=.5?{L:phase,R:1}:{R:phase,L:1},entry:Math.sin(Math.PI*phase)}
      if(t>=-1e-9){
        avatar.feet.support=r.support
        p.moving=0
        const layer=playLayer(avatar.body!,{token:r.token,kind:'gesture',mask:{...masks[side],Spine:1,Chest:1},
          start:r.start+align,rate:1,clip:{duration:.6},envelope:v=>smoothWeight(Math.min(v,.6-v)/.03)})
        if(!layer.accepted){terminate(r,'layer');return false}
        r.layer=layer.layer;emit(r,'plant')
      }
    }
    p.elapsed+=dt
    if(r.layer&&r.miss===undefined){
      if(obstacle&&sweep(part)(avatar.bones['Arm'+side].getWorldPosition(new V()),part.center,.055)!==undefined){
        miss(r);return true
      }
      const aim=target(part,side,t,sweep(part))
      const weight=smoothWeight(Math.min(t,.6-t)/.1)
      if(weight<1)aim.current=()=>{
        const hand=avatar.bones['Hand'+side],q=hand.getWorldQuaternion(new Quaternion())
        const [,x,y,z]=r.layer!.body.description.sockets['fingertip'+side]
        const start=hand.localToWorld(new V(x,y,z)),end=new V().setFromMatrixPosition(aim.frame)
        const point=start.lerp(end,weight)
        // Lift before passing the lip of the worktop.
        point.addScaledVector(new V(Math.sin(part.yaw),0,Math.cos(part.yaw)),.085*Math.sin(weight*Math.PI))
        return new Matrix4().makeRotationFromQuaternion(q.slerp(new Quaternion().setFromRotationMatrix(aim.frame),weight)).setPosition(point)
      }
      setTargets(r.layer,[aim])
    }
    return true
  }
  function after(){
    const r=active
    if(!r)return
    if(r.miss!==undefined){if(clock()-r.miss>=.1-1e-9)terminate(r,'miss');return}
    const {part,side,layer,handle:h,token}=r,t=clock()-r.start-r.align
    if(!layer)return
    if(t>=.6-1e-9){terminate(r,'finished');return}
    if(layer.ended){miss(r);return}
    r.elbow=armClear(layer.body,part,side,sweep(part),r.elbow)
    const measured=skin(layer.body,side,part)
    if(!r.elbow||!measured?.clear){miss(r);return}
    if(t<.3-1e-9||r.committed)return
    last=measured
    if(!last.inside||layer.results[0]?.status!=='fit'||
      Math.hypot(p.x-r.stance.x,p.z-r.stance.z)>.005||Math.abs(turn(p.heading-part.yaw))>.02||
      !valid(offset.position||last.position,offset.angle||last.angle,offset.gap||last.gap)){
      miss(r);return
    }
    if(!h.report('contact')||h.signal.aborted){terminate(r,'refused');return}
    emit(r,'contact')
    if(h.signal.aborted||active!==r)return
    try{
      if(!a.commit(token,{effect:()=>part.guard()&&part.revision===r.revision&&part.effect((f,v,d,delay)=>{
        if(ctx.controls.capture)notes.push([f,clock()+delay])
        ctx.sound.engine?.piano(f,v,d,delay,part.point,'effects')
      })})){
        active=undefined
        stopLayer(layer,'refused',clock())
        h.report('refusal');a.cancel(token,'refused');emit(r,'refusal')
        return
      }
      r.committed=true
      h.report('commit');a.recover(token);emit(r,'commit')
    }catch{emit(r,'failure');terminate(r,'failure')}
  }
  function slice(dt:number){
    const r=active
    if(!r)return dt
    const edges=r.miss!==undefined?[r.miss+.1]:[0,.1,.3,.4,.5,.6].map(t=>r.start+r.align+t)
    const next=edges.find(t=>t>clock()+1e-9)
    return Math.min(.01,dt,next===undefined?dt:next-clock())
  }
  function stop(){
    enabled=false
    if(active)terminate(active,'stop')
    registry.clear();suspended=undefined
  }
  function inspect(actor:string,key:string){
    const part=registry.get(key),fit=actor==='player'&&part?plan(part):undefined
    if(!fit)return
    return Object.freeze({side:fit.side,stance:Object.freeze(fit.stance.toArray()),target:Object.freeze(fit.part.center.toArray()),
      revision:fit.revision,align:fit.align,angle:fit.angle})
  }
  return {decorate,step,after,slice,stop,registerPart,begin,preview:inspect,
    cancel:(token:string,cause:string)=>{if(active?.token===token)terminate(active,cause)},
    read:(token?:string)=>active&&(!token||token===active.token)?Object.freeze({token:active.token,side:active.side,start:active.start,
      serial:active.handle.serial,revision:active.revision,stance:Object.freeze(active.stance.toArray()),target:Object.freeze(active.part.center.toArray()),
      actual:active.layer?.results[0]?.actual?.toArray(),position:last?.position,angle:last?.angle,gap:last?.gap,
      status:active.committed?'committed':active.miss!==undefined?'miss':active.layer?'extend':'align'}):undefined,
    subscribe(fn:(e:Event)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    get active(){return !!active},
    debug:()=>({reason,last,notes,registry:registry.size}),obstacle:(v:string)=>{obstacle=v},
    probe:(v:typeof offset)=>{offset=v},restart:()=>{enabled=true},
    invalidate(mode='revision'){
      if(mode==='remove'&&active){
        suspended=active.part
        for(const [key,item] of registry)if(item===suspended)registry.delete(key)
        terminate(active,'removed')
      }else if(mode==='restore'){
        if(suspended)suspended.revision++
        suspended=undefined
      }else for(const part of registry.values())part.revision++
    },
    reset(){
      if(active)terminate(active,'reset')
      for(const part of registry.values())part.reset?.()
      suspended=undefined;last=undefined;notes.length=0
      obstacle='';offset={gap:0,angle:0,position:0}
    }}
}
