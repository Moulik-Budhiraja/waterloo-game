import type {Point} from '../sky-and-atmosphere/optics.ts'
import type {Thing} from '../feature-modules/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {bindSkyView,skyQA} from '../sky-and-atmosphere/thing.ts'
import type {TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import type {Ephemeris} from '../sun-moon-ephemeris/index.ts'
import {views} from '../sun-moon-ephemeris/live.ts'
import {lifetime,readMoon,type MoonAndMoonlight,type MoonSample} from './index.ts'
import {controls} from './qa.ts'

export const moonQA=new WeakMap<object,ReturnType<typeof controls>>()
export default {
  id:'moon-and-moonlight',requires:['sun-moon-ephemeris','time-of-day-lighting','sky-and-atmosphere'],
  setup(ctx){
    const {gfx}=ctx,bridge=graphics.get(gfx),view=views.get(ctx.city)
    if(!bridge||!view)return {}
    const orbit=ctx.get<Ephemeris>('sun-moon-ephemeris')
    const lighting=ctx.get<TimeOfDayLighting>('time-of-day-lighting')
    const {air}=gfx,u=air.lunar,life=lifetime(),canvas=bridge.renderer.domElement
    let active=false,replacement=false,sample:MoonSample|undefined,warned=-1
    function guard(){
      if(!active||ctx.signal.aborted)throw new DOMException('Inactive Moon','AbortError')
    }
    const service:MoonAndMoonlight=Object.freeze({
      current(){guard();return readMoon(orbit,lighting.current(),replacement)},
      at(p:Point){guard();return readMoon(orbit,lighting.at(p),replacement)}
    })
    function attach(){
      if(ctx.signal.aborted||active)return
      life.start(valid=>{
        const release=bindSkyView(gfx,(frame,p,clouds)=>{
          if(!valid())return
          u.lunarRadius.value=0
          sample=undefined
          replacement=clouds
          if(!frame)return
          try{
            if(frame.instant!==view!.weather.projection!()||frame.revision!==lighting.current().environmentRevision)
              throw Error('Stale lunar frame')
            const s=readMoon(orbit,{...frame,point:p,environmentRevision:frame.revision,skyGeneration:frame.generation},clouds)
            u.lunarRight.value.fromArray(s.right)
            u.lunarNorth.value.fromArray(s.north)
            u.lunarTint.value.fromArray(s.tint)
            u.lunarRadius.value=Math.sin(s.moonDiameterDeg*Math.PI/360)
            air.reflectionKey+='/moon/'+s.moonDiameterDeg+'/'+s.transmissionSource+'/'+u.lunarOutput.value
            sample=s
          }catch(error){
            if(warned!==frame.revision){warned=frame.revision;console.warn('Moon unavailable',error)}
          }
        })
        active=true
        let unregister:(()=>void)|undefined
        function remove(){
          active=false
          unregister?.()
          moonQA.delete(gfx)
          release()
          sample=undefined
          u.lunarRadius.value=u.lunarOutput.value=0
        }
        try{
          const sky=skyQA(gfx)
          if(sky){
            const qa=controls(ctx,bridge!.renderer,sky,lighting,service,()=>sample,()=>life.generation,valid)
            if('__take' in window)unregister=registerCapture(ctx.id,qa)
            moonQA.set(gfx,qa)
          }
          return remove
        }catch(error){remove();throw error}
      },()=>view!.draw())
    }
    ctx.onCleanup(life.stop)
    attach()
    canvas.addEventListener('webglcontextlost',life.stop)
    canvas.addEventListener('webglcontextrestored',attach)
    ctx.onCleanup(()=>{
      canvas.removeEventListener('webglcontextrestored',attach)
      canvas.removeEventListener('webglcontextlost',life.stop)
    })
    return {service}
  }
} satisfies Thing
