import {check,freeze,integer,valid} from '../inventory-and-ownership/graph.ts'
import {checkRequire,facts,failure,type Facts,type Failure,type Require} from './properties.ts'
import type {Definition} from './rows.ts'

// A crafting slot fits here as it is. Several property sets mean any one of them will do.
export type Slot={id:string,require:Require|readonly Require[],count?:number,
  // Lets a sheet be turned a quarter, so its width can serve as the length.
  turn?:boolean,contaminated?:boolean,name?:string,source?:string,retain?:boolean}
// What the owners of the unit say about it. A fact nobody stated never passes.
export type Condition={state:'intact'|'broken'|'spent'|'retired',available:boolean,reserved:boolean,permitted:boolean,contaminated:boolean,
  spoiled?:boolean,charge?:number,grade?:string,
  // Stolen by this actor. It is usable, and picked only when nothing else will do.
  taken?:boolean}
export type Unit={id:string,revision:number,kind:string,catalogue:number,condition:Condition}
export type Pins=Readonly<Record<string,string|readonly string[]>>
export type Chosen=Readonly<{slot:string,id:string,revision:number,definition:Definition,facts:Facts,condition:Condition,pinned:boolean}>
export type Rejected=Readonly<{slot:string,id:string,reason:string,elsewhere?:string,failures?:readonly Failure[]}>
export type Option=Readonly<{id:string,sources:readonly string[]}>
export type Match=Readonly<{status:'invalid'|'unavailable',reason:string}|{status:'incomplete'|'complete',catalogue:number,chosen:readonly Chosen[],grams:number,cents:number,
  missing:readonly Readonly<{slot:string,count:number,options:readonly Option[]}>[],rejected:readonly Rejected[]}>

const ranks=['common','uncommon','rare']
export const cheapest=(a:Definition,b:Definition)=>ranks.indexOf(a.rarity)-ranks.indexOf(b.rarity)||a.cents-b.cents||a.def.mass-b.def.mass
export const byId=(a:{id:string},b:{id:string})=>a.id<b.id?-1:a.id>b.id?1:0
export function total(values:Iterable<number>){
  let sum=0n
  for(const n of values)sum+=BigInt(integer(n))
  check(sum<=BigInt(Number.MAX_SAFE_INTEGER),'total')
  return Number(sum)
}
const sets=(s:Slot)=>Array.isArray(s.require)?s.require as readonly Require[]:[s.require as Require]
const known=new Set(['id','require','count','turn','contaminated','name','source','retain'])
export function checkSlots(slots:readonly Slot[]){
  check(Array.isArray(slots)&&slots.length,'slots')
  for(const s of slots){
    check(s&&valid(s.id)&&Object.keys(s).every(k=>known.has(k)),'slot')
    integer(s.count??1,1)
    for(const flag of [s.turn,s.contaminated])check(flag===undefined||typeof flag==='boolean','slot')
    check(sets(s).length,'empty');sets(s).forEach(checkRequire)
  }
  check(new Set(slots.map(s=>s.id)).size===slots.length,'duplicate slot')
  total(slots.map(s=>s.count??1))
}
// Why this kind of stock cannot fill the slot, one reason per property set.
export function unfit(s:Slot,d:Definition):Failure[]|undefined{
  const sides=s.turn&&d.properties.sheet?[facts(d),facts(d,true)]:[facts(d)],failures:Failure[]=[]
  for(const [i,require] of sets(s).entries()){
    const wrong=sides.map(have=>failure(require,have,i))
    if(wrong.includes(undefined))return
    failures.push(wrong[0]!)
  }
  return failures
}
export function barred({condition:c}:Pick<Unit,'condition'>,d:Definition){
  if(!c||!['intact','broken','spent','retired'].includes(c.state)||[c.available,c.reserved,c.permitted,c.contaminated].some(v=>typeof v!=='boolean'))return 'facts'
  if(c.state!=='intact')return c.state
  if(!c.available)return 'unavailable'
  if(c.reserved)return 'reserved'
  if(!c.permitted)return 'permission'
  if(d.family==='food'){
    if(typeof c.spoiled!=='boolean')return 'facts'
    if(c.spoiled)return 'spoiled'
    if(c.contaminated)return 'contaminated'
  }
  if(d.family==='battery'){
    if(!Number.isInteger(c.charge)||c.charge!<0||c.charge!>100)return 'facts'
    if(!c.charge)return 'discharged'
  }
}
const canonical=(v:unknown):string=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x)

