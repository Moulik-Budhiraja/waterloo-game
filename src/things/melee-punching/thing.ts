import {Vector3} from 'three'
import {inReach} from '../../encounters.ts'
import type {Resident} from '../../crowd.ts'
import type {Aim} from '../../life.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Handle,InteractionArbitration,Provider,View} from '../interaction-arbitration/index.ts'
import {action} from '../interaction-arbitration/live.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {primary as inventoryPrimary} from '../inventory-and-ownership/thing.ts'
import type {AudioService} from '../audio-system/index.ts'
import {hands,receiver} from './skin.ts'
import {aim,ease,pose} from './pose.ts'
import {advance,clip} from './stride.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import {controllers} from '../player-controller/thing.ts'
import {guard,next,queued,samples,kind,extension,gain,cause,draw,qualified} from './timing.ts'
import {sounds} from './sound.ts'
import {playLayer,stopLayer,masks,type Layer} from '../character-animation/layers.ts'
import {readSocket,sampleBody} from '../character-animation/rig.ts'
import type {Perception} from '../perception/index.ts'
import {adoption,type ContactCue} from './adoption.ts'
import {owners} from './owners.ts'
import {fixture} from './fixture.ts'

type Intent={down:number,up?:number,h?:Handle,yaw:number,line:Vector3}
type Stroke=Intent & {running:boolean,charged:boolean,spent:number,previous:Map<number,Vector3>,sampled:number,layer:Layer,hand?:string,token:string,style:number,right:boolean,start:number,drive?:number,last:number,hit?:number,stop:number,done:boolean}
export type Notice=Readonly<{event:string,time:number,token?:string,style?:number,side?:string,[k:string]:unknown}>
type Listener=(e:Notice)=>void
export type Melee=Awaited<ReturnType<typeof bind>>['service']

