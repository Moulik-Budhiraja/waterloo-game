import {lean,rung} from './contacts.ts'
import {station,valid,type Stock} from './service.ts'
import {stage} from './qa.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import {plan,prepare,allowed} from './index.ts'
import {hasRun,publish} from './room.ts'

type Provider={released:()=>boolean,stock:Stock,grant:Parameters<typeof station>[1],exchange?:Parameters<typeof station>[2]}
export const accepts=(value:unknown)=>value===null||valid(value as Stock)
export function setup(ctx:Context){
  const rows=plan(),owner=ctx.get<Furniture>('furniture-asset-contract')
  let saved=ctx.saved as Stock|undefined
  let cell:ReturnType<typeof station>|undefined
  let active:Room|undefined
  const rooms=new Map<Room,ReturnType<typeof attach>>()
  function attach(r:Room){
    const controller=new AbortController(),signal=AbortSignal.any([controller.signal,ctx.signal])
    const ready=r.ready
    let paint:Awaited<ReturnType<typeof prepare>>['paint']|undefined
    function supply(provider:Provider){
      if(!remove||active||!provider.released()||!paint)return
      const initial=saved??provider.stock
      if(initial.batch!==provider.stock.batch)return
      const work=station(initial,id=>provider.released()?provider.grant(id):undefined,provider.exchange)
      active=r;cell=work
      paint(work.view())
      return work
    }
    let remove:(()=>void)|undefined,pending:Promise<void>|undefined,failure='',triangles=0
    function retry(){
      if(remove||signal.aborted)return Promise.resolve()
      return pending??=ready.then(async()=>{
        signal.throwIfAborted()
        const kit=await prepare([...rows,{name:"serving",u:4.0945,v:1.689,y:.9829,wear:0}],signal,0,owner)
        try{
          signal.throwIfAborted()
          paint=kit.paint
          if(saved)paint({...saved,watts:72,lift:0,flow:false,lever:0,task:undefined,ms:undefined})
          remove=publish(r,kit.geometry)
          triangles=kit.triangles
          failure=''
        }catch(e){kit.geometry.dispose();throw e}
      }).catch(e=>{if(!signal.aborted)failure=String(e)}).finally(()=>pending=undefined)
    }
    function release(){
      if(signal.aborted&&!rooms.has(r))return
      if(active===r&&cell){
        cell.stop();saved=cell.save();cell.release();active=cell=undefined
        ctx.checkpoint()
      }
      controller.abort()
      remove?.();remove=undefined
      rooms.delete(r)
    }
    r.cleanup.push(release)
    r.ready=retry()
    return {retry,release,supply,draw:()=>{if(active===r&&cell)paint?.(cell.view())},stats:()=>({published:!!remove,pending:!!pending,failure,triangles,staff:active===r?'assigned':'awaiting handover',stock:active===r?cell?.view().line:0})}
  }
  const rendered=(r:Room)=>{if(hasRun(r)&&!rooms.has(r))rooms.set(r,attach(r))}
  ctx.rooms.rendered.add(rendered)
  for(const r of ctx.rooms.live.values())for(const level of r.layers??[r])rendered(level)
  const service=Object.freeze({plan,prepare,lean,supply:(r:Room,p:Provider)=>rooms.get(r)?.supply(p),stations:(r:Room)=>rooms.get(r)?.stats().published?rows:[],
    retry:(r:Room)=>rooms.get(r)?.retry(),stats:()=>[...rooms.values()].map(x=>x.stats())})
  const qa=typeof location!=='undefined'&&new URLSearchParams(location.search).has('qa')
  if(qa)Object.assign(globalThis,{barCase:{...service,allowed,stage,station,rung}})
  ctx.onCleanup(()=>{
    ctx.rooms.rendered.delete(rendered)
    for(const entry of rooms.values())entry.release()
    if(qa)Reflect.deleteProperty(globalThis,'barCase')
  })
  return {service,save:()=>cell?.save()??saved??null,update({dt}:{dt:number}){
    if(!active||!cell)return
    const running=cell.view().task
    if(running)cell.step(dt*1000)
    rooms.get(active)?.draw()
    if(running&&!cell.view().task)ctx.checkpoint()
  }}
}
export default {id:'bar-counters-and-taps',version:1,scope:'world',accepts,requires:['furniture-asset-contract'],setup} satisfies Thing
