import {Street,type Sources} from './street.ts'
import {controls} from './qa.ts'
import type {Scene,WebGLRenderer} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {Court} from './court.ts'
const worlds=new WeakMap<Scene,Court>()
// A feature that owns part of the live site joins it here, before the selection.
type Follow=(s:Sources,r:WebGLRenderer)=>void
const followers=new WeakMap<Scene,Set<Follow>>()
export function onPresent(scene:Scene,fn:Follow){
  const set=followers.get(scene)??new Set()
  followers.set(scene,set);set.add(fn)
  return ()=>{set.delete(fn)}
}
export function presentDetail(scene:Scene,s:Sources,r:WebGLRenderer){
  for(const fn of followers.get(scene)??[])fn(s,r)
  worlds.get(scene)?.present(s.site.furniture,r,s)
}
export default {
  id:'level-of-detail',requires:['world-streaming','asset-pipeline'],
  setup(ctx){
    const stream=ctx.get<WorldStreaming>('world-streaming')
    const service=new Court(ctx.camera)
    service.street=new Street(service,ctx)
    worlds.set(ctx.scene,service)
    ctx.onCleanup(()=>{worlds.delete(ctx.scene);service.dispose()})
    ctx.onCleanup(stream.register({id:'level-of-detail',layer:'detail',stage(page,signal){
      signal.throwIfAborted()
      // Court geometry shares the resident site model. No page fetch is needed.
      let live=false
      return {publish(){live=true},rollback(){live=false},dispose(){live=false},
        snapshot:()=>({version:page.version,parts:live?service.snapshot(page.key):[]})}
    }}))
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=controls(service,ctx)
      Object.assign(window,{courtDetail:service,detailQA:qa})
      ctx.onCleanup(()=>{qa.dispose();Reflect.deleteProperty(window,'courtDetail');Reflect.deleteProperty(window,'detailQA')})
      if('__take' in window)ctx.onCleanup(registerCapture('level-of-detail',{
        ...qa,prepare(params,seed){qa.lockWorld(seed);return {params,seed}}
      }))
    }
    return {service,update(frame){service.resources.advance(frame.dt)}}
  }
} satisfies Thing
