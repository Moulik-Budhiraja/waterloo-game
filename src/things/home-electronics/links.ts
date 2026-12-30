import type {Carrier} from '../phone-network-and-numbers/carrier.ts'
import {freeze} from '../inventory-and-ownership/index.ts'
import type {Model} from './index.ts'

export const capacity=172800000
export function battery(charge:number,ms:number,on:boolean,charging:boolean){
  if(!Number.isSafeInteger(ms)||ms<0||!Number.isInteger(charge)||charge<0||charge>capacity)throw RangeError('charge')
  return Math.min(capacity,Math.max(0,charge+ms*(charging?48:on?-4:-1)))
}
export function chargePhone(phone:Carrier,pad:string,device:string){
  const before=phone.status()
  if(!before||before.id!==device||before.source&&before.source!==pad||!phone.power(pad,true,device))return
  let released=false
  return ()=>{if(!released){released=true;phone.power(pad,false,device)}}
}
export function route(paths:{id:string,mm:number,approved:boolean}[]){
  return paths.filter(p=>p.approved&&Number.isFinite(p.mm)&&p.mm>=25&&p.mm<=2000)
    .sort((a,b)=>a.mm-b.mm||a.id.localeCompare(b.id))[0]?.id
}
export function outputs(model:Model,on:boolean,linked:boolean,authorised:boolean){
  const tv=['console','controller','bar'].includes(model)
  const computer=['tower','keyboard','mouse','monitor','notebook','router','supply'].includes(model)
  const running=model==='tower'||model==='notebook'?on:true
  const demo=model==='console'?on&&linked:model==='controller'
  const network=model!=='router'||on&&linked
  const picture=tv?(demo?3:1):computer?
    (model==='monitor'&&!on?0:!running?(model==='tower'?6:0):authorised?4:5):
    model==='phone'&&on?5:model==='telephone'?(linked?4:6):0
  const audio=tv?(model==='bar'&&on&&linked?'bar':'panel'):model==='speaker'&&on?'speaker':''
  return freeze({picture,audio,network,loop:audio?(demo||model==='speaker'?3:1):0,
    typing:computer&&running&&(!['keyboard','mouse'].includes(model)||linked),
    controller:demo&&linked,charging:['pad','supply'].includes(model)&&on&&linked})
}
export type Feed={frame:(time:number)=>number,audio:(time:number)=>number,release:()=>void}
export function leases(){
  const active=new Map<string,Feed>(),seen=new Map<string,number>()
  function drop(id:string){
    const provider=active.get(id)
    if(!provider)return
    active.delete(id)
    try{provider.release()}catch{/* a failed provider cannot hold the screen */}
  }
  function registerFeed(id:string,revision:number,provider:Feed){
    if(!id||revision!==(seen.get(id)??0)+1||active.has(id))return
    active.set(id,provider);seen.set(id,revision)
    let live=true
    return ()=>{if(live){live=false;if(active.get(id)===provider&&seen.get(id)===revision)drop(id)}}
  }
  return {drop,registerFeed,feed:(id:string)=>active.get(id),count:()=>active.size,
    dispose(){for(const id of active.keys())drop(id)}}
}
// Active time belongs to the room. A stale completion still owns its own release.
export function staging(){
  let generation=0,deadline=0,pending=false,current:(()=>void)|undefined
  return {begin(now:number){pending=true;deadline=now+45000;return ++generation},
    tick(now:number){if(now>=deadline)pending=false;return pending},
    finish(token:number,release:()=>void){
      if(token!==generation||!pending){release();return false}
      pending=false;current?.();current=release;return true
    },dispose(){pending=false;current?.();current=undefined}}
}
export function preference(draw:number,study=false){
  if(!Number.isInteger(draw)||draw<0||draw>99)throw RangeError('draw')
  return study?'type':draw<35?'watch':draw<60?'check':draw<70?'play':draw<80?'listen':undefined
}
