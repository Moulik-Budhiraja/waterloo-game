import {check,freeze,integer} from '../inventory-and-ownership/graph.ts'
import type {Crafting,Known} from '../crafting-system/index.ts'
import {connect as join,type Bridge,type Confirmation,type Plan,type Preview,type Reveal} from './bridge.ts'
import {byId,checkSlots,match,unfit,type Match,type Pins,type Slot,type Unit} from './allocate.ts'
import {judge,type Candidate,type Offer,type Opportunity,type Source} from './offer.ts'
import {checkDefinition} from './properties.ts'
import type {Definition} from './rows.ts'
export type {Definition} from './rows.ts'
export type * from './allocate.ts'
export type * from './bridge.ts'
export type * from './offer.ts'
export type {State} from './condition.ts'
export {write as describe} from './condition.ts'
export type {Bound,Failure,Property,Require} from './properties.ts'
export {sourceTitle,useTitle} from './rows.ts'

export type Found=Readonly<{found:true,definition:Definition}|{found:false,reason:'missing'|'unavailable',id:string,revision:number}>
// Only the slots matter here. The recipe owner says who has learned the route.
export type Route={id:string,known:Known,slots:readonly Slot[]}
export type Uses=Readonly<{outputs:readonly string[],routes:readonly Readonly<{route:string,slots:readonly string[]}>[]}>
export type Batch={revision:number,rows:readonly Definition[]}
type Edition={revision:number,terms:string,list:readonly Definition[],byId:ReadonlyMap<string,Definition>,sources:ReadonlyMap<string,readonly string[]>,uses:ReadonlyMap<string,readonly string[]>}

function edition({revision,rows}:Batch):Edition{
  integer(revision,1);check(rows?.length,'rows')
  const list=freeze(structuredClone([...rows]).sort(byId)),table=new Map<string,Definition>()
  const sources=new Map<string,string[]>(),uses=new Map<string,string[]>()
  const add=(index:Map<string,string[]>,k:string,id:string)=>{const l=index.get(k);if(l)l.push(id);else index.set(k,[id])}
  for(const d of list){
    check(!table.has(d.id),'duplicate '+d.id);checkDefinition(d,revision)
    table.set(d.id,d)
    d.sources.forEach(s=>add(sources,s,d.id));d.uses.forEach(u=>add(uses,u,d.id))
  }
  for(const index of [sources,uses])index.forEach(freeze)
  return {revision,terms:JSON.stringify(list),list,byId:table,sources,uses}
}

