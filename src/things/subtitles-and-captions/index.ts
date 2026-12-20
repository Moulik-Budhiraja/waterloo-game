import type {Change,Reference,Run} from '../localized-text-system/index.ts'

export type Preferences=Readonly<{speech:boolean,sounds:boolean}>
export const defaults:Preferences=Object.freeze({speech:true,sounds:true})
export function accepts(data:unknown):data is Preferences{
  return !!data&&typeof data==='object'&&Object.getPrototypeOf(data)===Object.prototype&&
    Reflect.ownKeys(data).length===2&&['speech','sounds'].every(k=>Object.hasOwn(data,k)&&typeof Reflect.get(data,k)==='boolean')
}

export type Description={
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
  runs:readonly Run[],original?:Run,fallback?:string
}>
export type Snapshot=Preferences & Readonly<{ready:boolean,revision:number,active:readonly Entry[],pages:number}>
export type Notice=Readonly<{type:'start'|'end'|'change'|'reset'|'layout',entry?:Entry,snapshot:Snapshot}>
export interface Captions{
  read():Snapshot
  recent():readonly Entry[]
  configure(patch:Partial<Preferences>):Change
  subscribe(fn:(event:Notice)=>void):()=>void
  attach(owner:string,key:string,description:Description):Lease
  settings():{speech:boolean,subtitle:number,title:string,recent:string,size:string,
    toggle:()=>Change,reset:()=>void,resize:(subtitle:number)=>Change}
}
