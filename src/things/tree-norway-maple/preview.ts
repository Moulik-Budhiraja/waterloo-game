import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Physics} from '../../physics.ts'
import {sightline,type Woods} from '../../trees.ts'
import {norwayMaple} from './profile.ts'

const x=528.03,z=-518.16

// This adapter runs only through localhost walk. Keep the original grid entry
// and circle so a size change never inserts a second tree or shifts the RNG.
export function maplePreview(woods:Woods,phys:Physics,refresh:()=>void){
  let revision=0,active:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>|undefined
  return async (diameter=61)=>{
    if(!norwayMaple.diameters.includes(diameter))throw Error('Expected a baked maple diameter')
    const trees=woods.grid.at(x,z)?.filter(t=>t.x===x&&t.z===z&&t.type===0)
    const stems=phys.outdoor.grid.at(x,z)?.filter(w=>w.a[0]===x&&w.a[1]===z&&w.b[0]===x&&w.b[1]===z)
    if(trees?.length!==1||stems?.length!==1)throw Error('Missing unique Lester tree')
    const tree=trees[0],stem=stems[0],sample=norwayMaple.sampleTree(diameter)
    const request=++revision
    const {scene}=await new GLTFLoader().loadAsync('/assets/things/tree-norway-maple/broad-'+diameter+'.glb')
    const parts=scene.children as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]
    const material=parts[0].material
    try{
      if(request!==revision)return
      if(parts.find(m=>m.name==='Collision')?.userData.radius!==sample.stem.radius||
        parts.filter(m=>m.name.startsWith('Limb')).length!==sample.limbs)throw Error('Invalid maple')
      const wood=parts.filter(m=>m.name!=='Collision')
      // The nearest footpath edge is 0.448 m along its east-facing normal.
      for(const part of wood){
        const pos=part.geometry.attributes.position
        for(let i=0;i<pos.count;i++){
          const u=pos.getX(i),v=pos.getZ(i),y=pos.getY(i)
          const distance=.878*u-.479*v
          if(distance>.435&&(part.name==='Roots'||(part.name!=='Stem'&&y<2.5))){
            pos.setXYZ(i,u*.435/distance,y,v*.435/distance)
          }
        }
      }
      const mesh=new T.Mesh(mergeGeometries(wood.map(m=>m.geometry)),material)
      mesh.name='Norway maple'
      mesh.position.set(x,tree.y,z)
      mesh.castShadow=mesh.receiveShadow=true
      material.onBeforeCompile=s=>{
        s.uniforms.sitter=woods.sitter
        s.fragmentShader='uniform vec4 sitter;const float slim='+(sample.stem.slender?'1.':'0.')+';\n'+
          s.fragmentShader.replace('#include <alphatest_fragment>',sightline(true))
      }
      material.customProgramCacheKey=()=>'maple-'+sample.stem.slender
      if(active){
        active.removeFromParent()
        active.geometry.dispose()
        active.material.dispose()
      }
      tree.replaced=true
      Object.assign(stem,{r:sample.stem.radius,slender:sample.stem.slender,top:tree.y+sample.height})
      woods.group.add(mesh)
      active=mesh
      refresh()
      return sample
    }finally{
      for(const part of parts)part.geometry.dispose()
      if(material!==active?.material)material.dispose()
    }
  }
}
