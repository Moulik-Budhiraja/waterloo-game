import type {Seating} from '../sofas-and-armchairs/index.ts'
import {canUse,type Support} from './catalogue.ts'
export function spareSlots(owner:Seating,id:string,actor:string,slots:Support[],shelves:Support[]){
 const state=owner.read(id,actor)
 if(!state)return shelves
 const protectedSpaces=new Set([...state.available,...owner.rests(id,actor),...owner.crevices(id,actor).flatMap(x=>x.spaces)])
 return [...slots.filter(s=>s.room.support.id==='spare'&&s.room.required.every(k=>!protectedSpaces.has(k))),...shelves]
}
export function movable(s:Support,grant:{detached:boolean,permission:boolean,route:boolean,level:boolean,hand:boolean,body:boolean,barrier:boolean}){
 return s.loaded===false&&grant.detached&&grant.permission&&grant.route&&grant.level&&grant.hand&&grant.body&&!grant.barrier
}
type PatchEvidence=Parameters<typeof canUse>[0]
export type Fold=0|250|600
export type Bedroom={berth:(side:number)=>Fold,surface:(side:number)=>PatchEvidence,
 setFold:(side:number,exposure:Fold,receipt:string)=>boolean}
export function berth(owner:Bedroom,side:number,display:(e:Fold,lift:number)=>void){
 let state='free'
 function restore(){display(owner.berth(side),0)}
 function sample(action:string,receipt:string,patch?:{crest:number,cloth:number}){
  if(action==='cancel'){state='free';restore();return true}
  if(!canUse(owner.surface(side)))return false
  if(action==='make'&&state==='free'){
   if(!owner.setFold(side,0,receipt))return false
   restore();return true
  }
  if(action==='exit'&&state==='rest'){
   if(!owner.setFold(side,600,receipt))return false
   state='free';restore();return true
  }
  const sequence=['free','reserve','load','lift','lower','rest']
  if(sequence[sequence.indexOf(state)+1]!==action)return false
  if(action==='lift'||action==='lower'||action==='rest'){
   if(!patch||!Number.isFinite(patch.crest)||patch.crest<0||patch.cloth-patch.crest!==(action==='rest'?0:5))return false
   display(owner.berth(side),patch.cloth)
  }
  state=action
  return true
 }
 return {sample,restore,state:()=>state}
}

export type Load={feet:{height:number,full:boolean}[],owner:boolean,stable:boolean,approach:boolean,
 body:boolean,headroom:boolean,exit:boolean,fit:boolean}
export function furnitureOnRug(load:Load){
 return !!load.feet.length&&load.feet.every(f=>f.full&&f.height===8)&&load.owner&&load.fit&&load.stable&&
  load.approach&&load.body&&load.headroom&&load.exit
}
export function travel(kind:'home'|'futon'|'recliner',space:{front:number,back:number,side:number,table:number,
 width:number,height:number,route:number,turn:number,exit:boolean,sweeps:boolean}){
 const front=kind==='futon'?1130:kind==='recliner'?838:700
 return space.front>=front&&space.back>=(kind==='recliner'?102:0)&&space.side>=100&&space.table>=450&&
  space.width>=700&&space.height>=2000&&space.route>=900&&space.turn>=350&&space.exit&&space.sweeps
}
export function chooseThrow<T>(draped:boolean,slots:Support[],tryFit:(model:'folded'|'drape',support:Support)=>T|undefined){
 const ordered=slots.slice().sort((a,b)=>a.room.instance.localeCompare(b.room.instance))
 if(draped)for(const s of ordered){
  if(!s.rail?.endsClear||s.rail.radius!==20)continue
  const result=tryFit('drape',s)
  if(result)return result
 }
 for(const s of ordered){
  if(s.rail)continue
  const result=tryFit('folded',s)
  if(result)return result
 }
}

import type {Furniture,Intent,Evidence} from '../furniture-asset-contract/index.ts'
type Grant=Parameters<typeof movable>[1]&{carry:boolean}
export function lift(api:Furniture,s:Support,q:Omit<Intent,'expected'|'grip'|'target'>,proof:Evidence,grant:Grant){
 if(!grant.carry||!movable(s,grant))return
 const state=api.read(q.id,q.actor,proof.minute)
 if(!('revision' in state)||!state.rights.includes('hold'))return
 const {token}=api.reserve({...q,target:'lift',grip:true,expected:state.revision},proof)
 if(!token)return
 const cancel=()=>api.release(token,'cancel')
 return {cancel,contact(current:Evidence,next:Grant,confirmed:boolean){
  if(!confirmed||!next.carry||!movable(s,next)){cancel();return false}
  return api.contact(token,{...current,actor:q.actor,target:'lift',confirmed}).ok
 }}
}

// Bedroom station owns the exit commit. A textile may only observe it.
export function bedroomStation(host:Pick<ReturnType<typeof import('../beds-and-bedroom-furniture/index.ts').station>,'folds'|'make'|'active'>,
 surface:Bedroom['surface']):Bedroom{
 return {surface,berth(side){
  const value=host.folds[side]
  if(value!==0&&value!==250&&value!==600)throw Error('Invalid host fold')
  return value
 },setFold(side,value,receipt){
  if(!receipt||[...host.active.values()].some(a=>a.index===side))return false
  if(value===600)return host.folds[side]===600
  return value===0&&host.make(side,receipt)
 }}
}
