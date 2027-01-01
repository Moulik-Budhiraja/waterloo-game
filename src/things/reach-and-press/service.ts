import {resetHands} from '../character-animation/hands.ts'
import type {Reservation} from './handoff.ts'
import {reader} from './reader.ts'
import {Quaternion,Matrix4,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Handle} from '../interaction-arbitration/index.ts'
import type {Action} from '../interaction-arbitration/live.ts'
import {clear,intersects} from '../interaction-arbitration/geometry.ts'
import {controllers} from '../player-controller/thing.ts'
import {filter,floorAt} from '../player-controller/support.ts'
import {masks,playLayer,setTargets,smoothWeight,stopLayer,type Layer} from '../character-animation/layers.ts'
import type {Support} from '../character-animation/feet.ts'
import type {Side} from '../character-animation/rig.ts'
import {occupied} from '../door-handling/hand.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {collecting,armClear,crossing,duration,parts,preview,rotation,skin,target,turn,valid,type Bend,type Part} from './fit.ts'
import type {ActionPoint} from '../../actions.ts'
import {lerp} from '../../geo.ts'
import type {Barrier,Input} from '../../physics.ts'

type Plan={bend:Bend,part:Part,side:Side,stance:V,origin:V,heading:number,angle:number,align:number,revision:number}
type Attempt=Plan&{slot?:Reservation,anchor?:V,detach?:()=>void,support?:Support,elbow?:V,handle:Handle,token:string,start:number,layer?:Layer,committed:boolean,miss?:number,ordinal:number}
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
    if(r.part.point.product||r.part.point.refill)ctx.city.life.pickupContact=undefined
    r.detach?.()
    r.slot?.release()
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
  // Invisible rails wrap each counter and machine to keep feet out, often well
  // above its worktop. The hand passes the ones in front of its own surface and
  // is checked against the worktop, cabinet and glass drawn there instead.
  // Rails elsewhere, walls up to the ceiling and people still stop it. A box up
  // to the ceiling counts only when the surface is mounted on it, like a button
  // on a post.
  function housing(part:Part){
    if(part.rails)return part.rails
    const {room,center,yaw}=part,rails=new Set<Barrier>()
    const out=new V(Math.sin(yaw),0,Math.cos(yaw)),from=center.clone().addScaledVector(out,-.055),to=center.clone().addScaledVector(out,.6)
    if(!room?.barriers)return part.rails=rails
    const meets=(end:V,rail:Barrier)=>intersects(from,end,{...rail,r:rail.r+.055,base:-Infinity,top:Infinity})
    for(const rail of room.barriers.grid.around(center.x,center.z,.66))
      if(rail.top<room.y+room.h-.01?meets(to,rail):rail.partition&&meets(center,rail))rails.add(rail)
    // Sneeze guards also carry a thick line that hides what is behind them.
    for(const line of room.sight.grid.around(center.x,center.z,.2))
      if(intersects(center,center,{...line,r:line.r+.055}))rails.add(line)
    return part.rails=rails
  }
  function sweep(part:Part){
    const normal=part.face?new V().setFromMatrixColumn(part.face,2):new V(Math.sin(part.yaw),0,Math.cos(part.yaw))
    const rails=housing(part),ids=new Set([...rails].map(w=>'furniture/'+[...w.a,...w.b,w.r,w.base,w.top].join('/')))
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
      if(!clear(physics,from,end,rails))return 0
      // The room mesh holds its own floor, so the ground modelled outdoors
      // must not fill a room below grade. Refine the last few cm on the skin.
      const hits=solver.sweep({kind:'sphere',radius},{position:from.toArray()},{position:to.toArray()},
        {sensors:false,test:(h,id)=>!(h.id==='player'&&h.owner.startsWith('rig/'))&&
          !(h.owner==='world'&&(ids.has(h.id)||part.room&&/^(plan|terrain)\//.test(h.id)))})

      for(const hit of hits){
        const v=from.clone().lerp(to,hit.fraction).sub(part.center).applyMatrix4(rotation(-part.yaw))
        // A flat surface also runs on towards the player, below the hand.
        const near=Math.abs(v.y)<.115&&v.z<.07||part.face&&part.face.elements[9]>.99&&Math.abs(v.z)<.115&&v.y<.07
        const own='room/'+part.room?.l.b.id+'/'+part.room?.level
        if(Math.abs(v.x)>.065||!near||!hit.body.id.startsWith(own+'/lens/')&&!hit.body.id.startsWith(own+'/glassLens/'))return hit.fraction
      }
    }
  }
  // Resolver ranking can ask for the same segment several times during
  // one synchronous presentation. Share the broad phase only. Never reuse
  // it for input, marker checks, another body pose or another world step.
  const paths=new WeakMap<Part,{time:number,step:number,revision:number,tests:Map<string,number|undefined>}>()
  function rays(part:Part,step:number){
    let state=paths.get(part)
    if(!state||state.time!==clock()||state.step!==step||state.revision!==part.revision){
      state={time:clock(),step,revision:part.revision,tests:new Map()}
      paths.set(part,state)
      queueMicrotask(()=>{if(paths.get(part)===state)paths.delete(part)})
    }
    const cast=sweep(part),tests=state.tests
    return (from:V,to:V,radius:number)=>{
      const id=[from.x,from.y,from.z,to.x,to.y,to.z,radius,obstacle].join('/')
      if(!tests.has(id))tests.set(id,cast(from,to,radius))
      return tests.get(id)
    }
  }
  // Candidate support and capsule casts share the current controller sample.
  // A begin request always recasts, even inside the presentation turn.
  let terrain:{step:number,at:string,floor:ReturnType<typeof floorAt>,travel:Map<string,string>}|undefined
  function plan(part:Part,fresh=false):Plan|undefined{
    const body=avatar.body,q=part.point
    reason='unavailable'
    if(ctx.signal?.aborted||part===suspended||!enabled||!physics.bodies||!body||body.released||body.controlled||!p.grounded||rooms.active!==part.room||!part.guard())return
    // Direct refills must pass the same empty-grip check as bindOrders.
    if(q.refill&&ctx.get<Inventory>('inventory-and-ownership').held('player').some(item=>item.grip))return
    if(part.slot&&!part.slot.available()||part.support&&!part.support())return
    if(part.face&&(!part.face.elements.every(Number.isFinite)||Math.abs(part.face.determinant())<1e-10))return
    if(![part.yaw,part.width,part.height,...part.center.toArray()].every(Number.isFinite)||part.width<0||part.height<0)return
    const motion=controller.readMotion(),at=[p.x,p.y,p.z,p.elapsed].join('/')
    if(fresh||!terrain||terrain.step!==motion.step||terrain.at!==at){
      terrain={step:motion.step,at,floor:floorAt(physics,physics.bodies,p),travel:new Map()}
      queueMicrotask(()=>{terrain=undefined})
    }
    const {floor,travel}=terrain
    const origin=new V(p.x,floor.y,p.z),base=new V(q.x,floor.y,q.z),rot=rotation(part.yaw)
    const local=origin.clone().sub(part.center).applyMatrix4(rotation(-part.yaw))
    if(local.z<0||Math.hypot(p.x-q.x,p.z-q.z)>q.radius||Math.abs(p.y-q.y)>.79)return
    const angle=turn(part.yaw-p.heading)
    const hands=(['R','L'] as const).filter(s=>body.description.sockets['fingertip'+s]&&!occupied(ctx,s)&&(!(part.card||q.product||q.refill)||s==='R'))
    const checkRay=fresh?sweep(part):rays(part,motion.step)
    const choices=[base,origin,...[.42,.37,.47,.52,.57].flatMap(d=>hands.map(s=>
      new V(s==='R'?-.19:.19,0,d).applyMatrix4(rot).add(part.center).setY(floor.y)))]
    for(const stance of choices){
      const d=origin.distanceTo(stance)
      if(d>.45+1e-10)continue
      const dest=stance.toArray()
      const key=dest.join('/')
      if(!travel.has(key)){
        const check=controller.canStand(dest)
        travel.set(key,!check.clear?'stand '+check.reason:
          d&&!controller.probeMove(motion.shape,origin.toArray(),dest,filter(false)).clear?'step':'')
      }
      reason=travel.get(key)!
      if(reason)continue
      let best=Infinity,chosen:Side|undefined,bend:Bend|undefined
      for(const side of hands){
        const pose={} as Bend
        const length=preview(body,part,side,stance,checkRay,pose)
        if(length!==undefined&&length<best){chosen=side;best=length;bend=pose}
      }
      if(chosen&&bend){
        reason=''
        return {bend,part,stance,origin,side:chosen,heading:p.heading,angle,align:duration(d<1e-8?0:d,Math.abs(angle)<1e-8?0:angle),revision:part.revision}
      }
      reason='fit'
    }
  }
  function begin(handle:Handle,key:string){
    if(active||handle.signal.aborted)return
    const part=registry.get(key),fit=part&&plan(part,true)
    if(!fit)return
    const token=a.begin('use',{owner:part.owner??'life',target:key,subtype:'reach',movement:'cancel-on-move'})
    if(!token)return
    let slot
    try{slot=part.slot?.acquire(token)}catch{a.cancel(token,'reservation');return}
    if(part.slot&&!slot){a.cancel(token,'occupied');return}
    const r=active={...fit,slot,anchor:part.support?.()?.clone(),handle,token,support:avatar.feet.support,start:clock(),ordinal:0,committed:false}
    handle.signal.addEventListener('abort',()=>terminate(r,'abort'),{once:true})
    last=undefined
    emit(r,'begin')
    return token
  }
  function decorate(o:Action,q?:ActionPoint){
    let part=q&&parts.get(q)
    if(q?.validator&&(!part||part.card?.model!==ctx.city.life.watcard)){
      part=reader(ctx,q)
      if(!part){o.eligible=()=>false;return}
      parts.set(q,part)
    }
    if(!part||!o.space)return
    if(!enabled||part===suspended){o.eligible=()=>false;return}
    if(registry.get(o.id)!==part){
      for(const [key,old] of registry)if(old.room!==rooms.active||!old.guard())registry.delete(key)
      if(registry.get(o.id)!==part){
        const old=registry.get(o.id)
        if(old&&old===active?.part)terminate(active,'replaced')
        registry.delete(o.id)
        registerPart(o.id,part)
      }
    }
    // A 20 micrometre outward bias keeps the float32 face from occluding
    // its own sightline. The IK goal remains the measured pad centre.
    const aim=part.center.clone().addScaledVector(part.face?new V().setFromMatrixColumn(part.face,2):new V(Math.sin(part.yaw),0,Math.cos(part.yaw)),.00002)
    o.space={...o.space,aim,contact:aim,radius:Math.min(part.width,part.height)/2,terminal:housing(part)}
    // The floor mark can be half a metre out. A player between it and the
    // surface is still facing the surface. The range was set from the mark.
    o.space.base={x:aim.x,y:q!.y,z:aim.z}
    o.space.reach+=Math.hypot(aim.x-q!.x,aim.z-q!.z)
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
      !p.grounded||!r.committed&&!part.guard()||part.revision!==r.revision||rooms.active!==part.room||
      input.jump||Math.hypot(input.forward,input.right)>.075||!r.committed&&occupied(ctx,side)||a.read().action?.token!==r.token){
      terminate(r,'interrupted');return false
    }
    if(part.support){
      const now=part.support()
      if(!now||!r.anchor){terminate(r,'support');return false}
      // Feet are carried by the support owner. Only translate the plan.
      const delta=now.clone().sub(r.anchor)
      origin.add(delta);stance.add(delta);r.anchor.copy(now)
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
          start:r.start+align,rate:1,clip:{duration:part.card?.7:.6,sample:time=>{
            const weight=smoothWeight(Math.min(time,.6-time)/.1)
            const {Hips}=avatar.bones
            if(r.bend.hips!==undefined)Hips.position.y=lerp(Hips.position.y,r.bend.hips,weight)
            if(r.bend.pitch)avatar.bones.Spine.rotateX(-r.bend.pitch*weight)
            return {}
          }},envelope:v=>smoothWeight(Math.min(v,(part.card?.7:.6)-v)/.03)})
        if(!layer.accepted){terminate(r,'layer');return false}
        // A new gesture starts at the current hand, never at the last
        // station's contact (including a panel that took focus mid-pose).
        resetHands(avatar.body!)
        r.detach=part.card?.attach(avatar.bones.HandR)
        r.layer=layer.layer;emit(r,'plant')
      }
    }
    p.elapsed+=dt
    if(r.layer&&!r.layer.ended&&r.miss===undefined){
      if(obstacle&&sweep(part)(avatar.bones['Arm'+side].getWorldPosition(new V()),part.center,.055)!==undefined){
        miss(r);return true
      }
      if(r.committed)part.follow?.(t)
      const aim=target(part,side,t,sweep(part),r.bend.via)
      const weight=part.card?smoothWeight(Math.min(t,.7-t)/.35):smoothWeight(Math.min(t,.6-t)/.1)
      if(weight<1)aim.current=()=>{
        const hand=avatar.bones['Hand'+side],q=hand.getWorldQuaternion(new Quaternion())
        const [,x,y,z]=aim.socket==='wrist'?[0,0,0,0]:r.layer!.body.description.sockets[aim.socket+side]
        const start=hand.localToWorld(new V(x,y,z)),end=new V().setFromMatrixPosition(aim.frame)
        const point=start.lerp(end,weight)
        // Lift before passing the lip of the worktop.
        if(!part.card&&!part.face)point.addScaledVector(new V(Math.sin(part.yaw),0,Math.cos(part.yaw)),.085*Math.sin(weight*Math.PI))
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
    if(t>=(part.card?.7:.6)-1e-9){terminate(r,'finished');return}
    if(layer.ended&&r.committed&&(part.point.product||part.point.refill))return
    if(layer.ended){miss(r);return}
    r.elbow=armClear(layer.body,part,side,sweep(part),r.elbow)
    const measured=skin(layer.body,side,part,t)
    if(!r.elbow||!measured?.clear){miss(r);return}
    if(t<(part.card?.35:.3)-1e-9||r.committed)return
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
      if(!a.commit(token,{effect:()=>{
        if(!part.guard()||part.revision!==r.revision)return false
        if(r.slot?.contact)return r.slot.contact()
        const q=part.point
        if(q.product||q.refill){
          // canIssue requires an unclaimed hand. Release our solved
          // gesture before the inventory owner's synchronous grip check.
          stopLayer(layer,'handoff',clock())
          collecting.set(q,token)
          try{return ctx.city.life.receiveProduct(q,p,ctx.sound)}
          finally{collecting.delete(q)}
        }
        if(q.clinic&&ctx.city.life.checkIn&&!ctx.city.life.checkIn(q))return false
        if(q.route13&&ctx.city.life.commute&&!ctx.city.life.commute.act(p))return false
        return part.effect((f,v,d,delay)=>{
          if(ctx.controls.capture)notes.push([f,clock()+delay])
          ctx.sound.engine?.piano(f,v,d,delay,part.point.validator??part.point,'effects',part.card?32:undefined,part.card?{category:'validation'}:undefined)
        })
      }})){
        active=undefined
        r.detach?.()
        r.slot?.release()
        stopLayer(layer,'refused',clock())
        h.report('refusal');a.cancel(token,'refused');emit(r,'refusal')
        return
      }
      r.committed=true
      h.report('commit');a.recover(token);emit(r,'commit')
      if(part.panel&&active===r){terminate(r,'panel');part.panel()}
    }catch{emit(r,'failure');terminate(r,'failure')}
  }
  function slice(dt:number){
    const r=active
    if(!r)return dt
    const edges=r.miss!==undefined?[r.miss+.1]:(r.part.card?[0,.35,.7]:[0,.1,.3,.4,.5,.6]).map(t=>r.start+r.align+t)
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
  function benchmark(goal:V,count=35){
    const pair=[...registry].find(([,part])=>part.center.distanceTo(goal)<.001)
    if(!pair||!controls.capture)throw Error('Missing local surface')
    const [key,part]=pair
    let distant=0
    const run=(reach:boolean)=>{
      const batches=[]
      for(let j=0;j<count;j++){
        const start=performance.now()
        let hits=0
        for(let i=0;i<1000;i++){
          avatar.group.updateMatrixWorld(true)
          if(reach&&inspect('player',key))hits++
        }
        batches.push(performance.now()-start)
        if(reach&&hits!==1000)throw Error('Preview lost '+(1000-hits))
      }
      return batches.slice(5).sort((a,b)=>a-b)[28]
    }
    const base=run(false),near=run(true)
    const remove=Array.from({length:1000},(_,i)=>registerPart('far/'+i,{...part,
      center:part.center.clone().add(new V(120,0,0)),point:{...part.point,x:part.point.x+120,radius:1},
      guard:()=>{distant++;return true}}))
    try{return {base,near,far:run(true),distant}}finally{remove.forEach(f=>f())}
  }
  return {benchmark,decorate,step,after,slice,stop,registerPart,begin,preview:inspect,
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
