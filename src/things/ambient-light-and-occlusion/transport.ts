import {Vector3} from 'three'
import type {Atmosphere} from '../sky-and-atmosphere/service.ts'
import type {NightLights} from '../night-light-rendering/index.ts'
import type {LightingSample} from '../time-of-day-lighting/index.ts'
import type {Point,RGB} from './index.ts'
import {reach,type Cast,type Transport} from './probe.ts'

// Keep this path independent of the camera, the secondary cube and the
// display conversion. It also runs on a detached, unloaded observer.
export function transport(origin:Point,s:LightingSample,sky:Atmosphere['service'],lights:NightLights,cast?:Cast):Transport{
  const dir=new Vector3().fromArray(s.activeDirection),beam=s.D?s.sunRGB:s.moonRGB
  const frame=sky.frame({position:origin},origin)
  const rgb=(f:(i:number)=>number):RGB=>[f(0),f(1),f(2)]
  return {
    cast,
    sky(d){
      const value=frame.sampleSky([d.x,d.y,d.z])
      return rgb(i=>value[i]+s.flash*[.65,.76,1][i])
    },
    light(hit,p){
      const {normal:n,colour,code}=hit
      const {I,T}=sky.segment(origin,p)
      const w=(1+n.y)*.5
      const start=p.clone().addScaledVector(n,.002)
      let direct=Math.max(0,n.dot(dir)),min=0
      if(s.incomingRay&&cast)while(direct>0){
        const blocker=cast(start,dir,min,reach)
        if(!blocker)break
        direct*=blocker.transmission
        min=blocker.distance+1e-6
      }
      const local=lights.at(start,n).linearRGB
      const snow=Math.min(1,s.snowDepthM/.05)*Math.max(0,(n.y-.2)/.8)
      const tint=rgb(i=>colour[i]*(1-snow)+[.89,.92,.96][i]*snow)
      const environment=rgb(i=>I[i]+T[i]*tint[i]*(s.skyRGB[i]*w+s.groundRGB[i]*(1-w)+s.flash+beam[i]*direct)/Math.PI)
      const emitter=rgb(i=>T[i]*(tint[i]*local[i]/Math.PI+
        (code===8?1.12*colour[i]:code===175||code===145?s.twilight*colour[i]*[1.16,.96,.65][i]:0)))
      return {environment,emitter}
    }
  }
}
