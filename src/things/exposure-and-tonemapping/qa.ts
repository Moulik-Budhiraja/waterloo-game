import * as T from 'three'
import {bind} from './binding.ts'
import {Lens} from '../../lens.ts'
import type {Input} from './gpu.ts'
import {validate,type Presentation} from './index.ts'
import type {Crowd} from '../../crowd.ts'
import type {Traffic} from '../../traffic.ts'
import type {Transit} from '../../transit.ts'
import type {Motors} from '../../motors.ts'
import type {YardLife} from '../../yard-life.ts'
import type {neighbours} from '../../neighbours.ts'

type Fixture={cameras:string[],ticks:number[],dim?:{id:string,first:number,last:number,scale:number},freeze?:boolean}
type Pattern={grey:number|null,point?:[number,number,number],flash?:number,manual?:boolean,bloom?:boolean}

// Only installed on loopback recording builds. Reads are explicit and
// follow draw, separate from the harness's pre-draw boundary observation.
export function controls(run:ReturnType<typeof bind>,camera:T.PerspectiveCamera){
  const qa=run.qa,{renderer,lens,scene}=qa.host,gl=renderer.getContext() as WebGL2RenderingContext
  let unpin:(()=>void)|undefined,fixture:Fixture|undefined,synthetic:T.DataTexture|undefined
  let mask:T.WebGLRenderTarget|undefined,coverage:T.ShaderMaterial|undefined,glow:T.WebGLRenderTarget|undefined
  let pixels=new Float32Array(0)
  function clear(){
    unpin?.();unpin=undefined;fixture=undefined
    qa.setInput();qa.legacy(false);qa.clear()
    synthetic?.dispose();synthetic=undefined
    mask?.dispose();mask=undefined;coverage?.dispose();coverage=undefined
    glow?.dispose();glow=undefined;pixels=new Float32Array(0)
  }
  function read(target:T.WebGLRenderTarget){
    const {width,height}=target
    if(pixels.length!==width*height*4)pixels=new Float32Array(width*height*4)
    const before=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)
    const info=renderer.properties.get(target) as {__webglFramebuffer:WebGLFramebuffer}
    try{
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,info.__webglFramebuffer)
      gl.readPixels(0,0,width,height,gl.RGBA,gl.FLOAT,pixels)
    }finally{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,before)}
    return pixels
  }
  function observe(){
    return {phase:'before',generation:qa.generation,mode:qa.targets?.screen===lens.screen?'hdr':'legacy',seconds:qa.seconds,
      views:[...qa.histories].map(([id,h])=>({id,serial:h.serial}))}
  }
  function state(id:string){
    const h=qa.histories.get(id),frame=run.service.current(id)
    if(!h||!frame)throw Error('No committed exposure '+id)
    const {gpu,...data}=frame
    const values=new Float32Array(4)
    renderer.readRenderTargetPixels(h.read,0,0,1,1,values)
    return {...data,values:Array.from(values)}
  }
  function ledger(){
    if(!qa.targets)throw Error(qa.warning)
    const {screen,bloom}=qa.targets
    const all=[screen,bloom,...qa.pixels]
    if(qa.far)all.push(qa.far)
    if(qa.gpu?.glare.layer)all.push(qa.gpu.glare.layer)
    return all.map(t=>({name:t.texture.name,type:t.texture.type,format:t.texture.format,samples:t.samples,
      width:t.width,height:t.height,space:t.texture.colorSpace,depth:!!t.depthTexture}))
  }
  function samples(sheet=false){
    const target=sheet?qa.far!:lens.screen
    const {width:w,height:h}=target,raw=read(target),triples=[]
    for(let j=0;j<18;j++)for(let i=0;i<32;i++){
      const k=4*(Math.floor((j+.5)*h/18)*w+Math.floor((i+.5)*w/32))
      triples.push(raw[k],raw[k+1],raw[k+2])
    }
    return triples
  }
  function display(){
    const {width:w,height:h}=lens.screen,out=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,out)
    return out
  }
  function depth(sheet=false){
    const {width:w,height:h}=lens.screen,old=lens.pass.material,before=renderer.getRenderTarget()
    mask??=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
    mask.setSize(w,h)
    coverage??=new T.ShaderMaterial({vertexShader:lens.grade.vertexShader,uniforms:{depth:{value:null}},
      fragmentShader:'uniform highp sampler2D depth; void main(){gl_FragColor=vec4(vec3(texelFetch(depth,ivec2(gl_FragCoord.xy),0).r<1.?1.:0.),1.);}',
      depthTest:false,depthWrite:false})
    coverage.uniforms.depth.value=(sheet?qa.far!:lens.screen).depthTexture
    const out=new Uint8Array(w*h*4)
    try{
      lens.pass.material=coverage
      renderer.setRenderTarget(mask);renderer.render(lens.pass,lens.camera)
      renderer.readRenderTargetPixels(mask,0,0,w,h,out)
      return out
    }finally{renderer.setRenderTarget(before);lens.pass.material=old}
  }
  function bloom(){
    const {width:w,height:h}=lens.screen
    glow??=new T.WebGLRenderTarget(w,h,{type:T.FloatType,depthBuffer:false})
    glow.setSize(w,h)
    qa.gpu!.inspectGlow(glow)
    return read(glow)
  }
  function prepare(value:unknown,seed:number){
    const f=value as Fixture
    if(!Number.isSafeInteger(seed)||!f||!Array.isArray(f.cameras)||f.cameras.length>8||
      new Set(f.cameras).size!==f.cameras.length||!f.cameras.every(id=>typeof id==='string'&&!!id.trim())||
      !Array.isArray(f.ticks)||!f.ticks.every((t,i)=>Number.isSafeInteger(t)&&t>=0&&(!i||t>f.ticks[i-1])))
      throw RangeError('Invalid take')
    const d=f.dim
    if(d&&(!f.cameras.includes(d.id)||![d.first,d.last,d.scale].every(Number.isFinite)||d.last<d.first||d.scale<0))
      throw RangeError('Invalid scene multiplier')
    clear()
    fixture=structuredClone(f)
    qa.setInput(({id,seconds})=>({scale:d&&d.id===id&&seconds>=d.first/60&&seconds<=d.last/60?d.scale:1}))
    return {seed,...fixture}
  }
  async function ready(name:string){
    if(name!=='ready'||!qa.targets)throw Error('HDR not ready '+qa.warning)
    if(fixture?.freeze&&!unpin){
      const {crowd,traffic,transit,motors,homes,yardLife}= (window as unknown as {walk:{
        crowd:Crowd,traffic:Traffic,transit:Transit,motors:Motors,homes:Awaited<ReturnType<typeof neighbours>>,yardLife:YardLife
      }}).walk
      // The clock, collision meshes, player controller and door solver
      // remain live. Leave the settled instance matrices and poses in place.
      const held=[crowd.tick,traffic.tick,transit.tick,motors.drive,homes.update,yardLife.update] as const
      crowd.tick=traffic.tick=motors.drive=homes.update=yardLife.update=()=>{}
      transit.tick=()=>false
      unpin=()=>{[crowd.tick,traffic.tick,transit.tick,motors.drive,homes.update,yardLife.update]=held}
    }
  }
  function probe(sample:Presentation,pattern:Pattern){
    validate(sample)
    const {grey,point,flash=0,manual,bloom}=pattern
    const {width:w,height:h}=lens.screen
    if((grey!==null&&!Number.isFinite(grey))||!Number.isFinite(flash)||flash<0||
      point&&(!point.every(Number.isFinite)||!Number.isInteger(point[0])||!Number.isInteger(point[1])||
        point[0]<0||point[0]>=w||point[1]<0||point[1]>=h))throw RangeError('Invalid pattern')
    const width=point?w:1,height=point?h:1
    if(!synthetic||synthetic.image.width!==width||synthetic.image.height!==height){
      synthetic?.dispose()
      synthetic=new T.DataTexture(new Float32Array(width*height*4),width,height,T.RGBAFormat,T.FloatType)
    }
    const data=synthetic.image.data as Float32Array
    data.fill(grey??NaN)
    if(point){
      const k=(point[1]*w+point[0])*4
      data.fill(point[2],k,k+4)
    }
    synthetic.needsUpdate=true
    const input:Input={texture:synthetic,flash,manual,bloom}
    qa.setInput(()=>input)
    const old=lens.presentation
    try{
      lens.presentation=sample
      lens.draw(renderer,scene,camera)
      return state(sample.id)
    }finally{lens.presentation=old;qa.setInput()}
  }
  function detached(){
    const copy=new Lens(renderer,lens.mobile,{value:0})
    const legacy=copy.screen
    const isolated=bind({...qa.host,lens:copy})
    const adapter=controls(isolated,camera)
    function dispose(){
      adapter.dispose();isolated.stop()
      legacy.dispose();copy.occlusion.dispose()
      copy.obscurance.dispose();copy.grade.dispose();copy.pass.geometry.dispose()
    }
    return {lens:copy,adapter,instance:isolated,dispose}
  }
  return {prepare,ready,observe,state,samples,ledger,display,depth,bloom,probe,legacy:qa.legacy,
    detached,service:run.service,linear:(sheet=false)=>read(sheet?qa.far!:lens.screen).slice(),
    input:qa.setInput,forget:(id:string)=>lens.exposure?.forget(id),reset:qa.clear,dispose:clear}
}
