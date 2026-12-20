import type {Change,Reference,Run} from '../localized-text-system/index.ts'

export type Preferences=Readonly<{speech:boolean,sounds:boolean}>
export const defaults:Preferences=Object.freeze({speech:true,sounds:true})
export function accepts(data:unknown):data is Preferences{
  return !!data&&typeof data==='object'&&Object.getPrototypeOf(data)===Object.prototype&&
    Reflect.ownKeys(data).length===2&&['speech','sounds'].every(k=>Object.hasOwn(data,k)&&typeof Reflect.get(data,k)==='boolean')
}

export type Sector=0|1|2|3|4|5|6|7|'above'|'below'
export type Category='siren'|'alarm'|'rail'|'crossing'|'horn'|'bell'|'footsteps'|'bark'|'cry'|'shot'|
  'explosion'|'glass'|'impact'|'door'|'elevator'|'validation'|'refusal'|'call'|'hearing'|'collision'|
  'transit'|'purchase'|'shout'|'other'
export type Signal=Readonly<{
  phase:'start'|'update'|'end',token:number,category:Category,right:number,forward:number,
  elevation:number,sector?:Sector,gain:number,time:number
}>
export type Description={
  category?:Category
  // Unique per contact within this owner. Share only across its component sounds.
  eventId?:string
  urgent?:boolean
  // Listener-relative m/s, positive when closing. Omit if unknown.
  closingSpeed?:number
  channel?:'speech'|'sound'
  addressee?:'player'|'public'|'other'
  role?:'player'|'phone'|'radio'|'announcement'|'resident'
  exchange?:string
  // Resolve only a name already known to the player. Call update after disclosure or revocation.
  name?:()=>string|undefined
  language?:string
  original?:string
  fields?:Reference['args']
}
export interface Lease {
  update(sequence:number,patch:Partial<Description>):boolean
  interrupt(sequence:number,reason:string):boolean
  dispose():void
}
export type Entry=Readonly<{
  token:number,onset:number,completed?:number,direct:boolean,name:string,
  channel:'speech'|'sound',urgent:boolean,sector?:Sector,direction?:Run,runs:readonly Run[],original?:Run,fallback?:string
}>
export type Snapshot=Preferences & Readonly<{ready:boolean,revision:number,active:readonly Entry[],pages:number}>
export type Notice=Readonly<{type:'start'|'end'|'change'|'reset'|'layout',entry?:Entry,snapshot:Snapshot}>
export interface Captions{
  read():Snapshot
  recent():readonly Entry[]
  configure(patch:Partial<Preferences>):Change
  subscribe(fn:(event:Notice)=>void):()=>void
  subscribeSignals(fn:(event:Signal)=>void):()=>void
  attach(owner:string,key:string,description:Description):Lease
  settings():{speech:boolean,sounds:boolean,soundTitle:string,subtitle:number,title:string,recent:string,size:string,
    toggle:()=>Change,toggleSounds:()=>Change,reset:()=>void,resize:(subtitle:number)=>Change}
}
