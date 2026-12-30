import {Vector3} from 'three'
import type {Person} from '../../people.ts'
import type {Furnishing} from '../../arts-furniture.ts'
import {describeBody,readPose,readSocket,sampleBody,subscribeBody} from '../character-animation/rig.ts'
import {masks,playLayer,smoothWeight,stopLayer,type Layer} from '../character-animation/layers.ts'
import {motion,owner} from './work.ts'
import type {Driver} from './run.ts'

// Controller for the existing pedestrian rig. The board is tilted with the
// pavement. Measure normal distances in its local frame, not from street Y.
export function seatDriver(person:Person,f:Furnishing,floor:(x:number,z:number)=>number){
  const body=person.body!
  const desc=describeBody(body)
  let layer:Layer|undefined,weight=0,errors:number[]=[],soles:number[]=[],taken=false
  const unsubscribe=subscribeBody(body,e=>{if(e.type==='takeover')taken=true})
  function stop(){
    if(layer)stopLayer(layer,'release')
    layer=undefined
  }
  const driver:Driver={stop,controlled:()=>taken||!!body.controlled,sample({token,ms,step,load,offer,originYaw,workMs}){
    if(taken||body.controlled||body.released||layer?.ended||!f.present||!f.timber)return false
    const q=offer.frame,t=ms/1000
    weight=smoothWeight(load)
    const distance=(.8-.36*smoothWeight(step))*(1-weight)
    const x=q.x-Math.sin(q.yaw)*distance,z=q.z-Math.cos(q.yaw)*distance
    const y=floor(x,z)
    const delta=q.yaw-originYaw
    const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
    const heading=originYaw+(turn===-Math.PI?Math.PI:turn)*smoothWeight(step)
    const pose={x,y,z,heading,elapsed:t,moving:0,running:0,grounded:true,land:0,phase:0,vy:0}
    if(!layer){
      person.pose(pose,floor,true,'seated')
      const rotations=Object.fromEntries(Object.entries(body.bones).map(([k,b])=>[k,b.quaternion.clone()]))
      const play=playLayer(body,{token,start:t,rate:1,loop:true,kind:'paired',mask:masks.full,
        clip:{duration:1,sample:()=>rotations},envelope:()=>weight})
      if(!play.accepted)return false
      layer=play.layer
    }
    person.pose(pose,floor,true,'standing')
    const hips=body.bones.Hips
    const inv=f.matrix.clone().invert()
    const gap=(v:Vector3)=>v.applyMatrix4(inv).y-.457
    hips.position.x*=1-weight
    hips.position.y+=(.461/person.group.scale.y+.098-hips.position.y)*weight
    sampleBody(body,t)
    const socket=readSocket(body,'seat')
    if(!socket.position)return false
    // Centre the pelvis inside the allowed band, leaving room for crossfall.
    person.group.position.y+=(.001-gap(socket.position))*weight/f.matrix.elements[5]
    // Raise/lower each knee while counter-rotating the shin. This keeps
    // the leg lengths and the shoe pitch from the authored seated pose.
    soles=[]
    if(weight>0){
      for(const side of ['L','R']){
        const thigh=body.bones['Thigh'+side],shin=body.bones['Shin'+side],foot=body.bones['Foot'+side]
        const clearance=()=>Math.min(...[.074,-.2].map(z=>{
          const point=foot.localToWorld(new Vector3(side==='L'?-.004:.004,-.094,z))
          return point.y-floor(point.x,point.z)
        }))
        const target=clearance()*(1-weight)
        for(let i=0;i<3;i++){
          const delta=Math.max(-.1,Math.min(.1,(target-clearance())/(shin.position.length()*person.group.scale.y)))
          thigh.rotation.x+=delta;shin.rotation.x-=delta
        }
        soles.push(clearance())
      }
    }
    if(workMs!==undefined&&offer.verb.startsWith(owner+'/')){
      const m=motion(offer.verb.slice(owner.length+1),workMs,offer.stay)
      if(m.lift!==undefined){
        body.bones.Head.rotation.x-=.124*(m.gaze??0)
        for(const side of ['L','R']){
          body.bones['Arm'+side].rotation.x+=.338*m.lift
          body.bones['Fore'+side].rotation.x+=.122*m.lift
        }
      }
      if(m.bite!==undefined){
        body.bones.ArmR.rotation.x+=.338*m.bite
        body.bones.ForeR.rotation.x+=1.1*m.bite
      }
    }
    sampleBody(body,t)
    if(load===1){
      const bones=readPose(body,t)!,seat=readSocket(body,'seat').position!
      // Infer the two proximal contact pads from the seat depth less
      // the 14 mm thigh joint offset in the pedestrian bind pose.
      const depth=-Number(desc.sockets.seat[2])
      errors=[gap(seat),...['ThighL','ThighR'].map(n=>gap(new Vector3(0,0,depth+body.bones[n].position.y).applyMatrix4(bones[n])))]
      return soles.every(e=>Math.abs(e)<=.005)&&errors.every(e=>e>=-.002&&e<=.005)
    }
    return true
  }}
  return {driver,soles:()=>soles,errors:()=>errors,active:()=>!!layer&&!layer.ended,dispose(){stop();unsubscribe()}}
}
