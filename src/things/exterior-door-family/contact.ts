import {Vector3} from 'three'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Context} from '../feature-modules/index.ts'
import {Leaf} from '../door-handling/hinge.ts'
import {assist,choose,clearing,follow,occupied,platePoint,reachLayer,retract,type Choice} from '../door-handling/hand.ts'
import type {DoorHandling} from '../door-handling/thing.ts'
import type {Layer} from '../character-animation/layers.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {project,type Handle,type InteractionArbitration,type Offer,type View} from '../interaction-arbitration/index.ts'
import {action} from '../localized-text-system/controls.ts'
import {clamp} from '../../geo.ts'
import {id,point,type Socket} from './fit.ts'
import type {Mechanism,Pose} from './mechanism.ts'
import type {Bodies} from './bodies.ts'

export type Live={bank:Mechanism,bodies:Bodies}
type Attempt={token:string,handle:Handle,bank:Mechanism,p:Pose,leaf:Leaf,choice:Choice,layer:Layer,
  socket:Socket,carrier:Pose,start:number,revision:number,end?:number,committed?:boolean}
type Note=(bank:Mechanism,p:Pose,event:string,details?:object)=>void

// DoorHandling.bind owns the command channel for external providers. Its
// internal Leaf index contains only legacy doors. Use a socket view of the
// supplied member for its hand solver, never index or integrate another leaf.
function adapter({bank,bodies}:Live,p:Pose,s:Socket){
  const m=p.m,leaf=new Leaf(bank.frame,m.hand)
  leaf.key=m.key;leaf.revision=p.revision;leaf.generation=bank.generation
  leaf.level=bank.assembly.cut.level;leaf.ordinary=true;leaf.handle=bodies.handle(p)
  leaf.arc=m.arc*m.hand;leaf.track=m.track;leaf.q=p.q
  // The shared step back needs the actual hinge and the gap beside its mate.
  const {legacy}=bank.assembly.cut
  const origin=point(bank.frame,m,p.q,legacy?m.pivot:[0,0,0])
  leaf.pivot=[origin.x,origin.z]
  if(legacy){
    leaf.width=bank.assembly.options.width
    leaf.bankWidth=leaf.width*(legacy.sibling?2:1)
    leaf.depth=.075
    // The pull is 0.95 m up and the push bar 0.86 m, less on a low door.
    // Upright, a straight arm meets the pull only from 0.5 m or nearer and
    // the bar from nowhere.
    leaf.bends=[0,.1,.2,.3,.4,.5,.6]
  }
  leaf.hardware=()=>({reach:0,height:leaf.grip(1).y-bank.frame.y,span:.05,radius:0,stand:Math.abs(s.center[2]),horizontal:true})
  leaf.grip=(_side,q=leaf.q)=>point(bank.frame,m,q,s.center)
  if(s.part.startsWith('plate-')){
    // Express this support in the existing EIT reach clip's coordinate
    // frame. The clip leans toward a low disc, unlike a waist-high grip.
    leaf.at={...bank.frame,yaw:bank.frame.yaw+(s.center[2]<0?Math.PI:0)}
    const delta=leaf.grip(1).sub(platePoint(leaf))
    leaf.at.x+=delta.x;leaf.at.z+=delta.z
  }
  return leaf
}
// A parked car or a wall close behind the student brings the camera in until a
// waist-high handle is off the screen, and on a pair the middle of a push bar
// can be well to one side. Then facing the leaf is enough: look for it at eye
// level or below, clear of the wall at either edge.
function faced(leaf:Leaf,v:View,aim:Vector3){
  const n=leaf.normal(),seen=new Vector3().copy(v.lens),ray=new Vector3().copy(v.ray)
  const t=aim.clone().sub(seen).dot(n)/ray.dot(n)
  if(!(t>0&&t<Infinity))return
  seen.addScaledVector(ray,t)
  const along=new Vector3(Math.cos(leaf.yaw()),0,-Math.sin(leaf.yaw())).multiplyScalar(leaf.sign)
  const from=(p:Vector3)=>(p.x-leaf.pivot[0])*along.x+(p.z-leaf.pivot[1])*along.z,at=from(seen)
  return {past:at>leaf.width,aim:aim.clone().addScaledVector(along,clamp(at,.1,leaf.width-.1)-from(aim))
    .setY(clamp(seen.y,aim.y,leaf.at.y+1.7))}
}
// The shared reach solver sweeps a full palm to a projecting bar. For a
// recessed control keep that sweep until the last finger length, then test
// the fingertip against the same world. Only the selected lock's own plate
// may touch the finger. Do not change the solver or the shared arm context.
function reachContext(ctx:Context,leaf:Leaf,socket:Socket):Context{
  const service=ctx.physics.bodies
  if(!service||socket.part==='lever')return ctx
  const side=Math.sign(socket.center[2]),face=side>0?'out':'in'
  const sweep:PhysicsService['sweep']=(shape,from,to,filter)=>{
    // On the last few millimetres the palm overlaps the raised button
    // it is pressing. Keep the centre ray and every other surface solid.
    if(socket.part.startsWith('plate-')&&shape.kind==='sphere'){
      const gap=new Vector3(...to.position).distanceTo(leaf.grip(side))
      if(gap<=shape.radius+.06)return service.sweep(shape,from,to,{...filter,
        test:(body,part)=>!(body===leaf.handle&&part===socket.part+'/rose-button')&&
          (!filter?.test||filter.test(body,part))})
    }
    const end=new Vector3(...to.position),start=new Vector3(...from.position)
    const gap=end.distanceTo(leaf.grip(side))
    // The palm closes on a projecting shop pull or push bar before its centre
    // reaches the socket. Keep the sweep against everything except that grip.
    const test=filter?.test
    filter={...filter,test:(body,part)=>!(body===leaf.handle&&part===socket.part+'/grip')&&(!test||test(body,part))}
    if(shape.kind!=='sphere'||shape.radius<.01||gap>.004)
      return service.sweep(shape,from,to,filter)
    const length=start.distanceTo(end),t=length>.16?1-.16/length:0
    const mid={position:start.lerp(end,t).toArray()}
    if(t){
      const hits=service.sweep({...shape,radius:.036},from,mid,filter)
      if(hits.length)return hits.map(h=>({...h,fraction:h.fraction*t}))
    }
    const hits=service.sweep({kind:'sphere',radius:socket.part==='pull'?.005:.010},mid,to,{
      ...filter,test:(body,part)=>{
        if(filter?.test&&!filter.test(body,part))return false
        if(body===leaf.handle&&part.startsWith(socket.part+'/')&&
          !['pull','edge'].includes(socket.part))return false
        if(body===leaf.handle&&socket.part==='pull'&&part.startsWith('pull/'))return false
        return !(body===leaf.handle&&socket.part==='bolt'&&
          (part==='bolt/keyway-'+face||part==='latch/rose-'+face))
      }
    })
    return hits.map(h=>({...h,fraction:t+h.fraction*(1-t)}))
  }
  const bodies=Object.create(service,{sweep:{value:sweep},ray:{value:service.ray.bind(service)}})
  const physics=Object.create(ctx.physics,{bodies:{value:bodies}})
  return Object.create(ctx,{physics:{value:physics}})
}
export function contacts(ctx:Context,live:()=>Live[],note:Note){
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  const resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  const handling=ctx.get<DoorHandling>('door-handling')
  let attempt:Attempt|undefined
  let retreat:{a:Attempt,to:[number,number]}|undefined
  function stopRetreat(){
    if(retreat?.a.bank.operator)retreat.a.bank.operator.retreat=false
    retreat=undefined
  }
  function query(v:View){
    const offers:Offer[]=[]
    if(attempt)return offers
    for(const set of live()){
      const {bank}=set
      if(!bank.bound||Math.hypot(bank.frame.x-v.feet.x,bank.frame.z-v.feet.z)>4)continue
      for(const p of bank.leaves){
        if(!p.m.mass||p.detached||p.held||p.target!==null&&!bank.operator)continue
        for(const {socket,carrier} of bank.sockets(p)){
          if(bank.damage?.disabled(carrier,socket.part))continue
          const fixed=!carrier.m.mass
          if(!fixed&&p.target!==null)continue
          if(socket.part==='handle'&&(p.coupled||!p.q)||socket.part==='grip'&&p.coupled)continue
          const leaf=adapter(set,carrier,socket)
          const side=Math.sign(new Vector3(v.feet.x-leaf.pivot[0],0,v.feet.z-leaf.pivot[1]).dot(leaf.normal()))
          const plate=socket.part.startsWith('plate-'),reader=socket.part.startsWith('reader-')
          if(socket.id==='release'||(plate?1:Math.sign(socket.center[2]))!==side)continue
          const lock=socket.part==='bolt'||socket.part==='edge'
          if(lock&&(p.q>0||side>0&&socket.part!=='edge'&&!bank.assembly.cut.authorize?.('player',side)))continue
          if(p.m.name==='main'&&side>0&&!bank.named('storm')?.detached&&(bank.named('storm')?.q??1)<.5||
            p.m.name==='storm'&&side<0&&!bank.named('main')!.detached&&bank.named('main')!.q<.5)continue
          const fit=choose(reachContext(ctx,leaf,socket),leaf,v,plate)
          if(!fit)continue
          const {choice,aim}=fit
          const words=action(lock||socket.part==='key'?'interaction.prompt.turn-lock':reader?'interaction.prompt.tap-card':
            socket.part==='release'?'interaction.prompt.unlatch':socket.part==='grip'?'interaction.prompt.lift':
            socket.part==='handle'?'interaction.prompt.pull':fixed?'interaction.prompt.press':p.m.track?'interaction.prompt.slide':
            choice.pull?'interaction.prompt.pull':'interaction.prompt.push')
          const offer:Offer={id:p.m.key+'/'+socket.id,slot:'interact',intent:'interact',verb:words.label,...words,
            kind:lock?'lock':'grip',
            priority:160,revision:p.revision,generation:bank.generation,layer:v.layer,
            context:{owner:id,target:p.m.key,hands:1,movement:'free'},directOnly:lock||reader||socket.part==='key',
            space:{aim,base:{x:aim.x,y:bank.frame.y,z:aim.z},reach:1.2,allowance:.30,radius:lock?.02:plate?.076:reader?.045:fixed?.04:.055},
            metadata:{key:p.m.key,socket:socket.id,choice}}
          const {legacy}=bank.assembly.cut,seen=legacy&&!v.touch&&faced(leaf,v,aim)
          if(seen){
            if(!project(v,offer))offer.space={...offer.space!,aim:seen.aim,contact:aim}
            // Looking past the meeting edge of a pair, the other leaf comes
            // first, even if this one's handle is nearer the crosshair.
            if(seen.past&&legacy.sibling)offer.priority--
          }
          offers.push(offer)
        }
      }
    }
    return offers
  }
  function cancel(reason:string){
    stopRetreat()
    const a=attempt
    if(!a)return
    attempt=undefined
    if(!a.end)retract(a.layer,ctx.player.elapsed)
    if(!a.handle.signal.aborted)a.handle.report('cancel',reason)
    activity.cancel(a.token,reason)
    note(a.bank,a.p,'cancel',{reason})
  }
  const unregister=activity.register(id,{interact:1})
  const remove=resolver.register({id,query,
    begin(handle,offer){
      const {key,socket,choice}=handle.metadata as {key:string,socket:string,choice:Choice}
      const found=live().find(s=>s.bank.find(key))
      if(attempt||!found||!activity.can('interact',offer.context).allowed)return false
      const {bank}=found,p=bank.find(key)!,target=p&&bank.sockets(p).find(o=>o.socket.id===socket)
      if(!target||bank.generation!==offer.generation||p.revision!==offer.revision)return false
      const token=activity.begin('interact',offer.context)
      if(!token)return false
      const {socket:s,carrier}=target
      const leaf=adapter(found,carrier,s),layer=reachLayer(reachContext(ctx,leaf,s),leaf,choice,token)
      if(!layer){activity.cancel(token,'arm unavailable');return false}
      attempt={token,bank,handle,p,leaf,layer,socket:s,choice,carrier,start:ctx.player.elapsed,revision:p.revision}
      note(bank,p,'begin',{serial:handle.serial,device:handle.device,arm:choice.arm})
      return 'pending'
    },
    cancel(handle,reason){if(attempt?.handle===handle)cancel(reason)}
  })
  function recover(a:Attempt){
    a.end=ctx.player.elapsed+.18
    retract(a.layer,ctx.player.elapsed)
    activity.recover(a.token)
  }
  function step(seconds:number){
    // The hand can let go before the step finishes. Once the player takes
    // over or leaves the ground, discard the old target permanently.
    if(retreat){
      const {a,to}=retreat,{input}=ctx.controls
      const left=a.start+.78-(ctx.player.elapsed-seconds)
      if(left<1e-9||input.forward||input.right||!ctx.player.grounded||!a.bank.bound||
        ctx.avatar.body!==a.layer.body||a.layer.body.controlled||a.p.target!==1)stopRetreat()
      else assist(ctx,a.leaf,a.choice,Math.min(seconds,left),true,to)
    }
    const a=attempt
    if(!a)return
    const {handle,token,p,bank,leaf,layer,choice}=a
    const age=ctx.player.elapsed-a.start
    if(a.end!==undefined){
      if(ctx.player.elapsed>=a.end-1e-9){
        attempt=undefined;handle.report('finish');activity.finish(token);note(bank,p,'finish')
      }
      return
    }
    if(handle.signal.aborted||!ctx.player.grounded||occupied(ctx,choice.arm)||layer.body!==ctx.avatar.body||
      !bank.bound||!activity.can('interact',{owner:id,token,target:p.m.key,hands:1}).allowed){
      cancel('permission');return
    }
    if(p.detached||a.carrier.missing.has(a.socket.part)){cancel('removed');return}
    leaf.q=a.carrier.q
    if(a.committed){
      if(!follow(layer)||p.target===null)recover(a)
      return
    }
    if(p.revision!==a.revision&&a.carrier.m.mass){cancel('stale');return}
    assist(ctx,leaf,choice,seconds,false)
    if(age<.30-1e-9)return
    const aim=leaf.grip(choice.side),feet=ctx.player
    const shoulder={x:feet.x,y:feet.y+1.374,z:feet.z}
    const clear=handle.view.clear(shoulder,aim)&&handle.view.clear(ctx.camera.position,handle.winner.point??aim)
    const ok=clear&&Math.hypot(aim.x-feet.x,aim.z-feet.z)<=1.20&&Math.abs(feet.y-bank.frame.y)<=.30&&
      (feet.x-leaf.pivot[0])*leaf.normal().x*choice.side+(feet.z-leaf.pivot[1])*leaf.normal().z*choice.side>=0&&follow(layer)
    const result=layer.results[0]
    note(bank,p,'hand',{clear,status:result?.status??'missing',error:result?.position??null,angle:result?.angle??null})
    if(!ok){handle.report('miss','blocked or out of reach');note(bank,p,'miss');recover(a);return}
    if(!handle.report('contact')){cancel('lost press');return}
    let reason='permission'
    const committed=activity.commit(token,{effect:()=>{
      const command=handling.request(p.m.key,p.revision,'player',handle.serial,{phase:'contact',part:a.socket.part,
        side:Math.sign(a.socket.center[2]) as -1|1,hand:choice.arm,stance:choice.stance,marker:.30,generation:bank.generation})
      if(command.reason)reason=command.reason
      return command.status==='committed'
    }})
    if(!committed){
      attempt=undefined;retract(layer,ctx.player.elapsed)
      handle.report('refusal',reason);activity.cancel(token,reason);return
    }
    a.committed=true
    if(bank.assembly.cut.legacy&&bank.operator&&choice.pull&&p.target===1){
      const to=clearing(leaf,choice,ctx.player)
      if(to){retreat={a,to};bank.operator.retreat=true}
    }
    handle.report('commit')
    if(p.target===null||!a.carrier.m.mass||p.m.guide)recover(a)
  }
  return {step,cancel,get attempt(){return attempt},dispose(){cancel('unload');remove();unregister()}}
}
