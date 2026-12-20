import * as T from 'three'
import {contact,type Lens} from '../../lens.ts'
import {meter,horizontal,display} from './shaders.ts'

type Target=T.WebGLRenderTarget
export type History={read:Target,write:Target,time?:number,flash?:boolean,serial:number}
export type Input={texture?:T.Texture,scale?:number,flash?:number,manual?:boolean,bloom?:boolean}
export function disposeHistory(h:History){h.read.dispose();h.write.dispose()}

export function graphicsPass(renderer:T.WebGLRenderer,lens:Lens){
  const gl=renderer.getContext() as WebGL2RenderingContext
  if(!gl.getExtension('EXT_color_buffer_float'))throw Error('EXT_color_buffer_float')
  const samples=(format:number)=>Array.from<number>(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES))
  const depth=samples(gl.DEPTH_COMPONENT24)
  const count=Math.max(0,...samples(gl.RGBA16F).filter(n=>depth.includes(n)&&n<=(lens.mobile?2:4)))
  const nearest={depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}
  const uniforms={
    ...lens.grade.uniforms,
    baseImage:{value:null as T.Texture|null},zBuffer:{value:null as T.Texture|null},
    sceneScale:{value:1},previous:{value:null as T.Texture|null},fresh:{value:true},
    flash:{value:false},manual:{value:false},seconds:{value:0},occlusion:{value:0},
    stateImage:{value:null as T.Texture|null},bloomImage:{value:null as T.Texture|null},
    bloomEnabled:{value:true},showBloom:{value:false}
  }
  const materials:T.ShaderMaterial[]=[]
  function make(name:string,fragmentShader:string){
    const mat=new T.ShaderMaterial({uniforms,vertexShader:lens.grade.vertexShader,fragmentShader,
      name:'Exposure/'+name,depthTest:false,depthWrite:false,toneMapped:false})
    materials.push(mat)
    return mat
  }
  const measure=make('meter',meter),bright=make('horizontal',horizontal),finish=make('display',display(contact))
  function pass(material:T.ShaderMaterial,target:Target|null){
    renderer.setRenderTarget(target)
    lens.pass.material=material
    renderer.render(lens.pass,lens.camera)
  }
  function complete(target:Target){
    renderer.setRenderTarget(target)
    const check=()=>{if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete '+target.texture.name)}
    check()
    if(target.depthTexture){
      if(!target.resolveDepthBuffer)throw Error('Depth resolve disabled')
      // Three binds the multisample FBO for drawing. Check the separate
      // texture-backed FBO too, including its resolved depth attachment.
      const bound=gl.getParameter(gl.FRAMEBUFFER_BINDING)
      const resolved=renderer.properties.get(target) as {__webglFramebuffer:WebGLFramebuffer}
      try{
        gl.bindFramebuffer(gl.FRAMEBUFFER,resolved.__webglFramebuffer)
        check()
        if(!gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME))
          throw Error('Missing resolved depth')
      }finally{gl.bindFramebuffer(gl.FRAMEBUFFER,bound)}
    }
  }
  function history():History{
    const target=()=>new T.WebGLRenderTarget(1,1,{...nearest,type:T.FloatType})
    const before=renderer.getRenderTarget(),read=target()
    let write:Target|undefined
    try{
      write=target()
      read.texture.name=write.texture.name='Exposure/state'
      complete(read);complete(write)
      return {read,write,serial:0}
    }catch(e){read.dispose();write?.dispose();throw e}
    finally{renderer.setRenderTarget(before)}
  }
  function allocate(width:number,height:number){
    const saved=renderer.getRenderTarget(),old=lens.pass.material
    const screen=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,
      samples:count,depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType)})
    screen.texture.name='Exposure/scene'
    let bloom:Target|undefined,probe:History|undefined
    const handler=renderer.debug.onShaderError
    try{
      bloom=new T.WebGLRenderTarget(width,height,{...nearest,type:T.HalfFloatType})
      bloom.texture.name='Exposure/blur'
      complete(screen)
      // Exercise both resolves offscreen before switching away from a
      // working lens. A shader link error is otherwise only logged by Three.
      renderer.render(new T.Scene(),lens.camera)
      complete(bloom)
      probe=history()
      renderer.debug.onShaderError=(gl,program,vs,fs)=>{
        throw Error(gl.getProgramInfoLog(program)||gl.getShaderInfoLog(fs)||gl.getShaderInfoLog(vs)||'HDR shader')
      }
      uniforms.fresh.value=true
      uniforms.previous.value=probe.read.texture
      uniforms.baseImage.value=screen.texture
      uniforms.zBuffer.value=screen.depthTexture
      pass(measure,probe.write)
      uniforms.stateImage.value=probe.write.texture
      pass(bright,bloom)
      uniforms.bloomImage.value=bloom.texture
      pass(finish,probe.read)
      if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('HDR validation or depth resolve')
      return {screen,bloom}
    }catch(e){screen.dispose();bloom?.dispose();throw e}
    finally{
      renderer.debug.onShaderError=handler
      lens.pass.material=old
      renderer.setRenderTarget(saved)
      if(probe)disposeHistory(probe)
    }
  }
  function process(h:History,time:number,flash:boolean,bloom:Target,output:Target|null,input:Input,duplicate:boolean){
    uniforms.baseImage.value=input.texture??lens.screen.texture
    uniforms.zBuffer.value=lens.screen.depthTexture
    uniforms.occlusion.value=lens.localContacts||input.texture?0:lens.grade.uniforms.occlusion.value
    uniforms.sceneScale.value=input.scale??1
    uniforms.manual.value=!!input.manual
    uniforms.bloomEnabled.value=input.bloom!==false
    uniforms.bloomImage.value=bloom.texture
    if(!duplicate){
      uniforms.fresh.value=h.time===undefined
      uniforms.seconds.value=h.time===undefined||h.flash?0:Math.min(60,time-h.time)
      uniforms.flash.value=flash
      uniforms.previous.value=h.read.texture
      pass(measure,h.write)
    }
    uniforms.stateImage.value=(duplicate?h.read:h.write).texture
    pass(bright,bloom)
    pass(finish,output)
  }
  function inspectGlow(target:Target){
    const before=renderer.getRenderTarget(),old=lens.pass.material
    try{uniforms.showBloom.value=true;pass(finish,target)}
    finally{uniforms.showBloom.value=false;lens.pass.material=old;renderer.setRenderTarget(before)}
  }
  return {allocate,history,process,inspectGlow,dispose(){materials.forEach(m=>m.dispose())}}
}
