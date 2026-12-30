import type {Thing} from '../feature-modules/index.ts'
import type {Furniture,Definition,Filter} from '../furniture-asset-contract/index.ts'
import {models,item,catalogue} from './catalogue.ts'
import {layout} from './layout.ts'
import {inspection} from './inspection.ts'
import type {TraversalService} from '../traversal-markup/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import {station,type Site,type Notice} from './station.ts'
import {connect} from './input.ts'
import {prepare} from './display.ts'
import type {Delivery} from './heat.ts'

export default {
 id:'patio-and-outdoor-furniture',scope:'world',
 requires:['furniture-asset-contract','furniture-interactions','material-library','interaction-arbitration','player-activity-state','traversal-markup'],
 setup(ctx){
   const owner=ctx.get<Furniture>('furniture-asset-contract')!
   let pending:Promise<Definition[]>|undefined
   async function load(){
     const rows=await Promise.all(models.flatMap(name=>[0,1].map(async form=>{
       const response=await fetch('/assets/things/'+item+'/'+name+'-'+form+'/manifest.json',{signal:ctx.signal})
       if(!response.ok)throw Error('Missing '+name)
       return response.json()
     })))
     ctx.signal.throwIfAborted()
     const defs=catalogue(rows)
     for(const {asset,data} of defs.values()){
       const r=owner.define(asset,data)
       if(!r.ok)throw Error(JSON.stringify(r.errors))
     }
     return owner.catalogue({family:item})
   }
   const traversal=ctx.get<TraversalService>('traversal-markup')
   const resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
   const activity=ctx.get<PlayerActivity>('player-activity-state')
   const live=new Map<string,{unit:ReturnType<typeof station>,dispose:()=>void,advance:(ms:number)=>void}>()
   const listeners=new Set<(id:string,e:Notice)=>void>()
   ctx.onCleanup(()=>{for(const x of [...live.values()].reverse())x.dispose();listeners.clear()})
   const service={async catalogue(filter:Filter={}){
     await (pending??=load().catch(e=>{pending=undefined;throw e}))
     return owner.catalogue({...filter,family:item})
   },propose:layout,
   async attach(site:Site){
     ctx.signal.throwIfAborted()
     const display=await prepare(site,ctx.signal)
     let unit:ReturnType<typeof station>
     try{ctx.signal.throwIfAborted();unit=station(owner,site,traversal)}catch(e){display.dispose();throw e}
     const {id}=unit
     let input:ReturnType<typeof connect>
     try{
       display.update(unit.state());input=connect(unit,site,resolver,activity,'player');ctx.scene.add(display.root)
     }catch(e){unit.dispose();display.dispose();throw e}
     const off=unit.subscribe(e=>{for(const fn of listeners)fn(id,e)})
     let time=site.now
     function dispose(){if(live.get(id)?.unit!==unit)return;unit.dispose();off();input.dispose();display.dispose();live.delete(id)}
     live.set(id,{unit,dispose,advance(ms){time+=ms;unit.advance(Math.floor(time));display.update(unit.state())}})
     return {id,dispose,leave:input.leave,queue:unit.queue,joint:unit.joint,request:(actor:string,k:string)=>actor!=='player'&&unit.request(actor,k),
       end:(actor:string)=>actor==='player'?input.leave():unit.cancel(actor),place:unit.burner.place,tip:unit.burner.tip,disconnect:unit.burner.loss}
   },
   read(id:string,observer:string){
     const unit=live.get(id)?.unit;if(!unit)return
     const r=owner.read(id,observer);if(!('rights' in r))return
     const {source,grams,...state}=unit.state()
     return Object.freeze({...state,available:r.available,condition:r.condition,rights:r.rights,...r.rights.includes('use')?{source,grams}:{}})
   },
   setSupply(id:string,part:string,receipt:Delivery){return part===(receipt.kind==='gas'?'socket':'bed')&&!!live.get(id)?.unit.burner.supply(receipt)},
   subscribe(fn:(id:string,e:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}
   }
   if(typeof window!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
     const qa=inspection(service.catalogue,ctx.signal,ctx.avatar)
     Object.assign(window,{patioQA:qa})
     ctx.onCleanup(()=>{qa.dispose();Reflect.deleteProperty(window,'patioQA')})
   }
   return {service,update({dt}){if(dt>0)for(const x of live.values())x.advance(dt*1000)}}
 }
} satisfies Thing
