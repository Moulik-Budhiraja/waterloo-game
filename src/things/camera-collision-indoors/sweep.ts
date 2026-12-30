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
    // A diagonal stair boom spans many half-metre grid cells. Reject
    // triangles outside the swept interval before a closest-point solve.
    let lo=0,hi=hit.fraction
    for(let j=0;j<3;j++){
      const x=tri.a.getComponent(j),y=tri.b.getComponent(j),z=tri.c.getComponent(j)
      const start=a.getComponent(j),d=delta.getComponent(j)
      const min=Math.min(x,y,z)-r-start,max=Math.max(x,y,z)+r-start
      if(d===0){
        if(min>0||max<0){hi=-1;break}
      }else{
        lo=Math.max(lo,(d>0?min:max)/d)
        hi=Math.min(hi,(d>0?max:min)/d)
        if(lo>hi)break
      }
    }
    if(lo>hi||tri.getArea()<1e-13)continue
    // Advance to the supporting plane of the expanded triangle. Recompute
    // the closest feature each time, including glancing edge/vertex hits.
    let t=lo
    for(let k=0;k<24&&t<=hi+1e-10;k++){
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
// Room and shell indices are immutable and replaced as a unit. Cache a
// small ring of exact static queries per index for idle and paused cameras.
// Live bodies, hinged leaves and the wrapped cast always run afresh.
type Entry={a:Vector3,b:Vector3,r:number,id:string,hit:ReturnType<typeof contact>}
const queries=new WeakMap<CameraMesh,Entry[]>()
function indexed(mesh:CameraMesh,a:Vector3,b:Vector3,r:number,id:string,hit:ReturnType<typeof contact>){
  let ring=queries.get(mesh)
  if(!ring)queries.set(mesh,ring=[])
  let row=ring.find(e=>e.r===r&&e.id===id&&e.a.equals(a)&&e.b.equals(b))
  if(!row){
    row={a:a.clone(),b:b.clone(),r,id,hit:triangles(mesh,a,b,r,id)}
    if(ring.length>=8)ring.shift()
    ring.push(row)
  }
  const q=row.hit
  if(q.part&&(q.fraction<hit.fraction||q.fraction===hit.fraction&&q.part<hit.part)){
    hit.fraction=q.fraction;hit.part=q.part;hit.normal.copy(q.normal)
  }
}
export function sweep(physics:Physics,room:Room|undefined,a:Vector3,b:Vector3,r:number,plan?:Plan,ignoreSelf=true,vehicle?:string){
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
    {accepts:['solid','actor','thrown','car'],sensors:false,
      test:h=>!(h.owner==='cars'&&h.id===vehicle)&&!(ignoreSelf&&h.id==='player'&&h.owner.startsWith('rig/'))})[0]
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
        indexed(mesh,a,b,r,l.b.ref+':shell:'+index++,hit)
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
        if(mesh)indexed(mesh,from,to,r,root.l.b.ref+':'+layer.level+':'+kind,hit)
      if(before!==hit.part)hit.normal.applyAxisAngle(new Vector3(0,1,0),root.yaw)
    }
  }
  return hit
}