export type Piece={d:Definition,slots:readonly number[],taken?:boolean}
type Solution={at:(number|undefined)[],worth:string}
// Taking pieces from cheapest to dearest and keeping each one that still leaves everybody
// placed gives the largest set, and the cheapest set of that size. What a piece
// costs never depends on its slot, so moving pieces between slots is always free.
function solve(pieces:readonly Piece[],room:readonly number[],fixed:ReadonlyMap<number,number>):Solution{
  const at:(number|undefined)[]=pieces.map((_,i)=>fixed.get(i)),load=room.map(()=>new Set<number>())
  at.forEach((s,i)=>{if(s!==undefined)load[s].add(i)})
  function put(i:number,seen:Set<number>):boolean{
    for(const s of pieces[i].slots){
      if(seen.has(s)||!room[s])continue
      seen.add(s)
      const move=()=>{if(at[i]!==undefined)load[at[i]!].delete(i);at[i]=s;load[s].add(i);return true}
      if(load[s].size<room[s])return move()
      for(const other of [...load[s]])if(!fixed.has(other)&&put(other,seen))return move()
    }
    return false
  }
  for(const i of pieces.map((_,i)=>i).filter(i=>!fixed.has(i)).sort((a,b)=>Number(!!pieces[a].taken)-Number(!!pieces[b].taken)||cheapest(pieces[a].d,pieces[b].d)||a-b))put(i,new Set())
  let size=0
  const sum=[0n,0n,0n,0n,0n]
  at.forEach((s,i)=>{
    if(s===undefined)return
    const {d,taken}=pieces[i];size++
    sum[0]+=BigInt(d.rarity==='rare');sum[1]+=BigInt(d.rarity==='uncommon');sum[2]+=BigInt(d.cents);sum[3]+=BigInt(d.def.mass);sum[4]+=BigInt(!!taken)
  })
  return {at,worth:[size,sum[4],...sum.slice(0,4)].join()}
}
// Pieces come in ID order. Among equally good sets the first slot gets the first ID it can.
export function assign(pieces:readonly Piece[],counts:readonly number[],pinned:ReadonlyMap<number,number>){
  const room=counts.map(n=>Math.min(n,pieces.length)),fixed=new Map(pinned)
  let best=solve(pieces,room,fixed)
  const {worth}=best,twin=pieces.map(p=>[p.d.id,p.d.revision,!!p.taken,...p.slots].join())
  for(let s=0;s<room.length;s++){
    const failed=new Set<string>()
    let used=[...fixed.values()].filter(x=>x===s).length
    for(let i=0;i<pieces.length&&used<room[s];i++){
      // Pieces that are alike succeed or fail together.
      if(fixed.has(i)||!pieces[i].slots.includes(s)||failed.has(twin[i]))continue
      if(best.at[i]!==s){
        const next=solve(pieces,room,new Map([...fixed,[i,s]]))
        if(next.worth!==worth){failed.add(twin[i]);continue}
        best=next
      }
      fixed.set(i,s);used++
    }
    room[s]=used
  }
  return best.at
}

export function match(all:readonly Definition[],catalogue:number,find:(kind:string,catalogue:number)=>Definition|undefined,
  slots:readonly Slot[],units:readonly Unit[],pins:Pins={}):Match{
  try{
    checkSlots(slots)
    const given=new Map<string,Unit>()
    for(const u of units){
      check(u&&valid(u.id)&&valid(u.kind),'unit');integer(u.revision);integer(u.catalogue,1)
      const old=given.get(u.id)
      check(!old||canonical(old)===canonical(u),'conflicting '+u.id)
      given.set(u.id,u)
    }
    const rejected:Rejected[]=[],pieces:(Piece&{unit:Unit,wrong:(Failure[]|undefined)[],out:(string|undefined)[]})[]=[]
    for(const unit of [...given.values()].sort(byId)){
      const d=find(unit.kind,unit.catalogue),why=d?barred(unit,d):'unresolved'
      if(!d||why){rejected.push(...slots.map(s=>({slot:s.id,id:unit.id,reason:why!})));continue}
      const wrong=slots.map(s=>unfit(s,d)),out=slots.map(s=>unit.condition.contaminated&&!s.contaminated?'contaminated':undefined)
      pieces.push({unit,d,wrong,out,taken:unit.condition.taken,slots:slots.flatMap((_,i)=>wrong[i]||out[i]?[]:[i])})
    }
    const pinned=new Map<number,number>()
    for(const [slot,ids] of Object.entries(pins)){
      const s=slots.findIndex(x=>x.id===slot),list=typeof ids==='string'?[ids]:ids
      check(s>=0&&Array.isArray(list)&&list.length<=(slots[s].count??1),'pin '+slot)
      for(const id of list){
        const i=pieces.findIndex(p=>p.unit.id===id)
        check(i>=0&&pieces[i].slots.includes(s)&&!pinned.has(i),'pin '+id)
        pinned.set(i,s)
      }
    }
    const at=assign(pieces,slots.map(s=>s.count??1),pinned)
    const chosen=slots.flatMap((slot,s)=>pieces.flatMap(({unit,d},i):Chosen[]=>at[i]===s?[{slot:slot.id,id:unit.id,revision:unit.revision,definition:d,facts:facts(d),
      condition:structuredClone(unit.condition),pinned:pinned.has(i)}]:[]))
    const missing=slots.flatMap((s,i)=>{
      const count=(s.count??1)-at.filter(x=>x===i).length
      return count?[{slot:s.id,count,options:all.filter(d=>!unfit(s,d)).sort((a,b)=>cheapest(a,b)||byId(a,b)).map(d=>({id:d.id,sources:d.sources}))}]:[]
    })
    slots.forEach((slot,s)=>pieces.forEach(({unit,wrong,out},i)=>{
      if(at[i]===s)return
      if(wrong[s])rejected.push({slot:slot.id,id:unit.id,reason:'properties',failures:structuredClone(wrong[s])})
      else if(out[s])rejected.push({slot:slot.id,id:unit.id,reason:out[s]!})
      else if(at[i]!==undefined)rejected.push({slot:slot.id,id:unit.id,reason:'allocated',elsewhere:slots[at[i]!].id})
    }))
    return freeze({status:missing.length?'incomplete' as const:'complete' as const,catalogue,chosen,grams:total(chosen.map(c=>c.definition.def.mass)),
      cents:total(chosen.map(c=>c.definition.cents)),missing,rejected})
  }catch(error){return freeze({status:'invalid' as const,reason:(error as Error).message})}
}
