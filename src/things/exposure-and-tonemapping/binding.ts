import * as T from 'three'
import type {Lens} from '../../lens.ts'
import type {Atmosphere} from '../../atmosphere.ts'
import type {TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import {illumination,publisher,validate,type Flight,type Frame,type NearLens,type Presentation} from './index.ts'
import {graphicsPass,type History,type Input} from './gpu.ts'

export type Host={lens:Lens,renderer:T.WebGLRenderer,scene:T.Scene,atmosphere:Atmosphere,
  instant:()=>number,flight:()=>boolean}
export const hosts=new WeakMap<object,Host>()
let nextGeneration=0
type Target=T.WebGLRenderTarget
type Branch={kind:'preview'|'flight',origin?:History,frame:Frame|null,start:number}
export function bind(host:Host,lighting?:TimeOfDayLighting){
  const {lens,renderer,scene,atmosphere}=host,legacy=lens.screen
  let gpu:ReturnType<typeof graphicsPass>|undefined
  const histories=new Map<string,History>(),events=publisher(()=>gpu?.glare.dispose())
  let targets:ReturnType<ReturnType<typeof graphicsPass>['allocate']>|undefined
  let seconds=0,closed=false,active=false,busy=false,generation=0,warning='',bypass=false
  let override:((sample:Presentation)=>Input)|undefined
  let candidate:Target|undefined,far:Target|undefined,branch:Branch|undefined
  let layer:{mix:number,time:number,signal:AbortSignal}|undefined
  let fault:'allocate'|'float'|undefined

  function forget(id:string){
    const h=histories.get(id)
    if(h&&h.read!==branch?.origin?.read)h.read.dispose()
    histories.delete(id)
    events.forget(id)
  }
  function clear(){
    for(const key of histories.keys())forget(key)
    branch?.origin?.read.dispose();branch=undefined
    candidate?.dispose();candidate=undefined
    far?.dispose();far=undefined;layer=undefined
  }
  function select(screen:Target){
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
  function degraded(error:unknown){
    if(!warning){warning=String(error);console.warn('Exposure degraded to legacy:',warning)}
  }
  let samples=legacy.samples
  function resize(width:number,height:number){
    if(!active||width<=0||height<=0)return
    if(legacy.samples!==lens.samples){
      legacy.dispose()
      legacy.samples=lens.samples
    }
    if(targets?.screen.width===width&&targets.screen.height===height&&samples===lens.samples){
      if(!bypass)select(targets.screen)
      return
    }
    let sheet:Target|undefined
    try{
      if(fault==='float')throw Error('EXT_color_buffer_float')
      gpu??=graphicsPass(renderer,lens)
      if(fault==='allocate')throw Error('Rejected HDR allocation')
      if(far)sheet=gpu.distant(width,height)
      const prior=targets,next=gpu.allocate(width,height)
      samples=lens.samples
      targets=next
      select(next.screen)
      legacy.dispose()
      far?.dispose();far=sheet
      gpu.glare.dispose()
      prior?.screen.dispose();prior?.bloom.dispose()
    }catch(error){
      sheet?.dispose()
      // Do not resize or destroy the last complete set in Lens.resize.
      // Keep its histories available for a later successful substitution.
      select(legacy)
      if(!targets)retire()
      degraded(error)
    }
  }
  function history(id:string){
    let h=histories.get(id)
    if(!h){
      if(histories.size>=8)throw RangeError('Too many exposure observers')
      h={read:gpu!.pixel(),serial:0};histories.set(id,h)
    }
    return h
  }
  function begin(kind:Branch['kind']){
    if(branch)throw Error('Exposure branch already open')
    const origin=histories.get('player')
    branch={kind,origin,frame:events.service.current('player'),start:seconds}
    if(kind==='flight'&&origin)histories.set('player',{...origin})
    return branch
  }
  function finish(ticket:Branch,commit:boolean){
    if(branch!==ticket)return
    const {origin,frame,start}=ticket
    if(commit){
      if(origin&&origin.read!==histories.get('player')?.read)origin.read.dispose()
    }else{
      forget('player')
      seconds=start
      if(origin){
        histories.set('player',origin)
        if(frame){
          const {gpu:_,...metadata}=frame
          events.publish(metadata,origin.read.texture,false)
        }
      }
    }
    branch=undefined
  }
  function preview(on:boolean){
    if(on&&active&&targets&&!branch)begin('preview')
    if(!on&&branch?.kind==='preview')finish(branch,false)
  }
  function travel(camera:T.PerspectiveCamera,signal:AbortSignal):Flight|undefined{
    if(!active||!gpu||!targets||lens.screen!==targets.screen||bypass)return
    signal.throwIfAborted()
    preview(false)
    if(branch)throw Error('Duplicate flight')
    try{far=gpu.distant(lens.size.x,lens.size.y)}
    catch(error){retire();degraded(error);return}
    const ticket=begin('flight')
    return {
      compose(mix,elapsed,near,distant){
        signal.throwIfAborted()
        if(ticket!==branch||!far||lens.screen!==targets?.screen)throw new DOMException('Retired flight','AbortError')
        if(!Number.isFinite(mix)||!Number.isFinite(elapsed)||elapsed<0)throw RangeError('Invalid flight sample')
        if(!lens.size.x||!lens.size.y)return
        layer={mix:T.MathUtils.clamp(mix,0,1),time:ticket.start+elapsed,signal}
        try{
          renderer.info.reset()
          if(layer.mix>0)distant(far)
          if(layer.mix<1)near()
          else draw(scene,camera,null)
          seconds=layer.time
        }finally{layer=undefined}
      },
      finish(arrived){
        if(ticket!==branch)return
        far?.dispose();far=undefined
        finish(ticket,arrived)
      }
    }
  }
  function draw(world:T.Scene,cam:T.PerspectiveCamera,output:Target|null,sample?:Presentation){
    if(!gpu||!targets||lens.screen!==targets.screen||!active||busy||bypass)return false
    // Keep the existing sky, sheet lighting, coatings and visibility scopes,
    // but render their original radiance without a second contact or finish.
    if(layer&&output===far){
      renderer.setRenderTarget(output)
      renderer.render(world,cam)
      return true
    }
    if(world!==scene||!layer&&host.flight())return false
    if(layer||!sample)sample={id:'player',seconds:layer?.time??seconds,primary:true}
    validate(sample)
    const {id,seconds:time,primary}=sample
    const input=override?.(sample)??{}
    // Opening a menu alone must leave current() and the committed pixel
    // readable. Fork only if the preview actually needs its own draw.
    if(id==='player'&&branch?.kind==='preview'&&branch.origin===histories.get(id))histories.delete(id)
    const h=history(id)
    if(h.time!==undefined&&time<h.time)throw RangeError('Exposure time reversed')
    const duplicate=h.time===time,mix=layer?.mix??0
    candidate??=gpu.pixel()
    const air=atmosphere.air,light=illumination(lighting,primary&&!layer,cam.position,host.instant(),air.flash.value)
    const flash=(input.flash??light.flash)>0
    const old=lens.pass.material,saved=renderer.getRenderTarget(),flares=atmosphere.flares
    const visible=flares.visible,auto=renderer.autoClear,shadow=renderer.shadowMap.autoUpdate,needs=renderer.shadowMap.needsUpdate
    const viewport=renderer.getViewport(new T.Vector4()),scissor=renderer.getScissor(new T.Vector4()),test=renderer.getScissorTest()
    const epoch=generation,set=targets,ticket=layer
    const valid=()=>active&&epoch===generation&&set===targets&&histories.get(id)===h&&
      !ticket?.signal.aborted&&!renderer.getContext().isContextLost()
    busy=true
    try{
      if(!layer)renderer.info.reset()
      if(mix<1&&!input.texture){
        flares.visible=false
        try{lens.scenePass(renderer,world,cam)}finally{flares.visible=visible}
      }
      if(!valid())return true
      gpu.process(h,candidate,time,flash,targets.bloom,output,input,duplicate,mix,mix>0?far:undefined,state=>{
        const provider=events.glare()
        if(!valid()||!provider||!lens.grade.uniforms.grade.value)return
        const base=mix===1?far!:set.screen
        const sun=light.sun??air.toSun.value.toArray()
        return gpu!.glare.render(provider,()=>valid()&&events.glare()===provider,state,input.texture??base.texture,
          base.depthTexture!,cam,sun,mix>0&&mix<1?Object.freeze({scene:far!.texture,depth:far!.depthTexture!,weight:mix}):undefined)
      })
      if(!valid())return true
      if(!duplicate){
        // The origin stays immutable until travel commits. The next draw
        // obtains a fresh candidate instead of overwriting that pixel.
        const prior=h.read
        h.read=candidate;candidate=prior===branch?.origin?.read?undefined:prior
        h.time=time;h.flash=flash;h.serial++
      }
      events.publish({id,serial:h.serial,generation,width:targets.screen.width,height:targets.screen.height,
        mode:'hdr',lightingRevision:light.revision,lighting:Object.freeze(light)},h.read.texture,primary&&!duplicate)
      return true
    }finally{
      busy=false
      lens.pass.material=old;renderer.autoClear=auto;renderer.shadowMap.autoUpdate=shadow;renderer.shadowMap.needsUpdate=needs
      renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(test)
      renderer.setRenderTarget(saved)
    }
  }
  let api:NearLens|undefined
  function resume(){
    if(active||closed)return
    if(lens.exposure)throw Error('Duplicate exposure binding')
    generation=++nextGeneration;warning='';active=true
    const epoch=generation
    const live=()=>active&&epoch===generation
    api={
      resize(w,h){if(live())resize(w,h)},
      draw(...args){return live()&&draw(...args)},
      forget(id){if(live())forget(id)},
      travel(camera,signal){if(live())return travel(camera,signal)},
      preview(on){if(live())preview(on)},
      cut(){
        if(!live()||branch?.kind==='flight')return
        preview(false);forget('player')
      }
    }
    lens.exposure=api
    lens.resize(renderer)
  }
  function suspend(){
    if(!active)return
    active=false
    if(lens.exposure===api)lens.exposure=undefined
    override=undefined;bypass=false
    events.reset()
    retire()
  }
  return {resume,suspend,service:events.service,
    advance(dt:number){if(active&&!branch&&dt>0&&Number.isFinite(dt))seconds+=dt},
    stop(){if(!closed){closed=true;suspend();events.stop()}},
    qa:{
      host,histories,clear,get gpu(){return gpu},get targets(){return targets},
      get far(){return far},get seconds(){return seconds},
      get pixels(){return [...new Set([...histories.values()].map(h=>h.read).concat(
        candidate?[candidate]:[],branch?.origin?[branch.origin.read]:[]))]},
      fault(value?:typeof fault){fault=value},
      get warning(){return warning},get generation(){return generation},
      setInput(fn?:typeof override){override=fn},
      legacy(value:boolean,retain=false){
        if(!targets)return
        bypass=value
        if(value){legacy.setSize(lens.size.x,lens.size.y);select(legacy)}
        else{select(targets.screen);if(!retain)legacy.dispose()}
      }
    }}
}
