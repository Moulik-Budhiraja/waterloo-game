import {reach,wrist} from '../../gestures.ts'
import {smooth} from '../../geo.ts'
import type {Person} from '../../people.ts'
import type {Ball,Body} from './field.ts'

/** Arms for playing, over the walk and run that carry the body. The hands go where the ball is. */
export function playPose(npc:Person,b:Body,ball:Readonly<Ball>,live:boolean){
  if(npc.body?.controlled)return
  const bones=npc.bones,act=b.act&&b.act.t>=0?b.act:null
  // The ball in the figure's own space: x to the right, z behind.
  if(b.stagger>0){
    // Knocked back: the chest folds over, and both arms come up for balance.
    const k=smooth(0,.12,b.stagger)
    bones.Spine.rotation.x-=.26*k
    bones.Head.rotation.x-=.14*k
    for(const side of [-1,1])reach(npc,side>0,.44*side,1.16,-.22,.8*k)
    return
  }
  const du=(ball.u-b.u)/b.scale,dv=(ball.v-b.v)/b.scale,h=ball.h/b.scale
  const c=Math.cos(b.heading),s=Math.sin(b.heading),f=du*c+dv*s,x=dv*c-du*s
  if(act?.kind==='shoot'){
    const {t}=act,dip=smooth(0,.09,t)*(1-smooth(.12,.25,t)),up=smooth(.02,.25,t),down=smooth(.42,.84,t)
    bones.Hips.position.y+=.09*smooth(.12,.27,t)*(1-smooth(.27,.42,t))-.12*dip
    for(const k of ['L','R']){
      bones['Thigh'+k].rotation.x+=.46*dip
      bones['Shin'+k].rotation.x-=.94*dip
      bones['Foot'+k].rotation.x+=.48*dip
    }
    bones.Head.rotation.x+=.3*up*(1-down)
    for(const side of [-1,1])reach(npc,side>0,.112*side,1.02+.85*up-.2*down,-.36,1-down)
    return
  }
  if(act?.kind==='pass'){
    const {t}=act,out=smooth(.03,.18,t),down=smooth(.26,.45,t)
    bones.Spine.rotation.x-=.12*out*(1-down)
    for(const side of [-1,1])reach(npc,side>0,.118*side,1.02+.25*out,-.36-.11*out,1-down)
    return
  }
  if(b.held&&ball.mode==='held'){
    if(!live){
      for(const side of [-1,1])reach(npc,side>0,.124*side,1.02,-.36,1)
      return
    }
    // The hand rides the top of the bounce and waits above it.
    reach(npc,true,Math.min(.36,Math.max(.1,x)),Math.max(h+.13,.86),-Math.max(.2,f),1)
    wrist(npc,true,.12,0,.8)
    bones.Spine.rotation.x-=.1
    return
  }
  if(b.intent.purpose==='receive'||b.intent.purpose==='rebound'&&ball.h<3.4&&Math.hypot(du,dv)<1.6){
    const near=1-smooth(1.2,4.5,Math.hypot(du,dv)),y=b.intent.purpose==='rebound'?1.65:1.12
    for(const side of [-1,1])reach(npc,side>0,.15*side,y,-.42,near)
    return
  }
  if(live&&b.intent.purpose==='mark'&&b.speed<2.6){
    // Arms out in front of the ball, knees soft.
    const k=1-smooth(1.4,2.6,b.speed)
    bones.Hips.position.y-=.05*k
    for(const n of ['L','R']){
      bones['Thigh'+n].rotation.x+=.24*k
      bones['Shin'+n].rotation.x-=.46*k
      bones['Foot'+n].rotation.x+=.22*k
    }
    for(const side of [-1,1])reach(npc,side>0,.46*side,1.2,-.3,.85*k)
  }
}

/** One arm straight up, held as long as the call is signalled. */
export function officialPose(npc:Person,signal:number){
  if(npc.body?.controlled||signal<=0)return
  reach(npc,true,.2,2.05,-.06,smooth(0,.14,signal))
}
/** Hands that make a point, or open palms that answer it. */
export function talkPose(npc:Person,t:number,speaks:boolean){
  if(npc.body?.controlled)return
  const beat=Math.sin(t*(speaks?7:3.1))
  for(const side of [-1,1]){
    const own=speaks?Math.max(0,beat*side):.4+.15*beat
    reach(npc,side>0,(.24+.08*own)*side,1.08+.16*own,-.36,speaks?.85:.6)
  }
}
