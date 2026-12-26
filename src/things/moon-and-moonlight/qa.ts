import {borrowed} from './views.ts'
import {DataUtils,HalfFloatType,WebGLRenderTarget,type WebGLRenderer} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {skyQA} from '../sky-and-atmosphere/thing.ts'
import type {TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import {face,lifetime,type MoonAndMoonlight,type MoonSample} from './index.ts'

type View={at?:number[],angles?:number[]}
export function controls(ctx:Context,renderer:WebGLRenderer,sky:NonNullable<ReturnType<typeof skyQA>>,
  lighting:TimeOfDayLighting,service:MoonAndMoonlight,last:()=>MoonSample|undefined,generation:()=>number,valid:()=>boolean,enable:(on:boolean)=>void,count:()=>number){
  const {air,sky:dome}=ctx.gfx,u=air.lunar
  function check(){if(!valid())throw new DOMException('Stale Moon','AbortError')}
  function observe(){
    check()
    return {sample:last()??null,generation:generation(),lighting:lighting.current(),uniforms:{
      radius:u.lunarRadius.value,north:u.lunarNorth.value.toArray(),right:u.lunarRight.value.toArray(),
      tint:u.lunarTint.value.toArray(),sun:air.toSun.value.toArray(),moon:air.toMoon.value.toArray(),output:u.lunarOutput.value}}
  }
  // Draw the last bound production dome alone, outside presentation and lens counters.
  function mask(view:View,forced?:ReturnType<typeof face>){
    check()
    if(!last())throw Error('No lunar draw')
    const cam=ctx.camera.clone()
    if(view.at&&view.angles){
      cam.position.fromArray(view.at)
      cam.rotation.set(-view.angles[1],view.angles[0],0,'YXZ')
      Object.assign(cam,{fov:56,near:.052,far:1250,zoom:1})
      cam.updateProjectionMatrix()
    }
    if(forced){
      cam.up.fromArray(forced.north)
      cam.lookAt(cam.position.clone().add({x:forced.moonDirection[0],y:forced.moonDirection[1],z:forced.moonDirection[2]}))
      cam.fov=56;cam.zoom=1;cam.updateProjectionMatrix()
    }
    const w=renderer.domElement.width,h=renderer.domElement.height
    const target=new WebGLRenderTarget(w,h,{type:HalfFloatType,depthBuffer:false})
    const prior=renderer.getRenderTarget(),mode=u.lunarOutput.value
    function pixels(output:number){
      u.lunarOutput.value=output
      renderer.setRenderTarget(target)
      renderer.render(dome,cam)
      const data=new Uint16Array(w*h*4)
      renderer.readRenderTargetPixels(target,0,0,w,h,data)
      return data
    }
    const vectors=[air.toMoon,air.toSun,u.lunarRight,u.lunarNorth,u.lunarTint]
    const saved=vectors.map(v=>v.value.clone()),radius=u.lunarRadius.value,cloud=air.cloudiness.value
    try{
      if(forced){
        const values=[forced.moonDirection,forced.sun,forced.right,forced.north,forced.tint]
        vectors.forEach((v,i)=>v.value.fromArray(values[i]))
        u.lunarTint.value.multiplyScalar(forced.transmission)
        u.lunarRadius.value=Math.sin(forced.moonDiameterDeg*Math.PI/360)
        air.cloudiness.value=0
      }
      const mask=pixels(2),on=pixels(0),off=pixels(1),rows:number[][]=[]
      const f=DataUtils.fromHalfFloat
      for(let i=0;i<w*h;i++){
        const k=i*4
        if(!mask[k]&&on[k]===off[k]&&on[k+1]===off[k+1]&&on[k+2]===off[k+2])continue
        rows.push([i%w,h-1-Math.floor(i/w),64*f(mask[k]),64*f(mask[k+1]),f(mask[k+2]),
          f(on[k])-f(off[k]),f(on[k+1])-f(off[k+1]),f(on[k+2])-f(off[k+2])])
      }
      return {w,h,rows}
    }finally{
      vectors.forEach((v,i)=>v.value.copy(saved[i]))
      u.lunarRadius.value=radius
      air.cloudiness.value=cloud
      u.lunarOutput.value=mode
      renderer.setRenderTarget(prior)
      target.dispose()
    }
  }
  return {
    prepare(params:unknown,seed:number){check();return {params,seed}},
    async ready(name:string){
      check()
      const frame=sky.stats(),s=service.current()
      if(name!=='applied'||frame.revision!==s.revision||frame.instant!==s.instant||frame.generation!==s.generation)
        throw Error('Moon not applied')
    },
    ...borrowed(ctx,renderer,lighting,last,check),
    readers(){check();return count()},
    bind(on:boolean){check();enable(on)},
    batch(points:Parameters<MoonAndMoonlight['at']>[0][]){
      check()
      let notifications=0
      const remove=lighting.subscribe('moon-and-moonlight-view',()=>notifications++)
      try{return {samples:points.map(service.at),notifications}}finally{remove()}
    },
    observe,mask:(view:View)=>mask(view),
    forced(...args:Parameters<typeof face>){check();return mask({},face(...args))},
    pair(mode:'automatic'|'full',enabled:boolean){
      check()
      sky.mode(mode)
      u.lunarOutput.value=enabled?0:1
    },
    probe(...args:Parameters<typeof face>){check();return face(...args)},
    restart(){
      check()
      const life=lifetime(),hooks=new Set<()=>void>()
      let accepted=0
      function install(valid:()=>boolean){
        const fn=()=>{if(valid())accepted++}
        hooks.add(fn)
        return ()=>hooks.delete(fn)
      }
      let failed=false
      try{life.start(install,()=>{throw Error('Injected attach failure')})}catch{failed=true}
      const retained=hooks.size
      life.start(install,()=>{})
      const [stale]=hooks
      life.stop();life.stop()
      life.start(install,()=>{})
      stale()
      const result={failed,retained,live:hooks.size,accepted,sample:service.current()}
      life.stop()
      return result
    }
  }
}
