import {freeze,valid} from '../inventory-and-ownership/graph.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {beacon,rangeBeacon,type Pulse} from './beacon.ts'

// A downstream instrument can observe the built-in circuit. It cannot add
// new verbs, reinterpret a component or change what a committed pulse costs.
type Load={result:string,use:string,components:string[],frame:string,drive:string,supply:string,
  sensor:string,output:string,listener:string}
export function loadRegistry(){
  const registrations=new Map<string,{revision:number,terms:string,release:()=>void,spec:Load}>()
  function bindLoad(owner:string,revision:number,spec:Load){
    const route=rangeBeacon.routes.find(r=>r.slots.at(-1)?.id===spec.drive)
    if(!valid(owner)||!Number.isSafeInteger(revision)||revision<1||!route||spec.result!==beacon||spec.use!=='signal'||
      spec.frame!=='project-box'||spec.supply!=='battery-pack'||spec.sensor!=='distance-scanner'||spec.output!=='range'||
      spec.listener!=='meter'||JSON.stringify(spec.components)!==JSON.stringify(route.slots.map(s=>s.id))||
      Object.keys(spec).length!==9)throw Error('Invalid instrument')
    const prior=registrations.get(owner),terms=JSON.stringify([spec.result,spec.drive,spec.components])
    if(prior?.revision===revision&&prior.terms===terms)return prior.release
    if(revision!==(prior?.revision??0)+1)throw Error('Invalid instrument revision')
    const release=()=>{if(registrations.get(owner)?.release===release)registrations.delete(owner)}
    registrations.set(owner,{revision,terms,release,spec:freeze(structuredClone(spec))})
    return release
  }
  return {bindLoad,loads:()=>freeze([...registrations].sort(([a],[b])=>a<b?-1:1)
    .map(([owner,{revision,spec}])=>({owner,revision,...spec}))),clear:()=>registrations.clear()}
}

// Consume the committed journal record, never an interaction request. A
// module restart deliberately has no replay of prior readings or commands.
export function outputs(c:Crafting,inv:Inventory,pulses:Map<string,Pulse>){
  function packet(actor:string,unit:string){
    const p=c.product(unit),history=p?.history,pulse=pulses.get(unit)
    if(!p||p.holder!==actor||p.definition!==beacon||!history||pulse?.value===undefined)return
    const route=rangeBeacon.routes.find(r=>history.route===JSON.stringify([beacon,r.id]))
    if(!route||history.used.length!==route.slots.length)return
    const record=inv.history(unit).at(-1)
    if(!record||record.producer!=='crafting-system'||record.actor!==actor||
      !record.terms.changes.some(ch=>ch.id===unit&&ch.kind==='update'&&ch.cause&&JSON.parse(ch.cause).phase==='use'))return
    const sources=route.slots.map(({id},i)=>{
      const key=history.used[i]
      const events=inv.history(key)
      const issue=events.find(e=>e.terms.changes.some(ch=>ch.kind==='issue'&&ch.id===key&&ch.def?.kind===id))
      const purchase=events.find(e=>e.terms.changes.some(ch=>ch.kind==='sell'&&ch.id===key))
      return {kind:id,unit:key,producer:issue?.producer??JSON.parse(key)[0],serial:issue?.serial,receipt:purchase?.terms.receipt}
    })
    return freeze({actor,unit,serial:record.serial,revision:record.revisions[unit],
      chassis:sources[0].unit,controller:sources[1].unit,battery:sources[2].unit,drive:sources[6].unit,
      command:'point',powered:true,obstructed:pulse.value!=='OL'&&pulse.value<=500,reading:pulse.value,
      quality:p.quality/100,sources,until:pulse.until})
  }
  type Packet=NonNullable<ReturnType<typeof packet>>
  const listeners=new Map<string,(event:Packet)=>void>()
  let last=0
  const off=c.subscribe({type:'use'},event=>{
    if(!event.work||!pulses.has(event.work.unit))return
    const result=packet(event.actor,event.work.unit)
    if(!result||result.serial<=last)return
    last=result.serial
    for(const [owner,fn] of [...listeners])if(listeners.get(owner)===fn)try{fn(result)}catch{}
  })
  return {connect(owner:'crafted-toys'|'prototype-gadgets',fn:(event:Packet)=>void){
    if(!['crafted-toys','prototype-gadgets'].includes(owner)||listeners.has(owner)||typeof fn!=='function')throw Error('Invalid listener')
    const listen=(packet:Packet)=>fn(packet)
    listeners.set(owner,listen)
    return ()=>{if(listeners.get(owner)===listen)listeners.delete(owner)}
  },dispose(){listeners.clear();off()}}
}
