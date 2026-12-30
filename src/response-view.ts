import {reflectedProps} from './vehicle-reflections.ts'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as T from 'three'
import {reach} from './gestures.ts'
import {smooth} from './geo.ts'
import {Person} from './people.ts'
import type {Walker} from './physics.ts'
import type {Response} from './response.ts'
export async function responseView(scene:T.Scene,models:T.Group[],avatar:Person,world:Response){
  const satchel=(await new GLTFLoader().loadAsync('/assets/satchel.glb')).scene
  const model=satchel.getObjectByName('Satchel') as T.Mesh
  model.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.73})
  const bags=world.cases.map(()=>model.clone())
  const grips=world.cases.map(c=>({holder:c.holder,from:new T.Vector3(),start:-Infinity}))
  const people=world.residents.map((r,i)=>{
    const actor=new Person(models[[0,3,2,1,4,4][i]],[3,1,5,6,2,0][i]).resident(['response',r.id,r.id,r===world.officer?'public safety':'office'])
    scene.add(actor.group)
    return actor
  })
  for(const bag of bags){
    scene.add(bag)
    reflectedProps.add(bag)
    bag.traverse(o=>{o.castShadow=true;o.receiveShadow=true})
  }
  return (p:Walker)=>{
    const floor=(x:number,z:number)=>world.phys.plan.floor(x,z)
    world.residents.forEach((r,i)=>{
      const actor=people[i]
      const d=Math.hypot(p.x-r.x,p.z-r.z)
      actor.group.visible=d<95&&(r!==world.officer||world.onFoot)
      if(!actor.group.visible)return
      actor.pose({...r,y:floor(r.x,r.z),land:0,elapsed:p.elapsed+i,grounded:true,vy:0,running:r===world.runner?r.moving:0},floor,d<20,r.moving?'walk':'talk')
    })
    world.cases.forEach((c,i)=>{
      const actor=c.holder===world.player?avatar:people[world.residents.indexOf(c.holder)],bag=bags[i]
      bag.visible=actor.group.visible
      if(!bag.visible)return
      const right=i===1&&c.holder===world.player
      const grip=grips[i]
      if(grip.holder!==c.holder){
        grip.holder=c.holder;grip.from.copy(bag.position);grip.start=p.elapsed
      }
      // Keep the strap in the giver's hand until both hands meet.
      const exchange=world.exchange
      const age=exchange&&exchange.incident===c?p.elapsed-exchange.start:Infinity
      if(age<1.15){
        const u=world.officer,owner=c.owner
        const yaw=u.heading+Math.PI/2
        const weight=smooth(0,.48,age)*smooth(1.15,.68,age)
        const middle=new T.Vector3((u.x+owner.x)/2,floor(u.x,u.z)+1.12,(u.z+owner.z)/2)
        for(const person of [people.at(-1)!,people[i]]){
          reach(person,true,.37,.84,-.12,weight)
          const offset=person===people[i]?-.093:.093
          const goal=middle.clone().add(new T.Vector3(offset*Math.sin(yaw),0,offset*Math.cos(yaw)))
          const local=new T.Vector3(-.37,.84,-.12).lerp(person.group.worldToLocal(goal),weight)
          const wrist=reach(person,false,local.x,local.y,local.z,.94+.06*weight)
          if(person===actor){
            bag.position.copy(person.group.localToWorld(wrist)).sub(new T.Vector3(offset*Math.sin(yaw),.381,offset*Math.cos(yaw)))
            bag.rotation.y=yaw
          }
        }
        return
      }
      // Keep each case's exchange and its 360 ms approach under Response.
      if(p.elapsed-grip.start>=.36){
        const pose=world.carriedPose?.(c,actor,actor===avatar?0:world.residents.indexOf(c.holder))
        if(pose){
          bag.position.setFromMatrixPosition(pose)
          bag.quaternion.setFromRotationMatrix(pose)
          return
        }
      }
      if(actor!==avatar)reach(actor,false,-.37,.84,-.12,.94)
      actor.bones[right?'HandR':'HandL'].getWorldPosition(bag.position)
      bag.position.y-=.381
      const a=actor.group.rotation.y
      bag.rotation.y=a+Math.PI/2
      bag.position.x-=.093*Math.cos(a);bag.position.z+=.093*Math.sin(a)
      const t=Math.min(1,(p.elapsed-grip.start)/.36)
      if(t<1&&bag.position.distanceTo(grip.from)<2.5){
        bag.position.lerp(grip.from,1-t*t*(3-2*t))
        bag.position.y+=.14*Math.sin(Math.PI*t)
        const handle=new T.Vector3(.093*Math.cos(a),.381,-.093*Math.sin(a))
        const goal=actor.group.worldToLocal(bag.position.clone().add(handle))
        const hand=reach(actor,right,goal.x,goal.y,goal.z,1)
        bag.position.copy(actor.group.localToWorld(hand)).sub(handle)
      }
    })
  }
}
