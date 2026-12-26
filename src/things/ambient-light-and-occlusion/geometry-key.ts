import type {Mesh} from './scene.ts'

// Keep the ordered fields used to invalidate a baked page. Ordinary views
// only compare numbers. Build a replacement key on the first difference,
// and publish it only after the new snapshot has been requested.
export function geometryKey(){
  let current:(number|undefined)[]=[],candidate:typeof current|undefined,index=0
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
    changed(){return candidate!==undefined||index!==current.length},
    commit(){
      if(candidate)current=candidate
      else current.length=index
      candidate=undefined
    },
    clear(){current=[];candidate=undefined;index=0}
  }
}
