import {doorReplay} from '../level-of-detail/entrances.ts'
import {ownRows} from '../level-of-detail/instances.ts'
import * as T from 'three'
import type {Host} from '../exposure-and-tonemapping/binding.ts'
import type {SurfaceStage} from '../surface-weather-layer/shader.ts'
import {surfaceAt} from '../material-library/index.ts'
import {hiddenSolarPane,replayDepth} from '../level-of-detail/occlusion.ts'
import {extendSurface,type surfaces} from './surface.ts'

// Lens renders the distant sheet before the street scene. Remember its
// actual scene by attachment, never by observer ID or an assumed frame rate.
export function presentations({renderer,lens}:Host){
  const frames=new WeakMap<T.Texture,{scene:T.Scene,camera:T.PerspectiveCamera}>()
  const render=renderer.render
  let active=true
  const capture:typeof render=function(scene,camera){
    const target=renderer.getRenderTarget()
    if(active&&target&&(target===lens.screen||target.texture.name==='Exposure/flight')&&
      scene instanceof T.Scene&&camera instanceof T.PerspectiveCamera){
      frames.set(target.texture,{scene,camera})
    }
    return render.call(renderer,scene,camera)
  }
  renderer.render=capture
  return {take(texture:T.Texture){
    const frame=frames.get(texture)
    frames.delete(texture)
    return frame
  },stop(){active=false;if(renderer.render===capture)renderer.render=render}}
}

