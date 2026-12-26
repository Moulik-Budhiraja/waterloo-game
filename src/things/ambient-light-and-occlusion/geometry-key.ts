import {InstancedMesh,Matrix4,Sphere} from 'three'
import type {Mesh} from './scene.ts'

// Keep the ordered fields used to invalidate a baked page. Ordinary views
// only compare numbers. Build a replacement key on the first difference,
// and publish it only after the new snapshot has been requested.
export function geometryKey(){
  let current:(number|undefined)[]=[],candidate:typeof current|undefined,index=0
  const instance=new Matrix4(),world=new Matrix4(),sphere=new Sphere()
  function value(n:number|undefined){
    const prior=current[index]
    if(!candidate&&(index>=current.length||n!==prior&&!Object.is(n,prior)))candidate=current.slice(0,index)
    candidate?.push(n)
    index++
  }
  return {
    begin(x:number,z:number,revision:number|undefined){
      candidate=undefined;index=0
      value(x);value(z);value(revision)
    },
    part(mesh:Mesh,door:boolean){
      value(door?1:0)
      value(mesh.geometry.id);value(mesh.position.x);value(mesh.parent?.rotation.y);value(mesh.geometry.drawRange.count)
      if(door){
        value(mesh.parent?.position.x);value(mesh.parent?.position.z);value(mesh.material.opacity)
      }
    },
    parked(i:number,count:number){value(2);value(i);value(count)},
    // A parked row is eligible over a much smaller distance than the
    // fleet streams. Use the same world sphere as snapshot, conservatively
    // admitting every height. Traffic occupies the tail after count.
    vehicles(mesh:Mesh,count:number,x:number,z:number,radius:number){
      if(!(mesh instanceof InstancedMesh)||!mesh.material.visible||mesh.material.opacity<=0)return
      const g=mesh.geometry
      mesh.updateWorldMatrix(true,false)
      if(!g.boundingSphere)g.computeBoundingSphere()
      const colour=mesh.instanceColor
      for(let i=0;i<count;i++){
        mesh.getMatrixAt(i,instance)
        world.multiplyMatrices(mesh.matrixWorld,instance)
        sphere.copy(g.boundingSphere!).applyMatrix4(world)
        const dx=Math.max(0,Math.abs(sphere.center.x-x)-radius)
        const dz=Math.max(0,Math.abs(sphere.center.z-z)-radius)
        if(dx*dx+dz*dz>sphere.radius*sphere.radius)continue
        value(3);value(mesh.id);value(g.id);value(i)
        value(g.drawRange.start);value(g.drawRange.count);value(mesh.material.opacity)
        for(let j=0;j<16;j++)value(world.elements[j])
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
