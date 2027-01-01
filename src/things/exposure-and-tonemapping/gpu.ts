import {graphicsDetail} from '../../graphics-quality.ts'
import * as T from 'three'
import {contact,edges,type Lens} from '../../lens.ts'
import {glarePass} from './glare.ts'
import {meter,horizontal,display} from './shaders.ts'

type Target=T.WebGLRenderTarget
export type History={read:Target,time?:number,flash?:boolean,serial:number}
export type Input={texture?:T.Texture,scale?:number,flash?:number,manual?:boolean,bloom?:boolean}


export function graphicsPass(renderer:T.WebGLRenderer,lens:Lens){
  const gl=renderer.getContext() as WebGL2RenderingContext
  if(!gl.getExtension('EXT_color_buffer_float'))throw Error('EXT_color_buffer_float')
  const samples=(format:number)=>Array.from<number>(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES))
  const depth=samples(gl.DEPTH_COMPONENT24)
  const counts=samples(gl.RGBA16F).filter(n=>depth.includes(n))
  const nearest={depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}
  const uniforms={
    ...lens.grade.uniforms,
    baseImage:{value:null as T.Texture|null},zBuffer:{value:null as T.Texture|null},
    farImage:{value:null as T.Texture|null},farWeight:{value:0},
    hasGlare:{value:false},glareImage:{value:null as T.Texture|null},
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
  const measure=make('meter',meter),bright=make('horizontal',horizontal),finish=make('display',display(contact,edges))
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
  const glare=glarePass(renderer,complete)
  function distant(width:number,height:number){
    const saved=renderer.getRenderTarget()
    const target=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,
      samples:Math.max(0,...counts.filter(n=>n<=2)),depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType)})
    target.texture.name='Exposure/flight'
    try{complete(target);return target}
    catch(e){target.dispose();throw e}
    finally{renderer.setRenderTarget(saved)}
  }
  // Cameras draw serially. Only the candidate pixel can be shared.
  function pixel(){
    const saved=renderer.getRenderTarget()
    const target=new T.WebGLRenderTarget(1,1,{...nearest,type:T.FloatType})
    target.texture.name='Exposure/state'
    try{complete(target);return target}
    catch(e){target.dispose();throw e}
    finally{renderer.setRenderTarget(saved)}
  }
  function allocate(width:number,height:number){
    const saved=renderer.getRenderTarget(),old=lens.pass.material
    const screen=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,
      samples:Math.max(0,...counts.filter(n=>n<=lens.samples)),depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType)})
    screen.texture.name='Exposure/scene'
    let bloom:Target|undefined,read:Target|undefined,write:Target|undefined
    const handler=renderer.debug.onShaderError
    try{
      bloom=new T.WebGLRenderTarget(width,height,{...nearest,type:T.HalfFloatType})
      bloom.texture.name='Exposure/blur'
      complete(screen)
      // Exercise both resolves offscreen before switching away from a
      // working lens. A shader link error is otherwise only logged by Three.
      renderer.render(new T.Scene(),lens.camera)
      complete(bloom)
      read=pixel();write=pixel()
      renderer.debug.onShaderError=(gl,program,vs,fs)=>{
        throw Error(gl.getProgramInfoLog(program)||gl.getShaderInfoLog(fs)||gl.getShaderInfoLog(vs)||'HDR shader')
      }
      uniforms.farImage.value=uniforms.glareImage.value=null
      uniforms.farWeight.value=0;uniforms.hasGlare.value=false
      uniforms.fresh.value=true
      uniforms.previous.value=read.texture
      uniforms.baseImage.value=screen.texture
      uniforms.zBuffer.value=screen.depthTexture
      pass(measure,write)
      uniforms.stateImage.value=write.texture
      pass(bright,bloom)
      uniforms.bloomImage.value=bloom.texture
      pass(finish,read)
      if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('HDR validation or depth resolve')
      return {screen,bloom}
    }catch(e){screen.dispose();bloom?.dispose();throw e}
    finally{
      renderer.debug.onShaderError=handler
      lens.pass.material=old
      renderer.setRenderTarget(saved)
      read?.dispose();write?.dispose()
    }
  }
  function process(h:History,candidate:Target,time:number,flash:boolean,bloom:Target,output:Target|null,input:Input,duplicate:boolean,
    weight:number,far:Target|undefined,contribute:(state:T.Texture)=>T.Texture|undefined){
    uniforms.farWeight.value=weight
    uniforms.farImage.value=far?.texture??null
    uniforms.hasGlare.value=false
    uniforms.glareImage.value=null
    uniforms.baseImage.value=input.texture??lens.screen.texture
    uniforms.zBuffer.value=lens.screen.depthTexture
    uniforms.occlusion.value=lens.localContacts||input.texture||!graphicsDetail().contacts?0:lens.grade.uniforms.occlusion.value
    uniforms.sceneScale.value=input.scale??1
    uniforms.manual.value=!!input.manual
    uniforms.bloomEnabled.value=input.bloom!==false
    uniforms.bloomImage.value=bloom.texture
    if(!duplicate){
      uniforms.fresh.value=h.time===undefined
      uniforms.seconds.value=h.time===undefined||h.flash?0:Math.min(60,time-h.time)
      uniforms.flash.value=flash
      uniforms.previous.value=h.read.texture
      pass(measure,candidate)
    }
    uniforms.stateImage.value=(duplicate?h.read:candidate).texture
    pass(bright,bloom)
    const extra=contribute(uniforms.stateImage.value)
    uniforms.hasGlare.value=!!extra
    uniforms.glareImage.value=extra??null
    pass(finish,output)
  }
  function inspectGlow(target:Target){
    const before=renderer.getRenderTarget(),old=lens.pass.material
    try{uniforms.showBloom.value=true;pass(finish,target)}
    finally{uniforms.showBloom.value=false;lens.pass.material=old;renderer.setRenderTarget(before)}
  }
  return {allocate,distant,glare,pixel,process,inspectGlow,dispose(){glare.dispose();materials.forEach(m=>m.dispose())}}
}
