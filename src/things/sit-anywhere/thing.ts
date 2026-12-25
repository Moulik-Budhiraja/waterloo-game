import {chases} from '../../camera.ts'
import {lerp} from '../../geo.ts'
import type {Input} from '../../physics.ts'
import type {Offer} from '../../life.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {Handle} from '../interaction-arbitration/index.ts'
import {pointKey} from '../interaction-arbitration/live.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {fitSeat,pose,smooth} from '../furniture-interactions/motion.ts'
import {arc,boards,route} from './bench.ts'

type Event=Readonly<{event:string,time:number,key:string,sequence:number,length:number,serial?:number}>
export type Bench=ReturnType<typeof bind>
function bind(ctx:Context){
  const {player:p,physics:phys,avatar,city:{life}}=ctx
  const cam=chases.get(ctx.camera)!
  const a=ctx.get<PlayerActivity>('player-activity-state')
  const traversal=ctx.get<import('../traversal-markup/service.ts').TraversalService>('traversal-markup')
  const listeners=new Set<(e:Event)=>void>()
  let current:ReturnType<typeof operation>,sequence=0
  function operation(c:Offer,handle:Handle){
    const q=c.point!,key=pointKey(q,c.scope)
    const body=avatar.body
    const origin={x:p.x,y:p.y,z:p.z,heading:p.heading}
    const plan=route(q,origin,phys,traversal)
    if(!plan||!p.grounded||avatar.body?.controlled||!plan.walkable(origin,plan.stance)||!plan.bend())return
    const {hip,stance,length,heading,walkable,bend,valid}=plan
    const release=life.occupancy?.take(q)
    if(release===false)return
    let hold=release
    let token=a.begin('sit',{owner:'life',target:key,movement:'cancel-on-move'})
    if(!token){hold?.();return}
    let h:Handle|undefined=handle
    let phase='approaching',elapsed=0,travel=length*500,loaded=false,weight=0
    let exitYaw=0,manual=false,last=cam.yaw,reverse=0,missed=false
    const pitch=cam.pitch
    const initial=cam.yaw,turn=Math.abs(arc(initial-heading))>1.94?arc(heading-.48-initial):0
    const emit=(event:string)=>{
      const e=Object.freeze({event,time:p.elapsed,key,sequence:++sequence,length,serial:h?.serial})
      for(const l of listeners)try{l(e)}catch{/* observer isolation */}
    }
    function unlock(){hold?.();hold=undefined}
    function end(cancel=false){
      h?.report(cancel?'cancel':'finish')
      if(token)cancel?a.cancel(token,'interrupted'):a.finish(token)
      emit(cancel?'cancel':'finish')
      token=h=undefined
    }
    function reset(){
      if(token)end(true)
      if(loaded&&life.seat?.point===q)life.detachSeat()
      unlock();current=undefined
    }
    function enter(name:string){phase=name;elapsed=0;emit(name)}
    function stand(request?:Handle){
      if(phase!=='seated'||!valid()||!bend()||!walkable(stance,origin))return false
      token=a.begin('stand',{owner:'life',target:key,movement:'cancel-on-move'})
      if(!token)return false
      h=request;exitYaw=cam.yaw;enter('rising')
      return 'pending' as const
    }
    function walk(t:number){
      const x=lerp(origin.x,stance.x,t),z=lerp(origin.z,stance.z,t)
      p.phase+=2*Math.PI*Math.hypot(x-p.x,z-p.z)/1.62
      p.x=x;p.z=z;p.y=phys.height(x,z)
      p.moving=t>0&&t<1?1:0;p.speed=p.moving*2
      p.heading=phase==='returning'&&!missed?exitYaw:origin.heading
    }
    function lower(t:number){
      weight=smooth(t,250)
      p.x=lerp(stance.x,hip.x,weight);p.z=lerp(stance.z,hip.z,weight)
      p.y=lerp(stance.y,hip.y-.461,weight)
      p.heading=arc(origin.heading+arc(heading-origin.heading)*weight)
      if(phase==='lowering'&&!manual)cam.yaw=last=initial+turn*weight
    }
    function fit(){
      if(!fitSeat(avatar,hip.y))return false
      const bone=avatar.bones.Hips
      const patch=bone.localToWorld(bone.position.clone().set(0,-.098,.03))
      const goal=patch.clone().set(hip.x,hip.y,hip.z)
      if(patch.distanceTo(goal)>.055)return false
      bone.position.add(bone.parent!.worldToLocal(goal).sub(bone.parent!.worldToLocal(patch)))
      return true
    }
    function draw(){
      if(!weight||avatar.body?.controlled)return
      pose(avatar,phase==='settling'?250+elapsed:weight===1?450:phase==='rising'?250*(1-elapsed/150):
        phase==='reversing'?reverse-elapsed:elapsed,false)
      if(weight===1)fit()
    }
    function transfer(sit:boolean){
      if(!token||!a.can(sit?'sit':'stand',{owner:'life',target:key,token}).allowed)return false
      if(sit){
        avatar.pose(p,()=>stance.y,true,'seated')
        if(avatar.body&&!fit())return false
      }
      if(h&&!h.report('contact'))return false
      const ok=a.commit(token,{seat:sit?key:null,effect:()=>{
        loaded=sit
        if(sit)life.seat={...origin,point:q}
        else {life.detachSeat();unlock()}
        h?.report('commit')
        return true
      }})
      if(ok){emit(sit?'occupied':'unloaded');a.recover(token)}
      return ok
    }
    function interrupt(cancel:boolean){
      reverse=phase==='lowering'?elapsed:0
      if(phase==='approaching')travel=elapsed
      missed=!cancel
      if(cancel)end(true)
      else {h?.report('miss');a.commit(token!,{success:false});emit('miss')}
      unlock();p.speed=p.moving=0
      enter('reversing')
    }
    function step(dt:number,input:Input){
      const move=input.jump||Math.hypot(input.forward,input.right)>.1
      if(loaded&&life.seat?.point!==q||body!==avatar.body||avatar.body?.controlled||a.read().status.down||a.read().restraint!=='free'){
        reset();return false
      }
      if(loaded&&!valid()){reset();p.grounded=false;return false}
      if(cam.yaw!==last||cam.pitch!==pitch)manual=true
      if(phase==='settling'&&move){end();enter('seated')}
      if(phase==='seated'){
        if(!move)return false
        if(life.motion){input.jump=false;input.forward=input.right=0;return false}
        input.jump=false
        if(!stand()){p.elapsed+=dt;return true}
      }
      const aborted=h?.signal.aborted||token&&a.read().action?.token!==token
      if(phase==='approaching'||phase==='lowering'){
        if(move||aborted)interrupt(true)
        else if(!valid()||life.usable&&!life.usable(q)||!bend()||
          phase==='approaching'&&!walkable(p,stance)||ctx.people.selected.some(n=>!n.route&&Math.abs(n.y-q.y)<.76&&Math.hypot(n.x-q.x,n.z-q.z)<.494))interrupt(false)
      }else if(phase==='rising'&&(aborted||!bend()||!walkable(stance,origin))){
        lower(250);end(true);enter('seated')
      }else if(phase==='returning'&&(move||!walkable(p,origin))){
        p.speed=p.moving=0;end();current=undefined;return false
      }
      input.jump=false
      let left=dt*1000
      while(current&&phase!=='seated'){
        const duration=phase==='lowering'?250:phase==='rising'?150:phase==='settling'||phase==='recovering'?200:
          phase==='reversing'?reverse:travel
        const d=Math.min(left,duration-elapsed)
        elapsed+=d;p.elapsed+=d/1000;left-=d
        const done=duration-elapsed<1e-6
        if(done)elapsed=duration
        if(phase==='approaching')walk(length?elapsed/(500*length):1)
        if(phase==='lowering')lower(elapsed)
        if(phase==='reversing'&&reverse)lower(reverse-elapsed)
        if(phase==='rising'){lower(250*(1-elapsed/150));p.heading=heading}
        if(phase==='recovering')p.heading=arc(heading+arc(exitYaw-heading)*smooth(elapsed,200))
        if(phase==='returning')walk(length?(travel-elapsed)/(500*length):0)
        if(!done)return true
        switch(phase){
          case 'approaching':enter('lowering');break
          case 'lowering':if(transfer(true))enter('settling');else interrupt(false);break
          case 'settling':end();enter('seated');break
          case 'rising':if(transfer(false))enter('recovering');else{lower(250);end(true);enter('seated')}break
          case 'recovering':emit('stable');enter('returning');break
          case 'reversing':if(missed)enter('returning');else current=undefined;break
          case 'returning':end();current=undefined;break
        }
      }
      p.elapsed+=left/1000
      return true
    }
    p.vx=p.vy=p.vz=p.moving=p.speed=p.running=0
    return {step,draw,stand,reset,emit,get key(){return loaded?key:undefined},
      read:()=>({phase,key,token,length,hip:{...hip},stance:{...stance},loaded})}
  }
  const service={
    get key(){return current?.key},
    use(c:Offer,h:Handle){
      if(h.winner.verb==='stand'&&current)return current.stand(h)
      if(!c.point||!boards.has(c.point)||c.perform||ctx.rooms.active)return
      if(current||life.seat)return false
      current=operation(c,h)
      if(!current)return false
      current.emit('reserved')
      return 'pending' as const
    },
    step:(dt:number,input:Input)=>current?.step(dt,input),
    draw:()=>current?.draw(),
    reset:()=>current?.reset(),
    read:()=>current?.read(),
    subscribe(l:(e:Event)=>void){listeners.add(l);return ()=>listeners.delete(l)}
  }
  life.bench=service
  ctx.onCleanup(()=>{service.reset();listeners.clear();if(life.bench===service)life.bench=undefined})
  return service
}
export default {id:'sit-anywhere',requires:['interaction-arbitration','player-activity-state','character-animation','traversal-markup'],
  setup(ctx){return {service:bind(ctx)}}} satisfies Thing
