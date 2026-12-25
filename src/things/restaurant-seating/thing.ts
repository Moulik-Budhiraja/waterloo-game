import {groups} from './groups.ts'
import {directory,type Evidence} from './directory.ts'
import {programme,guided,uptown} from './programme.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import {handling} from './handling.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Furniture,Filter} from '../furniture-asset-contract/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import {register,layout} from './catalogue.ts'
import {plan,attach,placementLoader,contactsFit,type Binding} from './placement.ts'
import {serviceBook,accepts,type Saved} from './service.ts'
import {fitSurvey,stations} from './survey.ts'
import {pairTrial} from './trial.ts'
import {inspection} from './inspection.ts'

export default {id:'restaurant-seating',scope:'world',version:1,accepts,requires:['furniture-asset-contract','furniture-interactions','inventory-and-ownership'],
  setup(ctx){
    const api=ctx.get<Furniture>('furniture-asset-contract')
    const interactions=ctx.get<ReturnType<typeof setup>>('furniture-interactions')
    let entries:ReturnType<typeof register>|undefined
    function definitions(){ctx.signal.throwIfAborted();return entries??=register(api)}
    const {save,...operations}=serviceBook(ctx.saved as Saved|undefined,ctx.checkpoint,ctx.signal)
    // Join surveyed places to the active room's own points. Never bind a
    // second chair or create inventory for an existing patron's dishes.
    function dining(){
      const r=ctx.rooms.active
      if(!r||r.level!==1||![39606059,39606026].includes(r.l.b.id))return []
      const points=[...new Set([...r.activity.points.cells.values()].flat())].filter(q=>q.seat!==undefined)
      return freeze(fitSurvey(r.l.b.id,stations(points,r)).map(group=>({...group,places:group.places.map(p=>{
        const [x,z]=r.world(p.x,p.z)
        const q=points.find(t=>Math.hypot(t.x-x,t.z-z)<.001)
        const state=q&&interactions.read(q)
        return {...p,occupied:p.occupied||!!(state&&'occupants' in state&&state.occupants.length),
          available:!!q&&interactions.offers(q),surface:operations.surface(p.key)}
      })})))
    }
    const index=directory(),facts=new Map<string,Evidence>()
    const aliasesByOwner=new WeakMap<object,Map<string,string>>()
    let last:typeof ctx.rooms.active|undefined,dirty=true
    const invalidate=()=>{dirty=true}
    ctx.onCleanup(interactions.subscribe(invalidate))
    ctx.onCleanup(operations.onService(invalidate))
    ctx.onCleanup(index.stop)
    function tables(){
      const room=ctx.rooms.active
      const owner=room??ctx.physics.streetActivity
      if(!owner)return []
      // Preserve the existing service record keys in the three M2 surveys.
      const id=room?.l.b.id??0
      if(room&&(room.level!==1||![39606059,39606026].includes(id)))return groups(owner,interactions,operations.surface)
      const aliases=aliasesByOwner.get(owner)??new Map<string,string>()
      const at=(x:number,z:number)=>Math.round(x*1000)+'/'+Math.round(z*1000)
      const points=(room?.activity??ctx.physics.streetActivity)?.points
      if(points&&!aliasesByOwner.has(owner))try{
        const survey=fitSurvey(id,stations([...points.cells.values()].flat(),room??undefined))
        for(const g of survey)for(const p of g.places){
          const [x,z]=room?room.world(p.x,p.z):[p.x,p.z]
          aliases.set(at(x,z),p.key)
        }
        aliasesByOwner.set(owner,aliases)
      }catch{
        // A partially streamed survey cannot take over a saved place.
        return groups(owner,interactions)
      }
      return groups(owner,interactions,operations.surface,(x,z)=>aliases.get(at(x,z)))
    }
    function update(){
      if(!dirty&&last===ctx.rooms.active)return
      last=ctx.rooms.active
      dirty=false
      index.replace(tables(),facts)
    }
    function audit(city:'Waterloo'|'Kitchener'){
      const active=city==='Waterloo'?tables():[]
      const places=active.flatMap(t=>t.places)
      return freeze({city,scope:'active',groups:active,occupied:places.filter(p=>p.occupied).length,
        available:places.filter(p=>p.available).length,missing:city==='Kitchener'?['layouts']:['staff','stock']})
    }
    const service={...operations,dining,tables,audit,programme,guided,uptown,
      bindEvidence(key:string,value:Evidence){
        ctx.signal.throwIfAborted()
        if(facts.has(key))throw Error('Duplicate table evidence')
        const record=freeze(structuredClone(value))
        facts.set(key,record);invalidate()
        return ()=>{if(facts.get(key)===record){facts.delete(key);invalidate()}}
      },
      consumer:index.read,onTable:index.on,deal:index.deal,...handling(api,ctx.get('inventory-and-ownership')),
      catalogue(filter:Filter={}){definitions();return api.catalogue({...filter,family:ctx.id})},
      loader:()=>placementLoader(api,ctx.signal),layout,fitSurvey,contactsFit,plan:plan.bind(null,api),
      attach:(bindings:Binding[],signal:AbortSignal)=>attach(api,bindings,AbortSignal.any([ctx.signal,signal])),
      read:api.read,places:api.points,on:api.subscribe,
      stats:()=>({definitions:entries?.size??0,adopted:index.size()})
    }
    if(typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=inspection(ctx,definitions,interactions)
      Object.assign(window,{seatCase:{...qa,dining,tables,audit,pairTrial:pairTrial.bind(null,ctx,interactions)}})
      ctx.onCleanup(()=>{qa.dispose();Reflect.deleteProperty(window,'seatCase')})
    }
    return {service,save,update}
  }
} satisfies Thing
