import {Group,Mesh,type Object3D} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Person} from '../../people.ts'
import type {Coach} from './coach.ts'
import type {Equipment} from './access.ts'

// The boarding owner normally supplies the rider. The local replay reuses
// the duty exercise's chair and the game pedestrian rig for that actor.
export async function assisted(model:Object3D){
  const kit=await new GLTFLoader().loadAsync('/assets/equipment.glb')
  const chair=kit.scene.getObjectByName('Chair')!
  const person=new Person(model,4).identify('grt-assist-fixture','R'),group=new Group()
  group.rotation.y=-Math.PI/2
  group.add(person.group)
  person.group.add(chair)
  function project(body:Object3D,e:Equipment,time:number,c:Coach){
    const a=e.read(),pose=a.device
    const place=c.passengers.read().places.find(([id])=>id==='R')?.[1]
    const socket=place&&c.sockets.find(s=>s.id===place)
    const rack=c.rack.read()
    const handling=rack.ahead&&!rack.broken
    group.visible=!!pose||!!socket||handling
    chair.visible=!!pose
    if(!group.visible)return
    if(group.parent!==body)body.add(group)
    if(handling&&!pose&&!socket){
      person.pose({x:c.rack.pin+.35,y:.118,z:1.79,heading:0,phase:0,elapsed:time,moving:0,
        running:0,grounded:true,land:0,vy:0},()=>.118,true,'walk')
      return
    }
    if(!pose){
      if(!socket)return
      const [x,h,u]=socket.center,seated=socket.id.startsWith('seat-')
      const y=h-(seated?.44:0)-a.knee*(.051+.051*(u+1.551)/6.829)
      person.pose({x:u,y,z:-x,heading:seated?0:Math.PI/2,phase:0,elapsed:time,moving:0,
        running:0,grounded:true,land:0,vy:0},()=>y,true,seated?'seated':'walk')
      return
    }
    person.pose({x:pose.u,y:pose.h,z:pose.v,heading:pose.heading,phase:0,elapsed:time,moving:0,
      running:0,grounded:true,land:0,vy:0},()=>pose.h,true,'seated')
  }
  function release(){
    person.releaseRig()
    group.removeFromParent()
    kit.scene.add(chair)
    for(const tree of [kit.scene,person.model])tree.traverse(o=>{
      if(o instanceof Mesh){
        o.geometry.dispose()
        for(const m of [o.material].flat())m.dispose()
      }
    })
  }
  return {project,release,detach:()=>group.removeFromParent()}
}
