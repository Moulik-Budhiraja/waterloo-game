import {Box3,Group,LOD,Vector3,type BufferGeometry} from 'three'
import {BRICK,PAINT,PLASTER,STONE} from '../../mesh.ts'

// A small landing batch can be in the view frustum several floors away.
// Only cull when the projection of its entire padded bounding box fits
// strictly inside one front-facing opaque rectangle from that same Room.
// Per-corner hits on different surfaces would fail to rule out an opening.
export function occluders(body:BufferGeometry,box:Box3){
  const index=body.index!.array,p=body.getAttribute('position'),surface=body.getAttribute('surface')
  const points:Vector3[]=[]
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])
    for(const z of [box.min.z,box.max.z])points.push(new Vector3(x,y,z))
  const centre=box.getCenter(new Vector3()),offset=new Vector3(),hit=new Vector3()
  const walls:{a:Vector3,u:Vector3,v:Vector3,n:Vector3,w:number,h:number,d:number[]}[]=[]
  for(let k=0;k+5<index.length;k+=3){
    const i=index[k]
    if(index[k+1]!==i+1||index[k+2]!==i+2||index[k+3]!==i||index[k+4]!==i+2||index[k+5]!==i+3)continue
    k+=3
    if(![BRICK,PLASTER,PAINT,STONE].includes(surface.getX(i)))continue
    const a=new Vector3().fromBufferAttribute(p,i)
    const u=new Vector3().fromBufferAttribute(p,i+1).sub(a)
    const v=new Vector3().fromBufferAttribute(p,i+3).sub(a)
    const w=u.length(),h=v.length()
    if(w<.1||h<.1||Math.abs(u.dot(v))>1e-5*w*h)continue
    if(offset.fromBufferAttribute(p,i+2).sub(a).sub(u).sub(v).lengthSq()>1e-10)continue
    u.normalize();v.normalize()
    const n=new Vector3().crossVectors(u,v).normalize()
    const depth=n.dot(offset.subVectors(centre,a))
    if(depth>=0||depth< -5)continue
    if(Math.abs(offset.dot(u)-w/2)>w/2+5||Math.abs(offset.dot(v)-h/2)>h/2+5)continue
    const d=points.map(q=>n.dot(offset.subVectors(q,a)))
    if(d.every(z=>z<-.001))walls.push({a,u,v,n,w,h,d})
  }
  return (eye:Vector3)=>{
    for(const {a,u,v,n,w,h,d} of walls){
      const z=n.dot(offset.subVectors(eye,a))
      if(z<.2)continue
      if(points.every((q,i)=>{
        hit.lerpVectors(eye,q,z/(z-d[i])).sub(a)
        const x=u.dot(hit),y=v.dot(hit)
        return x>.01&&x<w-.01&&y>.01&&y<h-.01
      }))return true
    }
    return false
  }
}

export function landing(group:Group,body:BufferGeometry){
  if(!group.children.length)return
  const box=new Box3().setFromObject(group).expandByScalar(.002)
  const behind=occluders(body,box)
  const gate=new LOD(),batch=new Group(),eye=new Vector3()
  batch.add(...group.children.slice())
  gate.addLevel(batch,0)
  group.add(gate)
  gate.update=camera=>{
    eye.setFromMatrixPosition(camera.matrixWorld)
    gate.worldToLocal(eye)
    batch.visible=!behind(eye)
  }
}
