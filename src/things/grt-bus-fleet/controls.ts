import {playLayer,stopLayer,masks,type Layer} from '../character-animation/layers.ts'
import {resetHands,type Target as HandTarget} from '../character-animation/hands.ts'
import {Matrix4,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {action,space} from '../interaction-arbitration/live.ts'
import type {Handle} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {occupied} from '../door-handling/hand.ts'
import {route13} from '../../terminal-plan.ts'
import {local} from '../../geo.ts'
import type {Coach} from './coach.ts'
import type {Target} from './cabin.ts'

function point(c:Coach,t:Target){
  const [x,z]=local(route13.x,route13.z,route13.angle,t.u,t.v)
  return new Vector3(x,route13.y+t.h-c.equipment.read().knee*(.051+.051*(t.u+1.551)/6.829),z)
}
export function bindCabin(ctx:Context,get:()=>Coach|undefined){
  const resolver=ctx.controls.arbitration?.service,p=ctx.player
  const player='player'
  let active:{c:Coach,h:Handle,t:Target,before:number}|undefined
  let pose:{layer:Layer,target:HandTarget,c:Coach,t:Target}|undefined
  function release(){
    if(!pose)return
    stopLayer(pose.layer,'finished',p.elapsed)
    pose=undefined
  }
  ctx.onCleanup(release)
  function animate(c:Coach,t:Target,h:Handle){
    release()
    const body=ctx.avatar.body
    if(!body)return
    const at=point(c,t)
    const side=(['L','R'] as const).filter(s=>!occupied(ctx,s)).sort((a,b)=>
      body.bones['Arm'+a].getWorldPosition(new Vector3()).distanceTo(at)-body.bones['Arm'+b].getWorldPosition(new Vector3()).distanceTo(at))[0]
    if(!side)return
    const rail=t.key==='grip',hold=rail||t.key==='sensor'
    const target:HandTarget={side,socket:rail?'grip':'fingertip',level:'bus',object:'coach',part:t.key,revision:1,
      frame:new Matrix4().makeRotationY(route13.angle+(t.v>0?Math.PI:0)).multiply(new Matrix4().makeRotationX(Math.PI/2)).setPosition(at),
      sweep:(a,b)=>clear(ctx.physics,a,b)?undefined:0}
    resetHands(body)
    const layer=playLayer(body,{token:'coach/'+h.serial,kind:'gesture',start:p.elapsed,rate:1,mask:masks[side],targets:[target],
      clip:{duration:hold?3600:.35,sample:()=>({})},envelope:x=>Math.min(1,x/.2,hold?1:Math.max(0,(.35-x)/.15))})
    if(layer.accepted)pose={layer:layer.layer,target,c,t}
  }
  function reachable(c:Coach,t:Target){
    if(get()!==c||!ctx.city.life.commute?.aboard||!p.grounded||ctx.city.life.motion||ctx.city.life.product)return false
    const to=point(c,t)
    return (['L','R'] as const).some(side=>{
      if(occupied(ctx,side))return false
      const from=ctx.avatar.bones['Arm'+side].getWorldPosition(new Vector3())
      return from.distanceTo(to)<=1.1&&clear(ctx.physics,from,to)
    })
  }
  if(resolver)ctx.onCleanup(resolver.register({
    id:'grt-cabin',
    query(v){
      const c=get()
      if(!c||v.item!=='fists'||!ctx.city.life.commute?.aboard)return []
      return c.passengers.targets.flatMap((t,i)=>{
        if(!c.passengers.enabled(t.key,player))return []
        const aim=point(c,t)
        const dir=aim.clone().sub(new Vector3(v.lens.x,v.lens.y,v.lens.z)).normalize()
        if(!v.touch&&dir.dot(new Vector3(v.ray.x,v.ray.y,v.ray.z))<Math.cos(.2)||!reachable(c,t))return []
        const sensor=t.key==='sensor'
        const label=fixed(sensor?'interaction.prompt.bus-sensor':t.key==='exit'?'interaction.prompt.bus-exit':t.key==='grip'?
          c.passengers.read().grips.includes(player)?'interaction.prompt.bus-release':'interaction.prompt.bus-hold':
          t.key==='cord'?'interaction.prompt.bus-cord':t.key==='strip'?'interaction.prompt.bus-strip':'interaction.prompt.bus-stop')
        return [action(String(i),t.key,label,241,()=>false,{intent:'use',context:{owner:'life'},space:space({...aim,y:p.y},1.25,.3,0,.09,aim),
          continuation:!!ctx.city.life.seat,policy:sensor?{duration:2.2,on:'crossing'}:undefined})]
      })
    },
    begin(h,o){
      const c=get(),t=c?.passengers.targets[Number(o.id)]
      if(!c||!t||active||!c.passengers.operate({actor:player,press:t.key,index:Number(o.id)},()=>!h.signal.aborted&&reachable(c,t)))return false
      // The new gesture replaces the rail pose. A general release would
      // also cancel a sensor hold that was just accepted.
      if(t.key!=='grip')c.passengers.releaseGrip(player)
      animate(c,t,h)
      active={c,h,t,before:c.passengers.read().bells}
      return 'pending'
    },
    cancel(h){
      if(active?.h===h){release();active.c.passengers.operate({actor:player,release:true});active=undefined}
    }
  }))
  return (c:Coach,dt:number)=>{
    const cabin=c.passengers
    if(active&&active.c!==c){active.h.report('cancel');active=undefined}
    cabin.tick(dt)
    if(pose){
      const {layer,target,t}=pose
      if(pose.c!==c||layer.ended||!reachable(c,t)||t.key==='grip'&&!cabin.read().grips.includes(player)&&!active||
        t.key==='sensor'&&!cabin.read().pending){
        if(t.key==='grip'&&!active)cabin.operate({actor:player,release:true})
        release()
      }else target.frame.setPosition(point(c,t))
    }
    if(active?.c!==c||cabin.read().pending)return
    const {h,before,t}=active
    active=undefined
    const result=cabin.read()
    if(result.bells>before)ctx.sound.engine?.tone(880,.065,.25,0,1,point(c,t),'effects',undefined,{category:'transit'})
    if(result.last===t.key&&result.deflection>0){h.report('contact');h.report('commit')}
    else h.report('miss')
    h.report('finish')
  }
}
