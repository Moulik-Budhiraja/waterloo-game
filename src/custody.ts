import {ref} from './things/localized-text-system/index.ts'
import {label as words} from './things/localized-text-system/city.ts'
import type {CityState} from './city-state.ts'

type Point={x:number,z:number}
export type WitnessReport={
  source:string,what:'contact'|'runner'|'heard'|'correction'|'assault'|'returned',where:Point
}
export type OwnerState={
  trust?:number, balance?:number, paid?:boolean, asked?:boolean, returned?:boolean, helped?:boolean
}
export type Intake=OwnerState & {
  index:number, pose:Point, officer:Point, trail:Point[], bag:boolean,
  other?:OwnerState & {index:number,age:number,severity:number,taken:boolean,
    reports?:(WitnessReport & {age:number})[],corrected?:boolean}
}
export type Receipt=Intake & {
  remaining:number, deadline:number, order?:number, attempted:boolean,
  reply:'pending'|'confirmed'|'refused'|'lost'|'none', escaped:boolean
}

// Fictional review time, in active simulation seconds.
export class Custody {
  private city:CityState
  constructor(city:CityState){this.city=city}
  get receipt(){return this.city.data.custody}
  get held(){return !!this.receipt&&!this.receipt.escaped}
  get message(){
    const w=this.city.data.work
    return w?.kind==='message'&&w.serial!==undefined&&w.serial===this.receipt?.order?w:undefined
  }
  start(scene:Intake){
    if(this.receipt)return
    const d=this.city.data,w=d.work
    if(w&&!w.serial)w.serial=d.serial=(d.serial??0)+1
    d.custody={...scene,remaining:20,deadline:12,order:w?.serial,attempted:false,
      reply:w?.kind==='message'?'pending':'none',escaped:false}
    this.city.record(words('custody.history.property-stored-for-review'))
  }
  call(){
    const r=this.receipt,w=this.message
    if(!r||!w||r.reply!=='pending'||r.deadline<=0)return
    r.reply=this.city.remember(w.customer.id).trust<0?'refused':'confirmed'
    this.city.save()
  }
  attempt(){
    const r=this.receipt,w=this.message
    if(!r||r.attempted||r.escaped)return
    r.attempted=true
    if(w?.collected&&w.stamp){
      w.stamp=false
      r.escaped=true
      r.reply='lost'
      this.city.record(words('custody.history.left-review-check-in-to-reclaim-property'))
    }else{
      r.remaining+=5
      this.city.record(words('custody.history.no-courier-stamp-review-extended-5s'))
    }
  }
  advance(dt:number){
    const r=this.receipt
    if(!r||r.escaped||!Number.isFinite(dt)||dt<=0)return
    const previous=Math.ceil(r.remaining)
    r.remaining=Math.max(0,r.remaining-dt)
    r.deadline=Math.max(0,r.deadline-dt)
    if(r.deadline<1e-8&&(r.reply==='pending'||r.reply==='refused'))r.reply='lost'
    if(r.remaining<1e-8)this.release()
    else if(previous!==Math.ceil(r.remaining))this.city.save()
  }
  release(){
    const r=this.receipt,w=this.message
    if(!r)return
    const lost=w&&r.reply!=='confirmed'
    if(lost)delete this.city.data.work
    if(r.bag)this.city.data.pendingReturn=r
    delete this.city.data.custody
    this.city.record(lost?ref('custody.event.message-reassigned',{fee:Math.round(w.fee*100)}):ref('custody.event.property-returned',{work:w?'kept':'none'}))
  }
}

export function validReceipt(r:Receipt){
  const point=(p:Point)=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)
  return [10,12].includes(r.index)&&point(r.pose)&&point(r.officer)&&
    Array.isArray(r.trail)&&r.trail.every(point)&&
    (!r.other||r.other.index===22-r.index&&Number.isFinite(r.other.age))&&
    Number.isFinite(r.remaining)&&r.remaining>=0&&r.remaining<=25&&
    Number.isFinite(r.deadline)&&r.deadline>=0&&r.deadline<=12&&
    ['pending','confirmed','refused','lost','none'].includes(r.reply)&&typeof r.escaped==='boolean'
}
