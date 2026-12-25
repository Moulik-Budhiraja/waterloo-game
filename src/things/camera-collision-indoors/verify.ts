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
