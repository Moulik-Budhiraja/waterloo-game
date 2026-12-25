import type {NightLights} from '../night-light-rendering/index.ts'
import {Mesh,Group,MeshStandardMaterial} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {station,stations,point,type Kind} from './fronts.ts'
import type {Room} from '../../room.ts'
import {barrier} from './reach.ts'
import {smooth} from './motion.ts'

let sequence=0
export async function appliance(room:Room,kind:Exclude<Kind,'tv'|'cooler'>,x:number,z:number,a:number,signal:AbortSignal,lights:NightLights){
  const {scene:g}=await new GLTFLoader().loadAsync('/assets/things/furniture-interactions/'+kind+'.glb')
  function release(){
    g.removeFromParent()
    g.traverse(m=>{if(m instanceof Mesh){m.geometry.dispose();m.material.dispose()}})
  }
  if(signal.aborted){release();signal.throwIfAborted()}
  const [u,v]=room.toRoom([x,z])
  g.position.set(u,0,v)
  g.rotation.y=a-room.yaw
  const s=station(room,kind,[x,z],a,kind==='stove'?.84:kind==='switch'?1.27:1.19)
  const part=(name:string)=>g.getObjectByName(name) as Mesh
  const hinge=new Group(),bowl=new Group()
  g.add(hinge,bowl);s.bowl=bowl
  hinge.position.x=-.247
  for(const name of ['Leaf','Grip','Runner','Runner001','Tray'])if(part(name)){
    const m=part(name);m.position.x+=.247;hinge.add(m)
  }
  if(kind!=='switch')for(const name of ['Dish','Lid','Food']){
    const m=part(name);m.position.y-=1.135;m.position.z+=.137;bowl.add(m)
  }
  const ceiling=kind==='switch'
  const lamp=ceiling||kind==='fridge'?lights.register('furniture-lamp-'+ ++sequence):undefined
  let revision=0,lit=false
  function illuminate(enabled:boolean){
    if(!lamp||lit===enabled)return
    lamp.replace(++revision,enabled?[{id:'bulb',key:s.key,world:'waterloo',level:room.level,
      position:point(s,0,ceiling?2.22:1.47,ceiling?.24:-.08),kind:'point',rangeM:ceiling?5:1.4,
      candela:ceiling?105:12,kelvin:ceiling?3000:4000,gate:'owner',halo:false,
      evidence:{position:'kit',colour:'fixture',candela:'estimated'}}]:[])
    lit=enabled
  }
  for(const name of ['Element','Shade','Food'])if(part(name))part(name).material=(part(name).material as MeshStandardMaterial).clone()
  const mat=(name:string)=>part(name).material as MeshStandardMaterial
  s.paint=(state,t,food)=>{
    const {fraction:f,on,power}=state
    if(kind==='drawer')hinge.position.z=.3*f
    else hinge.rotation.y=-f*Math.PI/2
    if(kind==='fridge')illuminate(power&&f>0)
    if(kind==='switch'){
      part('Rocker').rotation.x=on?.3:-.3
      illuminate(power&&on)
      mat('Shade').emissive.set(lit?0xffd2a1:0)
      return
    }
    const hot=food==='meal',stove=kind==='stove'
    bowl.visible=!!food
    const lift=stove?smooth(t,480)-smooth(t-480,960):0
    bowl.position.set(0,(stove?1.074:1.135)+lift*.23,-.137+(kind==='drawer'?.3*f:lift*.15))
    bowl.rotation.z=lift*1.14
    part('Lid').visible=!hot&&(!stove||t<=0)
    mat('Food').color.set(hot?0xc76d27:0x87a645)
    if(stove){
      part('Knob').rotation.z=on?1.4:0
      mat('Element').emissive.set(on?0xd43e35:0)
      for(let i=0;i<4;i++){
        const m=part('Steam'+i)
        m.visible=hot
        m.position.set((i-1.5)*.036,1.19+(i*.057+t*.00024)% .23,-.14)
        m.rotation.z=.28*Math.sin(i+t*.007)
      }
    }
  }
  room.group.add(g)
  function dispose(){
    if(s.disposed)return
    lamp?.dispose()
    s.disposed=true;barrier(s)
    const list=stations.get(room)!
    list.splice(list.indexOf(s),1)
    release()
  }
  room.cleanup.push(dispose)
  return {s,dispose,g,bowl,get lit(){return lit}}
}
