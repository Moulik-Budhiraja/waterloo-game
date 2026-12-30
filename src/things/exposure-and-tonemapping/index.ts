import type * as T from 'three'
import type {LightingSample,TimeOfDayLighting} from '../time-of-day-lighting/index.ts'

export type Presentation={id:string,seconds:number,primary:boolean}
export interface Flight {
  compose(mix:number,elapsed:number,near:()=>void,far:(target:T.WebGLRenderTarget)=>void):void
  finish(arrived:boolean):void
}
export interface NearLens {
  travel(camera:T.PerspectiveCamera,signal:AbortSignal):Flight|undefined
  preview(on:boolean):void
  resize(width:number,height:number):void
  draw(scene:T.Scene,camera:T.PerspectiveCamera,output:T.WebGLRenderTarget|null,sample?:Presentation):boolean
  forget(id:string):void
  cut():void
}
export function validate(sample:Presentation){
  if(typeof sample.id!=='string'||!sample.id.trim()||typeof sample.primary!=='boolean'||
    !Number.isFinite(sample.seconds)||sample.seconds<0)throw RangeError('Invalid exposure sample')
}
export function illumination(provider:TimeOfDayLighting|undefined,primary:boolean,eye:T.Vector3Like,instant:number,airFlash:number){
  try{
    const main=provider!.current(),s=primary?main:provider!.at(eye)
    if(s.instant===instant&&s.instant===main.instant&&s.revision===main.revision&&s.environmentRevision===main.environmentRevision&&
      Number.isSafeInteger(s.revision)&&Number.isFinite(s.flash)&&s.flash>=0&&s.flash<=.132&&
      [s.sunRGB,s.skyRGB,s.groundRGB,s.moonRGB,s.sun].every(c=>c.length===3&&c.every(Number.isFinite)))return s
  }catch{/* Use the flash in the rendered scene if the service is unavailable. */}
  return {flash:Number.isFinite(airFlash)?airFlash:0,revision:null,sunRGB:null,skyRGB:null,groundRGB:null,moonRGB:null,sun:null}
}
export type Binding=Readonly<{texture:Readonly<T.Texture>}>
export type Frame=Readonly<{
  id:string,serial:number,generation:number,width:number,height:number,mode:'hdr',
  lightingRevision:number|null,lighting:ReturnType<typeof illumination>,gpu:Binding
}>
export type Glare=(view:Readonly<{
  gpu:Binding,scene:Readonly<T.Texture>,depth:Readonly<T.DepthTexture>,projection:T.Matrix4,view:T.Matrix4,
  // At an endpoint scene/depth are the only layer. During overlap
  // reconstruct the same linear sample as the meter with far.weight.
  far?:Readonly<{scene:Readonly<T.Texture>,depth:Readonly<T.DepthTexture>,weight:number}>,
  sun:LightingSample['sun'],add:(draw:()=>void)=>void
}>)=>void
export type Exposure=Readonly<{
  current(id:string):Frame|null
  subscribe(owner:string,fn:(frame:Frame)=>void):()=>void
  bindGlare(owner:string,draw:Glare):()=>void
}>

export function publisher(releaseGlare=()=>{}){
  const frames=new Map<string,Frame>(),listeners=new Map<string,(f:Frame)=>void>()
  let stopped=false,glare:{owner:string,draw:Glare}|undefined
  function check(){if(stopped)throw new DOMException('Exposure stopped','AbortError')}
  function free(owner:string,fn:unknown){
    check()
    if(typeof owner!=='string'||!owner.trim()||listeners.has(owner)||glare?.owner===owner||typeof fn!=='function')
      throw RangeError('Invalid or duplicate exposure owner')
  }
  const service:Exposure=Object.freeze({
    current(id:string){
      check()
      if(typeof id!=='string'||!id.trim())throw RangeError('Invalid view')
      return frames.get(id)??null
    },
    subscribe(owner:string,fn:(frame:Frame)=>void){
      free(owner,fn)
      const wrapped=(f:Frame)=>fn(f)
      listeners.set(owner,wrapped)
      return ()=>{if(listeners.get(owner)===wrapped)listeners.delete(owner)}
    },
    bindGlare(owner:string,draw:Glare){
      free(owner,draw)
      if(glare)throw RangeError('Glare already bound')
      const entry=glare={owner,draw}
      return ()=>{if(glare===entry){glare=undefined;releaseGlare()}}
    }
  })
  return {
    service,glare:()=>glare?.draw,
    forget(id:string){frames.delete(id)},
    reset(){frames.clear();listeners.clear();glare=undefined;releaseGlare()},
    stop(){stopped=true;this.reset()},
    publish(info:Omit<Frame,'gpu'>,texture:T.Texture,notify:boolean){
      check()
      const gpu=Object.freeze({get texture(){
        check()
        if(frames.get(info.id)!==frame)throw new DOMException('Expired exposure frame','AbortError')
        return texture
      }})
      const frame:Frame=Object.freeze({...info,gpu})
      frames.set(info.id,frame)
      if(notify)for(const [owner,fn] of [...listeners]){
        if(frames.get(info.id)!==frame)break
        if(listeners.get(owner)===fn)try{fn(frame)}catch(e){console.warn('Exposure observer',owner,e)}
      }
    }
  }
}
