import {Float32BufferAttribute,Group,type Mesh,type MeshStandardMaterial} from 'three'
import {stationBatch} from '../furniture-interactions/batch.ts'

// One colour draw for a full parallel set. The ordinary material still
// reflects ambient light when an individual lens loses its emission.
export function emission(faces:Mesh[]){
  const group=new Group()
  group.add(...faces)
  const batch=stationBatch(group)
  batch.update()
  return {...batch,paint:radianceFor(batch,faces)}
}

export function radianceFor(batch:ReturnType<typeof stationBatch>,faces:Mesh[],mask?:(face:Mesh,i:number)=>boolean){
  const {geometry,material}=batch.mesh
  material.roughness=.34
  const radiance=new Float32BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3)
  geometry.setAttribute('radiance',radiance)
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 radiance; varying vec3 vLamp;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvLamp = radiance;')
    shader.fragmentShader='varying vec3 vLamp;\n'+shader.fragmentShader
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += vLamp;')
  }
  return ()=>{
    let offset=0
    for(const face of faces){
      const c=(face.material as MeshStandardMaterial).emissive
      for(let i=0;i<face.geometry.attributes.position.count;i++){
        if(!mask||mask(face,i))radiance.setXYZ(offset,c.r,c.g,c.b)
        offset++
      }
    }
    radiance.needsUpdate=true
  }
}
