import {action as boardAction} from './things/localized-text-system/controls.ts'
import type {Object3D} from 'three'
import type {Room} from './room.ts'

export type Load = {changed?:()=>void,owner:string, id:string, state:'basket'|'folded', seconds:number}
type Rig = {group:Object3D, bones:Record<string,Object3D>}
export const station = {x:-46.25,z:12.15,yaw:Math.PI}
export const duration = 6

function ease(t:number,start:number,end:number){
  const u=Math.max(0,Math.min(1,(t-start)/(end-start)))
  return u*u*(3-2*u)
}

export function installCounter(r:Room,scene:Object3D){
  const folding=counter(scene)
  r.group.add(scene)
  const [x,z]=r.world(station.x,station.z)
  const radius=.32
  r.activity.points.add({x,y:r.y,z,yaw:r.yaw+station.yaw,radius,...boardAction('city.prompt.fold-shirt'),folding},x,z,radius)
  r.cleanup.push(()=>folding.unload())
}

export function counter(scene:Object3D){
  function part(name:string){
    const node=scene.getObjectByName(name)
    if(!node) throw Error('Missing '+name)
    return node
  }
  const hem=part('Hem'),crease=part('Crease')
  const sides=['Left','Right'].map(name=>[part(name+'Sleeve'),part(name+'Tail')])
  scene.visible=false
  scene.position.set(station.x,.972,station.z+.54)
  scene.rotation.y=station.yaw
  let disposed=false
  let current:Load|undefined
  let release:(()=>void)|undefined
  function leave(){
    release?.()
    release=undefined
    current=undefined
    scene.visible=false
  }
  function start(person:Rig, owner:string, load:Load){
    if(disposed || current || !owner || !load.id || owner!==load.owner || load.state!=='basket' ||
       !Number.isFinite(load.seconds) || load.seconds<0 || load.seconds>=duration) return false
    const b=person.bones
    const joints=[b.Spine,b.Chest,b.Head,b.ArmL,b.ForeL,b.HandL,b.ArmR,b.ForeR,b.HandR]
    const base=joints.map(j=>j.quaternion.clone())
    const restore=()=>joints.forEach((j,i)=>j.quaternion.copy(base[i]!))
    current=load
    scene.visible=true
    release=restore
    const v=person.group.position
    const shoulder=v.clone(),goal=v.clone(),axis=v.clone(),elbow=v.clone(),dir=v.clone(),origin=v.clone()
    const q=person.group.quaternion.clone()
    function point(parent:Object3D,child:Object3D,target:typeof v,weight:number){
      parent.getWorldPosition(origin)
      parent.parent!.getWorldQuaternion(q).invert()
      dir.subVectors(target,origin).applyQuaternion(q).normalize()
      parent.quaternion.slerp(q.setFromUnitVectors(origin.copy(child.position).normalize(),dir),weight)
    }
    function pose(t:number){
      restore()
      const weight=ease(t,0,1)*(1-ease(t,5,6))
      b.Spine.rotateX(-.64*weight)
      b.Chest.rotateX(-.19*weight)
      b.Head.rotateX(.21*weight)
      const angle=Math.PI*ease(t,1,2.6)
      const change=ease(t,2.6,3.4)
      const lift=Math.PI*ease(t,3.4,5)
      hem.rotation.x=-lift
      // Span the chord between the fixed panel and the raised hem hinge.
      crease.rotation.x=-lift/2
      crease.scale.z=Math.sin(lift/2)
      crease.visible=lift>0
      for(let i=0;i<2;i++){
        const sign=i?1:-1
        for(const piece of sides[i]!) piece.rotation.z=sign*angle
        const arm=i?b.ArmR:b.ArmL,fore=i?b.ForeR:b.ForeL,hand=i?b.HandR:b.HandL
        // Wrist follows the outer seam, clears the cloth, then arcs with the hem.
        const x=.11+.075*Math.cos(angle)+.006*Math.sin(angle)
        const y=.006+.075*Math.sin(angle)-.006*Math.cos(angle)
        goal.set(sign*(x+(.084-x)*change),
          .972+.039-.004*(Math.sin(angle)+Math.sin(lift))+y*(1-change)+change*(.023+.14*Math.sin(lift)-.023*Math.cos(lift))+.075*Math.sin(change*Math.PI),
          -.435+.14*change*Math.cos(lift)+.023*Math.sin(lift))
        // Raise hands on the aisle side before reaching across the worktop.
        const reach=ease(weight,.48,1)
        goal.x=sign*.45*(1-reach)+goal.x*reach
        goal.y=1.23*(1-reach)+goal.y*reach
        goal.z=.06*(1-reach)+goal.z*reach
        person.group.localToWorld(goal)
        arm.getWorldPosition(shoulder)
        const a=fore.position.length(),c=hand.position.length()
        const d=Math.max(Math.abs(a-c)+.001,Math.min(a+c-.001,shoulder.distanceTo(goal)))
        const along=(a*a-c*c+d*d)/(2*d)
        axis.subVectors(goal,shoulder).normalize()
        person.group.localToWorld(elbow.set(sign*.68,1.28,.15)).sub(shoulder)
        elbow.addScaledVector(axis,-axis.dot(elbow)).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along)))
        elbow.addScaledVector(axis,along).add(shoulder)
        point(arm,fore,elbow,ease(weight,0,.52))
        point(fore,hand,goal,ease(weight,0,.52))
        person.group.getWorldQuaternion(q)
        personQ.setFromAxisAngle(dir.set(0,0,1),sign*Math.PI/2)
        q.multiply(personQ).multiply(personQ.setFromAxisAngle(dir.set(1,0,0),Math.PI/2))
        hand.quaternion.slerp(fore.getWorldQuaternion(personQ).invert().multiply(q),ease(weight,.34,.62))
      }
    }
    const personQ=q.clone()
    pose(load.seconds)
    return (dt:number,atStation=true)=>{
      if(current!==load || release!==restore) return false
      if(!atStation || load.state!=='basket' || owner!==load.owner){leave();return false}
      if(Number.isFinite(dt)&&dt>0) load.seconds=Math.min(duration,load.seconds+dt)
      pose(load.seconds)
      if(load.seconds<duration-1e-9) return true
      load.seconds=duration
      load.state='folded';load.changed?.()
      leave()
      return false
    }
  }
  return {start,available:()=>!current&&!disposed,unload(){disposed=true;leave();scene.removeFromParent()}}
}
