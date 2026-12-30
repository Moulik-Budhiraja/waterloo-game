import {freeze,key,type View} from '../inventory-and-ownership/graph.ts'
import type {Crafting,Eligible,Material,Plan as Work,Requirement,Status,Steward} from '../crafting-system/index.ts'
import {assign,barred,type Match,type Piece,type Pins,type Slot,type Unit} from './allocate.ts'
import {read} from './condition.ts'
import type {Batch,Route} from './index.ts'
import type {Definition} from './rows.ts'

export type Plan=Readonly<{actor:string,station:string,route:string,catalogue:number,requirement:number,units:readonly Readonly<{slot:string,id:string,revision:number}>[],
  grams:number,cents:number,work:Work}>
type Allocation=Extract<Match,{chosen:unknown}>
export type Preview=Readonly<{status:'invalid'|'unavailable'|'stale',reason:string}>|(Allocation&{status:'incomplete'})|(Allocation&{status:'complete',plan:Plan})
export type Confirmation=Readonly<{status:'started'|'duplicate'|'stale'|'refused',job?:Status,reason?:string}>
// Whether this person has learned that such a place holds stock.
export type Reveal=(actor:string,source:string)=>boolean
type Shelf={catalogue:()=>number|undefined,find:(kind:string,catalogue?:number)=>Definition|undefined,match:(slots:readonly Slot[],units:readonly Unit[],pins?:Pins)=>Match}

const owner='crafting-materials'
// Crafting's own form of a definition. Its sound means in good condition, which holds
// for every unit the steward below lets through.
const stocked=({id,name,rarity,sources,def,properties}:Definition):Material=>
  ({id,name,rarity,sources:[...sources],def:{...def},properties:{...properties,sound:true} as Material['properties']})
function slots(r:Requirement):Slot[]{
  return r.slots.map(({require:{sound,...rest},...slot})=>({...slot,require:{...rest,...(sound===false?{sound}:Object.keys(rest).length?{}:{mass_g:{min:1}})}}))
}

export function connect(crafting:Crafting,shelf:Shelf,reveal:()=>Reveal|undefined){
  let edition=0,remove=()=>{}
  // A unit keeps the meaning it was issued with. One whose definition has since changed fits nothing here.
  function known(v:View){
    const line=read(v.def.condition),d=line&&shelf.find(v.def.kind,line.catalogue),now=shelf.find(v.def.kind)
    return line&&d&&now&&JSON.stringify([d.properties,d.def])===JSON.stringify([now.properties,now.def])?{d,line}:undefined
  }
  const unit=({unit:v,right}:Eligible):Unit|undefined=>{
    const k=known(v)
    return k&&{id:v.id,revision:v.revision,kind:v.def.kind,catalogue:k.line.catalogue,
      condition:{...k.line.state,available:true,reserved:false,permitted:right!=='none',...(right==='taken'?{taken:true}:{})}}
  }
  const steward:Steward={
    refuse(v){
      if(!shelf.find(v.def.kind))return
      const k=known(v)
      return k?barred({condition:{...k.line.state,available:true,reserved:false,permitted:true}},k.d)??(k.line.state.contaminated?'contaminated':undefined):'unresolved'
    },
    // The bench in front of the player follows the same order of choice as a preview here.
    pick(options,pins,at){
      const ids=[...new Set(options.flat())].sort(),pieces:Piece[]=[]
      if(!ids.length)return
      for(const id of ids){
        const {unit:v,right}=at(id),d=shelf.find(v.def.kind)
        if(!d)return
        pieces.push({d,taken:right==='taken',slots:options.flatMap((list,i)=>list.includes(id)?[i]:[])})
      }
      const fixed=new Map<number,number>()
      for(const [slot,id] of pins.entries())if(id!==undefined){
        const i=ids.indexOf(id)
        if(i<0||!pieces[i].slots.includes(slot)||fixed.has(i))return
        fixed.set(i,slot)
      }
      const chosen=assign(pieces,options.map(()=>1),fixed)
      return options.map((_,slot)=>ids[chosen.indexOf(slot)])
    }
  }
  const release=crafting.registerSteward(steward)
  function preview(actor:string,station:string,route:string,pins?:Pins):Preview{
    const no=(reason:string)=>freeze({status:'unavailable' as const,reason})
    const r=crafting.requirement(actor,route),stock=r&&crafting.eligible(actor,station)
    if(!r)return no('route')
    if(r.known!=='known')return no('unknown')
    if(!stock)return no('station')
    const found=shelf.match(slots(r),stock.flatMap(s=>unit(s)??[]),pins),seen=reveal()
    if(!('chosen' in found))return found
    const {status,...rest}=found
    if(status==='incomplete')return freeze({...rest,status,missing:seen?found.missing.map(m=>({...m,options:m.options.map(o=>({...o,sources:o.sources.filter(s=>seen(actor,s))}))})):found.missing})
    const work=crafting.preview(actor,station,route,Object.fromEntries(found.chosen.map(c=>[c.slot,c.id])))
    if(!work.plan)return no(work.reason!)
    return freeze({...rest,status,plan:{actor,station,route,catalogue:found.catalogue,requirement:r.revision,
      units:found.chosen.map(({slot,id,revision})=>({slot,id,revision})),grams:found.grams,cents:found.cents,work:work.plan}})
  }
  // Works the same pieces out again. Another piece never takes the place of one that changed.
  function validate(plan:Plan):Preview{
    const now=preview(plan.actor,plan.station,plan.route,Object.fromEntries(plan.units.map(u=>[u.slot,u.id])))
    if(now.status!=='complete')return freeze({status:'stale' as const,reason:now.status==='unavailable'?now.reason:'stock'})
    return JSON.stringify(now.plan)===JSON.stringify(plan)?now:freeze({status:'stale' as const,reason:'changed'})
  }
  return {
    publish({rows}:Pick<Batch,'rows'>){remove=crafting.registerMaterials(owner,edition+1,rows.map(stocked));edition++},
    preview,validate,
    // One operation starts one job. Saying it again returns the first answer.
    confirm(plan:Plan,operation:number):Confirmation{
      const job=crafting.job(key(plan.actor,operation)),done=job?.result
      if(!job){
        const now=validate(plan)
        if('reason' in now)return freeze({status:'stale' as const,reason:now.reason})
      }
      const answer=crafting.start(plan.work,operation)
      // After a reload crafting knows only what became of the job, so match it to the plan here.
      if(answer.reason==='gap'&&done&&done.route===plan.route&&done.station===plan.station&&done.used.every(id=>plan.units.some(u=>u.id===id)))
        return freeze({status:'duplicate' as const,job})
      return freeze({...answer})
    },
    routes:(actor:string):Route[]=>crafting.requirements(actor).map(r=>({id:r.id,known:r.known,slots:slots(r)})),
    dispose(){remove();release()}
  }
}
export type Bridge=ReturnType<typeof connect>
