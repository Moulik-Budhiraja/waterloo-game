import {siteSupport} from './site.ts'
import {passenger} from './passenger.ts'
import {terrain,terrainSeats,touchPatch} from './terrain.ts'
import {chases} from '../../camera.ts'
import {lerp} from '../../geo.ts'
import type {Input} from '../../physics.ts'
import type {Offer} from '../../life.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {Handle} from '../interaction-arbitration/index.ts'
import {pointKey,type Action} from '../interaction-arbitration/live.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {fitSeat,pose,smooth} from '../furniture-interactions/motion.ts'
import {restClock,restPose,lateral} from './rest.ts'
import {reach,wrist} from '../../gestures.ts'
import type {ActionPoint} from '../../actions.ts'
import {arc,boards,route,supports,type Support} from './bench.ts'

type Event=Readonly<{event:string,time:number,key:string,sequence:number,length:number,serial?:number}>
export type Bench=ReturnType<typeof bind>
function bind(ctx:Context){
  const {player:p,physics:phys,avatar,city:{life}}=ctx
  const cam=chases.get(ctx.camera)!
  const a=ctx.get<PlayerActivity>('player-activity-state')
  const traversal=ctx.get<import('../traversal-markup/service.ts').TraversalService>('traversal-markup')
  const listeners=new Set<(e:Event)=>void>()
  const visits=new WeakMap<ActionPoint,number>()
  let current:ReturnType<typeof operation>,sequence=0
  function operation(c:Offer,handle:Handle){
    let q=c.point!,key=pointKey(q,c.scope)
    const body=avatar.body
    const origin={x:p.x,y:p.y,z:p.z,heading:p.heading}
    const ride=c.scope==='transit'&&q.aisle||c.scope==='site'&&q.radius===1.122?passenger(q,origin,life,phys):undefined
    const plan=route(q,origin,phys,traversal)
    if(!plan||!p.grounded||avatar.body?.controlled||!plan.walkable(origin,plan.stance)||!plan.bend())return
    const {hip,stance,length,walkable,bend,valid}=plan
    let heading=plan.heading
    const root=supports.get(q)
    const low=root&&(root.profile==='ground'||hip.y-stance.y<.30)
    const down=low?500:250,up=low?400:150
    const links:{point:ActionPoint,at:typeof stance}[]=[]
    const exit=()=>links.at(-1)?.at??origin
    function canExit(){
      if(!valid()||!(owner?owner.clear(hip,stance):bend()))return false
      let from=stance
      for(let i=links.length-1;i>=0;i--){
        const to=links[i].at
        if(!walkable(from,to))return false
        from=to
      }
      return walkable(from,origin)
    }
    let owner=root
    const profile=()=>{
      const seat=boards.get(q)?.()
      return owner?.profile??((seat?.backed??seat?.terminal)?'backed':'backless')
    }
    let clock=restClock(profile(),0)
    function visit(){
      const count=visits.get(q)??0
      visits.set(q,count+1);clock=restClock(profile(),count)
    }
    let offset=root?.offset?.()??{x:0,y:0,z:0},velocity={x:0,y:0,z:0}
    let next:ActionPoint|undefined,pending:(()=>void)|undefined,back=0
    let destination:Support|undefined
    let device='',lift=0,gaze=0
    let presented:typeof ctx.city.devices.mobile
    function putAway(){
      if(!presented)return
      presented.rotation.x=0
      presented.visible=false
      presented=undefined
    }
    const devices=ctx.city.devices
    function hands(){
      const d=devices
      if(!ctx.city.open||life.product||life.reading||d.inspecting||!a.read().focus)return ''
      if(d.client==='Laptop'&&d.laptop&&d.working)return 'Laptop'
      if(d.client==='Phone'&&d.mobile&&!d.a.left&&!d.a.revoked&&ctx.city.state.property?.online('phone')!==false)return 'Phone'
      return ''
    }
    function rest(dt:number){
      device=hands()
      lift=device==='Laptop'?0:Math.max(0,Math.min(1,lift+(device==='Phone'?dt:-dt)/.98))
      gaze=device==='Laptop'?Math.min(.4,gaze+dt):0
      const before=clock.name
      clock.tick(dt,!!(life.product||life.motion||life.reading||device||lift),pose=>{
        if(owner?.fits)return owner.fits(pose,clock.mirror)
        if(pose!=='crossed')return true
        const sign=clock.mirror?-1:1
        const x=hip.x-.115*sign*Math.cos(heading)-.35*Math.sin(heading)
        const z=hip.z+.115*sign*Math.sin(heading)-.35*Math.cos(heading)
        return !phys.blocked(x,hip.y+.09,z,.075,.14,false,false,boards.get(q)?.()?.terminal)
      })
      if(!device&&!lift)putAway()
      if(before!==clock.name)emit('pose')
    }
    function display(){
      const laptop=device==='Laptop',obj=laptop?devices.working:devices.mobile
      if(!obj||!laptop&&!lift||devices.inspecting||life.product||!laptop&&devices.a.left)return
      if(presented!==obj)putAway()
      presented=obj
      // Student's upper thigh envelope measured at 0.599 m on the
      // 0.45 m fixture. The device-models base has its origin underneath.
      const k=smooth(lift,1),y=laptop?.611:.69+.35*k,z=laptop?-.31:-.25-.23*k
      obj.visible=true
      obj.position.set(0,y/ avatar.group.scale.y,z/avatar.group.scale.z)
      avatar.group.localToWorld(obj.position)
      if(laptop&&owner?.table)obj.position.copy(owner.table)
      obj.rotation.set(laptop?0:1.12*k,heading,0,'YXZ')
      const local=avatar.group.worldToLocal(obj.position.clone())
      for(const right of [true,false]){
        reach(avatar,right,(right?1:-1)*(laptop?.102:.053),local.y+(laptop?.04:0),local.z+(laptop?.117:.03),1)
        wrist(avatar,right,laptop?1.33:.5,laptop?(right?.12:-.12):0)
      }
      avatar.bones.Head.rotation.x-=laptop?.38-.23*smooth(gaze,.4):.23
    }
    const release=life.occupancy?.take(q)
    if(release===false)return
    let hold=release
    let token=a.begin('sit',{owner:'life',target:key,movement:'cancel-on-move'})
    if(!token){hold?.();return}
    owner?.fold?.(true)
    let h:Handle|undefined=handle
    let phase='approaching',elapsed=0,travel=length*500,loaded=false,weight=0
    let exitYaw=0,manual=false,last=cam.yaw,reverse=0,missed=false
    const pitch=cam.pitch
    const initial=cam.yaw,turn=Math.abs(arc(initial-heading))>1.94?arc(heading-.48-initial):0
    const emit=(event:string)=>{
      const e=Object.freeze({event,time:p.elapsed,key,sequence:++sequence,length,serial:h?.serial})
      for(const l of listeners)try{l(e)}catch{/* observer isolation */}
    }
    function dropNext(){
      pending?.();pending=undefined;destination?.fold?.(false);destination=next=undefined
    }
    function unlock(){dropNext();hold?.();hold=undefined;owner?.fold?.(false)}
    function end(cancel=false){
      h?.report(cancel?'cancel':'finish')
      if(token)cancel?a.cancel(token,'interrupted'):a.finish(token)
      emit(cancel?'cancel':'finish')
      token=h=undefined
    }
    function reset(){
      putAway()
      life.cancelServing?.()
      if(token)end(true)
      if(loaded&&life.seat?.point===q)life.detachSeat()
      unlock();current=undefined
    }
    function enter(name:string){
      if(name!=='seated')putAway()
      phase=name;elapsed=0;emit(name)
    }
    function breakShift(request:Handle){
      if(phase!=='shifting'||!canExit())return false
      back=elapsed;exitYaw=cam.yaw;end(true)
      enter('unshifting')
      token=a.begin('stand',{owner:'life',target:key,movement:'cancel-on-move'})
      if(!token){exitYaw=NaN;return false}
      h=request
      return 'pending' as const
    }
    function stand(request?:Handle){
      if(phase!=='seated'||!canExit())return false
      token=a.begin('stand',{owner:'life',target:key,movement:'cancel-on-move'})
      if(!token)return false
      h=request;exitYaw=cam.yaw;enter('rising')
      return 'pending' as const
    }
    function returnLeg(){
      const to=exit()
      travel=Math.hypot(stance.x-to.x,stance.z-to.z)*500
      enter('returning')
    }
    function walk(t:number){
      const to=exit()
      const x=lerp(to.x,stance.x,t),z=lerp(to.z,stance.z,t)
      p.phase+=2*Math.PI*Math.hypot(x-p.x,z-p.z)/1.62
      p.x=x;p.z=z;p.y=root?lerp(to.y,stance.y,t):phys.height(x,z)
      p.moving=t>0&&t<1?1:0;p.speed=p.moving*2
      p.heading=phase==='returning'&&!missed?exitYaw:origin.heading
    }
    function lower(t:number){
      weight=low?(t<250?smooth(t,250)/2:.5+.5*smooth(t-250,250)):smooth(t,250)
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
      pose(avatar,phase==='settling'?250+elapsed:weight===1?450:phase==='rising'?250*(1-elapsed/up):
        phase==='reversing'?(reverse-elapsed)*250/down:elapsed*250/down,false)
      if(weight===1){
        if(phase==='seated'||phase==='settling'&&profile()==='ground'){
          restPose(avatar,clock,profile(),owner?.footHeight??stance.y,!!(life.motion||life.product||life.reading||device||lift),fit,profile()==='ground'&&terrainSeats.has(q)?(x,z)=>phys.height(x,z):undefined)
          display()
        }
        else if(phase!=='shifting'&&phase!=='unshifting')fit()
      }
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
        if(sit){life.seat={...origin,point:q};visit()}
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
    function shift(right:number){
      const link=right<0?q.left:q.right
      const dest=link&&supports.get(link)
      if(!link||!dest||!dest.valid()||!dest.clear(hip,dest.hip)||life.usable&&!life.usable(link))return
      const lock=life.occupancy?.take(link)
      if(lock===false)return
      token=a.begin('shiftSeat',{owner:'life',target:pointKey(link,c.scope),movement:'cancel-on-move'})
      if(!token){lock?.();return}
      pending=lock;next=link;destination=dest;dest.fold?.(true);enter('shifting')
    }
    function cross(ms:number){
      const dest=destination!.hip,f=ms/328,t=smooth(f,1)
      p.x=lerp(hip.x,dest.x+offset.x,t);p.z=lerp(hip.z,dest.z+offset.z,t)
      p.y=lerp(hip.y,dest.y+offset.y,t)-.461+.596*f*(1-f)
      p.heading=arc(heading+arc(next!.seat!-q.seat!)*t)
    }
    function land(){
      const link=next!,dest=destination!,id=pointKey(link,c.scope)
      if(!token||!a.commit(token,{seat:id,effect:()=>{
        hold?.();owner?.fold?.(false);hold=pending;pending=undefined
        if(links.at(-1)?.point===link)links.pop()
        else links.push({point:q,at:{...stance}})
        for(const axis of ['x','y','z'] as const)stance[axis]=dest.stance[axis]+offset[axis]
        q=link;key=id;owner=dest;next=destination=undefined
        life.seat!.point=q;heading=p.heading
        Object.assign(hip,{x:p.x,y:p.y+.461,z:p.z});visit()
        return true
      }}))return false
      emit('shifted');a.recover(token);end();enter('seated');return true
    }
    function step(dt:number,input:Input){
      if(ride){
        const {angle,velocity:v}=ride.advance([origin,stance,hip,...links.map(l=>l.at)],dt)
        velocity=v
        heading=arc(heading+angle);origin.heading+=angle
        if(q.aisle){
          const at=q.aisle()
          Object.assign(stance,{x:at.x,y:at.y,z:at.z})
          if(loaded&&life.seat)Object.assign(life.seat,at)
          if(phase==='rising'||phase==='recovering'||phase==='returning')Object.assign(origin,at)
        }else{
          // A bus row translates without rotating. Links share one aisle.
          offset={x:hip.x-owner!.hip.x,y:hip.y-owner!.hip.y,z:hip.z-owner!.hip.z}
        }
      }
      if(root?.offset){
        const at=root.offset()
        for(const axis of ['x','y','z'] as const){
          const delta=at[axis]-offset[axis]
          if(dt)velocity[axis]=delta/dt
          for(const v of [origin,stance,hip,p])v[axis]+=delta
          for(const link of links)link.at[axis]+=delta
          if(loaded&&life.seat)life.seat[axis]+=delta
        }
        offset={...at}
      }
      const move=input.jump||Math.hypot(input.forward,input.right)>.1
      if(loaded&&life.seat?.point!==q||body!==avatar.body||avatar.body?.controlled||a.read().status.down||a.read().restraint!=='free'){
        reset();return false
      }
      if(loaded&&(life.usable&&!life.usable(q)||!valid()||owner&&!owner.valid())){
        emit('detached');reset();p.grounded=false;p.vx=velocity.x;p.vy=velocity.y;p.vz=velocity.z
        p.elapsed+=dt;return true
      }
      if(phase==='shifting'&&(input.jump||a.read().action?.token!==token||!destination?.valid()||!destination.clear(hip,destination.hip))){
        back=elapsed;exitYaw=cam.yaw;end(true);enter('unshifting')
        if(!input.jump)exitYaw=NaN
      }
      if(cam.yaw!==last||cam.pitch!==pitch)manual=true
      if(phase==='settling'&&move){end();enter('seated')}
      if(phase==='seated'){
        rest(dt)
        if(!move)return false
        if(!q.aisle&&(q.left||q.right)&&lateral(input.right,input.forward,input.jump)){
          if(!life.motion&&!device)shift(input.right)
          if(!next){input.forward=input.right=0;return false}
        }
        if(!next){
          life.cancelServing?.()
          if(life.motion){input.jump=false;input.forward=input.right=0;return false}
          input.jump=false
          if(!stand()){p.elapsed+=dt;return true}
        }
      }
      const aborted=h?.signal.aborted||token&&a.read().action?.token!==token
      if(phase==='approaching'||phase==='lowering'){
        if(move||aborted)interrupt(true)
        else if(!valid()||life.usable&&!life.usable(q)||!bend()||
          phase==='approaching'&&!walkable(p,stance)||ctx.people.selected.some(n=>!n.route&&Math.abs(n.y-q.y)<.76&&Math.hypot(n.x-q.x,n.z-q.z)<.494))interrupt(false)
      }else if(phase==='rising'&&(aborted||!canExit())){
        lower(down);end(true);enter('seated')
      }else if(phase==='returning'&&(move||!walkable(p,exit()))){
        p.speed=p.moving=0;end();current=undefined;return false
      }
      input.jump=false
      let left=dt*1000
      while(current&&phase!=='seated'){
        const duration=phase==='shifting'?328:phase==='unshifting'?back:phase==='lowering'?down:phase==='rising'?up:phase==='settling'||phase==='recovering'?200:
          phase==='reversing'?reverse:travel
        const d=Math.min(left,duration-elapsed)
        elapsed+=d;p.elapsed+=d/1000;left-=d
        const done=duration-elapsed<1e-6
        if(done)elapsed=duration
        if(phase==='approaching')walk(length?elapsed/(500*length):1)
        if(phase==='lowering')lower(elapsed)
        if(phase==='settling'&&profile()==='ground'){
          rest(0);clock.settle(elapsed/200)
        }
        if(phase==='reversing'&&reverse)lower(reverse-elapsed)
        if(phase==='rising'){lower(down*(1-elapsed/up));p.heading=heading}
        if(phase==='recovering')p.heading=arc(heading+arc(exitYaw-heading)*smooth(elapsed,200))
        if(phase==='returning')walk(missed&&length?(travel-elapsed)/(500*length):travel?1-elapsed/travel:0)
        if(phase==='shifting'||phase==='unshifting')cross(phase==='shifting'?elapsed:back-elapsed)
        if(!done)return true
        switch(phase){
          case 'shifting':if(!land()){back=328;exitYaw=NaN;end(true);enter('unshifting')}break
          case 'unshifting':{
            const yaw=exitYaw
            dropNext();enter('seated')
            if(token&&h){
              if(h.signal.aborted||a.read().action?.token!==token)end(true)
              else enter('rising')
            }else if(Number.isFinite(yaw)&&stand())exitYaw=yaw
            break
          }
          case 'approaching':enter('lowering');break
          case 'lowering':if(transfer(true))enter('settling');else interrupt(false);break
          case 'settling':end();enter('seated');break
          case 'rising':if(transfer(false))enter('recovering');else{lower(down);end(true);enter('seated')}break
          case 'recovering':emit('stable');returnLeg();break
          case 'reversing':if(missed)enter('returning');else current=undefined;break
          case 'returning':
            if(links.length){Object.assign(stance,links.pop()!.at);returnLeg()}
            else {end();current=undefined}
            break
        }
      }
      if(phase==='seated')rest(left/1000)
      p.elapsed+=left/1000
      return true
    }
    p.vx=p.vy=p.vz=p.moving=p.speed=p.running=0
    return {step,draw,stand,breakShift,reset,emit,get shifting(){return phase==='shifting'},get key(){return loaded?key:undefined},
      read:()=>({phase,key,token,length,pose:clock.name,device,velocity:{...velocity},hip:{...hip},stance:{...stance},loaded})}
  }
  const service={
    terrain:terrain(ctx,traversal),
    aim(o:Action,q:ActionPoint,view:Handle['view']){
      if(!terrainSeats.has(q))return
      const s=supports.get(q)!
      if(s.profile==='ground'){
        o.priority=80
        if(!view.touch){o.space=undefined;return}
        const hit=touchPatch(ctx,view,s,q)
        if(!hit||!o.space){o.eligible=()=>false;return}
        o.space={...o.space,aim:hit,contact:hit}
        o.directOnly=true;return
      }
      if(o.space)o.space={...o.space,aim:s.hip,contact:s.hip}
    },
    bindSupport(q:ActionPoint,s:Support){
      supports.set(q,s)
      return ()=>{if(supports.get(q)===s)supports.delete(q)}
    },
    get shifting(){return current?.shifting},
    breakShift:(h:Handle)=>current?.breakShift(h),
    decorate(o:Action){
      const target=current?.key
      if(!target)return
      o.context.target=target
      const action=a.read().action
      if(action?.owner!=='life')return
      const shifting=action.subtype==='shiftSeat'&&current?.shifting
      const cancel=action.subtype==='eat'&&life.cancelServing
      if(!shifting&&!cancel)return
      // Cancellation belongs to the old action (gesture or neighbour).
      // Bind the same press to the incumbent seat before beginning stand.
      const run=o.run
      o.intent='cancel';o.context={owner:'life',token:action.token}
      o.run=h=>{
        if(a.read().action?.token!==action.token||current?.key!==target)return false
        o.intent='stand';o.context={owner:'life',target}
        if(shifting)return current.breakShift(h)
        if(!cancel||cancel!==life.cancelServing)return false
        cancel()
        return run(h)
      }
    },
    get key(){return current?.key},
    use(c:Offer,h:Handle){
      if(h.winner.verb==='stand'&&current)return current.stand(h)
      if(!c.point||c.perform)return
      const vehicle=c.scope==='transit'&&c.point.aisle||c.scope==='site'&&c.point.radius===1.122&&c.point.seat!==undefined
      if(!vehicle&&!current&&!life.seat&&c.scope==='site'&&c.point.seat!==undefined&&
        !boards.has(c.point)&&!c.point.run&&!c.point.motion&&!c.point.slide&&!c.point.aisle&&!c.point.left&&!c.point.right)
        siteSupport(c.point,p,phys)
      if(!vehicle&&!supports.has(c.point)&&(!boards.has(c.point)||ctx.rooms.active))return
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
