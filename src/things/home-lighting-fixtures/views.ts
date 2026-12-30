import {InstancedMesh,Matrix4,Mesh,Vector3,BufferGeometry,Float32BufferAttribute,type Scene} from 'three'
import {bind} from '../performance-budget/index.ts'
import {family} from './stock.ts'

// A second travel scene shares the geometry, radiance attributes and materials.
// No new photometric owner or aperture registration is created for a view.
export function views(origin:Scene,parts:Mesh[]){
  const copies=new Map<Scene,{count:number,meshes:Mesh[]}>()
  let closed=false
  function sync(){
    for(const {meshes} of copies.values())meshes.forEach((mesh,i)=>{
      mesh.position.copy(parts[i].position)
      mesh.quaternion.copy(parts[i].quaternion)
      mesh.scale.copy(parts[i].scale)
    })
  }
  return {sync,retain(scene:Scene){
    if(closed||scene===origin)throw Error('Invalid destination')
    let entry=copies.get(scene)
    if(!entry){
      entry={count:0,meshes:parts.map(m=>m.clone(false))}
      copies.set(scene,entry)
      scene.add(...entry.meshes)
    }
    entry.count++
    let released=false
    return ()=>{
      if(released||closed)return
      released=true
      if(!--entry.count){scene.remove(...entry.meshes);copies.delete(scene)}
    }
  },dispose(){
    closed=true
    for(const [scene,{meshes}] of copies)scene.remove(...meshes)
    copies.clear()
  }}
}

// Instance identical, prebatched assemblies only. A different detent, damage
// mask, lamp colour or socket layout needs its own prototype.
export function instances(template:Mesh,offsets:readonly number[][]){
  const batch=new InstancedMesh(template.geometry,template.material,offsets.length)
  const matrix=new Matrix4()
  offsets.forEach(([x,y,z],i)=>batch.setMatrixAt(i,matrix.makeTranslation(x,y,z)))
  bind(family,batch.instanceMatrix,'placements')
  bind(family,batch.geometry,'geometry')
  return batch
}

// Static, axis-aligned rooms viewed through their entire south face. Keep
// triangles straddling a portal plane. Only back faces and triangles fully
// outside one edge can be discarded. Rebuild on changes to eye or pose.
export function portalBatch(template:Mesh,offsets:readonly number[][],eye:Vector3,
  opening:{left:number,right:number,top:number,bottom:number,z:number}){
  const source=template.geometry,index=source.index!,p=source.attributes.position
  const names=Object.keys(source.attributes),buffers=names.map(()=>[] as number[])
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),local=new Vector3(),indices:number[]=[]
  const masks=new Uint8Array(p.count),used=new Int32Array(p.count)
  let count=0
  for(const [x,y,z] of offsets){
    local.set(eye.x-x,eye.y-y,eye.z-z)
    used.fill(-1)
    for(let i=0;i<p.count;i++){
      if(local.z<=opening.z||p.getZ(i)>=opening.z){masks[i]=0;continue}
      const t=(opening.z-p.getZ(i))/(local.z-p.getZ(i))
      const u=p.getX(i)*(1-t)+local.x*t,v=p.getY(i)*(1-t)+local.y*t
      masks[i]=(u<opening.left-.002?1:u>opening.right+.002?2:0)|
        (v<opening.bottom-.002?4:v>opening.top+.002?8:0)
    }
    for(let i=0;i<index.count;i+=3){
      const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2)
      if(masks[j]&masks[k]&masks[l])continue
      a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,k).sub(a);c.fromBufferAttribute(p,l).sub(a)
      // Tiny, edge-on facets can change winding when the rasterizer snaps
      // them to its subpixel grid. Keep a margin proportional to edge length.
      const edge=Math.max(b.lengthSq(),c.lengthSq(),b.distanceToSquared(c))
      const facing=b.cross(c).dot(a.sub(local))
      if(facing>0&&facing*facing>edge*.05**2)continue
      for(let q=i;q<i+3;q++){
        const id=index.getX(q)
        if(used[id]<0){
          used[id]=count++
          for(let h=0;h<names.length;h++){
            const attr=source.attributes[names[h]],out=buffers[h]
            if(attr===p)out.push(p.getX(id)+x,p.getY(id)+y,p.getZ(id)+z)
            else out.push(attr.getX(id),attr.getY(id),attr.getZ(id))
          }
        }
        indices.push(used[id])
      }
    }
  }
  const geometry=new BufferGeometry()
  names.forEach((key,i)=>geometry.setAttribute(key,new Float32BufferAttribute(buffers[i],3)))
  geometry.setIndex(indices)
  bind(family,geometry,'geometry')
  return new Mesh(geometry,template.material)
}
