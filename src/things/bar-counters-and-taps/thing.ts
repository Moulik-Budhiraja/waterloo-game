import {stage} from './qa.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import {plan,prepare,allowed} from './index.ts'
import {hasRun,publish} from './room.ts'

export function setup(ctx:Context){
  const rows=plan(),owner=ctx.get<Furniture>('furniture-asset-contract')
  const rooms=new Map<Room,ReturnType<typeof attach>>()
  function attach(r:Room){
    const controller=new AbortController(),signal=AbortSignal.any([controller.signal,ctx.signal])
    const ready=r.ready
    let remove:(()=>void)|undefined,pending:Promise<void>|undefined,failure='',triangles=0
    function retry(){
      if(remove||signal.aborted)return Promise.resolve()
      return pending??=ready.then(async()=>{
        signal.throwIfAborted()
        const kit=await prepare(rows,signal,0,owner)
        try{
          signal.throwIfAborted()
          remove=publish(r,kit.geometry)
          triangles=kit.triangles
          failure=''
        }catch(e){kit.geometry.dispose();throw e}
      }).catch(e=>{if(!signal.aborted)failure=String(e)}).finally(()=>pending=undefined)
    }
    function release(){
      if(signal.aborted&&!rooms.has(r))return
      controller.abort()
      remove?.();remove=undefined
      rooms.delete(r)
    }
    r.cleanup.push(release)
    r.ready=retry()
    return {retry,release,stats:()=>({published:!!remove,pending:!!pending,failure,triangles,staff:'awaiting handover',stock:0})}
  }
  const rendered=(r:Room)=>{if(hasRun(r)&&!rooms.has(r))rooms.set(r,attach(r))}
  ctx.rooms.rendered.add(rendered)
  for(const r of ctx.rooms.live.values())for(const level of r.layers??[r])rendered(level)
  const service=Object.freeze({plan,prepare,stations:(r:Room)=>rooms.get(r)?.stats().published?rows:[],
    retry:(r:Room)=>rooms.get(r)?.retry(),stats:()=>[...rooms.values()].map(x=>x.stats())})
  const qa=typeof location!=='undefined'&&new URLSearchParams(location.search).has('qa')
  if(qa)Object.assign(globalThis,{barCase:{...service,allowed,stage}})
  ctx.onCleanup(()=>{
    ctx.rooms.rendered.delete(rendered)
    for(const entry of rooms.values())entry.release()
    if(qa)Reflect.deleteProperty(globalThis,'barCase')
  })
  return {service}
}
export default {id:'bar-counters-and-taps',version:1,scope:'world',requires:['furniture-asset-contract'],setup} satisfies Thing
