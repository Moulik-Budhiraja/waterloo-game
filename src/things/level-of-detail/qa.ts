import {detailFlights} from '../../aerial.ts'
import {aperture,distanceToOpening} from './index.ts'
import {Triangle} from 'three'
import type {Court} from './court.ts'
import type {Context} from '../feature-modules/index.ts'

// Installed only on the loopback QA entry.
export function controls(service:Court,ctx:Context){
  const gates=new Map<string,()=>void>(),failed=new Set<string>()
  const attempts:number[]=[],releases:number[]=[]
  let next:string|undefined
  service.intercept=async generation=>{
    attempts.push(generation)
    const key=next
    next=undefined
    if(!key)return
    if(failed.delete(key))throw Error('Rejected '+key)
    await new Promise<void>(resolve=>gates.set(key,resolve))
  }
  service.released=generation=>releases.push(generation)
  const game=()=> (window as any).walk
  let locked=false
  return {
    attempts,releases,service,stream:ctx.get('world-streaming'),
    flight(observer?:(mix:number,ground:()=>void,restore:()=>void)=>void){
      if(observer)detailFlights.set(ctx.camera,observer)
      else detailFlights.delete(ctx.camera)
    },
    thresholds(){
      const pane=service.street!.entrance!
      const centre=pane[0].clone().lerp(pane[2],.5)
      const normal=new Triangle(pane[0],pane[1],pane[2]).getNormal(centre.clone())
      return [74.01,74,60.01,60].map(z=>{
        const eye=centre.clone().addScaledVector(normal,z)
        return aperture(distanceToOpening(pane,eye))
      })
    },
    gate(key:string){next=key},
    fail(key:string){next=key;failed.add(key)},
    release(key:string){gates.get(key)?.();gates.delete(key)},
    restart(){service.restart()},
    forceProfile(profile?:string){service.profile=profile},
    lockWorld(seed:number){
      if(seed!==37)throw Error('Invalid detail seed')
      game().freeze();locked=true
      service.full=false
    },
    async ready(name:string){
      if(name!=='settled')throw Error('Unknown readiness '+name)
      game().render()
      await service.settled
      await Promise.all([...ctx.rooms.detailRooms].map(l=>ctx.rooms.live.get(l)!.ready))
      // The capture clock stops timers until ready. Compile synchronously
      // and fence the real offscreen lens pass before advancing that clock.
      game().renderer.compile(ctx.scene,ctx.camera)
      game().render()
      const gl=game().renderer.getContext()
      gl.finish()
      if(gl.getError())throw Error('Detail warm draw failed')
      if(!service.furniture?.items.length)throw Error('Missing court')
    },
    target():[number,number,number]{const i=service.furniture!.items[0];return [i.x,i.y,i.z]},
    observe(){
      return {camera:ctx.camera.position.toArray(),selection:JSON.parse(JSON.stringify(service.snapshot())),
        elapsed:ctx.player.elapsed,world:[ctx.player.x,ctx.player.y,ctx.player.z]}
    },
    dispose(){
      detailFlights.delete(ctx.camera)
      gates.forEach(fn=>fn());gates.clear()
      service.full=false;service.profile=undefined
      if(locked)game().freeze(false)
      locked=false
    }
  }
}
