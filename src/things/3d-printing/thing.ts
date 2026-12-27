import type {Context,Thing} from '../feature-modules/index.ts'
import type equipment from '../makerspace-equipment/thing.ts'
import type {Crafting} from '../crafting-system/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {models} from './view.ts'
import {motor,orient,sample} from './index.ts'

type Equipment=ReturnType<typeof equipment.setup>['service']
type Notice=Readonly<{station:string,type:string,job?:string,item?:string}>
type Saved={failed:string[]}
const route=JSON.stringify(['cable-clip','print'])
const accepts=(data:unknown):data is Saved=>{
  const list=(data as Saved)?.failed
  return Array.isArray(list)&&list.every(v=>typeof v==='string'&&v.length>0)&&new Set(list).size===list.length
}
async function setup(ctx:Context){
  const stations=ctx.get<Equipment>('makerspace-equipment'),craft=ctx.get<Crafting>('crafting-system')
  const failed=new Set(accepts(ctx.saved)?ctx.saved.failed:[])
  const display=await models(ctx.signal)
  ctx.onCleanup(display.dispose)
  const listeners=new Set<(notice:Notice)=>void>()
  function publish(notice:Notice){
    Object.freeze(notice)
    for(const fn of [...listeners])try{fn(notice)}catch(error){console.warn(error)}
  }
  ctx.onCleanup(stations.bindProcess('3d-printer',{
    revision:1,motor:product=>product==='cable-clip'?motor:undefined,release:display.release,
    run(product){
      const box=craft.result(product)?.def.size
      if(!box||!orient(box,[256,256,256])||[...box].sort((a,b)=>a-b).some((v,i)=>v>[150,300,400][i]))return 0
    },
    motion(frame,parts,view){
      if(!view||ctx.signal.aborted)return
      display.motion(frame as Parameters<typeof display.motion>[0],parts,
        {...view,failed:failed.has(view.id)||view.failed})
    }
  }))
  ctx.onCleanup(craft.subscribe({},e=>{
    if(!e.station)return
    const station=e.station
    if(e.type==='started'&&failed.delete(station))ctx.checkpoint()
    if(e.route!==route)return
    if(e.type==='result'&&e.result?.outcome==='failed'){failed.add(station);ctx.checkpoint()}
    const type=e.type==='started'?'admitted':e.type==='result'?e.result?.item?'delivered':'failed':
      e.type==='paused'||e.type==='resumed'?e.type:undefined
    if(type)publish({type,station,job:e.job,item:e.result?.item})
  }))
  ctx.onCleanup(stations.subscribe(event=>{
    const e=event as {type:string,id:string,output:string}
    if(e.type==='collection'&&craft.product(e.output)?.definition==='cable-clip')publish({type:'collected',station:e.id,item:e.output})
  }))
  const service={
    read(station:string,actor:string){
      const s=stations.read(station,actor)
      if(s?.family!=='3d-printer'||!s.permitted)return
      const job=craft.machines(station)[0]
      if(job&&job.product!=='cable-clip')return
      const output=s.output&&!job?craft.product(s.output):undefined
      const item=output?.definition==='cable-clip'&&output.owner===actor?output:undefined
      const progress=sample(job?.elapsed??(item||failed.has(station)?30.6:0))
      return Object.freeze({station,state:failed.has(station)&&!job?'failed':job?.status??s.status,revision:1,supports:0,
        ...progress,grams:job?progress.grams:0,item:item?.id,grade:item?.grade,quality:item?.quality})
    },
    subscribe(fn:(notice:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}
  }
  ctx.onCleanup(()=>listeners.clear())
  // Use the existing notice line. Never install a second interaction or
  // divert an E press from Crafting while the control is showing progress.
  let last=''
  function update(){
    const p=ctx.player,offer=ctx.controls.arbitration?.service.current().interact
    for(const s of craft.near(p)){
      if(s.family!=='3d-printer')continue
      const ident=space(ctx)
      if(ident.room!==s.place.room||ident.city!==s.place.city||ident.level!==s.place.level)continue
      const key='crafting-system/'+encodeURIComponent(s.id)+'/work'
      const fr=document.documentElement.lang==='fr-CA'
      if(offer?.key===key&&craft.offer('player',s.id)?.route===route){
        if(last!==key)ctx.city.notify(fr?'Attache · PETG 30 g · 0 $ · sans support':'Cable clip · 30 g PETG · $0 · no supports')
        last=key
        return
      }
      const job=craft.machines(s.id)[0]
      if(offer||job?.actor!=='player'||job.product!=='cable-clip'||job.status!=='running')continue
      if(!s.sample?.('player',0)?.open||!clear(ctx.physics,ctx.camera.position,s.point))continue
      const state=sample(job.elapsed,job.total-.6)
      const mark=job.id+'/'+Math.ceil(state.remaining)
      if(mark!==last){
        const text=fr?'Attache · reste estimé':'Cable clip · estimated left'
        ctx.city.notify(text+' '+state.grams+' g / 30 g PETG · '+state.remaining.toFixed(1)+' s · '+state.complete+'/75',last.startsWith(job.id+'/'))
      }
      last=mark
      return
    }
    last=''
  }
  return {service,update,save:()=>({failed:[...failed]})}
}
export default {id:'3d-printing',requires:['makerspace-equipment','crafting-system'],version:1,scope:'world',accepts,setup} satisfies Thing
