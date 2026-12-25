import type {Plan} from '../../layout.ts'
import {exteriorRange} from '../../layout.ts'
import {Triangle,Vector3,PerspectiveCamera} from 'three'
import type {CameraMesh} from '../../camera-mesh.ts'
import type {Physics} from '../../physics.ts'
import type {Room} from '../../room.ts'

// A sphere centred on the eye encloses the whole near pyramid even during
// rotation. Unlike a corner cast it cannot miss a face inside the rectangle.
export function radius(camera:PerspectiveCamera,forward=0){
  let r=forward
  for(const x of [-1,1])for(const y of [-1,1])
    r=Math.max(r,new Vector3(x,y,-1).applyMatrix4(camera.projectionMatrixInverse).add(new Vector3(0,0,forward)).length())
  if(!(r>0&&Number.isFinite(r)))throw Error('Invalid near projection')
  return r+.025
}
export function contact(){
  return {fraction:1,normal:new Vector3(),part:''}
}
export function triangles(mesh:CameraMesh,a:Vector3,b:Vector3,r:number,id:string,hit=contact()){
  const delta=b.clone().sub(a),p=new Vector3(),closest=new Vector3(),n=new Vector3()
  const tri=new Triangle(),points=[tri.a,tri.b,tri.c]
  for(const i of mesh.facesIn(Math.min(a.x,b.x)-r,Math.min(a.y,b.y)-r,Math.min(a.z,b.z)-r,
    Math.max(a.x,b.x)+r,Math.max(a.y,b.y)+r,Math.max(a.z,b.z)+r)){
    for(let j=0;j<3;j++)points[j].fromArray(mesh.p,3*mesh.indices[i+j])
    if(tri.getArea()<1e-13)continue
    // Advance to the supporting plane of the expanded triangle. Recompute
    // the closest feature each time, including glancing edge/vertex hits.
    let t=0
    for(let k=0;k<24&&t<=hit.fraction;k++){
      p.copy(a).addScaledVector(delta,t)
      tri.closestPointToPoint(p,closest)
      n.subVectors(p,closest)
      const gap=n.length()-r
      n.normalize()
      if(gap<=1e-7||k===23){
        const part=id+':'+i
        if(t<hit.fraction||t===hit.fraction&&part<hit.part){
          hit.fraction=t;hit.normal.copy(n);hit.part=part
        }
        break
      }
      const approach=-delta.dot(n)
      if(approach<=0)break
      t+=gap/approach
    }
  }
  return hit
}
export function sweep(physics:Physics,room:Room|undefined,a:Vector3,b:Vector3,r:number,plan?:Plan,ignoreSelf=true){
  const hit=contact(),d=b.clone().sub(a),length=d.length()
  // Always enter through the live wrapper (hinges, shell and room caches).
  if(length){
    const f=physics.viewCast?.(a.x,a.y,a.z,b.x,b.y,b.z)??1
    const limit=physics.cameraLimit(a.x,a.y,a.z,d.x/length,d.y/length,d.z/length,length)
    if(f<1||limit<length-1e-7){
      hit.fraction=Math.max(0,Math.min(limit/length,f<1?f-r/length:1))
      hit.normal.copy(d).normalize().negate()
      hit.part=limit<f*length-r?'physics':'viewCast'
    }
  }
  const body=physics.bodies?.sweep({kind:'sphere',radius:r},{position:a.toArray()},{position:b.toArray()},
    {accepts:['solid','actor','thrown'],sensors:false,
      test:h=>!(ignoreSelf&&h.id==='player'&&h.owner.startsWith('rig/'))})[0]
  if(body&&body.fraction<=hit.fraction){
    hit.fraction=body.fraction
    hit.normal.fromArray(body.normal)
    hit.part=[body.body.owner,body.body.id,body.part].join(':')
  }
  if(plan&&physics.shellMeshes){
    const x=(a.x+b.x)/2,z=(a.z+b.z)/2,range=length/2+r
    for(const l of new Set((plan.sceneBlocks??plan.blocks).around(x,z,range))){
      if(exteriorRange(l,x,z)>range)continue
      let index=0
      for(const mesh of physics.shellMeshes(l))
        triangles(mesh,a,b,r,l.b.ref+':shell:'+index++,hit)
    }
  }
  for(const root of [room,room?.joined]){
    if(!root)continue
    const [x,z]=root.toRoom([a.x,a.z]),[u,w]=root.toRoom([b.x,b.z])
    for(const layer of root.layers??[root]){
      if(!layer.group.visible)continue
      const from=new Vector3(x,a.y-layer.y,z),to=new Vector3(u,b.y-layer.y,w)
      const before=hit.part
      for(const [kind,mesh] of [['body',layer.lens],['glass',layer.glassLens]] as const)
        if(mesh)triangles(mesh,from,to,r,root.l.b.ref+':'+layer.level+':'+kind,hit)
      if(before!==hit.part)hit.normal.applyAxisAngle(new Vector3(0,1,0),root.yaw)
    }
  }
  return hit
}