export function createMaterials(signal:AbortSignal=new AbortController().signal){
  // Units already in the world keep the edition they were issued under.
  const editions=new Map<number,Edition>()
  let current:Edition|undefined,diagnostic:string|undefined,bridge:Bridge|undefined,reveal:Reveal|undefined
  const live=()=>signal.throwIfAborted()
  function publish(batch:Batch){
    live()
    try{
      const next=edition(batch),old=editions.get(next.revision)
      if(old)check(old.terms===next.terms,'conflict '+next.revision)
      else{
        check(!current||next.revision>current.revision,'old '+next.revision)
        // Crafting takes the whole edition or keeps the one it has.
        bridge?.publish({rows:next.list})
        editions.set(next.revision,next);current=next
      }
      diagnostic=undefined
      return true
    }catch(error){
      diagnostic=(error as Error).message
      console.warn('crafting-materials',diagnostic)
      return false
    }
  }
  // A load that ends after this visit was stopped changes nothing.
  function attach(load:()=>Batch|Promise<Batch>):boolean|Promise<boolean>{
    live()
    const failed=(error:unknown)=>{
      if(!signal.aborted){diagnostic=String((error as Error)?.message??error);console.warn('crafting-materials',diagnostic)}
      return false
    }
    try{
      const batch=load()
      return batch instanceof Promise?batch.then(b=>!signal.aborted&&publish(b),failed):publish(batch)
    }catch(error){return failed(error)}
  }
  const find=(id:string,revision=current?.revision??0)=>editions.get(revision)?.byId.get(id)
  const allocate=(slots:readonly Slot[],units:readonly Unit[],pins?:Pins):Match=>
    current?match(current.list,current.revision,find,slots,units,pins):freeze({status:'unavailable' as const,reason:diagnostic??'loading'})
  // Hands the published edition to crafting and lends it the choice of stock. Without this, routes stay unavailable.
  function connect(crafting:Crafting){
    live();check(!bridge,'duplicate')
    const made=join(crafting,{find,catalogue:()=>current?.revision,match:allocate},()=>reveal)
    try{if(current)made.publish({rows:current.list})}
    catch(error){made.dispose();diagnostic='crafting: '+(error as Error).message;console.warn('crafting-materials',diagnostic);return ()=>{}}
    bridge=made
    return ()=>{if(bridge===made)bridge=undefined;made.dispose()}
  }
  const apart=()=>freeze({status:'unavailable' as const,reason:'crafting'})
  const none:readonly string[]=Object.freeze([])
  const service=Object.freeze({
    status(){live();return freeze({status:current?'ready' as const:'unavailable' as const,revision:current?.revision??0,count:current?.list.length??0,...(diagnostic?{diagnostic}:{})})},
    list():readonly Definition[]{live();return current?.list??Object.freeze([])},
    get(id:string,revision=current?.revision??0):Found{
      live()
      const definition=find(id,revision)
      return definition?freeze({found:true as const,definition}):freeze({found:false as const,reason:current?'missing' as const:'unavailable' as const,id,revision})
    },
    // The kinds of place this stock can come from. Being listed gives nobody a right to take it.
    sources(id:string){live();return current?.byId.get(id)?.sources??none},
    from(source:string){live();return current?.sources.get(source)??none},
    into(output:string){live();return current?.uses.get(output)??none},
    // Suggested outputs, and slots in learned routes this stock fits. One slot is not a whole recipe.
    uses(id:string,routes:readonly Route[]=[]):Uses{
      live()
      const d=current?.byId.get(id)
      if(!d)return freeze({outputs:[],routes:[]})
      return freeze({outputs:d.uses,routes:routes.filter(r=>r.known==='known').flatMap(r=>{
        checkSlots(r.slots)
        const slots=r.slots.filter(s=>!unfit(s,d)).map(s=>s.id)
        return slots.length?[{route:r.id,slots}]:[]
      })})
    },
    match(slots:readonly Slot[],units:readonly Unit[],pins?:Pins):Match{live();return allocate(slots,units,pins)},
    // The same choice for a real crafting route at a real station, from what this actor can reach now.
    preview(actor:string,station:string,route:string,pins?:Pins):Preview{live();return bridge?.preview(actor,station,route,pins)??apart()},
    validate(plan:Plan):Preview{live();return bridge?.validate(plan)??apart()},
    // The only call here that changes anything, and crafting makes the change.
    confirm(plan:Plan,operation:number):Confirmation{live();return bridge?.confirm(plan,operation)??freeze({status:'refused' as const,reason:'crafting'})},
    // Every crafting route with what this actor knows of it, for uses().
    routes(actor:string):readonly Route[]{live();return bridge?.routes(actor)??[]},
    // One piece the source owner says could be here. Nothing is issued, drawn or remembered.
    offer(source:Source,candidate:Candidate,opportunity:Opportunity):Offer{
      live()
      const d=current?.byId.get(candidate?.kind)
      return d?judge(d,source,candidate,opportunity):freeze({status:current?'refused' as const:'unavailable' as const,reason:current?'missing':diagnostic??'loading'})
    },
    // Until somebody keeps track of what people have learned, every kind of source is known.
    registerReveal(fn:Reveal){live();check(!reveal,'duplicate');reveal=fn;return ()=>{if(reveal===fn)reveal=undefined}}
  })
  return {service,publish,attach,connect}
}
export type Materials=ReturnType<typeof createMaterials>['service']
