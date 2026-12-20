import {Matrix4,Quaternion,Vector3 as V,type Object3D} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {masks,owns,playLayer,setTargets,smoothWeight,stopLayer,type Layer} from '../character-animation/layers.ts'
import type {Body,Side} from '../character-animation/rig.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {local} from '../../geo.ts'
import type {Pad} from './desk.ts'

export type Visitor={id:string,x:number,y:number,z:number,heading:number,body:Body,time:number,free:(arm:Side)=>boolean}
export function inRange(p:Visitor,pad:Pad){
  const {at,aim}=pad,dx=p.x-aim.x,dz=p.z-aim.z
  const [,v]=local(0,0,-at.yaw,dx,dz)
  return Math.abs(p.y-at.y)<=.30&&v>=0&&Math.hypot(dx,dz)<=1.2&&
    dx*Math.sin(p.heading)+dz*Math.cos(p.heading)>=-1e-9&&!p.body.controlled&&!p.body.released
}
export function cardArm(ctx:Context,p:Visitor,pad:Pad){
  if(!inRange(p,pad))return
  let result:Side|undefined,best=Infinity
  const tip=pad.aim.clone();tip.y+=.00054
  for(const side of ['R','L'] as const){
    if(!p.free(side)||owns(p.body,'Hand'+side))continue
    const shoulder=p.body.bones['Arm'+side].getWorldPosition(new V())
    if(shoulder.distanceTo(tip)>.85||!clear(ctx.physics,shoulder,tip))continue
    const d=p.body.bones['Hand'+side].getWorldPosition(new V()).distanceTo(tip)
    if(d<best){best=d;result=side}
  }
  return result
}
export function reachCard(ctx:Context,p:Visitor,pad:Pad,arm:Side,token:string,model?:Object3D){
  const sign=arm==='R'?1:-1
  const hand=p.body.bones['Hand'+arm]
  const padFrame=new Matrix4().makeRotationY(pad.at.yaw).multiply(new Matrix4().makeRotationX(-Math.PI/2))
  const palm=new Matrix4().makeRotationY(pad.at.yaw).multiply(new Matrix4().makeBasis(
    new V(0,sign,0),new V(0,0,1),new V(sign,0,0)))
  const card=model?.clone()
  const offset=new V(-sign*.042,-.182,-.012)
  // GLB extents are +/-0.54 mm along its local Z. Fit the bottom
  // printed face, and use that same transform for the wrist target.
  const contact=pad.aim.clone();contact.y+=.00054
  const wrist=contact.clone().sub(offset.clone().applyMatrix4(palm))
  const layer=playLayer(p.body,{token,kind:'held',start:p.time,rate:1,
    mask:{...masks[arm],Spine:1},clip:{duration:1,sample:()=>({Spine:new Quaternion().setFromAxisAngle(new V(1,0,0),-.29)})},
    envelope:t=>smoothWeight((t+1e-9)/.35)})
  if(!layer.accepted)return
  const frame=palm.clone().setPosition(wrist)
  let first:V|undefined=hand.getWorldPosition(new V())
  setTargets(layer.layer,[{side:arm,socket:'wrist',level:'SLC/1',object:pad.key,part:'reader',revision:pad.revision,frame,
    sweep:(a,b,r)=>{
      const start=first??a
      first=undefined
      const hit=ctx.physics.bodies!.sweep({kind:'sphere',radius:r},{position:start.toArray()},{position:b.toArray()},
        {sensors:false,test:h=>!(h.owner.startsWith('rig/')&&h.id===p.id)})[0]
      return hit?.fraction
    }}])
  if(card){
    card.visible=false
    hand.add(card)
    card.position.copy(offset)
    card.quaternion.setFromRotationMatrix(palm.clone().invert().multiply(padFrame))
  }
  return {pad,actor:p.id,arm,card,layer:layer.layer,contact,frame:padFrame,token}
}
export type Reach=NonNullable<ReturnType<typeof reachCard>>
export function clearCard(ctx:Context,p:Visitor,reach:Reach){
  const shoulder=p.body.bones['Arm'+reach.arm].getWorldPosition(new V())
  if(!clear(ctx.physics,shoulder,reach.contact))return false
  if(p.id==='player')return true
  return clear(ctx.physics,p.body.bones.Head.getWorldPosition(new V()),reach.contact)
}
export function cardFit(reach:Reach){
  const {layer,card,contact,frame}=reach
  const actual=card?.getWorldPosition(new V())
  const position=actual?.distanceTo(contact)
  const angle=card?.getWorldQuaternion(new Quaternion()).normalize().angleTo(new Quaternion().setFromRotationMatrix(frame))
  return {actual:actual?.toArray(),position,angle,fit:!!layer.confirmed&&layer.results[0]?.status==='fit'&&
    position!==undefined&&position<=.005&&angle!==undefined&&angle<=.05236}
}
export function withdraw(layer:Layer,time:number){
  if(layer.ended)return
  stopLayer(layer,'finished',time)
  return playLayer(layer.body,{token:layer.token+'/return',kind:'held',mask:layer.mask,start:time,rate:1,
    clip:{duration:.35,sample:()=>layer.displayed},envelope:t=>1-smoothWeight(t/.35)}).layer
}
