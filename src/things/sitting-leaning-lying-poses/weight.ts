import {owns} from '../character-animation/layers.ts'
import {Quaternion,Vector3 as V} from 'three'
import type {Person} from '../../people.ts'
import {sampleBody} from '../character-animation/rig.ts'
import {chain} from './solve.ts'
import type {Support} from './index.ts'
import type {Track} from './transfer.ts'
import {unload,contactSkin,backDepth} from './pads.ts'

const ease=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const rad=Math.PI/180
export function poseTransfer(person:Person,s:Support,track:Track,ms:number,time:number,busy:number,to?:Track,u=0){
  unload(person)
  const b=person.bones,root=person.group,n=track.number,lean=n>=15,couch=!!s.furniture
  const v=to&&u===1?to.variant:track.variant
  const neutral=(a:number,b:number)=>u<200/450?a*(1-ease(u*450/200)):b*ease((u*450-200)/250)
  const alt=to?neutral(track.variant,to.variant):v
  const seat=couch?450:900,w=ease(ms/450),sit=ease(ms/(couch?250:700))
  const fold=ease((ms-700)/200),swing=ease((ms-seat)/480),lower=ease((ms-seat-480)/660)
  const side=n===14&&v===1,front=n===13||n===14&&v===2,prop=n===13
  const surface=(s.height-root.position.y)/root.scale.y
  const h=lean?0:surface
  const fore=n===16?1:n===17?alt:0
  const yaw=couch?-Math.PI/2*swing:0
  const turn=new Quaternion().setFromAxisAngle(new V(0,1,0),yaw)
  const centre=lean?0:couch?.52*sit:.30*sit*(1-swing)
  const local=(x:number,y:number,z:number)=>new V(x,y,z).applyQuaternion(turn).add(new V(0,0,centre))
  const point=(x:number,y:number,z:number)=>root.localToWorld(local(x,y,z))
  const hips=b.Hips
  const depth=lean?(n===15?.022:.025+.10*fore)*w:0
  const missing=Math.max(0,.346-backDepth(person))
  const arch=Math.max(0,1-missing/.205)
  const floorHip=side?.19:front?.16:.133
  const y=lean?.934-depth:couch?mix(.934,h+.098,sit):ms<=450?mix(.934,.245,w):mix(.245,h+.098,ease((ms-450)/250))
  hips.position.set(0,mix(y,h+floorHip,lower),centre+(n===15?(.047+.018*alt+missing*(.86+.22*alt))*w:0))
  hips.quaternion.copy(turn)
  hips.rotateX(Math.PI/2*lower)
  hips.rotateY((side?Math.PI/2:front?Math.PI:0)*lower)
  const angle=to?mix(track.keys.at(-1)![2],to.keys.at(-1)![2],ease(u)):track.keys.at(-1)![2]
  const pitch=lean?angle*w:mix(mix(couch?18*w:52*w,5,couch?ease((ms-250)/200):ease((ms-450)/450)),track.keys.at(-2)![2],swing)*(1-lower)
  b.Spine.rotation.set(-pitch*rad+(prop?.436:front?.05:side?0:-1.04*arch)*lower,0,n===15?alt*w*.175:side?-.12*lower:0)
  b.Chest.rotation.set((front||side?0:1.44*arch)*lower,.004*Math.sin(time*.00265),0)
  b.Chest.scale.y=1
  b.Head.rotation.set(lean?.18*w*(1-ease((ms-450)/600)):prop?-.48*lower:side?-.32*lower:front?0:.09*w,front&&!prop?1.38*lower:0,side?.43*lower:0)
  const feet:number[][]=[],knees:number[][]=[],shoes:number[]=[],arms:number[][]=[]
  const patches:Record<string,number>={}
  const fit=(name:string,level=h)=>{patches[name]=level}
  for(const [k,sign] of [['L',-1],['R',1]] as const){
    const thigh=b['Thigh'+k],shin=b['Shin'+k],foot=b['Foot'+k]
    const cross=n===11?fold:0,high=(sign<0?1-alt:alt)*cross
    const ankle=local(mix(.116,-.153,cross)*sign,.094+.038*high+.155*Math.sin(Math.PI*swing),
      mix(-centre,-.81,swing)+cross*(.042-.148*(sign<0?1-alt:alt)))
    if(couch)ankle.y+=h*swing
    if(side)ankle.y+=(sign>0?.19:.028)*lower
    if(front){
      ankle.x-=sign*.232*lower
      ankle.y+=.10*lower
    }
    chain(thigh,shin,foot,root.localToWorld(ankle),new V(sign*(.06+3*cross),cross?.1:.65,-1+cross))
    foot.quaternion.copy(shin.getWorldQuaternion(new Quaternion()).invert().multiply(root.getWorldQuaternion(new Quaternion()))).multiply(turn)
    foot.rotateY(sign*cross*1.3)
    foot.rotateX((front?-.61:side?.61:1.46)*lower)
    const sole=foot.localToWorld(new V(0,-.094,0))
    feet.push(sole.toArray());knees.push(shin.getWorldPosition(new V()).toArray());shoes.push(sole.y-root.position.y)
    if(busy&(sign<0?1:2))continue
    const arm=b['Arm'+k],forearm=b['Fore'+k],hand=b['Hand'+k]
    let wrist:V
    const brace=sign<0&&!couch
    if(lean){
      wrist=n===15?point(sign*.30,.86,.02):point(sign*.255,mix(1.04,1.065,fore),mix(-.405,-.314,fore))
    }else{
      const tuck=n===12&&v&&sign<0
      wrist=point(sign*(brace?.305:.23),h+(brace?.04:.28),brace?-.27:-.35)
      if(!couch)wrist.lerp(point(sign*(n===11?.27:.18),h+(n===11?.212:.29),-.31),fold)
      wrist.lerp(point(sign*.28,h+.23,-.26),swing)
      wrist.lerp(point((front?-sign:sign)*(front?prop&&v?.045:.29:tuck?.04:.30),h+(front?.063:tuck?.32:side?sign>0?.33:.08:.105),
        front?.745:tuck?.2:-.09),lower)
    }
    const a=arm.quaternion.clone(),f=forearm.quaternion.clone(),q=hand.quaternion.clone()
    chain(arm,forearm,hand,wrist,new V(sign*.33,front?1:-1,front?-.2:.23))
    // Direct the upper arm at the elbow pad, then lay the forearm
    // along the narrow bar or the lawn. A wrist-only solve can leave
    // the proximal pad hanging even when the fingers touch.
    if(prop||fore>0){
      const pad=prop?point(-sign*.25,h+.067,.46):point(sign*.32,surface+.069,-.30)
      const tip=prop?point(-sign*(v?.045:.245),h+.067,.72):point(sign*.05,surface+.069,-.30)
      const aim=(bone:typeof arm,child:typeof arm,target:V,blend:number)=>{
        const dir=bone.parent!.worldToLocal(target).sub(bone.position).normalize()
        bone.quaternion.slerp(new Quaternion().setFromUnitVectors(child.position.clone().normalize(),dir),blend)
      }
      aim(arm,forearm,pad,prop?lower:fore)
      aim(forearm,hand,tip,prop?lower:fore)
    }
    const strength=w*(n===16&&sign>0?1-alt:1)
    arm.quaternion.slerp(a,1-strength);forearm.quaternion.slerp(f,1-strength)
    if(owns(person.body,'Hand'+k)&&!(track.hands&(sign<0?1:2)))continue
    hand.quaternion.copy(forearm.getWorldQuaternion(new Quaternion()).invert().multiply(root.getWorldQuaternion(new Quaternion()))).multiply(turn)
    hand.rotateX(Math.PI/2-(front?Math.PI*lower:0))
    hand.rotateY(sign*1.45)
    if(fore>0)hand.quaternion.slerp(new Quaternion(),fore)
    hand.quaternion.slerp(q,1-strength)
    arms.push(forearm.getWorldPosition(new V()).toArray())
    if(!lean&&brace&&ms>=450&&ms<=700)fit('HandL')
    if(n===11&&fold===1){fit('Shin'+k);fit('Thigh'+k)}
    if(lower===1){
      if(front){fit('Thigh'+k);fit('Shin'+k);fit('Fore'+k)}
      else if(!side)fit('Foot'+k)
      else if(sign<0){fit('ThighL');fit('ArmL');fit('ForeL')}
    }
    if(w===1&&(n===16&&(sign<0||alt===0)||n===17))fit((fore>.5?'Fore':'Hand')+k,surface)
  }
  if(!lean&&sit===1)fit('Hips')
  if(lower===1){
    if(!front||prop)fit('Spine')
    if(!prop){
      const back=h+(n===12?.02:0)
      fit('Chest',back);fit('Head',back)
    }
  }
  if(n===15&&w===1)fit('Chest',track.fixture.front)
  const pose=sampleBody(person.body!,time/1000)
  const skin=contactSkin(person,patches,n===15)
  return {seat:new V().setFromMatrixPosition(pose.Hips).toArray(),feet,shoes,knees,arms,pitch,ms,skin,gaps:skin,patches:Object.keys(patches)}
}
