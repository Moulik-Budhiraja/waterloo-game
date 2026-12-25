import type {Request} from '../third-person-camera/safety.ts'
import {Resolver} from './resolve.ts'
import {Space} from './space.ts'
import {local} from '../../geo.ts'
import {Box3,Triangle,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {CameraMesh} from '../../camera-mesh.ts'
import type {Room} from '../../room.ts'
import {exteriorRange} from '../../layout.ts'

// Recorder only. Independent separating-axis test of the camera-space
// bounding box of the near pyramid against two-sided scene triangles.
export function penetration(ctx:Context){
  const {camera:c,rooms,physics,plan}=ctx
  const box=new Box3().expandByPoint(new Vector3())
  const vertices:[number,number,number][]=[[0,0,0]]
  for(const x of [-1,1])for(const y of [-1,1]){
    const corner=new Vector3(x,y,-1).applyMatrix4(c.projectionMatrixInverse)
    box.expandByPoint(corner)
    vertices.push(corner.toArray())
  }
  box.expandByScalar(-.001)
  const tri=new Triangle(),points=[tri.a,tri.b,tri.c]
  const check=(mesh:CameraMesh,room?:Room)=>{
    const [x,z]=room?room.toRoom([c.position.x,c.position.z]):[c.position.x,c.position.z]
    const y=c.position.y-(room?.y??0),r=box.getSize(new Vector3()).length()+.01
    for(const i of mesh.facesIn(x-r,y-r,z-r,x+r,y+r,z+r)){
      for(let j=0;j<3;j++){
        const p=points[j].fromArray(mesh.p,mesh.indices[i+j]*3)
        if(room){
          const [u,w]=room.world(p.x,p.z)
          p.set(u,p.y+room.y,w)
        }
        p.applyMatrix4(c.matrixWorldInverse)
      }
      if(box.intersectsTriangle(tri))return i
    }
  }
  for(const room of [rooms.active,rooms.active?.joined]){
    if(!room)continue
    for(const layer of room.layers??[room])if(layer.group.visible)
      for(const mesh of [layer.lens,layer.glassLens])if(mesh){
        const i=check(mesh,layer)
        if(i!==undefined)return layer.l.b.ref+':'+layer.level+':'+i
      }
  }
  const {x,z}=c.position
  if(physics.shellMeshes)for(const l of new Set((plan.sceneBlocks??plan.blocks).around(x,z,1))){
    if(exteriorRange(l,x,z)>1)continue
    for(const mesh of physics.shellMeshes(l)){
      const i=check(mesh)
      if(i!==undefined)return l.b.ref+':shell:'+i
    }
  }
  const proxy=physics.bodies?.overlap({kind:'hull',vertices},
    {position:c.position.toArray(),orientation:[c.quaternion.x,c.quaternion.y,c.quaternion.z,c.quaternion.w]},{accepts:['solid','actor','thrown'],sensors:false,
      test:h=>!(h.id==='player'&&h.owner.startsWith('rig/'))})[0]
  return proxy?proxy.body.owner+':'+proxy.part:null
}

// Transform every input, including the origin used for static-world casts.
// The translated solver owns its history and never writes a live transform.
export function translated(ctx:Context){
  const solver=new Resolver(ctx.plan)
  return (q:Request,neck:Vector3,max:number,space:Space,east:number)=>{
    const move=(p:Vector3)=>p.clone().setX(p.x+east)
    const {bus}=space
    const frame=new Space(space.bodies.map(p=>({...p,x:p.x+east})),bus&&{...bus,x:bus.x+east},space.upper)
    frame.origin=east
    const {state}=solver.solve({...q,anchor:move(q.anchor),head:move(q.head),eye:move(q.eye),pivot:move(q.pivot)},
      max,ctx.physics,ctx.rooms.active,move(neck),frame)
    return {east,eye:[state.eye[0]-east,state.eye[1],state.eye[2]],blockers:state.blockers}
  }
}

export function cabinBounds(ctx:Context,space:Space){
  const {bus}=space
  if(!bus||bus.rail||bus.go)return
  const c=ctx.camera,vertices=[c.position]
  for(const x of [-1,1])for(const y of [-1,1])vertices.push(new Vector3(x,y,-1).unproject(c))
  let gap=Infinity
  for(const p of vertices){
    const [u,v]=local(0,0,-bus.angle,p.x-bus.x,p.z-bus.z)
    gap=Math.min(gap,bus.w-.113-Math.abs(u),1.286-Math.abs(v),bus.y+2.958-p.y)
    for(const body of space.bodies)if(p.y>=body.base&&p.y<=body.top)
      gap=Math.min(gap,Math.hypot(p.x-body.x,p.z-body.z)-body.r)
  }
  return gap
}
