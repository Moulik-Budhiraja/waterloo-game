import * as T from 'three'
import type {Lens} from '../../lens.ts'
import type {Atmosphere} from '../../atmosphere.ts'
import type {TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import {illumination,publisher,validate,type NearLens,type Presentation} from './index.ts'
import {disposeHistory,graphicsPass,type History,type Input} from './gpu.ts'

export type Host={lens:Lens,renderer:T.WebGLRenderer,scene:T.Scene,atmosphere:Atmosphere,
  instant:()=>number,flight:()=>boolean}
export const hosts=new WeakMap<object,Host>()
let nextGeneration=0
export function bind(host:Host,lighting?:TimeOfDayLighting){
  const {lens,renderer,scene,atmosphere}=host,legacy=lens.screen
  const histories=new Map<string,History>(),events=publisher()
  let gpu:ReturnType<typeof graphicsPass>|undefined
  let targets:ReturnType<ReturnType<typeof graphicsPass>['allocate']>|undefined
  let seconds=0,closed=false,active=false,busy=false,generation=0,warning='',bypass=false
  let override:((sample:Presentation)=>Input)|undefined

  function forget(id:string){
    const h=histories.get(id)
    if(h)disposeHistory(h)
    histories.delete(id)
    events.forget(id)
  }
  function clear(){
    for(const key of histories.keys())forget(key)
  }
  function select(screen:T.WebGLRenderTarget){
    lens.screen=screen
    const u=lens.grade.uniforms
    u.baseImage.value=screen.texture
    u.zBuffer.value=screen.depthTexture
  }
  function retire(){
    clear()
    targets?.screen.dispose();targets?.bloom.dispose();targets=undefined
    gpu?.dispose();gpu=undefined
    select(legacy)
    legacy.setSize(lens.size.x||1,lens.size.y||1)
  }
  function resize(width:number,height:number){
    if(!active||width<=0||height<=0||targets?.screen.width===width&&targets.screen.height===height)return
    try{
      gpu??=graphicsPass(renderer,lens)
      const prior=targets,next=gpu.allocate(width,height)
      targets=next
      select(next.screen)
      legacy.dispose()
      prior?.screen.dispose();prior?.bloom.dispose()
    }catch(error){
      retire()
      if(!warning){warning=String(error);console.warn('Exposure degraded to legacy:',warning)}
    }
  }
  function history(id:string){
    let h=histories.get(id)
    if(!h){
      if(histories.size>=8)throw RangeError('Too many exposure observers')
      h=gpu!.history();histories.set(id,h)
    }
    return h
  }
  function draw(world:T.Scene,cam:T.PerspectiveCamera,output:T.WebGLRenderTarget|null,
    sample:Presentation={id:'player',seconds,primary:true}){
    // Reflections, detached scenes and aerial layers are not independent
    // presentations. Flight stays with its existing compositor in M1.
    if(!gpu||!targets||!active||busy||world!==scene||host.flight()||bypass)return false
    validate(sample)
    const {id,seconds:time,primary}=sample
    const input=override?.(sample)??{}
    const h=history(id)
    if(h.time!==undefined&&time<h.time)throw RangeError('Exposure time reversed')
    const duplicate=h.time===time
    const air=atmosphere.air,light=illumination(lighting,primary,cam.position,host.instant(),air.flash.value)
    const flash=(input.flash??light.flash)>0
    const old=lens.pass.material,saved=renderer.getRenderTarget(),flares=atmosphere.flares
    const visible=flares.visible,auto=renderer.autoClear,shadow=renderer.shadowMap.autoUpdate
    const viewport=renderer.getViewport(new T.Vector4()),scissor=renderer.getScissor(new T.Vector4()),test=renderer.getScissorTest()
    const epoch=generation
    busy=true
    try{
      renderer.info.reset()
      if(!input.texture){
        flares.visible=false
        try{lens.scenePass(renderer,world,cam)}finally{flares.visible=visible}
      }
      if(!active||epoch!==generation)return true
      gpu.process(h,time,flash,targets.bloom,output,input,duplicate)
      if(!active||epoch!==generation||renderer.getContext().isContextLost())return true
      if(!duplicate){
        const prior=h.read
        h.read=h.write;h.write=prior;h.time=time;h.flash=flash;h.serial++
      }
      events.publish({id,serial:h.serial,generation,width:targets.screen.width,height:targets.screen.height,
        mode:'hdr',lightingRevision:light.revision,lighting:Object.freeze(light)},h.read.texture,primary&&!duplicate)
      return true
    }finally{
      busy=false
      lens.pass.material=old;renderer.autoClear=auto;renderer.shadowMap.autoUpdate=shadow
      renderer.setRenderTarget(saved)
      if(!saved){
        renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(test)
      }
    }
  }
  const api:NearLens={resize,draw,forget,cut(){forget('player')}}
  function resume(){
    if(active||closed)return
    if(lens.exposure)throw Error('Duplicate exposure binding')
    generation=++nextGeneration;warning='';active=true
    lens.exposure=api
    lens.resize(renderer)
  }
  function suspend(){
    if(!active)return
    active=false
    if(lens.exposure===api)lens.exposure=undefined
    override=undefined;bypass=false
    retire()
  }
  return {resume,suspend,service:events.service,
    advance(dt:number){if(active&&dt>0&&Number.isFinite(dt))seconds+=dt},
    stop(){if(!closed){closed=true;suspend();events.stop()}},
    qa:{
      host,histories,clear,get gpu(){return gpu},get targets(){return targets},
      get warning(){return warning},get generation(){return generation},
      setInput(fn?:typeof override){override=fn},
      legacy(value:boolean){
        if(!targets)return
        bypass=value
        if(value){legacy.setSize(lens.size.x,lens.size.y);select(legacy)}
        else{select(targets.screen);legacy.dispose()}
      }
    }}
}
