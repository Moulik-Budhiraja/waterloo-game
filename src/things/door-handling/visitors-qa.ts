import {Mesh,SkinnedMesh} from 'three'
import {Person} from '../../people.ts'
import {local} from '../../geo.ts'
import {finishPose} from '../character-animation/thing.ts'
import type {Traveller} from './residents.ts'
import type {DoorWorld} from './world.ts'

type Actor={p:Traveller,person:Person,release:()=>void,start:number,end:number,speed:number,travelled:number}
export class Visitors {
  private world:DoorWorld
  private actors:Actor[]=[]
  constructor(world:DoorWorld){this.world=world}
  private add(id:string,u:number,v:number,heading:number,route?:string,end=v,blind=false){
    const w=this.world,{ctx}=w,at=w.leaves[0]?.at??w.desk!.pads[0].at
    const person=new Person(ctx.avatar.model,id==='H'?1:3).identify('door-fixture',id)
    person.ambient.value=1;person.group.visible=person.model.visible=true
    ctx.scene.add(person.group)
    const [x,z]=local(at.x,at.z,at.yaw,u,v)
    const p:Traveller={id,x,y:at.y,z,heading:at.yaw+heading,route,body:person.body!,time:ctx.player.elapsed,
      free:()=>true,blind,step:(x,z)=>{p.x=x;p.z=z}}
    const release=w.residents.enlist(p)
    this.actors.push({p,person,release,start:v,end,speed:+(v!==end),travelled:0})
    return p
  }
  setup(mode:'hold'|'close'|'hidden'|'meet'|'reader'|'push'|'wait'){
    const w=this.world
    if(!w.isolated)throw Error('Reset before introducing residents')
    this.clear()
    if(mode==='meet'){
      this.add('H',-.40,1,-Math.PI/2)
      this.add('R',.40,1,Math.PI/2)
    }else if(mode==='reader'){
      this.add('R',1.349+.6745-.205,.987,1.32-1.2798,'fitness')
    }else if(mode==='push'){
      this.add('R',-.25,.53,0,'museum')
    }else{
      const grip=w.leaves[0].grip(1)
      const h=this.add('H',-.42,-1.16,0)
      h.heading=Math.atan2(h.x-grip.x,h.z-grip.z)
      this.add('R',mode==='hold'?.30:-.42,1.30,0,'museum',mode==='hold'?-1.5:mode==='wait'?1.3:.75,mode==='hidden')
      this.pose(0)
      if(!w.residents.begin(h,w.leaves[0],false,true))throw Error('No fitted grip for H')
    }
    this.pose(0)
    w.residents.update()
  }
  pose(dt:number){
    const w=this.world
    for(const actor of this.actors){
      const {p,person,start,end,speed}=actor
      if(p.body.released)continue
      const step=p.wait?0:Math.min(speed*dt,Math.max(0,start-end-actor.travelled))
      if(step>0){
        const [x,z]=w.ctx.physics.move(p.x,p.z,p.y,-step*Math.sin(p.heading),-step*Math.cos(p.heading))
        actor.travelled+=Math.hypot(p.x-x,p.z-z);p.x=x;p.z=z
      }
      p.time=w.ctx.player.elapsed
      person.pose({x:p.x,y:p.y,z:p.z,heading:p.heading,elapsed:p.time,moving:+(step>0),phase:actor.travelled*2*Math.PI/1.62,
        running:0,vy:0,land:0,grounded:true},()=>p.y)
      finishPose(person,p.time)
    }
  }
  snapshot(){
    return this.actors.map(({p,travelled})=>({id:p.id,x:p.x,y:p.y,z:p.z,travelled,wait:p.wait}))
  }
  clear(){
    for(const a of this.actors.splice(0)){
      a.release();a.person.releaseRig();a.person.group.removeFromParent()
      // Person gives each palette its own geometry. Shared contact
      // shadows are siblings of the model and stay with their owner.
      a.person.model.traverse(o=>{
        if(o instanceof Mesh)o.geometry.dispose()
        if(o instanceof SkinnedMesh)o.skeleton.dispose()
      })
      a.person.material.dispose()
    }
  }
}
