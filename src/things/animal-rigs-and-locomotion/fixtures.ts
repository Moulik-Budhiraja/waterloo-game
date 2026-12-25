import {Quaternion,Vector3,Mesh,type Object3D} from 'three'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {service} from './service.ts'

type Vec=[number,number,number]
type Rig=Parameters<ReturnType<typeof service>['bind']>[1]
// Reuse the Blender slab, whose origin is on its top face, for private QA surfaces.
export function fixture(solver:PhysicsService,deck:Object3D,[x,y,z]:number[],kind:string){
  deck.visible=false
  const pieces:Object3D[]=[]
  function slab(id:string,at:Vec,width:number,angle=0,depth=7){
    const q=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),angle)
    const top=new Vector3(x,y,z).add(new Vector3(...at))
    const mesh=deck.clone()
    mesh.visible=true;mesh.position.copy(top);mesh.quaternion.copy(q);mesh.scale.set(width/12,id==='pane'?.2:id==='step'?2:1,depth/7)
    deck.parent?.add(mesh);pieces.push(mesh)
    const r=solver.registerBody({owner:'lab',group:'fixture',accepts:['solid','animal'],id,mode:'static',orientation:q.toArray(),
      position:top.add(new Vector3(0,id==='pane'?-.01:id==='step'?-.1:-.05,0).applyQuaternion(q)).toArray(),
      parts:[{id,shape:{kind:'box',half:[width/2,id==='pane'?.01:id==='step'?.1:.05,depth/2]}}]})
    if(!r.ok)throw Error(r.reason)
    return {mesh,handle:r.handle,remove(){mesh.removeFromParent();r.remove()}}
  }
  const west=kind==='west',ice=kind==='ice'
  const rig:Omit<Rig,'asset'>={position:[x+(west?2:-1),y+.25,z-5],yaw:west?-Math.PI/2:Math.PI/2,terrain:true}
  let remove=()=>{},depth=.16
  if(['east','west','steep'].includes(kind)){
    const rise=kind==='steep'?Math.tan(31*Math.PI/180):.25
    slab('base',[-3,.25,-5.5],6)
    slab('ramp',[.5,.25+rise/2,-5.5],Math.hypot(1,rise),Math.atan(rise))
    slab('landing',[1.25,.25+rise,-5.5],.5)
    slab('step',[3.75,.4+rise,-5.5],4.5)
    if(west)rig.position[1]+=.4
  }else slab('base',[0,.25,-5.5],12)
  if(kind==='climb'||kind==='drop'){
    const wall=slab('wall',[-.9,1,-5],1.5,Math.PI/2,.6)
    rig.position=[x-.9,y+.595,z-5]
    rig.grip={body:wall.handle,part:'wall',normal:[-1,0,0],tangent:[0,1,0]}
    remove=wall.remove
  }
  if(kind==='roost'){
    rig.position=[x,y+2,z-5]
    rig.roost=slab('roost',[0,2.1,-5],1,0,1).handle
  }
  let pane:ReturnType<typeof slab>|undefined
  function barrier(closed:boolean){
    if(closed&&!pane){
      pane=slab('pane',[1.84,1.125,-5],1.75,Math.PI/2,4)
    }else if(!closed&&pane){pane.remove();pane=undefined}
  }
  if(kind==='open')barrier(true)
  let surface:Object3D|undefined
  if(['swim','turn','ice','splash'].includes(kind)){
    rig.swim=true
    if(kind==='splash')depth=.3
    rig.water=at=>kind==='splash'&&at[0]<x+1.5?undefined:{height:y+.25+depth,depth,frozen:ice}
    if(ice){
      surface=slab('ice',[0,.475,-5.5],12).mesh
      rig.position[1]+=.225
    }else{
      surface=deck.clone();surface.visible=true
      if(kind==='splash'){surface.scale.x=4.5/12;surface.position.set(x+3.75,y+.55,z-5.5)}
      pieces.push(surface);deck.parent?.add(surface)
    }
    surface.traverse(o=>{
      if(o instanceof Mesh){
        o.material=o.material.clone();o.material.color.set(ice?0xaadcee:0x287d99)
        o.material.transparent=!ice;o.material.opacity=ice?1:.48
      }
    })
  }
  const key=(time:number,east:number,height:number)=>({time,position:[x+east,y+height,z-5] as Vec})
  const path:import('./flight.ts').Path=kind==='roost'?{keys:[key(0,0,2),key(.3,0,1)],target:'air'}:{
    keys:[key(.05,-1,.25),key(.35,0,1.25),key(.76,1,1.25),key(1,2,kind==='splash'?.55:.25)],
    glide:[[.45,.65]],target:kind==='splash'?'water':'ground'}
  return {rig,remove,barrier,path,depth(d:number){depth=d;if(surface&&!ice)surface.position.y=y+.25+d},
    dispose(){surface?.traverse(o=>{if(o instanceof Mesh)o.material.dispose()});for(const piece of pieces)piece.removeFromParent()}}
}
