import * as T from 'three'
import {sourceVersion} from './clip.ts'
import {referenceDraw} from './reference.ts'

// Only the plant adapter knows which meshes can use the wind depth shader.
export const windCasters=new WeakSet<T.Object3D>()

// Keep the existing walking shadow texture if all inputs to the directional
// depth draw are identical. No hash collisions, second target or references
// to departed meshes. Unsupported draws use Three's normal traversal.
export function walkingDepth(renderer:T.WebGLRenderer,world:T.Scene,eye:T.Camera,sun:T.DirectionalLight){
  const shadow=renderer.shadowMap,render=shadow?.render
  if(!render)return
  const ids=new WeakMap<object,number>()
  let serial=0,valid=false,prior:number[]=[],next:number[]=[]
  function id(o:object|null|undefined){
    if(!o)return 0
    let n=ids.get(o)
    if(!n){n=++serial;ids.set(o,n)}
    return n
  }
  function matrix(m:T.Matrix4){
    for(let i=0;i<16;i++)next.push(m.elements[i])
  }
  function attribute(a:T.BufferAttribute|T.InterleavedBufferAttribute|undefined){
    if(!a){next.push(0);return}
    const data=a instanceof T.InterleavedBufferAttribute?a.data:a
    next.push(id(a),id(data.array),data.version,a.itemSize,a.count,+a.normalized)
  }
  function cutout(tex:T.Texture|null|undefined){
    if(!tex){next.push(0);return true}
    if(tex.isRenderTargetTexture||'isVideoTexture' in tex||'isCanvasTexture' in tex)return false
    if(tex.matrixAutoUpdate)tex.updateMatrix()
    next.push(id(tex),tex.version,tex.source.version,tex.channel,...tex.matrix.elements)
    return tex.channel===0
  }
  function surface(material:T.Material,geometry:T.BufferGeometry){
    const m=material as T.MeshStandardMaterial
    if(m.displacementMap||m.wireframe||m.clipShadows)return false
    // Three derives the depth material from these fields, independent of
    // colour program revisions (lighting may rebind them for each view).
    next.push(id(m),+m.visible,m.shadowSide??m.side,m.alphaTest,+m.alphaToCoverage)
    if(m.alphaTest||m.alphaToCoverage){
      if(!cutout(m.map)||!cutout(m.alphaMap))return false
      attribute(geometry.attributes.uv)
    }
    return true
  }
  function caster(o:T.Mesh){
    const g=o.geometry,m=o.material
    if('isBatchedMesh' in o||o.onBeforeShadow!==T.Mesh.prototype.onBeforeShadow||
      o.onAfterShadow!==T.Mesh.prototype.onAfterShadow)return false
    next.push(id(o),id(g),g.drawRange.start,g.drawRange.count,id(g.index),id(g.index?.array),sourceVersion(g.index)??0)
    if(Array.isArray(m)){
      next.push(g.groups.length)
      for(const group of g.groups){
        const i=group.materialIndex??0
        next.push(group.start,group.count,i)
        if(!m[i]||!surface(m[i],g))return false
      }
    }else{
      next.push(-1)
      if(!surface(m,g))return false
    }
    matrix(o.matrixWorld)
    attribute(g.attributes.position)
    const morph=g.morphAttributes.position
    next.push(morph?.length??0)
    if(morph){
      if(morph.length!==o.morphTargetInfluences?.length)return false
      next.push(+g.morphTargetsRelative)
      for(let i=0;i<morph.length;i++){
        attribute(morph[i]);next.push(o.morphTargetInfluences[i])
      }
    }
    const depth=o.customDepthMaterial
    if(depth){
      if(!windCasters.has(o)||!(depth instanceof T.MeshDepthMaterial)||!g.attributes.plantWind)return false
      const props=renderer.properties.get(depth) as {uniforms?:{plantTime?:{value:number}}}
      const time=props.uniforms?.plantTime?.value
      if(time===undefined||!Number.isFinite(time))return false
      next.push(id(depth),depth.version,id(depth.onBeforeCompile),time)
      attribute(g.attributes.plantWind)
    }else next.push(0)
    if(o instanceof T.InstancedMesh){
      if(o.morphTexture)return false
      next.push(o.count)
      attribute(o.instanceMatrix)
    }
    if(o instanceof T.SkinnedMesh){
      attribute(g.attributes.skinIndex);attribute(g.attributes.skinWeight)
      matrix(o.bindMatrix);matrix(o.bindMatrixInverse)
      const {bones,boneInverses}=o.skeleton
      next.push(bones.length)
      for(let j=0;j<bones.length;j++){
        if(!bones[j]||!boneInverses[j])return false
        matrix(bones[j].matrixWorld);matrix(boneInverses[j])
      }
    }
    return true
  }
  function capture(){
    const light=sun.shadow,map=light.map
    if(!map||!map.texture||!light.autoUpdate||light.needsUpdate||shadow.needsUpdate||
      renderer.xr.isPresenting||renderer.localClippingEnabled||world.overrideMaterial||
      referenceDraw.has(renderer)||shadow.type!==T.PCFSoftShadowMap)return false
    const properties=renderer.properties.get(map) as {__webglFramebuffer?:object}
    if(!properties.__webglFramebuffer)return false
    next.length=0
    next.push(id(map),id(properties.__webglFramebuffer),map.width,map.height,light.mapSize.x,light.mapSize.y)
    light.updateMatrices(sun)
    matrix(light.camera.matrixWorldInverse);matrix(light.camera.projectionMatrix)
    const frustum=light.getFrustum()
    let supported=true
    world.traverseVisible(o=>{
      if(!supported||!o.castShadow||!o.layers.test(eye.layers))return
      if(!(o instanceof T.Mesh)){if(o instanceof T.Line||o instanceof T.Points)supported=false;return}
      if(!o.frustumCulled||frustum.intersectsObject(o))supported=caster(o)
    })
    return supported
  }
  shadow.render=function(lights,scene,camera){
    if(!shadow.enabled||!shadow.autoUpdate&&!shadow.needsUpdate||!lights.includes(sun))
      return render.call(this,lights,scene,camera)
    const ready=valid
    valid=false
    if(scene!==world||camera!==eye||lights.length!==1||!capture())return render.call(this,lights,scene,camera)
    if(ready&&prior.length===next.length&&next.every((v,i)=>v===prior[i])){
      valid=true
      return
    }
    render.call(this,lights,scene,camera)
    const spare=prior;prior=next;next=spare
    valid=true
  }
}
