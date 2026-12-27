import {fitContact} from '../character-animation/hands.ts'
import {Matrix4,Group,MeshStandardMaterial,MeshBasicMaterial,AdditiveBlending,DoubleSide,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {Kit} from './fit.ts'

export function carry(ctx:Context,inv:Inventory,kit:Kit){
  const group=new Group(),lamp=kit.meshes.get('light')!.clone(),button=kit.meshes.get('switchcap')!.clone()
  const material=lamp.material=new MeshStandardMaterial({vertexColors:true,roughness:.42})
  const patch=kit.meshes.get('patch')!.clone(),housing=kit.meshes.get('case')!.clone()
  const glow=patch.material=new MeshBasicMaterial({vertexColors:true,color:0xff2314,side:DoubleSide,transparent:true,
    blending:AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  group.add(lamp,housing,button)
  group.visible=patch.visible=false
  ctx.scene.add(group,patch)
  const physics=ctx.get<PhysicsService>('physics-and-ragdoll')
  let restore:(()=>void)|undefined
  function draw(id:string,on:boolean,press:number,raise:number){
    restore?.();restore=undefined
    const body=ctx.avatar.body,unit=inv.get(id)
    group.visible=!!body&&!body.released&&!!unit?.grip&&unit.holder==='player'&&unit.def.kind==='bike-tail-light'
    patch.visible=false
    if(!group.visible||!body||!unit)return
    const side='actor' in unit.place&&unit.place.slot==='left'?'L':'R'
    if(raise&&!body.controlled){
      const joints=['Arm','Fore','Hand'].map(name=>body.bones[name+side])
      const original=joints.map(j=>j.quaternion.clone())
      const at=ctx.avatar.group.localToWorld(new V(side==='R'?.36:-.36,1.19,-.355))
      const frame=new Matrix4().makeRotationY(ctx.avatar.group.rotation.y).multiply(new Matrix4().makeRotationX(1.35)).setPosition(at)
      fitContact(body,{side,socket:'grip',level:String(ctx.rooms.active?.level??0),object:id,part:'switch',revision:unit.revision,
        frame,sweep:(a,b)=>clear(ctx.physics,a,b)?undefined:0},raise)
      const posed=joints.map(j=>j.quaternion.clone())
      restore=()=>{
        if(!body.released&&!body.controlled)joints.forEach((j,i)=>{if(j.quaternion.equals(posed[i]))j.quaternion.copy(original[i])})
      }
    }
    const [bone]=body.description.sockets['grip'+side]
    const axis=ctx.camera.getWorldDirection(new V())
    // Seat the back of the housing against the curled fingers, lens out.
    group.position.copy(body.bones[bone].localToWorld(new V(side==='R'?-.044:.044,-.163,-.027))).addScaledVector(axis,.028)
    group.quaternion.setFromUnitVectors(new V(0,1,0),axis)
    button.position.x=(side==='R'?1:-1)*(-.003*press)-(side==='L'?.068:0)
    material.emissive.setHex(on?0xff1506:0)
    if(!on)return
    const start=group.localToWorld(new V(0,.031,0)),end=start.clone().addScaledVector(axis,2)
    const hit=physics.ray(start.toArray(),end.toArray(),{sensors:false,
      test:b=>!(b.owner.startsWith('rig/')&&b.id==='player')&&b.id!==id})[0]
    if(!hit||hit.fraction<=0||hit.fraction>1)return
    const n=new V().fromArray(hit.normal).normalize()
    if(n.dot(axis)>0)n.negate()
    patch.position.fromArray(hit.point).addScaledVector(n,.002)
    if(!clear(ctx.physics,start,patch.position))return
    patch.quaternion.setFromUnitVectors(new V(0,1,0),n)
    patch.scale.setScalar(2*hit.fraction*Math.tan(35*Math.PI/180))
    patch.visible=true
  }
  return {draw,group,patch,material,dispose(){
    restore?.();group.removeFromParent();patch.removeFromParent()
    glow.dispose();material.dispose()
  }}
}
