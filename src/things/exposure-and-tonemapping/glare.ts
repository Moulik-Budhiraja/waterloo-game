import * as T from 'three'
import type {Glare} from './index.ts'

type Target=T.WebGLRenderTarget
type View=Parameters<Glare>[0]

// Only allocate an additive layer for a registered contributor. It is
// deliberately separate from the bright pass and never sampled on error.
export function glarePass(renderer:T.WebGLRenderer,complete:(target:Target)=>void){
  let layer:Target|undefined
  function dispose(){layer?.dispose();layer=undefined}
  function render(provider:Glare,valid:()=>boolean,exposure:T.Texture,scene:T.Texture,depth:T.DepthTexture,
    camera:T.PerspectiveCamera,sun:View['sun'],far?:View['far']){
    const {width,height}=depth.image
    const target=renderer.getRenderTarget(),auto=renderer.autoClear
    const color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    const shadow=renderer.shadowMap.autoUpdate,needs=renderer.shadowMap.needsUpdate
    const viewport=renderer.getViewport(new T.Vector4()),scissor=renderer.getScissor(new T.Vector4()),test=renderer.getScissorTest()
    let open=true,written=false
    function check(){
      if(!open||!valid())throw new DOMException('Expired glare pass','AbortError')
    }
    try{
      provider(Object.freeze({
        gpu:Object.freeze({get texture(){check();return exposure}}),scene,depth,far,sun,
        projection:camera.projectionMatrix.clone(),view:camera.matrixWorldInverse.clone(),
        add(draw:()=>void){
          check()
          if(typeof draw!=='function')throw TypeError('Missing glare draw')
          if(!layer||layer.width!==width||layer.height!==height){
            dispose()
            layer=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,depthBuffer:false,colorSpace:T.LinearSRGBColorSpace})
            layer.texture.name='Exposure/glare'
            complete(layer)
          }
          renderer.setRenderTarget(layer)
          renderer.autoClear=false
          if(!written){
            renderer.setClearColor(0,0)
            renderer.clear(true,false,false)
          }
          draw()
          check()
          written=true
        }
      }))
      return written&&valid()?layer?.texture:undefined
    }catch(error){
      if(layer){
        renderer.setRenderTarget(layer)
        renderer.setClearColor(0,0)
        renderer.clear(true,false,false)
      }
      console.warn('Exposure omitted glare',error)
    }finally{
      open=false
      renderer.setClearColor(color,alpha)
      renderer.autoClear=auto
      renderer.shadowMap.autoUpdate=shadow;renderer.shadowMap.needsUpdate=needs
      renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(test)
      renderer.setRenderTarget(target)
    }
  }
  return {render,dispose,get layer(){return layer}}
}
