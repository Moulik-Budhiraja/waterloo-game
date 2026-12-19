import assert from 'node:assert/strict'
import {MeshLambertMaterial,PerspectiveCamera,Matrix4} from 'three'
import {cleared} from '../src/edge-stones.ts'
import {data,phys,plan} from './world.mjs'
import {Woods} from '../src/trees.ts'

export function checkTrees(inArea,removed,retained){
  const survey=data.trees.filter(([x,z])=>inArea(x,z)).map(([x,z])=>[x,z])
  const northFirst=([x,z],[u,v])=>z-v||x-u
  assert.deepEqual(survey.filter(([x,z])=>cleared(x,z)).sort(northFirst),removed.slice().sort(northFirst))
  const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
  const camera=new PerspectiveCamera(),matrix=new Matrix4()
  for(const [x,z] of [...removed,...retained]){
    const present=retained.some(([u,v])=>x===u&&z===v)
    assert.equal(survey.filter(([u,v])=>u===x&&v===z).length,1,`survey at ${x},${z}`)
    assert.equal(phys.outdoor.blocked(x,plan.floor(x,z)+.1,z,.05,1.7),present,`collision at ${x},${z}`)
    // Centre the near detail pass on each point so distance and view culling cannot hide a tree.
    woods.update(x,z,camera)
    for(const part of ['bark','crown']){
      let count=0
      for(const tier of woods.layers)for(const stand of tier){
        const mesh=stand[part]
        if(!mesh.visible)continue
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,matrix)
          const e=matrix.elements
          if(Math.hypot(e[12]-x,e[14]-z)<.001)count++
        }
      }
      assert.equal(count,Number(present),`${part} at ${x},${z}`)
    }
  }
}
