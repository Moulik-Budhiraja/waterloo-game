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
    attempts,releases,service,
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
      gates.forEach(fn=>fn());gates.clear()
      service.full=false;service.profile=undefined
      if(locked)game().freeze(false)
      locked=false
    }
  }
}