export function replay({renderer,lens}:Host,stage:SurfaceStage,bindings:ReturnType<typeof surfaces>){
  const batch=new T.Scene()
  batch.matrixWorldAutoUpdate=false
  const empty=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false})
  const trigger=new T.Mesh(lens.pass.geometry,empty)
  trigger.frustumCulled=false
  const idle=trigger.onBeforeRender
  batch.add(trigger)
  const solarDepth={value:null as T.Texture|null},solarLight={value:new T.Vector3()}
  type Variant=ReturnType<typeof make>
  const variants=new Map<T.Material,Variant>()
  // Three refreshes both sides of transparent glass every frame. Only
  // reuse the pure GLSL rewrite, after the owner's hook has run again.
  const sources=new WeakMap<T.Material,{pane:boolean,coated:boolean,aerial:boolean,vertex:string,fragment:string,
    solarVertex:string,solarFragment:string}>()
  function make(m:T.Material,pane:boolean,key:string,coated:boolean){
    const copy=m.clone(),version=m.version,compile=m.onBeforeCompile
    // The replay uses the same mesh and surface attribute as the colour
    // draw. Three's material clone omits the two per-mesh selectors.
    if('fixturesOnly' in m)Object.assign(copy,{fixturesOnly:m.fixturesOnly})
    if('roomFinishes' in m)Object.assign(copy,{roomFinishes:m.roomFinishes})
    const solarOverride={value:new T.Vector4()},solarNormal={value:new T.Vector3()}
    copy.customProgramCacheKey=()=>key
    copy.depthTest=copy.depthWrite=false
    copy.blending=m.transparent?T.CustomBlending:T.NoBlending
    copy.blendSrc=T.OneFactor
    copy.blendDst=T.OneMinusSrcAlphaFactor
    copy.onBeforeCompile=(shader,r)=>{
      compile.call(m,shader,r)
      Object.assign(shader.uniforms,{solarDepth,solarLight,solarOverride,solarNormal})
      const aerial=stage.role(m)==='skyline'
      if(!m.transparent||m.side!==T.DoubleSide||m.forceSinglePass)return extendSurface(shader,pane,coated,aerial)
      const last=sources.get(m),vertex=shader.vertexShader,fragment=shader.fragmentShader
      if(last&&last.pane===pane&&last.coated===coated&&last.aerial===aerial&&
        last.vertex===vertex&&last.fragment===fragment){
        shader.vertexShader=last.solarVertex
        shader.fragmentShader=last.solarFragment
        return
      }
      extendSurface(shader,pane,coated,aerial)
      sources.set(m,{pane,coated,aerial,vertex,fragment,solarVertex:shader.vertexShader,solarFragment:shader.fragmentShader})
    }
    let disposed=false
    function release(){
      if(disposed)return
      disposed=true
      m.removeEventListener('dispose',release)
      if(variants.get(m)?.copy===copy){variants.delete(m);sources.delete(m)}
      copy.dispose()
    }
    m.addEventListener('dispose',release)
    return {copy,version,key,compile,release,solarOverride,solarNormal}
  }
  function draw(scene:T.Scene,camera:T.PerspectiveCamera,depth:T.Texture,light:T.Vector3,
    glass:T.Material[],snow:boolean,target:T.WebGLRenderTarget){
    const list=renderer.renderLists.get(scene,0)
    const count:Record<string,number>={}
    const retired:Variant[]=[]
    const {enabled,autoUpdate,needsUpdate}=renderer.shadowMap
    const auto=renderer.autoClear,colour=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    const before=renderer.getRenderTarget()
    solarDepth.value=depth
    solarLight.value.copy(light).transformDirection(camera.matrixWorldInverse)
    try{
      // Borrow lights without reparenting, moving or updating their shadows.
      scene.traverseVisible(o=>{if(o instanceof T.Light)batch.children.push(o)})
      renderer.shadowMap.autoUpdate=renderer.shadowMap.needsUpdate=false
      renderer.autoClear=false
      renderer.setRenderTarget(target)
      renderer.setClearColor(0,0)
      renderer.clear(true,false,false)
      trigger.onBeforeRender=()=>{
        for(const rows of [bindings.size?list.opaque:doorReplay(scene,camera,list.opaque),list.transmissive,list.transparent]){
          for(const {object,material:m,geometry,group} of rows){
            if(!(object instanceof T.Mesh)||!geometry||object instanceof T.SkinnedMesh)continue
            const role=stage.role(m)
            const override=bindings.read(m,object)
            const pane=glass.includes(m)||role==='window'||surfaceAt({object}).family==='glass'
            const wall=role==='built'||role==='rooms'||role==='skyline'
            if(!override&&!pane&&!wall&&(!snow||!role||role==='ignore'||role==='fabric'))continue
            if(!(m instanceof T.MeshLambertMaterial||m instanceof T.MeshPhongMaterial||
              m instanceof T.MeshStandardMaterial||m instanceof T.MeshBasicMaterial))continue
            const kind=override?'authored':pane?'glass':role??'unknown'
            count[kind]=(count[kind]??0)+1
            // Solid walls write distance even when dry. A transparent pane
            // blends with that distance before the shadow lookup.
            if(pane&&!group&&hiddenSolarPane(renderer,batch,camera,object,geometry,m))continue
            const coated=snow||!!override
            const key=m.customProgramCacheKey()+'-solar-source-'+Number(pane)+'-'+Number(coated)
            let v=variants.get(m)
            if(!v||v.version!==m.version||v.key!==key||v.compile!==m.onBeforeCompile){
              // Three advances a transparent material's version twice when
              // drawing its two sides. Refresh the copy, but let replacement
              // draws acquire all shared programs before releasing the last
              // reference to any of them.
              if(v)retired.push(v)
              v=make(m,pane,key,coated)
              variants.set(m,v)
            }
            v.solarOverride.value.set(override?.snow??-1,override?.glass??0,override?.roughness??0,
              override?1-T.MathUtils.clamp(override.transmission,0,1):m.transparent?m.opacity:1)
            if(override?.normal)v.solarNormal.value.fromArray(override.normal).transformDirection(camera.matrixWorldInverse)
            else v.solarNormal.value.setScalar(0)
            object.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,object.matrixWorld)
            object.normalMatrix.getNormalMatrix(object.modelViewMatrix)
            const restore=ownRows.get(object)?.(camera)
            try{renderer.renderBufferDirect(camera,batch,geometry,v.copy,object,group)}finally{restore?.()}
          }
        }
      }
      replayDepth(renderer,scene,camera,depth,batch,()=>renderer.render(batch,camera))
      return count
    }finally{
      trigger.onBeforeRender=idle
      batch.children.length=1
      solarDepth.value=null
      renderer.autoClear=auto
      Object.assign(renderer.shadowMap,{enabled,autoUpdate,needsUpdate})
      renderer.setClearColor(colour,alpha)
      renderer.setRenderTarget(before)
      for(const v of retired)v.release()
    }
  }
  return {draw,dispose(){for(const v of variants.values())v.release();empty.dispose()}}
}
