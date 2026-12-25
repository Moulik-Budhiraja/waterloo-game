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
import {guard,next,queued,samples} from './timing.ts'
import {sounds} from './sound.ts'
import {playLayer,stopLayer,masks,type Layer} from '../character-animation/layers.ts'
import {readSocket,sampleBody} from '../character-animation/rig.ts'
import type {Perception} from '../perception/index.ts'
import {fixture} from './fixture.ts'

type Intent={down:number,up?:number,h?:Handle,yaw:number,line:Vector3}
type Stroke=Intent & {previous:Map<number,Vector3>,sampled:number,layer:Layer,hand?:string,token:string,style:number,right:boolean,start:number,drive?:number,last:number,hit?:number,stop:number,done:boolean}
export type Notice=Readonly<{event:string,time:number,token?:string,style?:number,side?:string,[k:string]:unknown}>
type Listener=(e:Notice)=>void
export type Melee=Awaited<ReturnType<typeof bind>>['service']

async function bind(ctx:Context){
  const {city,avatar,player:p,people,controls}=ctx,e=people.encounters
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  const perception=ctx.get<Perception>('perception')
  const resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  const shape=await hands(avatar,ctx.signal)
  ctx.onCleanup(shape.dispose)
  const sound=sounds(ctx.get<AudioService>('audio-system'))
  ctx.onCleanup(sound.dispose)
  await sound.ready
  const listeners=new Set<Listener>()
  const reactions=new Map<number,{start:number,stagger:boolean}>()
  let active:Stroke|undefined,pending:Intent|undefined,last=-Infinity,style=0,dispatching=false
  let serial=0
  const now=()=>Math.round(p.elapsed*1e9)/1e6
  function emit(event:string,time:number,extra:object={}){
    const s=active
    const record=Object.freeze({event,time,actor:'player',session:activity.read().session,serial,token:s?.token,
      style:s?.style,side:s?.right?'R':'L',kind:s?.style===2?'hook':'straight',device:s?.h?.device,level:s?.h?.view.layer,...extra})
    for(const v of Object.values(record))if(Array.isArray(v))Object.freeze(v)
    dispatching=true
    try{for(const fn of listeners)try{fn(record)}catch{/* listeners are observational */}}
    finally{dispatching=false}
  }
  function subscribe(fn:Listener){listeners.add(fn);return ()=>listeners.delete(fn)}
  ctx.onCleanup(activity.subscribe(({current,previous})=>{
    if(current.hands?.id!==previous.hands?.id||current.focus||current.status.down)last=-Infinity
  }))
  const qa=controls.capture?fixture(ctx,subscribe,reset,step):undefined
  const adapters=new Map<string,()=>Resident[]>()
  function targets(){
    if(qa?.isolated)return qa.targets()
    if(!adapters.size)return people.selected
    const all=new Map(people.selected.map(r=>[r.id,r]))
    for(const get of adapters.values())for(const r of get())if(!all.has(r.id))all.set(r.id,r)
    return [...all.values()]
  }
  const bag=()=>activity.read().hands?.kind==='satchel'
  const allowed=()=>city.enabled()&&p.grounded&&!p.swimming&&!p.mantle&&!city.out&&!city.drive.car&&
    !avatar.body?.controlled&&!!avatar.body&&city.fistsReady?.()!==false&&!!city.meleeAvailable?.()
  function drive(s:Stroke,time:number){
    if(s.h){
      const view=s.h.view,delta=new Vector3().copy(p).sub(view.feet)
      const translated={...view,feet:p,lens:new Vector3().copy(view.lens).add(delta)}
      const captured=aim(translated,targets());s.line=captured.line;s.yaw=captured.yaw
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
      const pending=perception.prepare({world:'waterloo',revision:0,actor:'player',action:'swing',required:['torso','hand'],
        points:[{role:'torso',x:p.x,y:p.y+1.38,z:p.z},{role:'hand',x:hand.x,y:hand.y,z:hand.z,detail:'action'},
          {role:'face',detail:'face',x:p.x,y:p.y+1.58,z:p.z,normal:{x:-Math.sin(p.heading),y:0,z:-Math.cos(p.heading)}}]},undefined,p.elapsed)
      if(pending.commit())for(const [id,f] of pending.facts){
        const n=pending.numbers.get(id)
        if(n!==undefined&&f.visible?.action)witnesses.push(n)
      }
    }
    emit('swing',time,{line:s.line.toArray(),peak:time+100,ready:time+guard[s.style],witnesses,swish:sound.play(hand)})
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
    active={...i,previous:new Map(),sampled:time,layer:result.layer,hand:activity.read().hands?.id,start:time,token,style,right:style!==1||bag(),last:-1,stop:0,done:false}
    city.strikeToken=token;city.strikeReport=i.h;city.combination=style
    emit('prepare',time,{device:i.h?.device,edge:i.down})
    if(i.up!==undefined)drive(active,time)
    return true
  }
  function down(i:Intent){
    if(dispatching||!allowed())return false
    if(active){
      if(pending||active.drive===undefined||!queued(active.style,i.down-active.drive))return false
      pending=i;emit('queue',i.down);return true
    }
    if(city.strike!==last/1000&&i.down-city.strike*1000<480)return false
    if(city.strike!==last/1000)last=-Infinity
    return admit(i,i.down)
  }
  function release(h:Handle){
    const i=pending?.h===h?pending:active?.h===h?active:undefined
    if(!i||i.up!==undefined)return
    i.up=now()
    if(i===active)drive(active,i.up)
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
    const q=pending;pending=undefined
    q?.h?.report('cancel',reason)
    if(active)end(active,now(),reason)
    last=-Infinity
  }
  function reset(){cancel('reset');reactions.clear();city.strike=-10}
  function contact(s:Stroke,r:Resident,time:number,point:Vector3,gap:number,normal?:Vector3){
    // Physics must inherit this posed frame, including locomotion, before
    // damage callbacks can take control of the receiver.
    const rig=r.actor?.person.body
    if(rig&&!rig.controlled&&!rig.released)sampleBody(rig,p.elapsed)
    const effect=()=>qa?.isolated?qa.hit(r,point):city.hit(r,undefined,undefined,{
      point:point.toArray(),normal:(normal??s.line.clone().negate()).toArray(),zone:point.y-r.y>1.54?'head':'torso',bare:true})
    if(!activity.commit(s.token,{effect}))return false
    const body=qa?.isolated?qa.body(r):e.model.readBody(e.register(r.id))!
    s.hit=time-s.drive!;s.done=true;s.stop=s.style===2?60:40
    if(e.swing)e.swing.connected=true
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
      receipt:body.last?.event,zone:body.last?.zone,dose:body.last?.dose,reaction,thud:sound.play(point,body.last?.zone==='head'?'head':'body',s.style===2)})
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
  function step(){
    const t=now()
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
      activity.read().action?.token!==s.token||s.h?.signal.aborted||e.hurt>s.start/1000)return cancel('interrupted')
    const age=t-s.start,delta=s.yaw-p.heading,turn=Math.max(0,t-s.sampled)*Math.PI*.003
    s.sampled=t
    if(!s.done)p.heading+=Math.max(-turn,Math.min(turn,Math.atan2(Math.sin(delta),Math.cos(delta))))
    avatar.group.rotation.y=p.heading
    const write=pose(avatar,s.layer)
    shape.close(Math.min(1,age/50),bag())
    if(s.drive===undefined){write(s.right,false,s.line,Math.min(35,age),1,bag());return}
    const d=t-s.drive,limit=guard[s.style]
    if(!s.done&&d>=50&&s.last<150&&d>s.last){
      const candidates=targets().filter(r=>r.actor?.person.group.visible&&!r.seat&&inReach(p,s.yaw,r)&&
        (qa?.isolated||city.clearStrike(r))).sort((a,b)=>a.id-b.id).map(r=>({
          r,test:receiver(r.actor!.person),travel:relative(r).sub(s.previous.get(r.id)??relative(r))
        }))
      if(candidates.length||qa?.isolated&&qa.hasSurface)for(const sample of samples(s.last,d)){
        write(s.right,s.style===2,s.line,sample,1,bag())
        const patch=shape.patch(s.right)
        if(qa?.isolated&&qa.blocked(patch)){
          s.done=true;s.hit=sample;s.stop=60
          activity.commit(s.token,{success:false});s.h?.report('miss')
          emit('blocked',s.drive+sample);emit('recovery',s.drive+sample)
          break
        }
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
    // Keep the damage owner's existing surface sweep until layered parts
    // replace it. A material hit consumes this stroke even without a victim.
    if(!s.done&&!qa?.isolated&&s.last<100&&d>=100&&e.swing){
      write(s.right,s.style===2,s.line,100,1,bag())
      const effect=city.solidStrike(avatar,s.right)
      if(effect&&activity.commit(s.token,{effect})){
        s.done=true;s.hit=100;s.stop=60;e.swing.connected=true
        s.h?.report('contact');s.h?.report('commit')
        const hand=avatar.bones[s.right?'HandR':'HandL'].getWorldPosition(new Vector3())
        emit('contact',s.drive+100,{surface:'solid',stop:60,knock:sound.play(hand,'solid',s.style===2)})
        emit('commit',s.drive+100);activity.recover(s.token);emit('recovery',s.drive+100)
      }
    }
    if(!s.done&&d>=150){
      s.done=true;activity.commit(s.token,{success:false});s.h?.report('miss')
      emit('miss',s.drive+150);emit('recovery',s.drive+150)
    }
    if(!s.done)remember(s)
    s.last=d
    const peak=s.hit??100,weight=1-ease((d-peak-s.stop)/(limit-peak-s.stop))
    shape.close(Math.min(1,age/50,Math.max(0,(limit-d)/80)),bag())
    write(s.right,s.style===2,s.line,Math.min(peak,d),weight,bag())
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
      ok=down({h,down:now(),yaw,line:new Vector3().copy(ray)})
    })
    if(ok)ctx.hud.recordInput?.('strike')
    controls.afterAction?.()
    return ok?'pending' as const:false
  }
  const service={version:1,qa,step,travel:reset,subscribe,primary,get active(){return !!active},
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
    cancel(h,why){if(active?.h===h||pending?.h===h)cancel(why)}}))
  ctx.onCleanup(()=>{cancel('stop');qa?.dispose();adapters.clear();listeners.clear();if(city.melee===service)delete city.melee})
  city.melee=service
  return {service}
}
export default {id:'melee-punching',requires:['player-activity-state','interaction-arbitration','character-animation','damage-model','audio-system','perception'],setup:bind} satisfies Thing
