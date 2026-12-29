import {publish} from './collision.ts'
import {Color,Mesh,Vector3 as V,type MeshStandardMaterial} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {local} from '../../geo.ts'
import {athletics,pacLamps} from '../../life-desk.ts'
import {pacLanding,deskRise,deskAngle} from '../../life-rises.ts'
import {expansionAngle} from '../../union-plan.ts'
import {LIGHT,TERMINAL} from '../../mesh.ts'
import {Bounds} from '../../physics.ts'
import type {Room} from '../../room.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Handle,Part} from '../physics-and-ragdoll/service.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import {owner,type Volume} from './hinge.ts'
import {box,obstacles} from './operator.ts'
import {gap,Lane,type Access} from './lane.ts'

type Strap=Mesh<import('three').BufferGeometry,MeshStandardMaterial>
export async function loadStrap(){
  const asset=await new GLTFLoader().loadAsync('/assets/things/door-handling/belt.glb')
  const strap=asset.scene.children[0] as Strap
  if(!strap?.isMesh||strap.geometry.index?.count!==36)throw Error('Missing PAC strap')
  strap.castShadow=strap.receiveShadow=true
  strap.userData.shared=true
  return strap
}
export class Pad extends Lane {
  aim:V
  mesh:Strap
  private previous='idle'
  private tint:(value:Lane['lamp'])=>void
  private body?:{handle:Handle,remove:()=>void}
  private installed=0
  private shapeRevision=1
  private ctx:Context
  constructor(ctx:Context,r:Room,strap:Strap,index:number,access:Access,emit:Emit){
    const u=-3.707+1.349*index,yaw=r.yaw+expansionAngle+deskAngle,y=r.y+pacLanding+deskRise
    const [x,z]=r.world(...athletics(u-1.349/2,5.842))
    super({x,y,z,yaw},index,access,(event,data)=>{
      emit(event,this,data)
      if(event==='sound')for(let i=0;i<Number(data?.pulses);i++)
        ctx.sound.engine?.tone(Number(data?.hz),.35,.12,i*.15,1,this.aim,'effects',undefined,{category:'door'})
    })
    this.ctx=ctx
    const [a,b]=r.world(...athletics(u,5.429))
    this.aim=new V(a,y+1.0675,b)
    const [first,last]=pacLamps.get(r)![index],colors=r.body!.getAttribute('color')
    const original=colors.array.slice(3*first,3*last),surface=r.body!.getAttribute('surface')
    this.tint=value=>{
      if(value===this.previous)return
      this.previous=value
      if(value==='idle')colors.array.set(original,first*3)
      else{
        const color=new Color({green:0x43a561,red:0xc43128,dark:0x101314}[value])
        for(let i=first;i<last;i++)colors.setXYZ(i,color.r,color.g,color.b)
      }
      // A general LIGHT uses the room's cached emitter hue. While a
      // response is live use the existing tinted display finish instead.
      // The 109 mm face lies wholly inside its plain, ink-free UV strip.
      const finish=value==='idle'?LIGHT:value==='dark'?0:TERMINAL
      for(let i=first;i<last;i++)surface.setX(i,finish)
      if('addUpdateRange' in surface)surface.addUpdateRange(first,last-first)
      surface.needsUpdate=true
      if('addUpdateRange' in colors)colors.addUpdateRange(3*first,original.length)
      colors.needsUpdate=true
    }
    const [px,pz]=local(x,z,yaw,gap/2,0)
    this.mesh=strap.clone()
    this.mesh.position.set(px,y+.85,pz);this.mesh.rotation.y=yaw
    this.mesh.name='PAC strap '+index
    ctx.scene.add(this.mesh)
  }
  display(){this.tint(this.lamp)}
  publish(grid:Bounds){
    const {at,mesh,span}=this,solver=this.ctx.physics.bodies!
    mesh.visible=span>0
    if(!span){this.body?.remove();this.body=undefined;this.installed=0;return}
    // The solid has no UVs. Move only its free end, keeping the mount fixed.
    mesh.scale.x=span/gap
    grid.line([mesh.position.x,mesh.position.z],local(at.x,at.z,at.yaw,gap/2-span,0),.002,at.y+.825,at.y+.875)
    if(this.installed===span)return
    const parts:Part[]=[{id:'belt',shape:{kind:'box',half:[span/2,.025,.002]}}]
    const pose=(length:number)=>{
      const [x,z]=local(at.x,at.z,at.yaw,(gap-length)/2,0)
      return {position:[x,at.y+.85,z] as [number,number,number],orientation:mesh.quaternion.toArray()}
    }
    if(this.body){
      // Solver poses are centres of mass. Move that centre half as far
      // as the free end while changing the length on the same step.
      const h=this.body.handle
      const shape=solver.replaceParts(h,parts,++this.shapeRevision)
      if(!shape.ok)throw Error(shape.reason)
      const motion=solver.drive(h,pose(this.installed),pose(span),(solver.tick+1)*dt)
      if(!motion.ok)throw Error(motion.reason)
    }else{
      const result=solver.registerBody({owner,id:this.key,level:1,accepts:['solid','thrown','car'],mode:'driven',
        ...pose(span),parts})
      if(!result.ok)throw Error(result.reason)
      this.body=result
    }
    this.installed=span
  }
  dispose(){
    this.mesh.removeFromParent();this.body?.remove();this.body=undefined
    this.grants.clear();this.tint('idle')
  }
}
type Emit=(event:string,pad:Pad,data?:Record<string,unknown>)=>void
export class Desk {
  pads:Pad[]=[]
  private off?:()=>void
  private grid?:Bounds
  private ctx:Context
  constructor(ctx:Context,r:Room,strap:Strap,access:Access,emit:Emit,volumes:()=>Volume[]){
    this.ctx=ctx
    const solver=ctx.physics.bodies!
    try{
      for(const i of [1,2])this.pads.push(new Pad(ctx,r,strap,i,access,emit))
      this.publish()
      this.off=solver.beforeStep((_,tick)=>{
        const people=volumes()
        let changed=false
        for(const pad of this.pads){
          const blocked=pad.q>0&&!!solver.overlap({kind:'box',half:[gap/2,1.05,.42]},box(pad.at,0,0,2.1),obstacles)
            .find(h=>h.body.owner!=='world')
          if(pad.step(tick*dt,dt,people,blocked))changed=true
          pad.display()
        }
        if(changed)this.publish()
      },'tick')
    }catch(error){this.dispose();throw error}
  }
  private publish(){
    const grid=new Bounds()
    for(const pad of this.pads)pad.publish(grid)
    publish(this.ctx.physics,'local',this.grid=grid)
  }
  dispose(){
    this.off?.()
    publish(this.ctx.physics,'local',undefined,this.grid)
    for(const pad of this.pads)pad.dispose()
  }
}