async function bind(ctx:Context){
  const {city,avatar,player:p,people,controls}=ctx,e=people.encounters
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  const gait=ctx.get<{readGait():{limit:number}|undefined}>('locomotion-gaits')
  const perception=ctx.get<Perception>('perception')
  const resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  const world=owners(ctx)
  const shape=await hands(avatar,ctx.signal)
  ctx.onCleanup(shape.dispose)
  const sound=sounds(ctx.get<AudioService>('audio-system'))
  ctx.onCleanup(sound.dispose)
  await sound.ready
  const adopted=adoption()
  ctx.onCleanup(adopted.dispose)
  function impact(s:Stroke,point:Vector3,cue:ContactCue){
    return adopted.play(cue,point,gain[s.style],s.right)||sound.play(point,cue,gain[s.style])
  }
  const listeners=new Set<Listener>()
  const extraReactions=new Map<import('../../people.ts').Person,{id:string,start:number,down:boolean,stagger:boolean}>()
  const reactions=new Map<number,{start:number,stagger:boolean}>()
  let active:Stroke|undefined,pending:Intent|undefined,last=-Infinity,style=0,dispatching=false
  let delayed:{move:NonNullable<typeof city.satchels.move>,intent:Intent}|undefined
  let serial=0
  const now=()=>Math.round(p.elapsed*1e9)/1e6
  function emit(event:string,time:number,extra:object={}){
    const s=active
    const record=Object.freeze({event,time,actor:'player',session:activity.read().session,serial,token:s?.token,
      style:s?.style,side:s?.right?'R':'L',kind:kind[s?.style??0],device:s?.h?.device,level:s?.h?.view.layer,...extra})
    for(const v of Object.values(record))if(Array.isArray(v))Object.freeze(v)
    dispatching=true
    try{for(const fn of listeners)try{fn(record)}catch{/* listeners are observational */}}
    finally{dispatching=false}
  }
  function subscribe(fn:Listener){listeners.add(fn);return ()=>listeners.delete(fn)}
  ctx.onCleanup(activity.subscribe(({current,previous})=>{
    if(current.hands?.id!==previous.hands?.id||current.focus||current.status.down)last=-Infinity
  }))
  const qa=controls.capture?fixture(ctx,subscribe,reset,step,stride,shape):undefined
  const adapters=new Map<string,()=>Resident[]>()
  function targets(){
    if(qa?.isolated)return qa.targets()
    if(!adapters.size)return people.selected
    const all=new Map(people.selected.map(r=>[r.id,r]))
    for(const get of adapters.values())for(const r of get())if(!all.has(r.id))all.set(r.id,r)
    return [...all.values()]
  }
  const bag=()=>activity.read().hands?.kind==='satchel'
  const allowed=()=>qa?.enabled!==false&&city.enabled()&&p.grounded&&!p.swimming&&!p.mantle&&!city.out&&!city.drive.car&&
    !avatar.body?.controlled&&!!avatar.body&&city.fistsReady?.()!==false&&!!city.meleeAvailable?.()
  function progress(s:Stroke,t:number){
    if(s.drive!==undefined)return
    const end=Math.min(s.up??Infinity,s.down+660)
    if(!s.charged&&Math.min(t,end)>=s.down+200){
      s.charged=true;s.style=3;s.right=true
      emit('charge',Math.max(s.start,s.down+200))
    }
    if(t<end)return
    const time=Math.max(s.start,end)
    if(!s.charged&&s.running){s.style=4;s.right=true}
    city.combination=style=s.style
    if(s.h){
      const view=s.h.view,delta=new Vector3().copy(p).sub(view.feet)
      const translated={...view,feet:p,lens:new Vector3().copy(view.lens).add(delta)}
      const captured=aim(translated,targets(),(a,b)=>cast(a,b)?.point);s.line=captured.line;s.yaw=captured.yaw
    }
    s.drive=last=time
    remember(s)
    city.strike=time/1000
    e.swing={start:city.strike,style:s.style,connected:false,yaw:s.yaw}
    const hand=readSocket(s.layer.body,s.right?'knuckleR':'knuckleL').position??
      avatar.bones[s.right?'HandR':'HandL'].getWorldPosition(new Vector3())
    let witnesses:number[]=[]
    if(qa?.isolated)witnesses=qa.witness('swing',hand)
    else{
      const shoulder=avatar.bones[s.right?'ArmR':'ArmL'].getWorldPosition(new Vector3())
      const pending=perception.prepare({world:'waterloo',revision:0,actor:'player',action:'swing',required:['torso','hand'],
        points:[{role:'shoulder',detail:'action',x:shoulder.x,y:shoulder.y,z:shoulder.z},{role:'torso',x:p.x,y:p.y+1.38,z:p.z},{role:'hand',x:hand.x,y:hand.y,z:hand.z,detail:'action'},
          {role:'face',detail:'face',x:p.x,y:p.y+1.58,z:p.z,normal:{x:-Math.sin(p.heading),y:0,z:-Math.cos(p.heading)}}]},undefined,p.elapsed)
      if(pending.commit())for(const [id,f] of pending.facts){
        const n=pending.numbers.get(id)
        const roles=f.visible?.points.map(v=>v.role)??[]
        if(n!==undefined&&(f.visible?.action||roles.includes('torso')&&roles.includes('shoulder')))witnesses.push(n)
      }
    }
    if(end===s.down+660)emit('breath',time,{played:sound.play(hand,'breath')})
    emit('swing',time,{held:end-s.down,draw:draw(end-s.down),line:s.line.toArray(),peak:time+extension[s.style],ready:time+guard[s.style],witnesses,swish:sound.play(hand)})
  }
  function admit(i:Intent,time:number){
    if(!allowed()||i.h?.signal.aborted||i.h&&i.h.view.item!==(activity.read().hands?.id??'fists'))return false
    const token=activity.begin('fight',{owner:'combat',target:'aim',hands:1})
    if(!token)return false
    const mask=bag()?masks.R:{...masks.R,...masks.L,Spine:1,Chest:1}
    const result=playLayer(avatar.body!,{token,start:time/1000,rate:1,kind:'gesture',mask,clip:{duration:2},loop:true})
    if(!result.accepted){activity.cancel(token,'occupied');return false}
    serial++
    style=next(style,time-last)
    active={...i,running:qualified(controls.input.run,i.yaw,p.vx,p.vz),charged:false,spent:0,previous:new Map(),sampled:time,layer:result.layer,hand:activity.read().hands?.id,start:time,token,style,right:style!==1||bag(),last:-1,stop:0,done:false}
    city.strikeToken=token;city.strikeReport=i.h;city.combination=style
    emit('prepare',time,{device:i.h?.device,edge:i.down})
    progress(active,time)
    return true
  }
  function down(i:Intent){
    if(dispatching||!allowed())return false
    if(city.satchels.move){
      if(city.satchels.move.pending)return false
      delayed={move:city.satchels.move,intent:i}
      city.satchels.buffer(i.down/1000,i.yaw)
      return true
    }
    if(active){
      if(pending||active.drive===undefined||!queued(active.style,i.down-active.drive))return false
      pending=i;emit('queue',i.down);return true
    }
    if(city.strike!==last/1000&&i.down-city.strike*1000<480)return false
    if(city.strike!==last/1000)last=-Infinity
    return admit(i,i.down)
  }
  function release(h:Handle){
    const i=delayed?.intent.h===h?delayed.intent:pending?.h===h?pending:active?.h===h?active:undefined
    if(!i||i.up!==undefined)return
    i.up=now()
    if(i===active)progress(active,i.up)
  }
  function end(s:Stroke,time:number,reason?:string){
    emit(reason?'cancel':'finish',time,{reason})
    active=undefined
    stopLayer(s.layer,reason?'release':'finished',time/1000)
    if(e.swing?.start===city.strike)e.swing=undefined
    city.strikeReport=undefined;city.strikeToken=undefined
    shape.close(0)
    s.h?.report(reason?'cancel':'finish',reason)
    if(reason){last=-Infinity;city.strike=-10;activity.cancel(s.token,reason)}
    else activity.finish(s.token)
  }
  function cancel(reason:string){
    const held=delayed;delayed=undefined
    if(held)held.move.pending=undefined
    held?.intent.h?.report('cancel',reason)
    const q=pending;pending=undefined
    q?.h?.report('cancel',reason)
    if(active)end(active,now(),reason)
    last=-Infinity
  }
  function reset(){cancel('reset');reactions.clear();extraReactions.clear();city.strike=-10}
  const filter={group:'thrown',sensors:false,accepts:['world','solid','home','car','actor'],
    test:(h:{owner:string})=>!h.owner.startsWith('rig/')&&!['throw-target','player','crowd','character-animation'].includes(h.owner)}
  function cast(a:Vector3,b:Vector3){
    if(qa?.isolated)return qa.cast(a,b)
    const h=ctx.physics.bodies?.ray(a.toArray(),b.toArray(),filter)[0]
    if(!h)return
    const surface=e.model.surface(h.body,h.part,h.point)
    const animal=h.body.owner==='animals'?h.body.id:undefined
    return {point:new Vector3(...h.point),normal:new Vector3(...h.normal),key:animal??surface?.key,
      local:surface?.local?.(h.point),animal,part:h.part}
  }
  function solid(s:Stroke,h:NonNullable<ReturnType<typeof cast>>,time:number,other?:ReturnType<typeof world.nearby>[number]){
    const {point,normal,key}=h,model=qa?.isolated?qa.model:e.model
    const part=key?model.readPart(key):undefined
    const profile=part?.profile
    const cue=other?'body':'animal' in h&&h.animal?'body':profile==='metal'||profile==='steel'?'metal':
      profile==='glass'||profile==='tempered'||profile==='laminated'?'glass':
      profile==='wood'||profile==='plastic'?profile:'solid'
    const sample=qa?.isolated?undefined:perception.prepare({world:'waterloo',revision:0,actor:'player',action:'strike',
      points:[{role:'other',x:other?.at.x??point.x,y:other?other.at.y+1.38:point.y,z:other?.at.z??point.z},{role:'torso',x:p.x,y:p.y+1.38,z:p.z},{role:'contact',x:point.x,y:point.y,z:point.z,detail:'action'},
        {role:'face',detail:'face',x:p.x,y:p.y+1.58,z:p.z,normal:{x:-Math.sin(p.heading),y:0,z:-Math.cos(p.heading)}}],
      participants:other?.id?[other.id]:[],required:['torso','contact'],sound:{kind:'impact',x:point.x,y:point.y,z:point.z}},undefined,p.elapsed)
    const witnesses:number[]=[]
    let result:ReturnType<typeof model.contact>
    const effect=()=>{
      if(qa?.isolated)witnesses.push(...qa.witness('surface',point))
      if(other&&key&&!model.hasBody(key))model.registerBody({key,owner:'resident',kind:'resident',maximum:80})
      if(key&&(!other||model.stateOf(key)==='standing'))result=model.contact(key,'player',cause(s.style),{
        point:('local' in h&&h.local)||point.toArray(),normal:normal.toArray(),bare:qa?.isolated?qa.bare:adopted.bare(s.right),
        zone:other||'animal' in h&&h.animal?'torso':s.right?'rightArm':'leftArm'})
      if(sample?.commit())for(const [id,f] of sample.facts){
        const n=sample.numbers.get(id)
        if(n!==undefined&&f.visible?.action&&f.visible.points.some(v=>v.role==='face'))witnesses.push(n)
      }
      return true
    }
    if(!activity.commit(s.token,{effect}))return cancel('unavailable')
    if(other&&result?.loss){
      city.state.incident('Assault',25,witnesses)
      const body=model.readBody(result.target)!
      if(body.state!=='standing')adopted.release(other.id!,result.event)
      extraReactions.set(other.person,{start:time,id:other.id!,down:body.state!=='standing',stagger:s.style===2||body.hp<=body.maximum/2})
    }
    s.done=true;s.hit=time-s.drive!;s.stop=s.style===3?80:other&&s.style<2?40:60
    if(e.swing)e.swing.connected=true
    s.h?.report('contact');s.h?.report('commit')
    emit('contact',time,{surface:key??'unbound',profile,cue,witnesses,point:point.toArray(),normal:normal.toArray(),
      receipt:result?.event,dose:result?.dose,after:result?.after,stop:s.stop,knock:impact(s,point,cue)})
    emit('commit',time);activity.recover(s.token);emit('recovery',time)
  }
  function contact(s:Stroke,r:Resident,time:number,point:Vector3,gap:number,normal?:Vector3){
    // Physics must inherit this posed frame, including locomotion, before
    // damage callbacks can take control of the receiver.
    const rig=r.actor?.person.body
    if(rig&&!rig.controlled&&!rig.released)sampleBody(rig,p.elapsed)
    const effect=()=>qa?.isolated?qa.hit(r,point,cause(s.style)):city.hit(r,undefined,undefined,{
      cause:cause(s.style),point:point.toArray(),normal:(normal??s.line.clone().negate()).toArray(),zone:point.y-r.y>1.54?'head':'torso',bare:adopted.bare(s.right)})
    if(!activity.commit(s.token,{effect}))return false
    const body=qa?.isolated?qa.body(r):e.model.readBody(e.register(r.id))!
    s.hit=time-s.drive!;s.done=true;s.stop=s.style===3?80:s.style>=2?60:40
    if(e.swing)e.swing.connected=true
    if(body.state!=='standing'&&body.last)adopted.release(body.key,body.last.event)
    const stagger=s.style===2||body.maximum===60||body.hp<=body.maximum/2
    const f=qa?.isolated?undefined:e.active.get(r.id)
    if(f&&body.state==='standing'){
      const dir=new Vector3(s.line.x,0,s.line.z).normalize().multiplyScalar(stagger?1:0)
      f.recoil={start:(time+s.stop)/1000,dx:dir.x,dz:dir.z,travel:0}
    }
    const reaction=body.state==='standing'?stagger?'stagger':'flinch':body.state
    if(body.state==='standing')reactions.set(r.id,{start:time+s.stop,stagger})
    else reactions.delete(r.id)
    s.h?.report('contact');s.h?.report('commit')
    emit('contact',time,{target:r.id,gap,point:point.toArray(),normal:normal?.toArray(),stop:s.stop,hp:body.hp,
      downMs:body.due===null?undefined:body.due-(qa?.isolated?qa.clock():e.model.now),receipt:body.last?.event,zone:body.last?.zone,dose:body.last?.dose,reaction,thud:impact(s,point,body.last?.zone==='head'?'head':'body')})
    emit('commit',time);activity.recover(s.token);emit('recovery',time)
    return true
  }
  // Store relative origins, never pooled Person references. The next frame
  // can sweep against a crossing pedestrian even if the player also moved.
  function relative(r:Resident){
    return new Vector3(r.x-p.x,r.y-p.y,r.z-p.z)
  }
  function remember(s:Stroke){
    s.previous.clear()
    for(const r of targets())if(Math.hypot(r.x-p.x,r.z-p.z)<2)s.previous.set(r.id,relative(r))
  }
  // Use the gait rig's compression channel on the presentation copy only.
  function plant(){
    const s=active
    if(s?.style!==4||s.drive===undefined)return 0
    const t=now()-s.drive
    return .45*ease(t/220)*ease((460-t)/200)
  }
  function stride(x:number,z:number,seconds=dt){
    const s=active
    if(!s||s.drive===undefined||s.style!==4||s.done)return
    if(!p.grounded||!allowed()||e.hurt>s.start/1000||s.h?.signal.aborted){s.spent=.2;return}
    if(s.spent<.2){
      const h=Math.min(seconds,.2-s.spent)
      const controller=qa?.isolated?undefined:controllers.get(p)
      if(controller?.readMotion().contacts.length||controller?.coated||!advance(p,ctx.physics,s.yaw,h,controller?gait.readGait()?.limit:undefined))s.spent=.2
      else s.spent+=h
    }
    if(clip(p,x,z,targets()))s.spent=.2
  }
  function step(){
    const t=now()
    if(extraReactions.size){
      const near=world.nearby(targets())
      for(const [person,r] of extraReactions){
        const age=t-r.start
        if(!near.some(a=>a.person===person&&a.id===r.id)||age>=(r.down?2400:r.stagger?420:240)){extraReactions.delete(person);continue}
        if(!person.body?.controlled)person.bones.Chest.rotation.x+=ease(age/120)*ease(((r.down?2400:r.stagger?420:240)-age)/120)*(r.down?1:r.stagger?.42:.21)
      }
    }
    if(delayed&&city.satchels.move!==delayed.move)cancel('transfer')
    for(const [id,a] of reactions){
      const age=t-a.start,duration=a.stagger?420:240,peak=a.stagger?120:80
      if(age>=duration){reactions.delete(id);continue}
      const person=targets().find(r=>r.id===id)?.actor?.person
      if(!person||person.body?.controlled)continue
      const k=ease(age/peak)*ease((duration-age)/(duration-peak))
      if(a.stagger)person.bones.Chest.rotation.x+=k*Math.PI*24/180
      else person.bones.Chest.rotation.y+=k*Math.PI*12/180
    }
    const s=active
    if(!s)return
    if(s.layer.ended||s.layer.body!==avatar.body||activity.read().hands?.id!==s.hand||!allowed()||
      activity.read().action?.token!==s.token||!s.done&&s.h?.signal.aborted||e.hurt>s.start/1000)return cancel('interrupted')
    progress(s,t)
    const age=t-s.start,delta=s.yaw-p.heading,turn=Math.max(0,t-s.sampled)*Math.PI*.003
    s.sampled=t
    if(!s.done)p.heading+=Math.max(-turn,Math.min(turn,Math.atan2(Math.sin(delta),Math.cos(delta))))
    avatar.group.rotation.y=p.heading
    const write=pose(avatar,s.layer)
    shape.close(Math.min(1,age/50),bag())
    const held=Math.min(660,(s.up??t)-s.down)
    const blend=ease(age/40)
    if(s.drive===undefined){write(s.right,false,s.line,0,1,bag(),draw(held)*blend,blend);return}
    const peakAt=extension[s.style]
    const strike=(ms:number,weight=1)=>{
      // Plant during the stride, then extend from guard. Extending
      // throughout the stride buries the fist before the sweep opens.
      const run=s.style===4
      const lift=run?ease(ms/100):ease(held/40)*blend
      write(s.right,s.style===2,s.line,run?Math.max(0,(ms-225)*100/75):100*ms/peakAt,weight,bag(),draw(held)*blend,lift,run)
    }
    const d=t-s.drive,limit=guard[s.style]
    if(!s.done&&d>=peakAt-50&&s.last<peakAt+50&&d>s.last){
      const population=targets()
      const others=qa?.isolated?[]:world.nearby(population).map(a=>({...a,test:receiver(a.person)}))
      const candidates=population.filter(r=>r.actor?.person.group.visible&&(r.seat?Math.hypot(r.x-p.x,r.z-p.z)<1.28:inReach(p,s.yaw,r))&&
        (qa?.isolated||city.life.visible(p,ctx.physics,r.x,r.y,r.z))).sort((a,b)=>a.id-b.id).map(r=>({
          r,test:receiver(r.actor!.person),travel:relative(r).sub(s.previous.get(r.id)??relative(r))
        }))
      if(candidates.length||!qa?.isolated||qa.hasSurface)for(const sample of samples(s.last,d,peakAt)){
        strike(sample)
        const patch=shape.patch(s.right)
        const start=new Vector3(p.x,p.y+1.38,p.z)
        // Reject clear space once before refining individual knuckles.
        let first:ReturnType<typeof cast>
        const center=new Vector3()
        for(const v of patch)center.add(v)
        center.divideScalar(patch.length)
        const radius=Math.sqrt(Math.max(...patch.map(v=>v.distanceToSquared(center))))
        const near=qa?.isolated?qa.hasSurface:ctx.physics.bodies?.sweep({kind:'sphere',radius},
          {position:start.toArray()},{position:center.toArray()},filter).length
        if(near)
        for(const v of patch){
          if(Math.hypot(v.x-p.x,v.z-p.z)>1.28)continue
          const h=cast(start,v)
          if(h&&(!first||start.distanceToSquared(h.point)<start.distanceToSquared(first.point)))first=h
        }
        if(first){
          solid(s,first,s.drive+sample)
          break
        }
        for(const other of others){
          const hit=other.test?.(patch)
          if(!hit||Math.hypot(hit.point.x-p.x,hit.point.z-p.z)>1.28)continue
          solid(s,{...hit,normal:hit.normal??s.line.clone().negate(),key:other.id?'resident:'+other.id:undefined,local:undefined,animal:undefined,part:'skin'},s.drive+sample,other)
          break
        }
        if(s.done||!active)break
        for(const {r,test,travel} of candidates){
          const u=(d-sample)/(d-Math.max(0,s.last))
          for(const v of patch)v.addScaledVector(travel,u)
          const hit=test?.(patch)
          for(const v of patch)v.addScaledVector(travel,-u)
          if(hit){
            if(!contact(s,r,s.drive+sample,hit.point,hit.gap,hit.normal))cancel('unavailable')
            break
          }
        }
        if(s.done||!active)break
      }
    }
    if(!active)return
    if(!s.done&&d>=peakAt+50){
      s.done=true;activity.commit(s.token,{success:false});s.h?.report('miss')
      emit('miss',s.drive+peakAt+50);emit('recovery',s.drive+peakAt+50)
    }
    if(!s.done)remember(s)
    s.last=d
    const peak=s.hit??peakAt,weight=1-ease((d-peak-s.stop)/(limit-peak-s.stop))
    shape.close(Math.min(1,age/50,Math.max(0,(limit-d)/80)),bag())
    strike(Math.min(peak,d),weight)
    if(d>=limit){
      const q=pending;pending=undefined
      end(s,s.drive+limit)
      if(q){
        if(admit(q,s.drive+limit))step()
        else q.h?.report('cancel','permission')
      }
    }
  }
  function primary(h:Handle){
    let ok=false
    inventoryPrimary(city,()=>{
      const {yaw,ray}=h.view
      const bearing=Math.hypot(ray.x,ray.z)<1e-6?yaw:Math.atan2(-ray.x,-ray.z)
      ok=down({h,down:now(),yaw:bearing,line:new Vector3().copy(ray)})
    })
    if(ok)ctx.hud.recordInput?.('strike')
    controls.afterAction?.()
    return ok?'pending' as const:false
  }
  const service={version:1,qa,audit:world.audit,registerOwner:adopted.register,step,stride,plant,travel:reset,
    resume(move:NonNullable<typeof city.satchels.move>,yaw:number){
      if(!delayed||delayed.move!==move){
        return service.tap({x:0,y:0,pad:0},yaw)
      }
      const i=delayed.intent;delayed=undefined
      if(!admit(i,now()))i.h?.report('cancel','permission')
    },subscribe,primary,get active(){return !!active},
    owns:(time:number)=>!!active||time===last/1000,
    // Crowd-compatible adapters retain their resident identity and damage key.
    registerTarget(owner:string,get:()=>Resident[]){
      if(!owner||adapters.has(owner))throw Error('Duplicate melee target owner')
      adapters.set(owner,get)
      return ()=>{if(adapters.get(owner)===get)adapters.delete(owner)}
    },
    registerMode(owner:string,provider:Omit<Provider,'id'>){
      const remove=resolver.register({...provider,id:ctx.id+'/'+owner})
      ctx.onCleanup(remove)
      return remove
    },
    observe(token:string,fn:Listener){return subscribe(n=>{if(n.token===token)fn(n)})},
    cancel(token:string,reason:string){if(!dispatching&&active?.token===token)cancel(reason)},
    read:()=>({token:active?.token,style:active?.style,drive:active?.drive,queued:!!pending}),
    tap(a:Aim,bearing:number){
      const yaw=bearing-Math.atan(a.x*ctx.camera.aspect*Math.tan(ctx.camera.fov*Math.PI/360))
      return down({down:now(),up:now(),yaw,line:new Vector3(-Math.sin(yaw),0,-Math.cos(yaw))})
    }}
  function query(v:View){
    if(!allowed()||v.item!=='fists'&&!bag()||!active&&city.strike!==last/1000&&now()-city.strike*1000<480)return []
    return [action('fists','swing',fixed('interaction.action.punch'),0,primary,{
      slot:'primary',item:v.item,intent:'fight',policy:{duration:.2,on:'crossing',tap:true},
      context:{owner:'combat',target:'aim',hands:1,get token(){
        const a=activity.read().action
        return a?.owner==='combat'&&a.target==='aim'?a.token:undefined
      }}})]
  }
  ctx.onCleanup(resolver.register({id:'melee-punching',query,begin:primary,release,
    cancel(h,why){if(delayed?.intent.h===h||active?.h===h||pending?.h===h)cancel(why)}}))
  ctx.onCleanup(()=>{cancel('stop');qa?.dispose();adapters.clear();listeners.clear();if(city.melee===service)delete city.melee})
  city.melee=service
  return {service}
}
export default {id:'melee-punching',requires:['resident-model','player-activity-state','interaction-arbitration','character-animation','damage-model','audio-system','perception','locomotion-gaits'],setup:bind} satisfies Thing
