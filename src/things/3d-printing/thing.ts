import type {Context,Thing} from '../feature-modules/index.ts'
import type {Equipment} from '../makerspace-equipment/thing.ts'
import type {Crafting} from '../crafting-system/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {models} from './view.ts'
import {pickup} from './pickup.ts'
import {targets} from './targets.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {materials,products} from '../crafting-system/catalogue.ts'
import {motor,orient,sample,snap,supported} from './index.ts'

type Notice=Readonly<{station:string,type:string,job?:string,item?:string}>
type Saved={failed:string[]}
const bills=new Map<string,{product:string,feed:string,inserts:boolean,grams:number}>()
for(const p of products)for(const r of p.routes){
  if(!r.needs.some(n=>n.capability==='printing'&&n.level===1))continue
  const inputs=r.slots.map(s=>materials.find(m=>m.properties.form===s.require.form&&m.properties.material===s.require.material)!)
  const feed=inputs.filter(m=>m.id!=='insert-pack')
  bills.set(JSON.stringify([p.id,r.id]),{product:p.id,feed:feed[0].id,inserts:inputs.length>feed.length,grams:feed.reduce((n,m)=>n+m.def.mass,0)})
}
const accepts=(data:unknown):data is Saved=>{
  const list=(data as Saved)?.failed
  return Array.isArray(list)&&list.every(v=>typeof v==='string'&&v.length>0)&&new Set(list).size===list.length
}
async function setup(ctx:Context){
  const stations=ctx.get<Equipment>('makerspace-equipment'),craft=ctx.get<Crafting>('crafting-system')
  const failed=new Set(accepts(ctx.saved)?ctx.saved.failed:[])
  const display=await models(ctx.signal)
  ctx.onCleanup(display.dispose)
  const inv=ctx.get<Inventory>('inventory-and-ownership')
  const stroke=pickup(ctx,craft,inv),samples=targets(ctx,craft,inv)
  const spent=new Map<string,string>()
  // A plan already pins its exact units. Keep the drawing key on the same
  // receipt so a reload can recover the polymer without a second job ledger.
  const clip=JSON.stringify(['cable-clip','print'])
  function bill(drawing?:string,output?:string){
    return bills.get(drawing??(output?craft.product(output)?.history?.route:undefined)??clip)
  }
  const listeners=new Set<(notice:Notice)=>void>()
  function publish(notice:Notice){
    Object.freeze(notice)
    for(const fn of [...listeners])try{fn(notice)}catch(error){console.warn(error)}
  }
  ctx.onCleanup(stations.bindProcess('3d-printer',{
    revision:2,motor:()=>motor,release:display.release,snap,collect:stroke.collect,pickup:stroke.time,
    process({route,units,product}){
      const batch=bills.get(route)
      if(!batch)return
      const stock=units.map(id=>inv.get(id))
      const grams=stock.reduce((g,v)=>g+(v?.def.kind===batch.feed?v.def.mass:0),0)
      if(grams!==batch.grams||batch.inserts!==stock.some(v=>v?.def.kind==='insert-pack'))return {reason:'stock'}
      if(supported.has(product)&&grams+(batch.inserts?20:0)-craft.result(product)!.def.mass<1)return {reason:'support'}
      return {drawing:route}
    },
    run(product){
      const box=craft.result(product)?.def.size
      if(!box||!orient(box,[256,256,256])||[...box].sort((a,b)=>a-b).some((v,i)=>v>[150,300,400][i]))return 0
    },
    motion(frame,parts,view){
      if(!view||ctx.signal.aborted)return
      const batch=bill(view.active?.drawing,view.output)
      display.motion(frame as Parameters<typeof display.motion>[0],parts,
        {...view,...batch,attached:!view.result||stroke.attached(view.id),flex:stroke.flex(view.id),demo:samples.show(view.id),waste:view.result||view.active?undefined:spent.get(view.id),failed:failed.has(view.id)||view.failed})
    }
  }))
  ctx.onCleanup(craft.subscribe({},e=>{
    if(!e.station)return
    const station=e.station
    if(e.type==='started'&&failed.delete(station))ctx.checkpoint()
    if(!e.route||!bills.has(e.route)||craft.station(station)?.family!=='3d-printer')return
    if(e.type==='started')spent.delete(station)
    if(e.type==='result'&&e.result?.outcome==='failed'){failed.add(station);ctx.checkpoint()}
    const type=e.type==='started'?'admitted':e.type==='result'?e.result?.item?'delivered':'failed':
      e.type==='paused'||e.type==='resumed'?e.type:undefined
    if(type)publish({type,station,job:e.job,item:e.result?.item})
  }))
  ctx.onCleanup(stations.subscribe(event=>{
    const e=event as {type:string,id:string,output:string}
    if(e.type==='removal')spent.delete(e.id)
    if(e.type!=='collection')return
    const item=craft.product(e.output)
    if(!item?.history||!bills.has(item.history.route))return
    if(stroke.detaching(e.output)){
      spent.set(e.id,item.definition)
      stations.snap(e.id)
      publish({type:'detached',station:e.id,item:e.output})
    }
    publish({type:'collected',station:e.id,item:e.output})
  }))
  const service={
    read(station:string,actor:string){
      const s=stations.read(station,actor)
      if(s?.family!=='3d-printer'||!s.permitted)return
      const job=craft.machines(station)[0]
      const output=s.output&&!job?craft.product(s.output):undefined
      const item=output?.owner===actor&&output.history&&bills.has(output.history.route)?output:undefined
      const product=job?.product??item?.definition
      const batch=bill(job?.drawing,s.output)
      const size=craft.result(product??batch?.product??'cable-clip')?.def.size
      const progress=sample(job?.elapsed??(item||failed.has(station)?30.6:0),job?job.total-.6:30,batch?.grams,size&&[...size])
      return Object.freeze({station,state:failed.has(station)&&!job?'failed':job?.status??s.status,revision:2,supports:Number(job?supported.has(job.product):!!item&&stroke.attached(station)),flex:stroke.flex(station),
        ...progress,grams:job?progress.grams:0,item:item?.id,grade:item?.grade,quality:item?.quality})
    },
    replaceTarget:samples.replace,
    subscribe(fn:(notice:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}
  }
  ctx.onCleanup(()=>listeners.clear())
  // Keep the quote alongside Crafting’s normal work prompt.
  let last=''
  function update(){
    const p=ctx.player,offer=ctx.controls.arbitration?.service.current().interact
    for(const s of craft.near(p)){
      if(s.family!=='3d-printer')continue
      const ident=space(ctx)
      if(ident.room!==s.place.room||ident.city!==s.place.city||ident.level!==s.place.level)continue
      const key='crafting-system/'+encodeURIComponent(s.id)+'/work'
      const fr=typeof document!=='undefined'&&document.documentElement.lang==='fr-CA'
      if(offer?.key===key){
        const batch=bills.get(craft.offer('player',s.id)?.route??'')
        if(!batch)continue
        const tag=key+batch.product+batch.feed
        const polymer=batch.feed==='pla-bundle'?'PLA':batch.feed==='print-filament'?'PETG':fr?'recyclé':'reclaimed'
        const inserts=batch.inserts?(fr?' + inserts 20 g':' + 20 g inserts'):''
        const count=supported.has(batch.product)?'1 support':fr?'sans support':'no supports'
        if(last!==tag)ctx.city.notify([craft.result(batch.product)?.name,batch.grams+' g '+polymer+inserts,fr?'0 $':'$0',count].join(' · '))
        last=tag
        return
      }
      const job=craft.machines(s.id)[0]
      if(offer||job?.actor!=='player'||job.status!=='running')continue
      if(!s.sample?.('player',0)?.open||!clear(ctx.physics,ctx.camera.position,s.point))continue
      const batch=bill(job.drawing)
      if(!batch)continue
      const state=sample(job.elapsed,job.total-.6,batch.grams,[...craft.result(job.product)!.def.size])
      const mark=job.id+'/'+Math.ceil(state.remaining)
      if(mark!==last){
        const text=craft.result(job.product)!.name+(fr?' · reste estimé':' · estimated left')
        ctx.city.notify(text+' '+state.grams+' g / '+batch.grams+' g · '+state.remaining.toFixed(1)+' s · '+state.complete+'/'+state.total,last.startsWith(job.id+'/'))
      }
      last=mark
      return
    }
    last=''
  }
  let lastSelection='',feed:string|undefined
  function advance(dt:number){
    stroke.advance(dt);samples.advance(dt)
    const selection=inv.selection('player')
    if(selection!==lastSelection){
      lastSelection=selection
      feed=bills.get(craft.product(selection)?.history?.route??'')?.feed
    }
    display.carry(ctx,inv,feed)
  }
  if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&location.search.includes('qa')){
    Object.assign(window,{printingQA:{advance,service,strip:samples.strip}})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'printingQA'))
  }
  return {service,update({dt}:{dt:number}){if(dt>0)advance(dt);update()},save:()=>({failed:[...failed]})}
}
export default {id:'3d-printing',requires:['makerspace-equipment','crafting-system','inventory-and-ownership','interaction-arbitration','player-activity-state'],version:1,scope:'world',accepts,setup} satisfies Thing
