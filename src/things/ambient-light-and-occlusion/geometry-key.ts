import {InstancedMesh,Matrix4,Sphere} from 'three'
import {appearance,type Mesh} from './scene.ts'

// Keep the ordered fields used to invalidate a baked page. Ordinary views
// only compare numbers. Build a replacement key on the first difference,
// and publish it only after the new snapshot has been requested.
export function geometryKey(){
  let current:(number|undefined)[]=[],candidate:typeof current|undefined,index=0
  const instance=new Matrix4(),world=new Matrix4(),sphere=new Sphere()
  const rows:number[]=[]
  function value(n:number|undefined){
    const prior=current[index]
    if(!candidate&&(index>=current.length||n!==prior&&!Object.is(n,prior)))candidate=current.slice(0,index)
    candidate?.push(n)
    index++
  }
  // Snapshot intersects a box with this transformed bounding sphere.
  // Admit all heights so walking uphill cannot evict a valid contributor.
  function within(mesh:Mesh,x:number,z:number,radius:number){
    sphere.copy(mesh.geometry.boundingSphere!).applyMatrix4(world)
    const dx=Math.max(0,Math.abs(sphere.center.x-x)-radius)
    const dz=Math.max(0,Math.abs(sphere.center.z-z)-radius)
    return dx*dx+dz*dz<=sphere.radius*sphere.radius
  }
  return {
    begin(x:number,z:number,revision:number|undefined){
      candidate=undefined;index=0
      value(x);value(z);value(revision)
    },
    part(mesh:Mesh,door:boolean){
      value(door?1:0)
      value(mesh.id);value(mesh.geometry.id)
      value(mesh.position.x);value(mesh.position.y);value(mesh.position.z);value(mesh.rotation.y)
      const p=mesh.parent
      value(p?.position.x);value(p?.position.y);value(p?.position.z);value(p?.rotation.y)
      value(mesh.geometry.drawRange.start);value(mesh.geometry.drawRange.count);value(appearance(mesh).opacity)
    },
    // Check the narrower footprint only after a change in the streamed
    // scene. A camera turn can replace a distant building's geometry.
    localPart(mesh:Mesh,door:boolean,x:number,z:number,radius:number){
      mesh.updateWorldMatrix(true,false)
      if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere()
      if(mesh instanceof InstancedMesh){
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,instance)
          world.multiplyMatrices(mesh.matrixWorld,instance)
          if(within(mesh,x,z,radius)){this.part(mesh,door);break}
        }
      }else{
        world.copy(mesh.matrixWorld)
        if(within(mesh,x,z,radius))this.part(mesh,door)
      }
    },
    parked(i:number,count:number){value(2);value(i);value(count)},
    // A parked row is eligible over a much smaller distance than the
    // fleet streams. Use the same world sphere as snapshot, conservatively
    // admitting every height. Traffic occupies the tail after count.
    vehicles(mesh:Mesh,count:number,x:number,z:number,radius:number,moving?:ReadonlySet<number>){
      if(!(mesh instanceof InstancedMesh))return
      const material=appearance(mesh)
      if(!material.visible||material.opacity<=0)return
      const g=mesh.geometry
      mesh.updateWorldMatrix(true,false)
      if(!g.boundingSphere)g.computeBoundingSphere()
      rows.length=0
      for(let i=0;i<count;i++){
        if(moving?.has(i))continue
        mesh.getMatrixAt(i,instance)
        world.multiplyMatrices(mesh.matrixWorld,instance)
        if(within(mesh,x,z,radius))rows.push(i)
      }
      if(!rows.length)return
      value(3);value(mesh.id);value(g.id);value(rows.length)
      value(g.drawRange.start);value(g.drawRange.count);value(material.opacity)
      const colour=mesh.instanceColor,data=mesh.instanceMatrix.array
      const base=material.color
      value(base.r);value(base.g);value(base.b)
      for(const n of mesh.matrixWorld.elements)value(n)
      // Keep the same inferred part IDs. Compare the poses and paint by
      // location so a new distance ordering alone cannot starve a bake.
      for(const i of rows)value(i)
      if(rows.length>1)rows.sort((i,j)=>data[16*i+12]-data[16*j+12]||
        data[16*i+14]-data[16*j+14]||data[16*i+13]-data[16*j+13])
      for(const i of rows){
        for(let j=16*i;j<16*i+16;j++)value(data[j])
        value(colour?.getX(i));value(colour?.getY(i));value(colour?.getZ(i))
      }
    },
    changed(){return candidate!==undefined||index!==current.length},
    commit(){
      if(candidate)current=candidate
      else current.length=index
      candidate=undefined
    },
    clear(){current=[];candidate=undefined;index=0}
  }
}
