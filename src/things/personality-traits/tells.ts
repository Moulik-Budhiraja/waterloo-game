// The twelve gestures that show a trait. Every pose is laid over the finished
// activity pose, so a gesture begins and ends in whatever the body was doing.
import {Quaternion,Vector3} from 'three'
import type {Person} from '../../people.ts'
import {clamp,smooth} from '../../geo.ts'
import {reach,wave,wrist} from '../../gestures.ts'
import {owns} from '../character-animation/layers.ts'

type Side='L'|'R'
/** Metres to the right, up from the feet and forward of a 1.75 m adult. */
type Place=[right:number,up:number,forward:number]
export type Situation={seated:boolean,
  /** Seated with a table over the lap. */
  table:boolean}
type Shape={length:number,seated:boolean,arms:readonly Side[],joints:readonly string[],
  /** How far into the gesture the body is after `t` seconds. */
  weight(t:number):number,
  pose(actor:Person,t:number,k:number,hand:(side:Side,at:Place,out?:number,drop?:number)=>void):void}

const pi=Math.PI
const ease=(length:number)=>(t:number)=>smooth(0,.35,t)*(1-smooth(length-.45,length,t))
const L=['ArmL','ForeL','HandL'],R=['ArmR','ForeR','HandR']
const Q=new Quaternion(),Y=new Vector3(0,1,0)
/** Turns the hand about the forearm and shares the turn with the elbow. */
function twist({bones,body}:Person,side:Side,angle:number){
  if(owns(body,'Arm'+side))return
  for(const part of ['Fore','Hand'])bones[part+side].quaternion.multiply(Q.setFromAxisAngle(Y,angle/2))
}
const between=(a:Place,b:Place,u:number)=>a.map((n,i)=>n+(b[i]-n)*u) as Place

export const motions={
  palms:{length:1.7,seated:true,arms:['L','R'],joints:[...L,...R],
    weight:t=>smooth(0,.5,t)*(1-smooth(1,1.7,t)),
    pose(actor,t,k,hand){
      hand('L',[-.3,1.1,.34]);hand('R',[.3,1.1,.34])
      twist(actor,'L',1.35*k);twist(actor,'R',-1.35*k)
    }},
  shrink:{length:3,seated:true,arms:['L','R'],joints:['Head',...L,...R],weight:ease(3),
    pose(actor,t,k,hand){
      hand('L',[-.08,1.05,.22],.3);hand('R',[.08,1.05,.22],.3)
      // The fingers point ahead, so the two hands lie side by side.
      for(const right of [false,true])wrist(actor,right,.95,right?.12:-.12,k)
      actor.bones.Head.rotation.x-=.2*k
    }},
  jab:{length:2.2,seated:true,arms:['R'],joints:R,
    weight:t=>smooth(0,.28,t)*(1-smooth(1.75,2.2,t)),
    pose(actor,t,k,hand){
      const thrust=(s:number)=>smooth(0,.17,s)*(1-smooth(.27,.6,s))
      hand('R',between([.16,1.36,.2],[.22,1.28,.42],thrust(t-.3)+thrust(t-1.15)))
    }},
  watch:{length:1.6,seated:true,arms:['L'],joints:['Head',...L],weight:ease(1.6),
    pose(actor,t,k,hand){
      hand('L',[-.1,1.22,.3])
      twist(actor,'L',-.9*k)
      actor.bones.Head.rotation.x-=.35*k
    }},
  dance:{length:3.9,seated:false,arms:['L','R'],joints:['Hips','Spine','ThighL','ThighR','FootL','FootR',...L,...R],weight:ease(3.9),
    pose({bones:b},t,k,hand){
      const beat=Math.sin(2*pi*t),sway=.03*beat*k
      b.Hips.position.x+=sway
      // The legs lean back under the hips, so both feet stay where they stood.
      for(const side of ['L','R']){
        b['Thigh'+side].rotation.z-=sway/.834
        b['Foot'+side].rotation.z+=sway/.834
      }
      b.Spine.rotation.z+=.05*beat*k
      hand('L',[-.22,1.1,.25]);hand('R',[.22,1.1,.25])
    }},
  cross:{length:4,seated:true,arms:['L','R'],joints:[...L,...R],weight:ease(4),
    pose(actor,t,k,hand){
      // One elbow hangs and the other lifts, so the left forearm rests over the right.
      hand('R',[-.16,1.18,.24],.3,1.1);hand('L',[.16,1.22,.22],.6,-.4)
    }},
  laugh:{length:1.6,seated:true,arms:[],joints:['Chest','Head'],weight:ease(1.6),
    pose({bones:b},t,k){
      b.Chest.rotation.x-=.1*k*Math.sin(3*pi*clamp(t/1.6,0,1))**2
      b.Head.rotation.x+=.15*k
    }},
  wave:{length:1.72,seated:true,arms:['R'],joints:['Head',...R],weight:t=>+(t<1.72),
    pose(actor,t){if(!owns(actor.body,'ArmR'))wave(actor,t)}},
  gaze:{length:2.6,seated:true,arms:[],joints:['Head'],weight:ease(2.6),
    pose({bones:b},t,k){b.Head.rotation.x+=.4*k}},
  brush:{length:1.8,seated:true,arms:['L','R'],joints:[...L,...R],weight:ease(1.8),
    pose(actor,t,k,hand){
      const stroke=Math.cos(2*pi*clamp((t-.3)/1.1,0,1)*2)*.05
      hand('L',[-.17,1.04,.33]);hand('R',[-.12+stroke*.35,1.12,.26-stroke])
    }},
  scan:{length:2.4,seated:true,arms:[],joints:['Head'],weight:ease(2.4),
    pose({bones:b},t,k){b.Head.rotation.y+=.65*k*(1-2*smooth(.95,1.4,t))}},
  stretch:{length:3,seated:false,arms:['L','R'],joints:[...L,...R],weight:ease(3),
    pose(actor,t,k,hand){hand('L',[-.25,1.95,.05]);hand('R',[.25,1.95,.05])}}
} satisfies Record<string,Shape>
export type Motion=keyof typeof motions
/** These keep both hands behind the front of the chest. */
export const slim:ReadonlySet<Motion>=new Set<Motion>(['gaze','scan','watch'])
export const fading=.12

type Kept={q:Quaternion,p:Vector3}
const kept=new Map<string,Kept>()
/** Lays the gesture `t` seconds in over the current pose. `share` is less than
 * one while an interrupted gesture gives the body back. */
export function draw(actor:Person,motion:Motion,t:number,{seated,table}:Situation,share=1){
  const shape:Shape=motions[motion],{bones:b,body}=actor
  if(body?.controlled||share<=0||t<0||t>=shape.length)return
  for(const name of shape.joints){
    let old=kept.get(name)
    if(!old)kept.set(name,old={q:new Quaternion(),p:new Vector3()})
    old.q.copy(b[name].quaternion);old.p.copy(b[name].position)
  }
  const k=shape.weight(t),scale=actor.group.scale.y
  // A seated chest is lower by as much as the hips are.
  const drop=seated?.927-b.Hips.position.y:0
  shape.pose(actor,t,k,(side,[x,y,forward],out=.49,low=.55)=>
    void reach(actor,side==='R',x,Math.max(y-drop,table?.86/scale:0),-forward,k,low,out))
  for(const name of shape.joints){
    const old=kept.get(name)!,free=owns(body,name)?0:share
    if(free===1)continue
    b[name].quaternion.slerp(old.q,1-free);b[name].position.lerp(old.p,1-free)
  }
}
